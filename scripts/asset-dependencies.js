'use strict';
/* 12.6 — read-only dependency index. Never grants access or deletes bytes.
   Stored references, potential automatic connections and shared bytes are distinct. */
const assetDependencyFileKeys=new Set(['portraitId','fullBodyId','sideViewId','rightSideViewId','backViewId','showcaseImage','emotionSheetId','closedImageId','openImageId','imageId','iconId','backgroundId','fileId','artId','reactionId','reactionBackgroundId','frameId','coverImageId','coverId','paradoxAvatarId','avatarId']);
const assetDependencyAssetKeys=new Set(['imageIdAsset','iconIdAsset','backgroundIdAsset','reactionBackgroundIdAsset','frameChoice']);
/* Keep raw paths as internal identity keys, but show human-readable context. */
function assetDependencyDisplayLocation(label,path,record,records){
 const parts=[label.replace(/ \[[^\]]+\]$/,'')],arcIndex=path.indexOf('arcs'),arcOverview=path.indexOf('relationshipArcOverviews'),arcPairs=path.indexOf('relationshipArcPairs'),arcKey=arcIndex>=0?path[arcIndex+1]:arcOverview>=0?path[arcOverview+1]:arcPairs>=0?path[arcPairs+1]:null;
 if(arcKey)parts.push('Arc '+({1:'I',2:'II',3:'III',4:'IV'}[arcKey]||arcKey));
 const getAt=n=>path.slice(0,n+1).reduce((v,k)=>v?.[k],record);
 const formIndex=path.indexOf('forms');if(formIndex>=0){const f=getAt(formIndex+1);parts.push(f?.name||'Transformation '+(Number(path[formIndex+1])+1))}
 const pairIndex=path.findIndex(k=>['relationshipPairs','relationshipArcPairs'].includes(k));
 const entryIndex=path.indexOf('entries'),pair=pairIndex>=0?getAt(pairIndex+(path[pairIndex]==='relationshipArcPairs'?2:1)):entryIndex>=0?getAt(entryIndex+1):null;
 if(pair?.targetId){const target=records.get(pair.targetId);parts.push('Relationship with '+(target?.name||'another character'))}
 const key=path.at(-1),has=k=>path.includes(k);
 if(key==='sharedFolderId')parts.push('Shared Relationship Artwork');
 else if(has('timeline'))parts.push('Relationship Timeline');
 else if(has('inventory'))parts.push('Inventory');
 else if(has('abilityEntries'))parts.push('Abilities');
 else if(has('backstoryBlocks'))parts.push('Backstory');
 else if(has('relationshipOverview')||has('relationshipArcOverviews')||pairIndex>=0)parts.push('Relationships');
 else if(has('profileArtwork'))parts.push('Artwork Gallery');
 const names={portraitId:'Portrait',fullBodyId:'Full-body illustration',sideViewId:'Left-side view',rightSideViewId:'Right-side view',backViewId:'Back view',showcaseImage:'Showcase',emotionSheetId:'Emotion Sheet',closedImageId:'Closed bag',openImageId:'Open bag',imageId:'Illustration',imageIdAsset:'Illustration',iconId:'Icon',iconIdAsset:'Icon',backgroundId:'Background',backgroundIdAsset:'Background',reactionBackgroundId:'Reaction background',reactionBackgroundIdAsset:'Reaction background',frameChoice:'Portrait frame',frameId:'Portrait frame',artId:'Reaction artwork',reactionId:'Reaction artwork',fileId:'Artwork file',coverId:'Cover',coverImageId:'Cover',avatarId:'Avatar',paradoxAvatarId:'Avatar'};
 const parent=getAt(path.length-2);if(parent?.name||parent?.title)parts.push(String(parent.name||parent.title).slice(0,150));
 if(key!=='sharedFolderId')parts.push(names[key]||'Saved artwork reference');
 return parts.join(' · ')
}
function assetDependencyIndex({folders=[],entries=[],characters=[],extra=[],issues=[],readVersions=null}={}){
 const byAsset=new Map(entries.map(a=>[a.id,[]])),byFile=new Map(),legacy=new Map(),folderRefs=new Map(),warnings=[...issues],folderMap=new Map(folders.map(f=>[f.id,f])),recordMap=new Map(characters.map(r=>[r.$id,r]));
 const dedupe=new Set(),fileOwners=new Map();
 for(const a of entries){const file=a.file?.remoteId;if(file){if(!fileOwners.has(file))fileOwners.set(file,[]);fileOwners.get(file).push(a.id)}}
 function add(id,kind,label,key){if(!byAsset.has(id))return;const token=JSON.stringify([id,kind,key]);if(dedupe.has(token))return;dedupe.add(token);byAsset.get(id).push({kind,label,key})}
 function ref(map,id,label){if(!map.has(id))map.set(id,new Set());map.get(id).add(label)}
 function walk(value,label,path=[],depth=0,record=value){
  if(depth>40){warnings.push(label+': nested data exceeds scan depth');return}
  if(!value||typeof value!=='object')return;
  for(const [key,v] of Object.entries(value)){
   if(key.startsWith('$'))continue;
   const next=[...path,key],location=label+' · '+next.join('.'),display=assetDependencyDisplayLocation(label,next,record,recordMap);
   if(typeof v==='string'&&typeof prtAssetRefs==='function'&&v.startsWith(prtPrefix)){try{for(const id of prtAssetRefs(v))add(id,'saved',display+' · Inline illustration',location+'/'+id)}catch{warnings.push(label+': formatted artwork references could not be scanned')}}
   if(typeof v==='string'&&v&&assetFolderId(v)){
    if(assetDependencyAssetKeys.has(key)||byAsset.has(v)&&!assetDependencyFileKeys.has(key)&&key!=='sharedFolderId'&&key!=='id'&&key!=='targetId'){if(v!=='default')add(v,assetDependencyAssetKeys.has(key)?'saved':'possible',display,location)}
    if(assetDependencyFileKeys.has(key)){
     ref(byFile,v,location);ref(legacy,v,location);
     for(const id of fileOwners.get(v)||[])add(id,'legacy',display,location)
    }else if(fileOwners.has(v)&&key!=='id'&&key!=='targetId'&&!assetDependencyAssetKeys.has(key)&&key!=='sharedFolderId'){
     for(const id of fileOwners.get(v))add(id,'possible',display,location)
    }
    if(key==='sharedFolderId'){ref(folderRefs,v,location);if(folderMap.has(v))for(const a of entries){let f=folderMap.get(a.folderId),seen=new Set();while(f&&!seen.has(f.id)){seen.add(f.id);if(f.id===v){add(a.id,'collection',display,location);break}f=folderMap.get(f.parentId)}}}
   }
   if(v&&typeof v==='object')walk(v,label,next,depth+1,record);
  }
 }
 for(const r of characters){
  const label=String(r.name||'Unnamed character')+' ['+r.$id+']';
  const {characterVersions,...root}=r;walk(root,label);
  if(characterVersions!=null&&characterVersions!==''){
   try{const raw=typeof characterVersions==='string'?JSON.parse(characterVersions):characterVersions;if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('invalid');walk(raw,label,['characterVersions'],0,{characterVersions:raw});if(readVersions&&readVersions(r)?.invalid)warnings.push(label+': version data invalid; raw references retained')}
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
 return paradoxConfirm(verb+'?',{title:verb.startsWith('Remove')?'Remove artwork?':'Artwork connection warning',confirmLabel:verb.startsWith('Remove')?'Remove':'Continue',danger:true,details:lines,note:total+' known or potential use(s) across '+unique.length+' assignment(s). '+(copies?'Other assignments share some file bytes. ':'')+(index.issues.length?'Scan incomplete: '+index.issues.length+' issue(s). ':'')+'Saved snapshot only; other creators and unsaved drafts may have additional references. Original file bytes will not be deleted.'})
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
