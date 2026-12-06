'use strict';
/* 12.4b: optional context suggestions; selection remains read-only. */
function assetPickerPath(folders,id){
 const parts=[],seen=new Set();let f=folders.find(x=>x.id===id);
 while(f&&!seen.has(f.id)){seen.add(f.id);parts.unshift(f.name);f=folders.find(x=>x.id===f.parentId)}
 return parts.join(' / ')||'My folders'
}
function assetPickerFilter(entries,folders,scope='all',query=''){
 const q=String(query).trim().toLowerCase();
 return entries.filter(a=>(scope==='all'||(a.folderId||'')===scope)&&(!q||[a.name,a.slot||'',assetPickerPath(folders,a.folderId)].some(s=>s.toLowerCase().includes(q)))).sort((a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id))
}
function assetPickerPurpose(value){const p=String(value||'').trim().toLowerCase();return p==='sprites'?'relationship sprites':p}
function assetPickerContext(value){
 if(!value)return null;const c={characterId:assetFolderId(value.characterId)?value.characterId:null,worldFolderId:assetFolderId(value.worldFolderId)?value.worldFolderId:null,purpose:assetPickerPurpose(value.purpose),slot:typeof value.slot==='string'?value.slot.trim().toLowerCase():'',label:String(value.label||'').slice(0,300)};
 return c.characterId||c.worldFolderId||c.purpose?c:null
}
function assetPickerSuggestion(a,folders,context){
 const c=assetPickerContext(context);if(!c||!a.folderId)return 0;
 const actual=assetFolderContext(folders,a.folderId);
 if((c.characterId&&actual.characterId!==c.characterId)||(c.worldFolderId&&actual.worldFolderId!==c.worldFolderId)||(c.purpose&&assetPickerPurpose(actual.purpose)!==c.purpose))return 0;
 return c.slot&&String(a.slot||'').toLowerCase()===c.slot?2:1
}
function assetPickerResults(entries,folders,scope,query,context,suggested){
 const list=assetPickerFilter(entries,folders,scope,query);
 if(!suggested||!assetPickerContext(context))return list;
 return list.map(a=>({a,rank:assetPickerSuggestion(a,folders,context)})).filter(x=>x.rank>0).sort((a,b)=>b.rank-a.rank).map(x=>x.a)
}
function assetPickerFileName(name,type){
 const ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'}[type];if(!ext)throw Error('Unsupported image format.');
 const stem=String(name||'image').replace(/\.[^.]+$/,'').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').trim().slice(0,140)||'image';return stem+'.'+ext
}
async function assetPickerReadOnlySource(user){
 const guard=()=>authorized?.$id===user&&authorized?.labels?.includes('paradoxcreator');
 if(!guard()||!assetLibraryStorageEnabled)throw Error('Private library unavailable.');
 const path=workspaceBase+'asset_folders/rows/'+encodeURIComponent(user),permissions=['read','update','delete'].map(p=>p+'("user:'+user+'")');
 const validAcl=r=>Array.isArray(r?.$permissions)&&r.$permissions.length===permissions.length&&permissions.every(p=>r.$permissions.includes(p));
 let row;try{row=await request(path)}catch(e){if(!guard())throw Error('Account changed.');if(e.status===404)return {folders:[],entries:[],read:async()=>{throw Error('No assets available.')}};throw e}
 if(!guard()||row.$id!==user||!validAcl(row)||!Object.hasOwn(row,'assets'))throw Error('Private library permissions could not be verified.');
 const folders=assetFolderRead(row.folders),entries=assetLibraryManifest(row.assets??'[]');folderAssetModel().restore(entries,folders);
 return {folders,entries,async read(a){
  if(!guard()||!entries.includes(a))throw Error('Account changed or invalid selection.');
  const meta=await request(filePath(a.file.remoteId));if(!guard()||meta.$id!==a.file.remoteId||!validAcl(meta)||meta.sizeOriginal!==a.file.size||meta.mimeType!==a.file.type)throw Error('Private image ownership or metadata could not be verified.');
  const response=await artworkRequest(filePath(a.file.remoteId)+'/view'),blob=await response.blob();
  if(!guard()||blob.size!==a.file.size||blob.type!==a.file.type)throw Error('Image changed or account changed.');return blob
 }}
}
function assetPickerOpen({load,isCurrent=()=>true,title='Choose from Asset Library',context=null}){
 context=assetPickerContext(context);
 return new Promise(resolve=>{
  const d=el('dialog',undefined,'asset-folder-dialog asset-picker'),heading=el('h3',title),bar=el('div',undefined,'asset-folder-toolbar'),search=el('input'),folder=el('select'),grid=el('div',undefined,'asset-file-grid asset-picker-grid'),status=el('p','Loading private library…','tag-helper'),detail=el('p','Select an image.','tag-helper'),foot=el('div',undefined,'asset-folder-toolbar asset-folder-dialog-actions'),use=action('Use image',()=>void choose()),cancel=action('Cancel',()=>finish(null));
  let source=null,selected=null,finished=false,busy=false,generation=0,urls=new Set(),observer=null,watch=null,page=0,suggested=!!context;const contextBar=el('div',undefined,'asset-folder-toolbar asset-picker-context'),contextText=el('p','','tag-helper'),suggest=action('Suggested',()=>changeMode(true)),browse=action('Browse all images',()=>changeMode(false));
  const active=()=>!finished&&d.open&&d.isConnected&&isCurrent();
  function clear(){generation++;observer?.disconnect();observer=null;for(const url of urls)URL.revokeObjectURL(url);urls.clear()}
  function finish(value){if(finished)return;finished=true;clear();watch?.disconnect();if(d.open)d.close();d.remove();resolve(value)}
  search.type='search';search.placeholder='Search images, slots or folders';search.setAttribute('aria-label','Search assets');folder.setAttribute('aria-label','Filter by folder');use.disabled=true;search.disabled=folder.disabled=true;
  const all=el('option','All folders');all.value='all';folder.append(all);bar.append(search,folder);foot.append(cancel,use);status.setAttribute('role','status');d.append(heading,el('p','Private library · Selection does not share or change the original image.','tag-helper'));
  if(context){contextText.textContent='Editing: '+(context.label||[context.purpose,context.slot].filter(Boolean).join(' / ')||'Linked folder context');contextBar.append(suggest,browse);suggest.disabled=browse.disabled=true;d.append(contextText,contextBar)}
  d.append(bar,status,grid,detail,foot);
  function changeMode(value){if(!active()||!source||busy)return;suggested=value;folder.value='all';page=0;draw()}
  function syncMode(){suggest.setAttribute('aria-pressed',String(suggested));browse.setAttribute('aria-pressed',String(!suggested));suggest.disabled=browse.disabled=busy||!source}
  d.addEventListener('cancel',e=>{e.preventDefault();finish(null)});d.addEventListener('close',()=>finish(null));document.body.append(d);
  try{d.showModal()}catch{finish(null);return}
  watch=new MutationObserver(()=>{if(!active())finish(null)});watch.observe(document.body,{childList:true,subtree:true});
  function draw(){
   if(!active()||!source)return;clear();grid.replaceChildren();const token=generation,list=assetPickerResults(source.entries,source.folders,folder.value,search.value,context,suggested),size=30;syncMode();
   if(!list.some(a=>a.id===selected?.id))selected=null;
   page=Math.min(page,Math.max(0,Math.ceil(list.length/size)-1));const visible=list.slice(page*size,(page+1)*size);
   status.textContent=list.length?list.length+(suggested?' suggested':' matching')+' image(s) · page '+(page+1)+' of '+Math.ceil(list.length/size):suggested?'No suggested images for this context. Browse all images or change the filters.':'No matching images. Upload artwork in My Asset Library first, or change the filters.';
   function select(a){selected=a;for(const tile of grid.querySelectorAll('[data-asset-id]'))tile.setAttribute('aria-pressed',String(tile.dataset.assetId===a.id));detail.textContent=a.name+' · '+a.width+' × '+a.height+' px · '+folderAssetSize(a.file.size);use.disabled=busy}
   observer=new IntersectionObserver(items=>{for(const item of items){if(!item.isIntersecting)continue;observer?.unobserve(item.target);const img=item.target,a=visible.find(x=>x.id===img.dataset.assetId);if(!a)continue;void (async()=>{try{const blob=await source.read(a);if(!active()||token!==generation||!img.isConnected)return;const url=URL.createObjectURL(blob);urls.add(url);img.src=url}catch{if(active()&&token===generation)img.alt=a.name+' — unavailable'}})()}});
   for(const a of visible){const tile=action('',()=>select(a));tile.classList.add('asset-picker-tile');tile.dataset.assetId=a.id;tile.setAttribute('aria-pressed',String(selected?.id===a.id));const img=el('img');img.alt=a.name;img.dataset.assetId=a.id;const frame=el('span',undefined,'asset-picker-thumb');frame.append(img);tile.append(frame,el('strong',a.name),el('small',assetPickerPath(source.folders,a.folderId)),...(a.slot?[el('small','Slot: '+a.slot)]:[]));const rank=assetPickerSuggestion(a,source.folders,context);if(rank)tile.append(el('small',rank===2?'Exact slot match':'Matching context','asset-picker-match'));grid.append(tile);observer.observe(img)}
   if(list.length>size){const nav=el('div',undefined,'asset-folder-toolbar asset-picker-pages'),prev=action('Previous',()=>{page--;draw()}),next=action('Next',()=>{page++;draw()});prev.disabled=page===0;next.disabled=(page+1)*size>=list.length;nav.append(prev,next);grid.append(nav)}
   detail.textContent=selected?selected.name+' · '+selected.width+' × '+selected.height+' px':'Select an image.';use.disabled=!selected||busy
  }
  async function choose(){if(!active()||!selected||busy)return;busy=true;syncMode();use.disabled=search.disabled=folder.disabled=true;for(const b of grid.querySelectorAll('button'))b.disabled=true;const a=selected;status.textContent='Reading selected image…';try{const blob=await source.read(a);if(!active()){finish(null);return}if(blob.size!==a.file.size||blob.type!==a.file.type)throw Error('Image metadata changed.');const file=new File([blob],assetPickerFileName(a.name,blob.type),{type:blob.type});finish({assetId:a.id,file,folderId:a.folderId,slot:a.slot})}catch(e){if(active()){busy=false;search.disabled=folder.disabled=false;draw();status.textContent=e.message||'Unable to read image.'}else finish(null)}}
  search.addEventListener('input',()=>{page=0;draw()});folder.addEventListener('change',()=>{page=0;draw()});
  void (async()=>{try{source=await load();if(!active()){finish(null);return}const root=el('option','My folders (root)');root.value='';folder.append(root);for(const f of [...source.folders].sort((a,b)=>assetPickerPath(source.folders,a.id).localeCompare(assetPickerPath(source.folders,b.id)))){const opt=el('option',assetPickerPath(source.folders,f.id));opt.value=f.id;folder.append(opt)}search.disabled=folder.disabled=false;draw();search.focus()}catch(e){if(active())status.textContent=e.message||'Unable to load private library.';else finish(null)}})()
 })
}
function chooseAssetLibraryImage(options={}){
 const user=authorized?.$id;if(!user)return Promise.resolve(null);
 const view=viewVersion;return assetPickerOpen({title:options.title,context:options.context,load:()=>assetPickerReadOnlySource(user),isCurrent:()=>authorized?.$id===user&&authorized?.labels?.includes('paradoxcreator')&&viewVersion===view&&(!options.isCurrent||options.isCurrent())})
}

/* Temporary test harness: choose an existing folder to simulate editor context.
   The production editor will supply its own stable character ID, purpose and slot. */
async function assetPickerTestContext({load,isCurrent=()=>true}){
 const source=await load();if(!isCurrent())return null;
 const choices=source.folders.filter(f=>{const c=assetFolderContext(source.folders,f.id);return c.characterId||c.worldFolderId||c.purpose});
 if(!choices.length){alert('Create a World, linked Character or specialized Asset folder first.');return null}
 const context=await new Promise(resolve=>{
  const d=el('dialog',undefined,'asset-folder-dialog'),folder=el('select'),slot=el('select'),note=el('p','','tag-helper'),buttons=el('div',undefined,'asset-folder-toolbar asset-folder-dialog-actions');let done=false,watch=null;
  function finish(c){if(done)return;done=true;watch?.disconnect();if(d.open)d.close();d.remove();resolve(c)}
  for(const f of [...choices].sort((a,b)=>assetPickerPath(source.folders,a.id).localeCompare(assetPickerPath(source.folders,b.id)))){const o=el('option',assetPickerPath(source.folders,f.id));o.value=f.id;folder.append(o)}
  function update(){const c=assetFolderContext(source.folders,folder.value);slot.replaceChildren();const blank=el('option','Any slot');blank.value='';slot.append(blank);for(const [id,label] of assetFolderSlots({category:'Asset',purpose:c.purpose||''})){const o=el('option',label);o.value=id;slot.append(o)}note.textContent='Purpose: '+(c.purpose||'Any')+' · '+(c.characterId?'Linked character':'No linked character')+' · '+(c.worldFolderId?'World context':'No world context')}
  folder.addEventListener('change',update);buttons.append(action('Cancel',()=>finish(null)),action('Open suggested picker',()=>{if(!isCurrent())return finish(null);const c=assetFolderContext(source.folders,folder.value);finish({...c,slot:slot.value,label:assetPickerPath(source.folders,folder.value)+(slot.value?' / '+slot.selectedOptions[0].textContent:'')})}));
  d.append(el('h3','Test editor context'),el('p','Choose a folder and optional slot to simulate an editor request. No profile will be changed.','tag-helper'),workspaceField('Context folder',folder),workspaceField('Requested slot',slot),note,buttons);d.addEventListener('cancel',e=>{e.preventDefault();finish(null)});d.addEventListener('close',()=>finish(null));document.body.append(d);update();try{d.showModal()}catch{finish(null);return}watch=new MutationObserver(()=>{if(!isCurrent()||!d.isConnected)finish(null)});watch.observe(document.body,{childList:true,subtree:true})
 });if(!context||!isCurrent())return null;return assetPickerOpen({load:async()=>source,isCurrent,context})
}
