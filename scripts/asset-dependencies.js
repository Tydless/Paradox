'use strict';
/* 12.6 — read-only dependency index. Never grants access or deletes bytes.
   Stored references, potential automatic connections and shared bytes are distinct. */
const assetDependencyFileKeys=new Set(['portraitId','fullBodyId','sideViewId','rightSideViewId','backViewId','showcaseImage','emotionSheetId','closedImageId','openImageId','imageId','iconId','backgroundId','fileId','artId','reactionId','reactionBackgroundId','frameId','coverImageId','coverId','paradoxAvatarId','avatarId']);
const assetDependencyAssetKeys=new Set(['imageIdAsset','iconIdAsset','backgroundIdAsset','reactionBackgroundIdAsset','frameChoice']);
function assetDependencyIndex({folders=[],entries=[],characters=[],extra=[],issues=[],readVersions=null}={}){
 const byAsset=new Map(entries.map(a=>[a.id,[]])),byFile=new Map(),legacy=new Map(),folderRefs=new Map(),warnings=[...issues],folderMap=new Map(folders.map(f=>[f.id,f])),recordMap=new Map(characters.map(r=>[r.$id,r]));
 const dedupe=new Set(),fileOwners=new Map();
 for(const a of entries){const file=a.file?.remoteId;if(file){if(!fileOwners.has(file))fileOwners.set(file,[]);fileOwners.get(file).push(a.id)}}
 function add(id,kind,label,key){if(!byAsset.has(id))return;const token=JSON.stringify([id,kind,key]);if(dedupe.has(token))return;dedupe.add(token);byAsset.get(id).push({kind,label,key})}
 function ref(map,id,label){if(!map.has(id))map.set(id,new Set());map.get(id).add(label)}
 function walk(value,label,path=[],depth=0){
  if(depth>40){warnings.push(label+': nested data exceeds scan depth');return}
  if(!value||typeof value!=='object')return;
  for(const [key,v] of Object.entries(value)){
   if(key.startsWith('$'))continue;
   const next=[...path,key],location=label+' · '+next.join('.');
   if(typeof v==='string'&&v&&assetFolderId(v)){
    if(assetDependencyAssetKeys.has(key)||byAsset.has(v)&&!assetDependencyFileKeys.has(key)&&key!=='sharedFolderId'&&key!=='id'&&key!=='targetId'){if(v!=='default')add(v,assetDependencyAssetKeys.has(key)?'saved':'possible',location,location)}
    if(assetDependencyFileKeys.has(key)){
     ref(byFile,v,location);ref(legacy,v,location);
     for(const id of fileOwners.get(v)||[])add(id,'legacy',location,location)
    }else if(fileOwners.has(v)&&key!=='id'&&key!=='targetId'&&!assetDependencyAssetKeys.has(key)&&key!=='sharedFolderId'){
     for(const id of fileOwners.get(v))add(id,'possible',location,location)
    }
    if(key==='sharedFolderId'){ref(folderRefs,v,location);if(folderMap.has(v))for(const a of entries){let f=folderMap.get(a.folderId),seen=new Set();while(f&&!seen.has(f.id)){seen.add(f.id);if(f.id===v){add(a.id,'collection',location,location);break}f=folderMap.get(f.parentId)}}}
   }
   if(v&&typeof v==='object')walk(v,label,next,depth+1);
  }
 }
 for(const r of characters){
  const label=String(r.name||'Unnamed character')+' ['+r.$id+']';
  const {characterVersions,...root}=r;walk(root,label);
  if(characterVersions!=null&&characterVersions!==''){
   try{const raw=typeof characterVersions==='string'?JSON.parse(characterVersions):characterVersions;if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('invalid');walk(raw,label,['characterVersions']);if(readVersions&&readVersions(r)?.invalid)warnings.push(label+': version data invalid; raw references retained')}
   catch{warnings.push(label+': version JSON could not be fully scanned')}
  }
 }
 for(const group of extra)for(const r of group.rows||[])walk(r,group.label+' · '+String(r.name||r.title||r.$id||'record'));
 for(const f of folders.filter(f=>f.category==='Character'&&f.characterId&&!recordMap.has(f.characterId)))warnings.push('Linked character '+f.characterId+' is absent from the scanned catalog');
 for(const [id,refs] of folderRefs)if(!folderMap.has(id))warnings.push('A saved shared folder is not in this private library ('+id+'); it may belong to another creator or be unavailable.');
 const versionsBySource=new Map();
 for(const f of folders.filter(f=>f.versionForm)){
  const r=assetFolderArtResolve(folders,f.id);
  if(!r.source){if(!f.versionInactive)warnings.push('Artwork inheritance unresolved: '+assetFolderArtLabel(f));continue}
  if(!versionsBySource.has(r.source.id))versionsBySource.set(r.source.id,[]);versionsBySource.get(r.source.id).push(f)
 }
 for(const a of entries){
  const folder=folderMap.get(a.folderId),context=assetFolderContext(folders,a.folderId),managed=assetFolderManagedForm(folders,a.folderId),purpose=assetPickerPurpose(context.purpose);
  const automaticSlot=!!a.slot&&assetFolderSlots(folder).some(s=>s[0]===a.slot);
  const gallery=purpose==='artwork'&&!relationshipLegacySharedFolder(folders,a.folderId);
  if(context.characterId&&(automaticSlot||gallery)){
   const name=String(recordMap.get(context.characterId)?.name||context.characterId),slotLabel=automaticSlot?(assetFolderSlots(folder).find(s=>s[0]===a.slot)?.[1]||a.slot):'Artwork gallery';
   const versions=managed?(versionsBySource.get(managed.id)||[]):[];
   for(const f of versions){
    if(f.versionForm!=='normal'&&!assetFolderTransformationPurpose(purpose))continue;
    add(a.id,'automatic',name+' · '+assetFolderArtLabel(f)+' · '+slotLabel+(f.id!==managed.id?' (inherited)':'')+' — potential automatic use',context.characterId+'/'+f.id+'/'+purpose+'/'+slotLabel)
   }
   if(!versions.length)add(a.id,'possible',name+' · '+slotLabel+' — assigned slot/collection; version not resolved',a.folderId+'/'+a.slot)
  }else if(automaticSlot)add(a.id,'possible',(folder?.name||'Folder')+' · '+a.slot+' — assigned named slot',a.folderId+'/'+a.slot);
  if(purpose==='relationship shared artwork'||relationshipLegacySharedFolder(folders,a.folderId))add(a.id,'possible','Shared Artwork collection — may be selected by a relationship',a.folderId+'/shared');
 }
 const uniqueWarnings=[...new Set(warnings)];
 function usage(id){const a=entries.find(x=>x.id===id),refs=byAsset.get(id)||[],copies=(fileOwners.get(a?.file?.remoteId)||[]).filter(x=>x!==id);return {refs,copies,status:refs.length?'referenced':copies.length?'shared-bytes':uniqueWarnings.length?'unknown':'no-known-reference'}}
 return {usage,byFile,legacy,folderRefs,issues:uniqueWarnings,characterCount:characters.length,entries,limitations:['Only saved records visible to this account and its private manifest are scanned.','Other creators’ private libraries, unavailable records, unsaved editor drafts, and storage-only files are not included.','Named slots and galleries are potential bindings, not proof that an image is currently displayed.','No result authorizes permanent file deletion.']};
}
async function assetDependencyExtraSources(){
 const jobs=[['Plot',typeof listPlotRows==='function'?()=>listPlotRows():null],['Storytelling',typeof listStoryEntries==='function'?()=>listStoryEntries():null],['Visible creator avatars',typeof workspaceAll==='function'?()=>workspaceAll('creators',1000):null]],extra=[],issues=[];
 await Promise.all(jobs.map(async ([label,load])=>{if(!load){issues.push(label+' not available in this preview');return}try{extra.push({label,rows:await load()})}catch{issues.push(label+' records unavailable')}}));
 if(typeof authorized!=='undefined'&&authorized)extra.push({label:'Current creator avatar',rows:[{paradoxAvatarId:authorized.prefs?.paradoxAvatarId}]});else issues.push('Creator avatar not available in this preview');
 if(typeof assetShareDependencySources==='function'&&typeof authorized!=='undefined'&&authorized){try{const shared=await assetShareDependencySources(authorized.$id);extra.push({label:'Published artwork',rows:shared.rows});if(shared.invalid)issues.push('Some publication records could not be verified')}catch{issues.push('Artwork publication records unavailable')}}
 return {extra,issues}
}
function assetDependencyLabel(info){return info.refs.length?info.refs.length+' known / potential use(s)':info.copies.length?'File shared by other assignments':info.status==='unknown'?'Usage not fully verified':'No known use in scanned records'}
function assetDependencyConfirm(index,ids,verb,extra=[]){
 const unique=[...new Set(ids)],lines=[];let total=0,copies=0;
 for(const id of unique){const info=index.usage(id),name=index.entries.find(a=>a.id===id)?.name||id;total+=info.refs.length;copies+=info.copies.length;for(const r of info.refs.slice(0,4))if(lines.length<10)lines.push(name+': '+r.label)}
 for(const note of extra)if(lines.length<10)lines.push(note);
 return confirm(verb+'?\n\n'+total+' known or potential use(s) across '+unique.length+' assignment(s).'+(copies?' Other assignments share some file bytes.':'')+(lines.length?'\n'+lines.join('\n'):'')+(index.issues.length?'\nScan incomplete: '+index.issues.length+' issue(s).':'')+'\n\nSaved snapshot only; other creators and unsaved drafts may have additional references. Original file bytes will not be deleted. Continue?')
}
function assetDependencyShow(host,index,ids=null,title='Artwork usage report'){
 const d=el('dialog',undefined,'asset-folder-dialog asset-dependency-dialog'),body=el('div',undefined,'asset-dependency-content'),selected=ids?new Set(ids):null,items=index.entries.filter(a=>!selected||selected.has(a.id));
 d.setAttribute('aria-label',title);d.append(el('h3',title),el('p',index.characterCount+' visible saved character record(s) scanned. This is not a storage inventory.','tag-helper'));
 const counts={referenced:0,'shared-bytes':0,unknown:0,'no-known-reference':0};for(const a of items)counts[index.usage(a.id).status]++;
 d.append(el('p',counts.referenced+' with known/potential usage · '+counts['shared-bytes']+' shared bytes only · '+counts.unknown+' unknown · '+counts['no-known-reference']+' no known use'));
 if(!selected)d.append(el('p',index.legacy.size+' distinct saved raw file ID(s) detected in scanned records. These are protected references, not deletion candidates.','tag-helper'));
 for(const a of items){const info=index.usage(a.id),detail=el('details');detail.append(el('summary',a.name+' — '+assetDependencyLabel(info)));if(info.copies.length)detail.append(el('p','Shares original bytes with '+info.copies.length+' other assignment(s).'));for(const r of info.refs)detail.append(el('p',({saved:'Saved assignment',legacy:'Saved file ID',collection:'Shared folder link',automatic:'Automatic binding',possible:'Potential use'})[r.kind]+': '+r.label));if(!info.refs.length)detail.append(el('p','No matching saved or automatic reference found in this scan. This does not establish that the file is unused.'));body.append(detail);if(items.length===1)detail.open=true}
 if(!items.length)body.append(el('p','No artwork assignments in this view.'));
 if(index.issues.length){const issues=el('details');issues.append(el('summary','Scan issues ('+index.issues.length+')'));for(const note of index.issues)issues.append(el('p',note));body.append(issues)}
 for(const note of index.limitations)body.append(el('p',note,'tag-helper'));
 d.append(body,action('Close',()=>d.close()));host.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal()
}
