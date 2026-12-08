'use strict';
/* 12.2a: disposable offline image library. Never contacts Appwrite. */
const folderAssetTypes=new Set(['image/png','image/jpeg','image/webp','image/gif']);
const folderAssetMaxBytes=5*1024*1024,folderAssetSessionBytes=100*1024*1024,folderAssetCountLimit=500;
function folderAssetSize(n){return n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB'}
function folderAssetName(name){const value=String(name||'').trim();if(!value||value.length>150)throw Error('Use an asset name of 1–150 characters.');return value}
function folderAssetModel(makeId=()=>crypto.randomUUID()){
 let entries=[];
 function usage(list=entries){return [...new Set(list.map(a=>a.file))].reduce((n,f)=>n+f.size,0)}
 function validate(list,folders){if(list.length>folderAssetCountLimit||usage(list)>folderAssetSessionBytes)throw Error('Library limit: 500 assets and 100 MB.');const ids=new Set(),occupied=new Set();for(const a of list){if(ids.has(a.id))throw Error('Duplicate asset ID.');ids.add(a.id);folderAssetName(a.name);if(a.folderId!==null&&!folders.some(f=>f.id===a.folderId))throw Error('Destination folder no longer exists.');if(a.slot!==null){const folder=folders.find(f=>f.id===a.folderId);if(!assetFolderSlots(folder).some(s=>s[0]===a.slot))throw Error('Invalid asset slot.');const key=a.folderId+'/'+a.slot;if(occupied.has(key))throw Error('This slot is already occupied.');occupied.add(key)}if(!a.file||!folderAssetTypes.has(a.file.type)||a.file.size<=0||a.file.size>folderAssetMaxBytes||!Number.isInteger(a.width)||!Number.isInteger(a.height)||a.width<1||a.height<1)throw Error('Invalid image.')}} 
 function save(list,folders){validate(list,folders);entries=list;return entries}
 function find(id){const a=entries.find(x=>x.id===id);if(!a)throw Error('Asset not found.');return a}
 return {
 list:()=>entries.map(a=>({...a})),usage:()=>usage(),count:()=>entries.length,reset(){entries=[]},restore(list,folders){return save(list,folders)},
 add(files,folderId,slot,folders){if(!slot&&assetFolderFixedOnly(folders.find(f=>f.id===folderId)))throw Error('Choose a Portrait or Showcase Illustration slot.');if(slot&&files.length!==1)throw Error('Select one image for this slot.');return save([...entries,...files.map(f=>({...f,id:makeId(),name:folderAssetName(f.name),folderId,slot}))],folders)},
 edit(id,changes,folders){const a=find(id);if(!changes.slot&&assetFolderFixedOnly(folders.find(f=>f.id===changes.folderId))&&(a.folderId!==changes.folderId||a.slot!==null))throw Error('Choose a named Portrait slot.');return save(entries.map(x=>x.id===id?{...a,name:folderAssetName(changes.name),folderId:changes.folderId,slot:changes.slot}:x),folders)},
 copy(id,folders){const a=find(id);if(assetFolderFixedOnly(folders.find(f=>f.id===a.folderId)))throw Error('Portrait folders contain only two fixed slots.');return save([...entries,{...a,id:makeId(),name:a.name.slice(0,143)+' (copy)',slot:null}],folders)},
 replace(id,file,folders){const a=find(id);return save(entries.map(x=>x.id===id?{...a,file:file.file,width:file.width,height:file.height}:x),folders)},
 remove(id,folders){find(id);return save(entries.filter(x=>x.id!==id),folders)},
 validateFolders(folders){validate(entries,folders)}
 }
}
async function folderAssetDecode(file){
 if(!file||!folderAssetTypes.has(file.type)||file.size<=0||file.size>folderAssetMaxBytes)throw Error((file?.name||'File')+': choose PNG, JPG, WebP or GIF up to 5 MB.');
 const url=URL.createObjectURL(file),img=new Image();
 try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error(file.name+': image cannot be decoded.'));img.src=url});if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>40000000)throw Error(file.name+': image exceeds 40 megapixels.');return {file,name:folderAssetName(file.name.slice(0,150)),width:img.naturalWidth,height:img.naturalHeight}}
 finally{URL.revokeObjectURL(url)}
}
function folderAssetController(model=folderAssetModel(),remote=null){
 const urls=new Set(),observers=new Set();let generation=0;
 function clearPreviews(){generation++;for(const o of observers)o.disconnect();observers.clear();for(const url of urls)URL.revokeObjectURL(url);urls.clear()}
 function preview(a,full=false){const img=el('img');img.alt=a.name;img.loading=full?'eager':'lazy';const token=generation;async function assign(){try{const blob=remote?await remote.readImage(a.file):a.file;if(token!==generation||!img.isConnected)return;const url=URL.createObjectURL(blob);urls.add(url);img.src=url}catch{img.alt=a.name+' — image unavailable'}}if(remote){const observer=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){observer.disconnect();void assign()}});observer.observe(img);observers.add(observer)}else{const url=URL.createObjectURL(a.file);urls.add(url);img.src=url}return img}
 function folderLabel(f,folders){const names=[f.name];let p=folders.find(r=>r.id===f.parentId);while(p){names.unshift(p.name);p=folders.find(r=>r.id===p.parentId)}return names.join(' / ')}
 return {model,clearPreviews,async load(folders){if(remote)model.restore(remote.entries(),folders)},reset(){clearPreviews();model.reset()},validateFolders:folders=>model.validateFolders(folders),
 render(host,folder,folders,ctx){
  const token=generation,folderId=folder?.id||null,local=model.list().filter(a=>a.folderId===folderId),slots=assetFolderSlots(folder),section=el('section',undefined,'asset-files'),head=el('div',undefined,'asset-folder-toolbar');
  let processing=false;
  head.append(el('h3','Assets'),el('span',model.count()+' assets · '+folderAssetSize(model.usage())+(remote?' referenced / 100 MB (library limit)':' / 100 MB (offline)'),'tag-helper'));
  section.append(head);host.append(section);
  function active(){return token===generation&&section.isConnected&&ctx.isCurrent()}
  async function persist(fn){const previous=model.list();try{fn();if(remote)model.restore(await remote.saveAssets(model.list(),folders),folders)}catch(e){model.restore(previous,folders);throw e}}
  async function run(fn,success){if(processing||!active())return;processing=true;ctx.lock(true);try{await persist(fn);if(active()){ctx.message(success);ctx.redraw()}}catch(e){if(active())ctx.message(e.message||'Unable to update asset.')}finally{processing=false;if(ctx.isCurrent())ctx.lock(false)}}
  async function upload(files,slot=null,replaceId=null){if(processing||!active()||!files.length)return;processing=true;ctx.lock(true);ctx.message('Reading image files…');try{
   if(files.length>folderAssetCountLimit||files.reduce((n,f)=>n+f.size,0)>folderAssetSessionBytes)throw Error('Selection exceeds offline preview limits.');
   const decoded=[];for(const f of files){decoded.push(await folderAssetDecode(f));if(!active())return}
   await persist(()=>replaceId?model.replace(replaceId,decoded[0],folders):model.add(decoded,folderId,slot,folders));if(!active())return;
   ctx.message(replaceId?'Image replaced.':decoded.length+' image(s) added.');ctx.redraw()
  }catch(e){if(active())ctx.message(e.message||'Unable to read image.')}finally{processing=false;if(ctx.isCurrent())ctx.lock(false)}}
  function picker(label,slot=null,replaceId=null){const input=el('input');input.type='file';input.accept='image/png,image/jpeg,image/webp,image/gif';input.multiple=!slot&&!replaceId;input.hidden=true;input.setAttribute('aria-label',label);input.addEventListener('change',()=>{const files=Array.from(input.files||[]);input.value='';void upload(files,slot,replaceId)});const b=action(label,()=>input.click());return [b,input]}
  function drop(target,slot=null){target.addEventListener('dragover',e=>{e.preventDefault();if(!processing)target.classList.add('is-dragover')});target.addEventListener('dragleave',()=>target.classList.remove('is-dragover'));target.addEventListener('drop',e=>{e.preventDefault();target.classList.remove('is-dragover');void upload(Array.from(e.dataTransfer?.files||[]),slot)})}
  function show(a){const d=el('dialog',undefined,'asset-folder-dialog asset-image-preview'),bar=el('div',undefined,'asset-folder-toolbar');bar.append(el('h3',a.name),action('Close',()=>d.close()));d.append(bar,preview(a,true),el('p',a.width+' × '+a.height+' px · '+a.file.type+' · '+folderAssetSize(a.file.size),'tag-helper'));section.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal()}
  function edit(a){const d=el('dialog',undefined,'asset-folder-dialog'),form=el('form'),name=el('input'),dest=el('select'),slot=el('select'),err=el('p','','notice');name.value=a.name;name.maxLength=150;name.required=true;
   const root=el('option','My folders');root.value='';dest.append(root);
   for(const f of folders.filter(f=>assetFolderArtWritable(folders,f.id))){const o=el('option',folderLabel(f,folders));o.value=f.id;dest.append(o)}dest.value=a.folderId||'';
   function fill(preferred=null){slot.replaceChildren();const blank=el('option','Unassigned');blank.value='';slot.append(blank);for(const [id,label] of assetFolderSlots(folders.find(f=>f.id===dest.value))){if(model.list().some(x=>x.id!==a.id&&x.folderId===dest.value&&x.slot===id))continue;const o=el('option',label);o.value=id;slot.append(o)}slot.value=preferred||'';if(slot.selectedIndex<0)slot.value=''}fill(a.slot);dest.addEventListener('change',()=>fill());
   const buttons=el('div',undefined,'asset-folder-toolbar asset-folder-dialog-actions'),save=el('button','Save asset','action');save.type='submit';buttons.append(action('Cancel',()=>d.close()),save);form.append(el('h3','Edit asset'),workspaceField('Name',name),workspaceField('Folder',dest),workspaceField('Slot',slot),err,buttons);d.append(form);section.append(d);d.addEventListener('close',()=>d.remove(),{once:true});form.addEventListener('submit',async e=>{e.preventDefault();if(!active()||processing)return;if(!assetFolderArtWritable(folders,dest.value||null)){err.textContent='Choose Custom Artwork in the destination version first.';return}processing=true;ctx.lock(true);try{await persist(()=>model.edit(a.id,{name:name.value,folderId:dest.value||null,slot:slot.value||null},folders));if(active()){d.close();ctx.message('Asset updated.');ctx.redraw()}}catch(e){if(active())err.textContent=e.message}finally{processing=false;if(ctx.isCurrent())ctx.lock(false)}});d.showModal()
  }
  function card(a,label=null){const tile=el('article',undefined,'asset-file-card');tile.dataset.assetId=a.id;const view=action('',()=>show(a));view.classList.add('asset-file-preview');view.setAttribute('aria-label','Preview '+a.name);view.append(preview(a));tile.append(view,el('strong',label||a.name),...(label?[el('small',a.name)]:[]),el('small',a.width+' × '+a.height+' · '+folderAssetSize(a.file.size)));if(assetFolderInventory(folder)&&a.slot===null)tile.append(el('small','Item','tag-helper'));if(ctx.readOnly)return tile;const tools=el('div',undefined,'asset-file-tools');tools.append(action('Edit',()=>edit(a)),...picker('Replace',null,a.id));if(!assetFolderFixedOnly(folder))tools.append(action('Copy',()=>run(()=>model.copy(a.id,folders),'Asset copied without duplicating image bytes.')));tools.append(action('Remove',()=>{if(confirm('Remove "'+a.name+'" from this library?'))run(()=>model.remove(a.id,folders),'Asset removed.')}));tile.append(tools);return tile}
  if(ctx.readOnly){section.append(el('p','Inherited artwork · open the source collection to edit.','tag-helper'));const grid=el('div',undefined,'asset-file-grid');for(const a of local)grid.append(card(a));section.append(grid);return}
  if(slots.length){const slotGrid=el('div',undefined,'asset-folder-slots');section.append(el('h4','Named slots'),slotGrid);for(const [id,label] of slots){const a=local.find(x=>x.slot===id);if(a){const tile=card(a,label);tile.dataset.slotId=id;slotGrid.append(tile)}else{const tile=el('div',undefined,'asset-folder-slot');tile.dataset.slotId=id;tile.append(el('span','+','asset-folder-slot-symbol'),el('strong',label),...picker('Add image',id));drop(tile,id);slotGrid.append(tile)}}}
  if(assetFolderFixedOnly(folder)){const legacy=local.filter(a=>a.slot===null);if(legacy.length){section.append(el('h4','Previously uploaded images'),el('p','Assign these to a named slot or move them to another folder. No new unassigned portraits can be uploaded.','tag-helper'));const grid=el('div',undefined,'asset-file-grid');for(const a of legacy)grid.append(card(a));section.append(grid)}return}
  section.append(el('h4',assetFolderInventory(folder)?'Item illustrations':slots.length?'Additional / unassigned images':'Artwork collection'));
  const zone=el('div',undefined,'asset-file-drop');zone.append(el('strong',assetFolderInventory(folder)?'Drop item illustrations here':'Drop images here'),el('small','PNG, JPG, WebP, GIF · up to 5 MB each'),...picker('Browse files'));drop(zone);section.append(zone);
  const grid=el('div',undefined,'asset-file-grid');for(const a of local.filter(a=>a.slot===null))grid.append(card(a));section.append(grid)
 }}
}
