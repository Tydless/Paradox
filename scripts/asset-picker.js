'use strict';
/* 12.4c: exact automatic slot binding and read-only library browsing. */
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
/* Resolve the exact destination, never guess from the name or another slot.
   A character ID is required for character slots; world-only contexts use a
   stable private World folder ID. Duplicate assignments fail closed. */
function assetSlotResolve(entries,folders,context){
 const c=context||{},purpose=assetPickerPurpose(c.purpose),slot=typeof c.slot==='string'?c.slot.trim().toLowerCase():'';
 if((c.characterId!=null&&!assetFolderId(c.characterId))||(c.worldFolderId!=null&&!assetFolderId(c.worldFolderId))||(!c.characterId&&!c.worldFolderId)||!purpose||!assetFolderSlots({category:'Asset',purpose}).some(x=>x[0]===slot))return {status:'invalid',asset:null,matches:[]};
 const byId=new Map(folders.map(f=>[f.id,f])),effective=new Map();
 if(c.characterId)for(const root of folders.filter(f=>f.category==='Character'&&f.characterId===c.characterId)){
  const arc=c.arc||'1',requested=c.form||'normal',form=assetFolderTransformationPurpose(purpose)?requested:'normal',version=folders.find(f=>f.versionArc===arc&&f.versionForm===form&&assetFolderContext(folders,f.id).characterFolderId===root.id);
  if(version){const result=assetFolderArtResolve(folders,version.id);if(result.source)effective.set(root.id,{arc:result.source.versionArc,form:result.source.versionForm,sourceId:result.source.id})}
  else if(arc==='1'&&form==='normal')effective.set(root.id,{arc,form,sourceId:null});
 }
 const matches=entries.filter(a=>{
  const f=byId.get(a.folderId);if(!f||a.slot!==slot||!assetFolderSlots(f).some(x=>x[0]===slot)||assetPickerPurpose(f.purpose)!==purpose)return false;
  const actual=assetFolderContext(folders,f.id);
  if(c.characterId?actual.characterId!==c.characterId:actual.characterFolderId!==null)return false;
  if(c.characterId){const target=effective.get(actual.characterFolderId),version=assetFolderVersionContext(folders,f.id),managed=assetFolderManagedForm(folders,f.id);if(!target||version.arc!==target.arc||version.form!==target.form||(managed&&managed.id!==target.sourceId))return false}
  return !c.worldFolderId||actual.worldFolderId===c.worldFolderId
 });
 return {status:matches.length===1?'bound':matches.length?'conflict':'empty',asset:matches.length===1?matches[0]:null,matches}
}
/* Additional profile artwork belongs to the normal form of the selected arc.
   Only the effective collection contributes; empty collections are authoritative.
   Uncategorized subfolders inherit their nearest Asset purpose. */
function assetProfileGalleryResolve(entries,folders,context){
 const roots=folders.filter(f=>f.category==='Character'&&f.characterId===context.characterId);
 if(!roots.length)return {status:'unlinked',assets:[]};
 if(roots.length!==1)return {status:'ambiguous',assets:[]};
 const root=roots[0],arc=context.arc||'1';
 const version=folders.find(f=>f.versionArc===arc&&f.versionForm==='normal'&&assetFolderContext(folders,f.id).characterFolderId===root.id);
 if(!version)return {status:'missing-version',assets:[]};
 const effective=assetFolderArtResolve(folders,version.id);
 if(!effective.source)return {status:effective.status,assets:[]};
 const byId=new Map(folders.map(f=>[f.id,f]));
 const assets=entries.filter(a=>{
  const folder=byId.get(a.folderId);if(!folder)return false;
  const actual=assetFolderContext(folders,folder.id);
  return !relationshipLegacySharedFolder(folders,folder.id)&&actual.characterFolderId===root.id&&assetPickerPurpose(actual.purpose)==='artwork'&&assetFolderManagedForm(folders,folder.id)?.id===effective.source.id;
 });
 return {status:'resolved',assets}
}
async function assetSlotRead(source,context,isCurrent=()=>true){
 if(!isCurrent())return {status:'cancelled',asset:null,matches:[]};
 const binding=assetSlotResolve(source.entries,source.folders,context);
 if(binding.status!=='bound')return binding;
 const blob=await source.read(binding.asset);
 if(!isCurrent())return {status:'cancelled',asset:null,matches:[]};
 if(blob.size!==binding.asset.file.size||blob.type!==binding.asset.file.type)throw Error('Image metadata changed.');
 return {...binding,blob}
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
 const folders=assetFolderRead(row.folders),entries=assetLibraryEmotionMigration(assetLibraryManifest(row.assets??'[]'),folders);folderAssetModel().restore(entries,folders);
 return {folders,entries,async read(a){
  if(!guard()||!entries.includes(a))throw Error('Account changed or invalid selection.');
  const meta=await request(filePath(a.file.remoteId));if(!guard()||meta.$id!==a.file.remoteId||!validAcl(meta)||meta.sizeOriginal!==a.file.size||meta.mimeType!==a.file.type)throw Error('Private image ownership or metadata could not be verified.');
  const response=await artworkRequest(filePath(a.file.remoteId)+'/view'),blob=await response.blob();
  if(!guard()||blob.size!==a.file.size||blob.type!==a.file.type)throw Error('Image changed or account changed.');return blob
 }}
}
function assetPickerOpen({load,isCurrent=()=>true,title='Search Asset Library',browseOnly=false}){
 return new Promise(resolve=>{
  const d=el('dialog',undefined,'asset-folder-dialog asset-picker'),heading=el('h3',title),bar=el('div',undefined,'asset-folder-toolbar'),search=el('input'),folder=el('select'),grid=el('div',undefined,'asset-file-grid asset-picker-grid'),status=el('p','Loading private library…','tag-helper'),detail=el('p','Select an image.','tag-helper'),foot=el('div',undefined,'asset-folder-toolbar asset-folder-dialog-actions'),use=action(browseOnly?'Open folder':'Use image',()=>void choose()),cancel=action('Cancel',()=>finish(null));
  let source=null,selected=null,finished=false,busy=false,generation=0,urls=new Set(),observer=null,watch=null,page=0;
  const active=()=>!finished&&d.open&&d.isConnected&&isCurrent();
  function clear(){generation++;observer?.disconnect();observer=null;for(const url of urls)URL.revokeObjectURL(url);urls.clear()}
  function finish(value){if(finished)return;finished=true;clear();watch?.disconnect();if(d.open)d.close();d.remove();resolve(value)}
  search.type='search';search.placeholder='Search images, slots or folders';search.setAttribute('aria-label','Search assets');folder.setAttribute('aria-label','Filter by folder');use.disabled=true;search.disabled=folder.disabled=true;
  const all=el('option','All folders');all.value='all';folder.append(all);bar.append(search,folder);foot.append(cancel,use);status.setAttribute('role','status');d.append(heading,el('p','Private library · Selection does not share or change the original image.','tag-helper'));
  d.append(bar,status,grid,detail,foot);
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
  async function choose(){if(!active()||!selected||busy)return;if(browseOnly){finish({assetId:selected.id,folderId:selected.folderId,slot:selected.slot});return}busy=true;use.disabled=search.disabled=folder.disabled=true;for(const b of grid.querySelectorAll('button'))b.disabled=true;const a=selected;status.textContent='Reading selected image…';try{const blob=await source.read(a);if(!active()){finish(null);return}if(blob.size!==a.file.size||blob.type!==a.file.type)throw Error('Image metadata changed.');const file=new File([blob],assetPickerFileName(a.name,blob.type),{type:blob.type});finish({assetId:a.id,file,folderId:a.folderId,slot:a.slot})}catch(e){if(active()){busy=false;search.disabled=folder.disabled=false;draw();status.textContent=e.message||'Unable to read image.'}else finish(null)}}
  search.addEventListener('input',()=>{page=0;draw()});folder.addEventListener('change',()=>{page=0;draw()});
  void (async()=>{try{source=await load();if(!active()){finish(null);return}const root=el('option','My folders (root)');root.value='';folder.append(root);for(const f of [...source.folders].sort((a,b)=>assetPickerPath(source.folders,a.id).localeCompare(assetPickerPath(source.folders,b.id)))){const opt=el('option',assetPickerPath(source.folders,f.id));opt.value=f.id;folder.append(opt)}search.disabled=folder.disabled=false;draw();search.focus()}catch(e){if(active())status.textContent=e.message||'Unable to load private library.';else finish(null)}})()
 })
}
function chooseAssetLibraryImage(options={}){
 const user=authorized?.$id;if(!user)return Promise.resolve(null);
 const view=viewVersion;return assetPickerOpen({title:options.title,browseOnly:!!options.browseOnly,load:()=>assetPickerReadOnlySource(user),isCurrent:()=>authorized?.$id===user&&authorized?.labels?.includes('paradoxcreator')&&viewVersion===view&&(!options.isCurrent||options.isCurrent())})
}

/* Read-only demonstration of the resolver. Real editors will pass their own
   profile ID automatically. No profile writes or private file permission changes. */
async function assetSlotPreview({load,isCurrent=()=>true}){
 const source=await load();if(!isCurrent())return;
 const contexts=new Map();
 for(const f of source.folders){if(!assetFolderSlots(f).length)continue;const c=assetFolderContext(source.folders,f.id);if(!c.characterId&&!c.worldFolderId||!c.characterId&&c.characterFolderId)continue;
  const purpose=assetPickerPurpose(f.purpose),key=JSON.stringify([c.characterId,c.worldFolderId,purpose]);
  if(!contexts.has(key))contexts.set(key,{characterId:c.characterId,worldFolderId:c.worldFolderId,purpose,label:assetPickerPath(source.folders,f.id)})
 }
 const d=el('dialog',undefined,'asset-folder-dialog asset-picker asset-slot-preview'),select=el('select'),buttons=el('div',undefined,'asset-folder-toolbar'),image=el('img'),info=el('p','','tag-helper'),frame=el('div',undefined,'asset-slot-preview-frame');let generation=0,url=null,closed=false,watch=null;
 function clear(){generation++;if(url)URL.revokeObjectURL(url);url=null;image.removeAttribute('src');image.alt='No bound image';image.hidden=true}
 function finish(){if(closed)return;closed=true;clear();watch?.disconnect();if(d.open)d.close();d.remove()}
 function active(){return !closed&&d.open&&d.isConnected&&isCurrent()}
 for(const [key,c] of contexts){const o=el('option',c.label);o.value=key;select.append(o)}
 async function show(slot,button){clear();const token=generation,c=contexts.get(select.value);for(const b of buttons.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));info.textContent='Loading '+slot+'…';
  try{const binding=await assetSlotRead(source,{...c,slot},()=>active()&&generation===token);if(!active()||generation!==token)return;
   if(binding.status==='bound'){url=URL.createObjectURL(binding.blob);image.src=url;image.alt=binding.asset.name;image.hidden=false;info.textContent='Automatically bound: '+binding.asset.name+' · '+assetPickerPath(source.folders,binding.asset.folderId)}
   else if(binding.status==='conflict')info.textContent='Conflicting slot assignments: '+binding.matches.map(a=>assetPickerPath(source.folders,a.folderId)+' / '+a.name).join(' · ')+'. Keep one assignment in the library.';
   else info.textContent='No image assigned to this slot. Add one in the connected folder.'
  }catch(e){if(active()&&generation===token)info.textContent=e.message||'Unable to read bound image.'}
 }
 function draw(){clear();buttons.replaceChildren();const c=contexts.get(select.value);if(!c){info.textContent='No connected named-slot folders found. Link a Character folder and add a Sprites, Emotions or Turnaround folder.';return}const slots=assetFolderSlots({category:'Asset',purpose:c.purpose});for(const [id,label] of slots){const b=action(label,()=>void show(id,b));buttons.append(b)}if(slots.length)void show(slots[0][0],buttons.firstElementChild)}
 select.addEventListener('change',draw);frame.append(image);d.append(el('h3','Automatic slot binding preview'),el('p','Switch slots to see their assigned artwork automatically. This preview never changes a profile.','tag-helper'),workspaceField('Connected folder context',select),buttons,frame,info,action('Close',finish));
 d.addEventListener('cancel',e=>{e.preventDefault();finish()});d.addEventListener('close',finish);document.body.append(d);try{d.showModal()}catch{finish();return}watch=new MutationObserver(()=>{if(!active())finish()});watch.observe(document.body,{childList:true,subtree:true});draw()
}

/* Module artwork: explicit stable manifest IDs, never persisted storage IDs.
   Only the effective character/arc/form collection may supply a binding. */
function moduleArtworkContext(row,arc,form,source){return {characterId:row?.$id,arc,form,source,linked:!!row?.$id&&!!source?.folders.some(f=>f.category==='Character'&&f.characterId===row.$id)}}
function moduleArtworkChoices(ctx,purpose,slot=null){
 if(!ctx?.linked)return [];
 const {source,characterId,arc,form}=ctx,roots=source.folders.filter(f=>f.category==='Character'&&f.characterId===characterId);
 if(roots.length!==1)return [];
 const requested=assetFolderTransformationPurpose(purpose)?form:'normal',version=source.folders.find(f=>f.versionArc===arc&&f.versionForm===requested&&assetFolderContext(source.folders,f.id).characterFolderId===roots[0].id);
 const effective=version&&assetFolderArtResolve(source.folders,version.id).source;if(!effective)return [];
 return source.entries.filter(a=>{const folder=source.folders.find(f=>f.id===a.folderId);if(!folder)return false;const c=assetFolderContext(source.folders,folder.id);return c.characterFolderId===roots[0].id&&assetPickerPurpose(c.purpose)===assetPickerPurpose(purpose)&&assetFolderManagedForm(source.folders,folder.id)?.id===effective.id&&(a.slot||null)===slot})
}
function moduleArtworkResolve(ctx,obj,key,purpose,slot=null){
 if(!ctx?.linked)return {id:obj?.[key]||null,binding:null};
 const candidates=moduleArtworkChoices(ctx,purpose,slot),asset=slot?(candidates.length===1?candidates[0]:null):candidates.find(a=>a.id===obj?.[key+'Asset']);
 return asset?{id:asset.file.remoteId,binding:{source:ctx.source,asset}}:{id:null,binding:null}
}
function moduleArtworkSelect(ctx,obj,key,purpose,change){
 const select=el('select');select.setAttribute('aria-label','Select library illustration');const none=el('option','No illustration');none.value='';select.append(none);
 const choices=moduleArtworkChoices(ctx,purpose);
 for(const a of choices){const option=el('option',a.name+' · '+assetPickerPath(ctx.source.folders,a.folderId));option.value=a.id;select.append(option)}
 const current=obj[key+'Asset'];if(current&&!choices.some(a=>a.id===current)){const missing=el('option','Assigned asset unavailable');missing.value=current;missing.disabled=true;select.append(missing)}
 select.value=current||'';select.addEventListener('change',()=>{obj[key+'Asset']=select.value||null;change()});
 return select
}
function moduleArtworkProjection(row,ctx){
 if(!ctx?.linked)return row;
 const bindings={},result={...row};
 function apply(obj,key,purpose,slot=null,context=ctx){const r=moduleArtworkResolve(context,obj,key,purpose,slot);obj[key]=r.id;if(r.binding)bindings[r.id]=r.binding}
 if(row.inventory){const inv=readInventory(row.inventory);apply(inv.bag,'closedImageId','Inventory items','bag-closed');apply(inv.bag,'openImageId','Inventory items','bag-open');for(const item of inv.items)apply(item,'imageId','Inventory items');result.inventory=inv}
 const abilities=readAbilities(row.abilityEntries);for(const a of abilities){const c=row.moduleAbilityForm==='normal'?{...ctx,form:'normal'}:ctx;apply(a,'iconId','Ability artwork',null,c);apply(a,'imageId','Ability artwork',null,c)}result.abilityEntries=abilities;
 const blocks=readBackstoryBlocks(row.backstoryBlocks);for(const b of blocks){apply(b,'imageId','Backstory artwork');apply(b,'backgroundId','Backstory artwork')}result.backstoryBlocks=blocks;
 if(!row.moduleEmotionEmpty)apply(result,'emotionSheetId','Emotion sheets','sheet');else result.emotionSheetId=null;
 result.moduleArtworkBindings=bindings;return result
}

/* Existing Shared Artwork templates used generic Artwork. Recognize only that
   specific old template under a Relationships container, not arbitrary names. */
function relationshipLegacySharedFolder(folders,id){
 const seen=new Set();let f=folders.find(x=>x.id===id);
 while(f&&!seen.has(f.id)){seen.add(f.id);if(f.category==='Character'||f.category==='World')return false;
  const parent=folders.find(x=>x.id===f.parentId);
  if(f.category==='Asset'&&assetPickerPurpose(f.purpose)==='artwork'&&f.name.trim().toLowerCase()==='shared artwork'&&parent?.category==='Asset'&&assetPickerPurpose(parent.purpose)==='relationships')return true;
  f=parent
 }return false
}
function relationshipPairArtContext(a,b,arc,source,purpose){
 const contexts=[a,b].filter(Boolean).map(row=>moduleArtworkContext(row,arc,'normal',source));
 const linked=contexts.some(c=>c.linked),folders=[];
 for(const ctx of contexts.filter(c=>c.linked)){
  const roots=source.folders.filter(f=>f.category==='Character'&&f.characterId===ctx.characterId);if(roots.length!==1)continue;
  const version=source.folders.find(f=>f.versionArc===arc&&f.versionForm==='normal'&&assetFolderContext(source.folders,f.id).characterFolderId===roots[0].id);
  const effective=version&&assetFolderArtResolve(source.folders,version.id).source;if(!effective)continue;
  for(const f of source.folders){const actual=assetFolderContext(source.folders,f.id);if(actual.characterFolderId!==roots[0].id||assetFolderManagedForm(source.folders,f.id)?.id!==effective.id)continue;
   if(f.category==='Asset'&&(assetPickerPurpose(f.purpose)===assetPickerPurpose(purpose)||(purpose==='Relationship shared artwork'&&relationshipLegacySharedFolder(source.folders,f.id))))folders.push(f)
  }
 }
 return {linked,source,folders,purpose}
}
function relationshipPairArtChoices(ctx,folderId=null){
 if(!ctx?.linked)return [];
 const allowed=new Set(ctx.folders.map(f=>f.id));if(folderId&&!allowed.has(folderId))return [];
 return ctx.source.entries.filter(a=>{if(a.slot)return false;const c=assetFolderContext(ctx.source.folders,a.folderId);let f=ctx.source.folders.find(f=>f.id===a.folderId);const seen=new Set();while(f&&!seen.has(f.id)){seen.add(f.id);if(allowed.has(f.id))return !folderId||f.id===folderId;if(f.category==='Asset'||f.category==='Character'||f.category==='World')return false;f=ctx.source.folders.find(x=>x.id===f.parentId)}return false})
}
function relationshipPairArtResolve(ctx,obj,key,folderId=null){
 if(!ctx?.linked)return {id:obj?.[key]||null,binding:null};
 const asset=relationshipPairArtChoices(ctx,folderId).find(a=>a.id===obj?.[key+'Asset']);
 return asset?{id:asset.file.remoteId,binding:{source:ctx.source,asset}}:{id:null,binding:null}
}
function relationshipPairArtSelect(ctx,obj,key,change,folderId=null){
 const select=el('select');select.setAttribute('aria-label','Select relationship artwork');const none=el('option','No illustration');none.value='';select.append(none);
 const choices=relationshipPairArtChoices(ctx,folderId);
 for(const a of choices){const option=el('option',a.name+' · '+assetPickerPath(ctx.source.folders,a.folderId));option.value=a.id;select.append(option)}
 const current=obj[key+'Asset'];if(current&&!choices.some(a=>a.id===current)){const missing=el('option','Assigned asset unavailable');missing.value=current;missing.disabled=true;select.append(missing)}
 select.value=current||'';select.addEventListener('change',()=>{obj[key+'Asset']=select.value||null;change()});return select
}
function relationshipPairGallery(shared,ctx){
 if(!shared)return [];
 if(!ctx?.linked)return shared.artwork||[];
 if(!shared.sharedFolderId)return [];
 return relationshipPairArtChoices(ctx,shared.sharedFolderId).map(asset=>({id:asset.id,fileId:asset.file.remoteId,title:asset.name,privateBinding:{source:ctx.source,asset}}))
}
function relationshipPairTimelineProjection(shared,ctx){
 if(!shared||!ctx?.linked)return shared;
 const bindings={},timeline=readBackstoryBlocks(shared.timeline);
 for(const b of timeline)for(const key of ['imageId','backgroundId']){const r=relationshipPairArtResolve(ctx,b,key);b[key]=r.id;if(r.binding)bindings[r.id]=r.binding}
 return {...shared,timeline,moduleArtworkBindings:bindings}
}

/* 12.5b: legacy data remains readable, but new character artwork must enter
   through the owner-only folder library. No implicit migration or fallback upload. */
function characterArtworkEditorNotice(ctx){
 return ctx?.loading?'Loading artwork…':!ctx?.source?'Private library unavailable. Reopen Manage Folders or the editor to retry. Existing saved artwork is retained.':'Connect this character to a folder in My Asset Library, then reopen Manage Folders. Existing saved artwork is retained.'
}
function characterArtworkRequireNoUploads(uploads){
 if(uploads?.size)throw Error('Direct character artwork uploads are retired. Assign images through Manage Folders; no changes were saved.')
}
