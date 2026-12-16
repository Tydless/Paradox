'use strict';
/* 12.7: explicit read-only character publications. Private manifests and original
   files never change ACL. Appwrite row/file security is the actual boundary.
   Publications are snapshots, not live copies of a private library. */
function assetSharePath(){return workspaceBase+'asset_publications/rows'}
function assetShareOwnerAcl(owner){if(!assetFolderId(owner))throw Error('Invalid owner');return ['read','update','delete'].map(p=>p+'("user:'+owner+'")')}
function assetShareAcl(owner,recipient){if(!assetFolderId(recipient)||recipient===owner)throw Error('Choose a different creator');return [...assetShareOwnerAcl(owner),'read("user:'+recipient+'")']}
function assetShareAclMatches(value,expected){return Array.isArray(value)&&value.length===expected.length&&new Set(value).size===expected.length&&expected.every(p=>value.includes(p))}
function assetShareGuard(user){if(authorized?.$id!==user||!authorized?.labels?.includes('paradoxcreator'))throw Error('Creator session changed')}
function assetShareSelection(source,characterId,selected){
 const scope=assetFolderCharacterScope(source.folders,characterId);
 if(scope.roots.length!==1)throw Error('Link exactly one Character folder first.');
 const root=scope.roots[0],assets=source.entries.filter(a=>selected.has(a.id)&&scope.ids.has(a.folderId));
 if(!assets.length||assets.length!==selected.size)throw Error('Select existing artwork from this character only.');
 const keep=new Set([root.id]),byId=new Map(source.folders.map(f=>[f.id,f]));
 function ancestors(id){let f=byId.get(id);while(f&&scope.ids.has(f.id)&&!keep.has(f.id)){keep.add(f.id);f=byId.get(f.parentId)}}
 for(const f of source.folders.filter(f=>scope.ids.has(f.id)&&f.versionArc!=null))ancestors(f.id);
 for(const a of assets)ancestors(a.folderId);
 const folders=assetFolderRead(source.folders.filter(f=>keep.has(f.id)).map(f=>f.id===root.id?{...f,parentId:null}:f));
 return {folders,assets}
}
function assetShareParse(row){
 if(!row||!assetFolderId(row.$id)||!assetFolderId(row.ownerId)||!assetFolderId(row.characterId)||!assetFolderId(row.recipientId)||row.ownerId===row.recipientId||!['staging','active','revoking','revoked'].includes(row.state))throw Error('Invalid publication');
 const acl=row.state==='active'?assetShareAcl(row.ownerId,row.recipientId):assetShareOwnerAcl(row.ownerId);
 if(!assetShareAclMatches(row.$permissions,acl))throw Error('Publication permissions not verified');
 const folders=assetFolderRead(row.folders),entries=assetLibraryManifest(row.assets),scope=assetFolderCharacterScope(folders,row.characterId);
 if(scope.roots.length!==1||scope.ids.size!==folders.length||scope.roots[0].parentId!==null||entries.some(a=>!scope.ids.has(a.folderId)))throw Error('Publication scope is invalid');
 folderAssetModel().restore(entries,folders);
 return {row,folders,entries}
}
async function assetShareRows(user){
 assetShareGuard(user);const rows=[];let cursor='';
 for(;;){const p=new URLSearchParams();p.append('queries[]',query('limit',[100]));if(cursor)p.append('queries[]',query('cursorAfter',[cursor]));const result=await request(assetSharePath()+'?'+p);assetShareGuard(user);if(!Array.isArray(result?.rows))throw Error('Invalid publication list');rows.push(...result.rows);if(result.rows.length<100)return rows;const next=result.rows.at(-1)?.$id;if(!next||next===cursor||rows.length>=1000)throw Error('Publication scan incomplete');cursor=next}
}
async function assetShareVerifyCharacter(characterId,ownerId,user){
 const record=await request(profilePath(characterId));assetShareGuard(user);
 if(record?.$id!==characterId||record.createdById!==ownerId)throw Error('Character ownership cannot be verified');return record
}
async function assetShareFileAcl(user,asset,recipient,grant){
 assetShareGuard(user);const path=filePath(asset.file.remoteId),owner=assetShareOwnerAcl(user),shared=assetShareAcl(user,recipient),meta=await request(path);assetShareGuard(user);
 if(meta?.$id!==asset.file.remoteId||meta.mimeType!==asset.file.type||meta.sizeOriginal!==asset.file.size||(!assetShareAclMatches(meta.$permissions,owner)&&!assetShareAclMatches(meta.$permissions,shared)))throw Error('Publication copy identity or permissions cannot be verified.');
 const expected=grant?shared:owner;
 if(!assetShareAclMatches(meta.$permissions,expected)){const updated=await request(path,'PUT',{permissions:expected});assetShareGuard(user);if(updated?.$id!==meta.$id||!assetShareAclMatches(updated.$permissions,expected))throw Error('Copy permission change not verified.')}
}
async function assetShareChangeRow(user,row,state,permissions){
 assetShareGuard(user);const result=await request(assetSharePath()+'/'+encodeURIComponent(row.$id),'PATCH',{data:{state},permissions});assetShareGuard(user);
 const parsed=assetShareParse(result);if(result.$id!==row.$id||result.ownerId!==user||result.recipientId!==row.recipientId||result.characterId!==row.characterId||result.state!==state||result.assets!==row.assets||result.folders!==row.folders)throw Error('Publication change not verified');return parsed.row
}
async function assetShareRevoke(user,id){
 assetShareGuard(user);let row=await request(assetSharePath()+'/'+encodeURIComponent(id));assetShareGuard(user);const parsed=assetShareParse(row);
 if(row.ownerId!==user)throw Error('Only the publication owner can revoke access.');
 if(row.state==='revoked')return;
 // First hide the manifest, then revoke access to every published copy.
 row=await assetShareChangeRow(user,row,'revoking',assetShareOwnerAcl(user));
 for(const asset of [...new Map(parsed.entries.map(a=>[a.file.remoteId,a])).values()])await assetShareFileAcl(user,asset,row.recipientId,false);
 await assetShareChangeRow(user,row,'revoked',assetShareOwnerAcl(user))
}
async function assetSharePublish(user,characterId,recipient,selected){
 assetShareGuard(user);assetShareAcl(user,recipient);
 await assetShareVerifyCharacter(characterId,user,user);
 const prior=await assetShareRows(user);
 if(prior.some(r=>r.ownerId===user&&r.characterId===characterId&&r.recipientId===recipient&&r.state!=='revoked'))throw Error('Revoke the previous or interrupted snapshot before publishing another.');
 const source=await assetPickerReadOnlySource(user);assetShareGuard(user);const {folders,assets}=assetShareSelection(source,characterId,selected),ownerAcl=assetShareOwnerAcl(user),ids=new Map(),copies=[];
 // Upload owner-only copies. A failure before the journal row leaves only private copies.
 for(const a of assets){let id=ids.get(a.file.remoteId);if(!id){const blob=await source.read(a);assetShareGuard(user);id=crypto.randomUUID();const data=new FormData();data.append('fileId',id);data.append('file',blob,assetPickerFileName(a.name,blob.type));for(const p of ownerAcl)data.append('permissions[]',p);
 const res=await artworkRequest(artworkPath,'POST',data),saved=await res.json();assetShareGuard(user);
 if(saved?.$id!==id||saved.sizeOriginal!==blob.size||saved.mimeType!==blob.type||saved.chunksUploaded!==saved.chunksTotal||!assetShareAclMatches(saved.$permissions,ownerAcl))throw Error('Private publication copy could not be verified');ids.set(a.file.remoteId,id)}
 copies.push({...a,file:{...a.file,remoteId:id}})}
 const rowId=crypto.randomUUID(),data={ownerId:user,characterId,recipientId:recipient,state:'staging',folders:JSON.stringify(folders),assets:assetLibrarySerialize(copies,new Map())};
 if(new TextEncoder().encode(data.folders).length>250000||new TextEncoder().encode(data.assets).length>250000)throw Error('Publication metadata limit exceeded');
 // Save the recovery journal before granting any access.
 let row=await request(assetSharePath(),'POST',{rowId,data,permissions:ownerAcl});assetShareGuard(user);
 let parsed=assetShareParse(row);if(row.$id!==rowId||row.ownerId!==user||row.characterId!==characterId||row.recipientId!==recipient||row.state!=='staging'||row.assets!==data.assets||row.folders!==data.folders)throw Error('Publication journal not verified');
 try{
  for(const a of [...new Map(parsed.entries.map(a=>[a.file.remoteId,a])).values()]){
   const fresh=await request(assetSharePath()+'/'+encodeURIComponent(rowId));assetShareGuard(user);if(assetShareParse(fresh).row.state!=='staging'||fresh.$updatedAt!==row.$updatedAt)throw Error('Publication changed in another tab');
   await assetShareFileAcl(user,a,recipient,true)
  }
  await assetShareVerifyCharacter(characterId,user,user);const fresh=await request(assetSharePath()+'/'+encodeURIComponent(rowId));assetShareGuard(user);if(fresh.state!=='staging'||fresh.$updatedAt!==row.$updatedAt)throw Error('Publication changed in another tab');
  return await assetShareChangeRow(user,row,'active',assetShareAcl(user,recipient))
 }catch(e){try{await assetShareRevoke(user,rowId)}catch{}throw Error('Publication did not complete. Check Sharing & permissions and revoke any interrupted snapshot before retrying. '+(e.message||''))}
}
function assetShareMerge(privateSource,publications,user){
 const folders=[...privateSource.folders],entries=[...privateSource.entries],sources=new Map(entries.map(a=>[a,privateSource])),counts=new Map(),sharedCharacters=new Set();
 for(const p of publications)counts.set(p.row.characterId,(counts.get(p.row.characterId)||0)+1);
 for(const p of publications){if(counts.get(p.row.characterId)!==1||folders.some(f=>f.characterId===p.row.characterId)||p.folders.some(f=>folders.some(x=>x.id===f.id))||p.entries.some(a=>entries.some(x=>x.id===a.id)))continue;
  folders.push(...p.folders);entries.push(...p.entries);sharedCharacters.add(p.row.characterId);for(const a of p.entries)sources.set(a,p)
 }
 return {folders,entries,sharedCharacters,async read(a){
  assetShareGuard(user);const s=sources.get(a);if(!s)throw Error('Unknown artwork assignment');
  if(s===privateSource)return privateSource.read(a);
  // Recheck the journal and the exact file ACL on every new shared image read.
  const row=await request(assetSharePath()+'/'+encodeURIComponent(s.row.$id));assetShareGuard(user);
  const parsed=assetShareParse(row);if(row.state!=='active'||row.recipientId!==user||row.ownerId!==s.row.ownerId||row.characterId!==s.row.characterId||row.$updatedAt!==s.row.$updatedAt||!parsed.entries.some(x=>x.id===a.id&&x.file.remoteId===a.file.remoteId&&x.file.size===a.file.size&&x.file.type===a.file.type))throw Error('Publication changed or revoked');
  const meta=await request(filePath(a.file.remoteId));assetShareGuard(user);if(meta?.$id!==a.file.remoteId||meta.sizeOriginal!==a.file.size||meta.mimeType!==a.file.type||!assetShareAclMatches(meta.$permissions,assetShareAcl(row.ownerId,user)))throw Error('Shared artwork permissions could not be verified');
  const response=await artworkRequest(filePath(a.file.remoteId)+'/view'),blob=await response.blob();assetShareGuard(user);if(blob.size!==a.file.size||blob.type!==a.file.type)throw Error('Shared image metadata changed');return blob
 }}
}
async function assetSharingReadSource(user,privateSource){
 let rows;try{rows=await assetShareRows(user)}catch{return privateSource}const publications=[];
 for(const row of rows.filter(r=>r.state==='active'&&r.recipientId===user&&r.ownerId!==user)){try{const p=assetShareParse(row);await assetShareVerifyCharacter(row.characterId,row.ownerId,user);publications.push(p)}catch{}}
 assetShareGuard(user);return assetShareMerge(privateSource,publications,user)
}
async function assetShareDependencySources(user){
 const rows=await assetShareRows(user),out=[];let invalid=0;
 for(const row of rows.filter(r=>r.ownerId===user&&r.state!=='revoked')){try{const p=assetShareParse(row);out.push({name:'Publication '+row.characterId+' / '+row.state,artwork:p.entries.map(a=>({imageIdAsset:a.id,fileId:a.file.remoteId}))})}catch{invalid++}}
 return {rows:out,invalid}
}
function assetShareDialog(host,user,isCurrent,characterId=null){
 const d=el('dialog',undefined,'asset-folder-dialog asset-dependency-dialog'),status=el('p','Loading sharing…','tag-helper'),content=el('div',undefined,'asset-dependency-content'),close=action('Close',()=>{if(!busy)d.close()});let busy=false,source=null,records=[],creators=[],rows=[];
 d.setAttribute('aria-label','Sharing & permissions');d.append(el('h3','Sharing & permissions'),el('p','Choose individual images from a character you created and explicitly publish read-only copies to one creator. Private originals remain unchanged. Snapshots do not update automatically; revoke and publish again after artwork changes.','tag-helper'),status,content,close);host.append(d);d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();
 const active=()=>d.open&&d.isConnected&&isCurrent()&&authorized?.$id===user;
 function lock(on){busy=on;for(const control of d.querySelectorAll('button,select,input'))control.disabled=on}
 async function refresh(){if(!active())return;lock(true);status.textContent='Loading sharing…';try{[source,records,creators,rows]=await Promise.all([assetPickerReadOnlySource(user),listCharacters(),listWorkspaceCreators(),assetShareRows(user)]);if(!active())return;draw();status.textContent='';}catch(e){if(active())status.textContent=e.status===404?'Sharing table is not configured. See the 12.7 Appwrite setup guide. Private artwork is unchanged.':e.message||'Unable to load sharing.'}finally{if(active())lock(false)}}
 function draw(){
  content.replaceChildren();const owned=records.filter(r=>r.createdById===user&&(!characterId||r.$id===characterId)),available=owned.filter(r=>assetFolderCharacterScope(source.folders,r.$id).roots.length===1),character=el('select'),recipient=el('select'),choices=el('div'),selection=new Set();
  for(const r of available){const o=el('option',r.name||r.$id);o.value=r.$id;character.append(o)}
  const blank=el('option','Choose recipient');blank.value='';recipient.append(blank);for(const c of creators.filter(c=>c.$id!==user)){const o=el('option',c.name);o.value=c.$id;recipient.append(o)}
  function showChoices(){selection.clear();choices.replaceChildren();const scope=assetFolderCharacterScope(source.folders,character.value),items=source.entries.filter(a=>scope.ids.has(a.folderId));choices.append(el('p',items.length+' available illustration(s). Nothing is selected by default.','tag-helper'));for(const a of items){const label=el('label'),check=el('input');check.type='checkbox';check.addEventListener('change',()=>check.checked?selection.add(a.id):selection.delete(a.id));label.append(check,el('span',a.name+' · '+assetPickerPath(source.folders,a.folderId)));label.className='asset-share-choice';choices.append(label)}}
  if(available.length){character.addEventListener('change',showChoices);content.append(workspaceField('Character',character),workspaceField('Share with',recipient),choices,action('Publish selected artwork',async()=>{if(busy||!recipient.value||!selection.size){status.textContent='Choose a recipient and at least one illustration.';return}const who=creators.find(c=>c.$id===recipient.value)?.name||recipient.value;if(!confirm('Share '+selection.size+' selected artwork assignment(s) with '+who+'? They can view and download published copies, but cannot edit your private library.'))return;lock(true);status.textContent='Publishing selected copies…';try{await assetSharePublish(user,character.value,recipient.value,new Set(selection));if(active())await refresh()}catch(e){if(active()){await refresh();status.textContent=e.message||'Publication failed'}}finally{if(active())lock(false)}}));showChoices()}else content.append(el('p','No uniquely linked character that you created is available to publish.','tag-helper'));
  content.append(el('h4','My publications'));
  for(const r of rows.filter(r=>r.ownerId===user&&r.state!=='revoked'&&(!characterId||r.characterId===characterId))){const card=el('section',undefined,'asset-folder-guide'),name=records.find(c=>c.$id===r.characterId)?.name||r.characterId,who=creators.find(c=>c.$id===r.recipientId)?.name||r.recipientId;card.append(el('strong',name+' → '+who),el('p',r.state==='active'?'Published snapshot':'Interrupted / revocation pending'),action(r.state==='active'?'Revoke access':'Finish revocation',async()=>{if(busy||!confirm('Revoke access to this snapshot? Original artwork and already downloaded copies cannot be recalled.'))return;lock(true);status.textContent='Revoking…';try{await assetShareRevoke(user,r.$id);if(active())await refresh()}catch(e){if(active()){await refresh();status.textContent=e.message||'Revocation incomplete; retry.'}}finally{if(active())lock(false)}}));content.append(card)}
  content.append(el('h4','Shared with me'));
  for(const r of rows.filter(r=>r.recipientId===user&&r.state==='active')){try{const p=assetShareParse(r),record=records.find(x=>x.$id===r.characterId&&x.createdById===r.ownerId);if(!record)continue;const detail=el('details');detail.append(el('summary',(record.name||r.characterId)+' · '+p.entries.length+' shared artwork assignment(s)'));for(const a of p.entries)detail.append(el('p',a.name+' · '+assetPickerPath(p.folders,a.folderId),'tag-helper'));detail.append(el('p','Read-only snapshot. Published assets are available in connected profile and relationship views.','tag-helper'));content.append(detail)}catch{}}
 }
 void refresh()
}
