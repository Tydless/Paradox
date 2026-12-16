'use strict';
/* Server-only permission bridge. JWT authenticates caller; ephemeral Function
   key is never accepted from input or returned. Lock rows serialize operations. */
const {createHash}=require('node:crypto');
const db='/tablesdb/6b0d445d000f2de8cecf/tables/';
const publications=db+'asset_publications/rows',privateRows=db+'asset_folders/rows',characters=db+'6b0d44aa00311c9c5996/rows',files='/storage/buckets/6b0d4807002ca14de681/files';
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9._-]{1,36}$/.test(v);
const ownerAcl=u=>['read','update','delete'].map(p=>p+'("user:'+u+'")');
const sharedAcl=(u,r)=>[...ownerAcl(u),'read("user:'+r+'")'];
const acl=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===b.length&&b.every(p=>a.includes(p));
const fail=(message,status=400)=>{throw Object.assign(Error(message),{status})};
const path=(base,key)=>base+'/'+encodeURIComponent(key);
function validateRow(row,user){
 if(!row||!id(row.$id)||row.ownerId!==user||!id(row.characterId)||!id(row.recipientId)||row.recipientId===user||!['staging','active','revoking','revoked'].includes(row.state))fail('Publication owner or state invalid',403);
 if(!acl(row.$permissions,row.state==='active'?sharedAcl(user,row.recipientId):ownerAcl(user)))fail('Publication ACL invalid',403);
 let assets,folders;try{assets=JSON.parse(row.assets);folders=JSON.parse(row.folders)}catch{fail('Invalid snapshot metadata')}
 if(!Array.isArray(assets)||!assets.length||assets.length>500||!Array.isArray(folders)||folders.length>500)fail('Invalid snapshot size');
 const map=new Map(folders.map(f=>[f.id,f])),roots=folders.filter(f=>f.category==='Character'&&f.characterId===row.characterId&&f.parentId===null);
 if(map.size!==folders.length||roots.length!==1||!id(roots[0].id))fail('Invalid character folder scope');
 for(const f of folders){let cursor=f,seen=new Set();while(cursor&&cursor.id!==roots[0].id){if(!id(cursor.id)||seen.has(cursor.id)||cursor.category==='Character'||cursor.category==='World'||seen.size>=20)fail('Invalid folder scope');seen.add(cursor.id);cursor=map.get(cursor.parentId)}if(!cursor)fail('Outside selected character scope')}
 const unique=new Map(),assignments=new Set();
 for(const a of assets){if(!id(a.id)||assignments.has(a.id)||!id(a.fileId)||!map.has(a.folderId)||!['image/png','image/jpeg','image/webp','image/gif'].includes(a.type)||!Number.isInteger(a.size)||a.size<1||a.size>5242880)fail('Invalid copy metadata');assignments.add(a.id);const prior=unique.get(a.fileId);if(prior&&(prior.size!==a.size||prior.type!==a.type))fail('Conflicting copy metadata');unique.set(a.fileId,a)}
 return [...unique.values()]
}
async function operate(api,user,operation,publicationId){
 if(!id(user)||!id(publicationId)||!['activate','revoke'].includes(operation))fail('Invalid operation');
 const rowPath=path(publications,publicationId),lockId='lock_'+createHash('sha256').update(publicationId).digest('hex').slice(0,30),lockPath=path(publications,lockId);
 let row=await api(rowPath);validateRow(row,user);
 try{await api(publications,'POST',{rowId:lockId,data:{ownerId:user,characterId:row.characterId,recipientId:row.recipientId,state:'lock',folders:'[]',assets:'[]'},permissions:[]})}catch(e){if(e.status===409)fail('Another operation is running or recovery is required',409);throw e}
 try{
  row=await api(rowPath);const assets=validateRow(row,user),recipient=row.recipientId,own=ownerAcl(user),shared=sharedAcl(user,recipient);
  if(operation==='activate'&&row.state==='active'||operation==='revoke'&&row.state==='revoked')return;
  if(operation==='activate'&&row.state!=='staging')fail('Only staged publications can activate',409);
  if(operation==='activate'){
   const [record,peer,library]=await Promise.all([api(path(characters,row.characterId)),api('/users/'+encodeURIComponent(recipient)),api(path(privateRows,user))]);
   if(record.createdById!==user||peer.$id!==recipient||peer.status!==true||!peer.labels?.includes('paradoxcreator')||library.$id!==user||!acl(library.$permissions,own))fail('Character, recipient or library ownership could not be verified',403);
   const originals=new Set(JSON.parse(library.assets||'[]').map(a=>a.fileId));if(assets.some(a=>originals.has(a.fileId)))fail('Private original cannot be published directly',403)
  }
  async function changeRow(state,permissions){const fresh=await api(rowPath);if(fresh.$updatedAt!==row.$updatedAt||fresh.assets!==row.assets||fresh.folders!==row.folders||fresh.recipientId!==row.recipientId)fail('Publication changed',409);const next=await api(rowPath,'PATCH',{data:{state},permissions});validateRow(next,user);if(next.state!==state||next.assets!==row.assets||next.folders!==row.folders||next.recipientId!==recipient)fail('Row transition not verified');row=next}
  async function changeCopy(a,grant){const p=path(files,a.fileId),meta=await api(p);if(meta.$id!==a.fileId||meta.mimeType!==a.type||meta.sizeOriginal!==a.size||(!acl(meta.$permissions,own)&&!acl(meta.$permissions,shared)))fail('Copy ownership or metadata not verified',403);const expected=grant?shared:own;if(!acl(meta.$permissions,expected)){const next=await api(p,'PUT',{permissions:expected});if(next.$id!==a.fileId||!acl(next.$permissions,expected))fail('File ACL transition not verified')}}
  if(operation==='revoke'){await changeRow('revoking',own);for(const a of assets)await changeCopy(a,false);await changeRow('revoked',own);return}
  try{for(const a of assets)await changeCopy(a,true);await changeRow('active',shared)}
  catch(e){try{await changeRow('revoking',own);for(const a of assets)await changeCopy(a,false);await changeRow('revoked',own)}catch{}throw e}
 }finally{await api(lockPath,'DELETE')}
}
module.exports=async({req,res,error})=>{
 try{
  const jwt=req.headers['x-appwrite-user-jwt'],key=req.headers['x-appwrite-key'],endpoint=process.env.APPWRITE_FUNCTION_API_ENDPOINT,project=process.env.APPWRITE_FUNCTION_PROJECT_ID;
  if(!jwt||!key||!endpoint||!project)fail('Authenticated Function execution required',401);
  async function http(p,method='GET',body,identity=false){const response=await fetch(endpoint.replace(/\/$/,'')+p,{method,headers:{'X-Appwrite-Project':project,...(identity?{'X-Appwrite-JWT':jwt}:{'X-Appwrite-Key':key}),...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(20000),redirect:'error'});if(!response.ok)fail('Appwrite operation rejected',response.status);return response.status===204?null:response.json()}
  const account=await http('/account','GET',undefined,true);
  if(!id(account.$id)||!account.labels?.includes('paradoxcreator'))fail('Creator access required',403);
  const input=req.bodyJson;if(!input||typeof input!=='object')fail('Invalid request');
  if(input.operation==='check')return res.json({ok:true});
  await operate(http,account.$id,input.operation,input.publicationId);return res.json({ok:true})
 }catch(e){error('Artwork publication operation failed: '+(e.status||500));return res.json({ok:false,message:'Operation not confirmed. Refresh or finish revocation.'},e.status>=400&&e.status<600?e.status:500)}
};
