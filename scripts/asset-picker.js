'use strict';
/* 12.4a: read-only selection. Return local File bytes, never share or mutate source. */
function assetPickerPath(folders,id){
 const parts=[],seen=new Set();let f=folders.find(x=>x.id===id);
 while(f&&!seen.has(f.id)){seen.add(f.id);parts.unshift(f.name);f=folders.find(x=>x.id===f.parentId)}
 return parts.join(' / ')||'My folders'
}
function assetPickerFilter(entries,folders,scope='all',query=''){
 const q=String(query).trim().toLowerCase();
 return entries.filter(a=>(scope==='all'||(a.folderId||'')===scope)&&(!q||[a.name,a.slot||'',assetPickerPath(folders,a.folderId)].some(s=>s.toLowerCase().includes(q)))).sort((a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id))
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
function assetPickerOpen({load,isCurrent=()=>true,title='Choose from Asset Library'}){
 return new Promise(resolve=>{
  const d=el('dialog',undefined,'asset-folder-dialog asset-picker'),heading=el('h3',title),bar=el('div',undefined,'asset-folder-toolbar'),search=el('input'),folder=el('select'),grid=el('div',undefined,'asset-file-grid asset-picker-grid'),status=el('p','Loading private library…','tag-helper'),detail=el('p','Select an image.','tag-helper'),foot=el('div',undefined,'asset-folder-toolbar asset-folder-dialog-actions'),use=action('Use image',()=>void choose()),cancel=action('Cancel',()=>finish(null));
  let source=null,selected=null,finished=false,busy=false,generation=0,urls=new Set(),observer=null,watch=null,page=0;
  const active=()=>!finished&&d.open&&d.isConnected&&isCurrent();
  function clear(){generation++;observer?.disconnect();observer=null;for(const url of urls)URL.revokeObjectURL(url);urls.clear()}
  function finish(value){if(finished)return;finished=true;clear();watch?.disconnect();if(d.open)d.close();d.remove();resolve(value)}
  search.type='search';search.placeholder='Search images, slots or folders';search.setAttribute('aria-label','Search assets');folder.setAttribute('aria-label','Filter by folder');use.disabled=true;search.disabled=folder.disabled=true;
  const all=el('option','All folders');all.value='all';folder.append(all);bar.append(search,folder);foot.append(cancel,use);status.setAttribute('role','status');d.append(heading,el('p','Private library · Selection does not share or change the original image.','tag-helper'),bar,status,grid,detail,foot);
  d.addEventListener('cancel',e=>{e.preventDefault();finish(null)});d.addEventListener('close',()=>finish(null));document.body.append(d);
  try{d.showModal()}catch{finish(null);return}
  watch=new MutationObserver(()=>{if(!active())finish(null)});watch.observe(document.body,{childList:true,subtree:true});
  function draw(){
   if(!active()||!source)return;clear();grid.replaceChildren();const token=generation,list=assetPickerFilter(source.entries,source.folders,folder.value,search.value),size=30;
   if(!list.some(a=>a.id===selected?.id))selected=null;
   page=Math.min(page,Math.max(0,Math.ceil(list.length/size)-1));const visible=list.slice(page*size,(page+1)*size);
   status.textContent=list.length?list.length+' matching image(s) · page '+(page+1)+' of '+Math.ceil(list.length/size):'No matching images. Upload artwork in My Asset Library first, or change the filters.';
   function select(a){selected=a;for(const tile of grid.querySelectorAll('[data-asset-id]'))tile.setAttribute('aria-pressed',String(tile.dataset.assetId===a.id));detail.textContent=a.name+' · '+a.width+' × '+a.height+' px · '+folderAssetSize(a.file.size);use.disabled=busy}
   observer=new IntersectionObserver(items=>{for(const item of items){if(!item.isIntersecting)continue;observer?.unobserve(item.target);const img=item.target,a=visible.find(x=>x.id===img.dataset.assetId);if(!a)continue;void (async()=>{try{const blob=await source.read(a);if(!active()||token!==generation||!img.isConnected)return;const url=URL.createObjectURL(blob);urls.add(url);img.src=url}catch{if(active()&&token===generation)img.alt=a.name+' — unavailable'}})()}});
   for(const a of visible){const tile=action('',()=>select(a));tile.classList.add('asset-picker-tile');tile.dataset.assetId=a.id;tile.setAttribute('aria-pressed',String(selected?.id===a.id));const img=el('img');img.alt=a.name;img.dataset.assetId=a.id;const frame=el('span',undefined,'asset-picker-thumb');frame.append(img);tile.append(frame,el('strong',a.name),el('small',assetPickerPath(source.folders,a.folderId)),...(a.slot?[el('small','Slot: '+a.slot)]:[]));grid.append(tile);observer.observe(img)}
   if(list.length>size){const nav=el('div',undefined,'asset-folder-toolbar asset-picker-pages'),prev=action('Previous',()=>{page--;draw()}),next=action('Next',()=>{page++;draw()});prev.disabled=page===0;next.disabled=(page+1)*size>=list.length;nav.append(prev,next);grid.append(nav)}
   detail.textContent=selected?selected.name+' · '+selected.width+' × '+selected.height+' px':'Select an image.';use.disabled=!selected||busy
  }
  async function choose(){if(!active()||!selected||busy)return;busy=true;use.disabled=search.disabled=folder.disabled=true;for(const b of grid.querySelectorAll('button'))b.disabled=true;const a=selected;status.textContent='Reading selected image…';try{const blob=await source.read(a);if(!active()){finish(null);return}if(blob.size!==a.file.size||blob.type!==a.file.type)throw Error('Image metadata changed.');const file=new File([blob],assetPickerFileName(a.name,blob.type),{type:blob.type});finish({assetId:a.id,file,folderId:a.folderId,slot:a.slot})}catch(e){if(active()){busy=false;search.disabled=folder.disabled=false;draw();status.textContent=e.message||'Unable to read image.'}else finish(null)}}
  search.addEventListener('input',()=>{page=0;draw()});folder.addEventListener('change',()=>{page=0;draw()});
  void (async()=>{try{source=await load();if(!active()){finish(null);return}const root=el('option','My folders (root)');root.value='';folder.append(root);for(const f of [...source.folders].sort((a,b)=>assetPickerPath(source.folders,a.id).localeCompare(assetPickerPath(source.folders,b.id)))){const opt=el('option',assetPickerPath(source.folders,f.id));opt.value=f.id;folder.append(opt)}search.disabled=folder.disabled=false;draw();search.focus()}catch(e){if(active())status.textContent=e.message||'Unable to load private library.';else finish(null)}})()
 })
}
function chooseAssetLibraryImage(options={}){
 const user=authorized?.$id;if(!user)return Promise.resolve(null);
 const view=viewVersion;return assetPickerOpen({title:options.title,load:()=>assetPickerReadOnlySource(user),isCurrent:()=>authorized?.$id===user&&authorized?.labels?.includes('paradoxcreator')&&viewVersion===view&&(!options.isCurrent||options.isCurrent())})
}
