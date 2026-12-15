'use strict';
/* 12.2f — enabled after 12.2e owner, cross-account and guest security tests.
   Server-side bucket and row permissions remain the security boundary. */
const assetLibraryStorageEnabled=true;
function assetLibraryManifest(raw){
 const list=typeof raw==='string'?JSON.parse(raw):raw;
 if(!Array.isArray(list)||list.length>folderAssetCountLimit)throw Error('Invalid asset manifest.');
 const files=new Map();
 return list.map(a=>{
  if(!a||!assetFolderId(a.id)||!assetFolderId(a.fileId)||!(a.folderId===null||assetFolderId(a.folderId))||!(a.slot===null||typeof a.slot==='string')||!folderAssetTypes.has(a.type)||!Number.isInteger(a.size)||a.size<=0||a.size>folderAssetMaxBytes||!Number.isInteger(a.width)||!Number.isInteger(a.height)||a.width<1||a.height<1||a.width*a.height>40000000)throw Error('Invalid saved asset.');
  let file=files.get(a.fileId);if(file&&(file.type!==a.type||file.size!==a.size))throw Error('Conflicting file metadata.');
  if(!file){file=Object.freeze({remoteId:a.fileId,type:a.type,size:a.size});files.set(a.fileId,file)}
  return {id:a.id,name:folderAssetName(a.name),folderId:a.folderId,slot:a.slot,width:a.width,height:a.height,file}
 })
}
/* Legacy one-slot portrait becomes unassigned, never a guessed emotion.
   Keep the same manifest ID, file object and bytes. */
function assetLibraryEmotionMigration(entries,folders){
 const emotionFolders=new Set(folders.filter(f=>f.category==='Asset'&&f.purpose.trim().toLowerCase()==='relationship emotion portraits').map(f=>f.id));
 return entries.map(a=>emotionFolders.has(a.folderId)&&a.slot==='portrait'?{...a,slot:null}:a)
}
function assetLibrarySerialize(entries,ids){
 return JSON.stringify(entries.map(a=>({id:a.id,name:a.name,folderId:a.folderId,slot:a.slot,width:a.width,height:a.height,fileId:a.file.remoteId||ids.get(a.file),type:a.file.type,size:a.file.size})))
}
function assetLibraryStore(user,api={request:(...args)=>request(...args),file:(...args)=>artworkRequest(...args),guard:()=>authorized?.$id===user&&authorized?.labels?.includes('paradoxcreator'),ready:()=>assetLibraryStorageEnabled,id:()=>crypto.randomUUID()}){
 const assetLibraryBucket=artworkPath;
 const base=workspaceBase+'asset_folders/rows',path=base+'/'+encodeURIComponent(user),permissions=['read','update','delete'].map(p=>p+'("user:'+user+'")');
 let row=null,entries=[],stale=true;
 function guard(){if(!api.guard())throw Error('Account changed or creator access missing.');if(api.ready?.()===false)throw Error('Private online asset storage is not enabled yet. Complete the 12.2c security cutover first.')}
 function readRow(r){
  if(!r||r.$id!==user||!Object.hasOwn(r,'assets')||!Array.isArray(r.$permissions)||r.$permissions.length!==permissions.length||!permissions.every(p=>r.$permissions.includes(p)))throw Error('Private asset table is not configured correctly. See the 12.2c setup guide.');
  const folders=assetFolderRead(r.folders),items=assetLibraryEmotionMigration(assetLibraryManifest(r.assets??'[]'),folders);folderAssetModel().restore(items,folders);return {folders,items}
 }
 function adopt(r){const value=readRow(r);row=r;entries=value.items;stale=false;return value.folders}
 async function fresh(){guard();if(stale||!row)throw Error('Refresh the library before making changes.');const r=await api.request(path);guard();readRow(r);if(r.$updatedAt!==row.$updatedAt||r.folders!==row.folders||r.assets!==row.assets){stale=true;throw Error('Library changed in another tab. Refresh before editing.')}return r}
 async function patch(data){await fresh();try{const next=await api.request(path,'PATCH',{data});guard();return adopt(next)}catch(e){stale=true;throw Error('Save could not be confirmed. Refresh the library before retrying. '+(e.message||''))}}
 return {entries:()=>entries.map(a=>({...a})),
 async load(){guard();stale=true;let r;try{r=await api.request(path)}catch(e){if(e.status!==404)throw e;guard();try{r=await api.request(base,'POST',{rowId:user,data:{folders:'[]',assets:'[]'},permissions})}catch(err){if(err.status!==409)throw err;r=await api.request(path)}}guard();return adopt(r)},
 async save(folders){const valid=assetFolderRead(folders);folderAssetModel().restore(entries,valid);const json=JSON.stringify(valid);if(new TextEncoder().encode(json).length>250000)throw Error('Folder metadata limit exceeded.');return patch({folders:json})},
 async saveStructure(folders,next){const valid=assetFolderRead(folders);folderAssetModel().restore(next,valid);if(next.some(a=>!entries.some(e=>e.id===a.id&&e.file===a.file&&e.folderId===a.folderId&&e.slot===a.slot)))throw Error('Only existing artwork assignments may be retained.');const json=JSON.stringify(valid),manifest=assetLibrarySerialize(next,new Map());if(new TextEncoder().encode(json).length>250000||new TextEncoder().encode(manifest).length>250000)throw Error('Library metadata limit exceeded.');return patch({folders:json,assets:manifest})},
 async saveAssets(next,folders){await fresh();folderAssetModel().restore(next,folders);const ids=new Map();let uploaded=0;
  try{
   for(const a of next){const f=a.file;if(f.remoteId||ids.has(f))continue;guard();if(!(f instanceof Blob))throw Error('Missing local image bytes.');const fileId=api.id(),data=new FormData();data.append('fileId',fileId);data.append('file',f,f.name||'image');for(const p of permissions)data.append('permissions[]',p);const response=await api.file(assetLibraryBucket,'POST',data);const saved=await response.json();guard();if(saved.$id!==fileId||saved.sizeOriginal!==f.size||saved.mimeType!==f.type||saved.chunksUploaded!==saved.chunksTotal||!Array.isArray(saved.$permissions)||saved.$permissions.length!==permissions.length||!permissions.every(p=>saved.$permissions.includes(p)))throw Error('Uploaded file metadata or permissions did not match.');ids.set(f,fileId);uploaded++}
   const json=assetLibrarySerialize(next,ids);if(new TextEncoder().encode(json).length>250000)throw Error('Asset metadata limit exceeded.');await patch({assets:json});return entries.map(a=>({...a}))
  }catch(e){stale=true;throw Error((e.message||'Asset save failed.')+(uploaded?' Uploaded files may remain privately stored until cleanup.':'')+' Refresh before retrying.')}
 },
 async readImage(file){guard();if(!assetFolderId(file.remoteId))throw Error('Invalid file reference.');const response=await api.file(assetLibraryBucket+'/'+encodeURIComponent(file.remoteId)+'/view');const blob=await response.blob();guard();if(blob.type!==file.type||blob.size!==file.size)throw Error('Unexpected image response.');return blob}
 }
}
