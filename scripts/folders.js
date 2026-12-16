'use strict';
/* 12.3a — private folder context and explicit character links. */
const assetFolderCategories=['None','World','Character','Asset'];
const assetFolderDefaultColor='#25dde8';
const assetFolderLimit=500,assetFolderDepth=20;
const assetFolderId=id=>typeof id==='string'&&/^[a-zA-Z0-9._-]{1,36}$/.test(id);
/* 12.1a — optional starter structures and named slot schemas. */
const assetFolderTemplates={
 World:[['Characters','None','','#65c99d'],['World Artwork','Asset','Artwork','#50d89a'],['Locations','Asset','World backgrounds','#7699e0']],
 Character:[['Turnaround','Asset','Turnaround','#36b9bb'],['Relationships','Asset','Relationships','#e19bbd'],['Artwork','Asset','Artwork','#50d89a'],['Portraits','Asset','Portraits','#d6bb65'],['Backstory','Asset','Backstory artwork','#7699e0'],['Emotion Sheets','Asset','Emotion sheets','#36b9bb'],['Inventory','Asset','Inventory items','#c28bd5'],['Abilities','Asset','Ability artwork','#aa91db']],
 Relationships:[['Sprites','Asset','Relationship sprites','#e78086'],['Emotion Portraits','Asset','Relationship emotion portraits','#d6bb65'],['Emotional Decorations','Asset','Relationship emotional decorations','#e9bd65'],['Backgrounds','Asset','Relationship backgrounds','#7699e0'],['Frames','Asset','Relationship frames','#65c99d'],['Timeline Artwork','Asset','Relationship timeline artwork','#aa91db'],['Shared Artwork','Asset','Relationship shared artwork','#bca0ff']]
};
/* 12.4e2b — only appearance-specific art belongs to transformations. */
function assetFolderTransformationPurpose(purpose){return ['portraits','turnaround','ability artwork'].includes(String(purpose||'').trim().toLowerCase())}
assetFolderTemplates.Transformation=assetFolderTemplates.Character.filter(t=>assetFolderTransformationPurpose(t[2]));
const assetFolderPurposes=[...new Set(Object.values(assetFolderTemplates).flat().map(x=>x[2]).filter(Boolean))];
const assetFolderMoodSlots=[['happy','Happy'],['sad','Sad'],['angry','Angry'],['confused','Confused'],['love','In love'],['nervous','Nervous'],['surprised','Surprised']];
const assetFolderSlotSchemas={
 'portraits':[['showcase','Showcase Illustration'],['portrait','Portrait']],
 'inventory items':[['bag-open','Open Bag'],['bag-closed','Closed Bag']],
 'turnaround':[['front','Front'],['side-left','Side-Left'],['side-right','Side-Right'],['back','Back']],
 'relationship sprites':[['default','Default'],...assetFolderMoodSlots],
 'sprites':[['default','Default'],...assetFolderMoodSlots],
 'relationship emotion portraits':assetFolderMoodSlots,
 'emotion sheets':[['sheet','Emotion Sheet']],
 'relationship frames':[['frame','Portrait Frame']],
 'relationship emotional decorations':assetFolderMoodSlots
};
function assetFolderFixedOnly(folder){return folder?.category==='Asset'&&['portraits','relationship emotion portraits','emotion sheets'].includes(String(folder.purpose).trim().toLowerCase())}
function assetFolderInventory(folder){return folder?.category==='Asset'&&String(folder.purpose).trim().toLowerCase()==='inventory items'}
function assetFolderSlots(folder){return folder?.category==='Asset'?(assetFolderSlotSchemas[String(folder.purpose).trim().toLowerCase()]||[]):[]}
/* 12.1c: infer defaults only for new folders; explicit choices take precedence. */
function assetFolderCreationDefaults(parent,name=''){
 const fallback={category:'None',purpose:'',color:assetFolderDefaultColor};
 if(!parent)return fallback;
 const norm=v=>String(v||'').trim().toLowerCase(),group=norm(parent.name);
 if(parent.category==='None'&&group==='characters')return {...fallback,category:'Character'};
 if(parent.category==='None'&&group==='worlds')return {...fallback,category:'World'};
 const key=parent.versionForm?(parent.versionForm==='normal'?'Character':'Transformation'):parent.category==='Asset'&&norm(parent.purpose)==='relationships'?'Relationships':parent.category;
 const match=(assetFolderTemplates[key]||[]).find(([label])=>norm(label)===norm(name));
 if(match)return {category:match[1],purpose:match[2],color:match[3]};
 if(key==='Character'||key==='Transformation'||key==='Relationships')return {...fallback,category:'Asset'};
 return fallback
}
function assetFolderSuggestions(folder,rows=[]){
 if(!folder)return [];
 if(folder.category==='None'&&String(folder.name).trim().toLowerCase()==='characters')return [['Character','Character','','#65c99d',true]];
 const key=folder.versionForm?(folder.versionForm==='normal'?'Character':'Transformation'):folder.category==='Asset'&&String(folder.purpose).trim().toLowerCase()==='relationships'?'Relationships':folder.category;
 return (assetFolderTemplates[key]||[]).filter(([name,category,purpose])=>!rows.some(r=>r.parentId===folder.id&&(r.name.trim().toLowerCase()===name.toLowerCase()||(purpose&&r.category===category&&r.purpose.trim().toLowerCase()===purpose.toLowerCase()))))
}
const assetFolderExample=Object.freeze([
 {id:'example-world',parentId:null,name:'Paradox',category:'World',purpose:'',color:'#e19bbd'},
 {id:'example-ness',parentId:'example-world',name:'Ness',category:'Character',purpose:'',color:'#25dde8'},
 {id:'example-turn',parentId:'example-ness',name:'Turnaround',category:'Asset',purpose:'Turnaround',color:'#36b9bb'},
 {id:'example-rel',parentId:'example-ness',name:'Relationships',category:'Asset',purpose:'Relationships',color:'#e19bbd'},
 {id:'example-sprites',parentId:'example-rel',name:'Sprites',category:'Asset',purpose:'Relationship sprites',color:'#e78086'},
 {id:'example-emotions',parentId:'example-rel',name:'Emotional Decorations',category:'Asset',purpose:'Relationship emotional decorations',color:'#e9bd65'},
 {id:'example-art',parentId:'example-ness',name:'Artwork',category:'Asset',purpose:'Artwork',color:'#50d89a'}
].map(Object.freeze));
function assetFolderSlotOverview(folder){
 const slots=assetFolderSlots(folder);if(!slots.length)return null;
 const section=el('section',undefined,'asset-folder-slot-section'),grid=el('div',undefined,'asset-folder-slots');
 section.append(el('h3','Suggested asset slots'),el('p','Optional named slots. File selection and uploads arrive in Phase 12.2.','tag-helper'));
 for(const [id,label] of slots){const tile=el('div',undefined,'asset-folder-slot');tile.dataset.slotId=id;tile.append(el('span','+','asset-folder-slot-symbol'),el('strong',label),el('small','Empty · upload not yet enabled'));grid.append(tile)}
 section.append(grid);return section
}
function assetFolderShowExample(host){
 const d=el('dialog',undefined,'asset-folder-dialog asset-folder-example'),head=el('div',undefined,'asset-folder-toolbar'),content=el('div');
 head.append(el('h3','Example library · Paradox'),action('Close',()=>d.close()));d.append(head,el('p','Official starter guide — read-only example structure. No private artwork or real character data is exposed.','tag-helper'),content);host.append(d);
 function draw(parent=null){content.replaceChildren();const active=assetFolderExample.find(f=>f.id===parent),crumb=el('div',undefined,'asset-folder-breadcrumbs');crumb.append(action('Example library',()=>draw()));const path=[];let f=active;while(f){path.unshift(f);f=assetFolderExample.find(r=>r.id===f.parentId)}for(const item of path)crumb.append(el('span','/'),action(item.name,()=>draw(item.id)));content.append(crumb);const grid=el('div',undefined,'asset-folder-grid');for(const item of assetFolderExample.filter(f=>f.parentId===parent)){const card=el('article',undefined,'asset-folder-card');card.style.setProperty('--folder-color',item.color);const enter=action('',()=>draw(item.id));enter.classList.add('asset-folder-enter');enter.setAttribute('aria-label','Open example '+item.name);enter.append(assetFolderIcon(item.color),el('strong',item.name),el('small',item.purpose||item.category));card.append(enter);grid.append(card)}if(grid.childElementCount)content.append(grid);const slots=assetFolderSlotOverview(active);if(slots)content.append(slots);else if(!grid.childElementCount)content.append(el('p','Free-form folder: add any number of artworks without predefined slots.','tag-helper'))}
 d.addEventListener('close',()=>d.remove(),{once:true});draw();d.showModal()
}
function assetFolderRead(raw){
 if(raw==null)return [];
 const rows=typeof raw==='string'?JSON.parse(raw):raw;
 if(!Array.isArray(rows)||rows.length>assetFolderLimit)throw Error('Invalid folder library.');
 const ids=new Set(),out=rows.map(f=>{
  if(!f||!assetFolderId(f.id)||ids.has(f.id)||typeof f.name!=='string'||!f.name.trim()||f.name.length>100||!assetFolderCategories.includes(f.category)||!/^#[0-9a-f]{6}$/i.test(f.color)||!(f.parentId===null||assetFolderId(f.parentId)))throw Error('Invalid folder record.');
  if(f.characterId!=null&&(!assetFolderId(f.characterId)||f.category!=='Character'))throw Error('Invalid character folder link.');
  if(f.versionArc!=null&&(!assetFolderId(f.versionArc)||f.category!=='None'||!(f.versionForm===null||assetFolderId(f.versionForm))))throw Error('Invalid managed version folder.');if(f.versionArc==null&&f.versionForm!=null)throw Error('Missing version arc.');
  if(f.versionLineage!=null&&(!f.versionForm||f.versionForm==='normal'||!assetFolderId(f.versionLineage)))throw Error('Invalid transformation lineage.');
  if(f.artMode!=null&&(!f.versionForm||!['auto','custom','own'].includes(f.artMode)))throw Error('Invalid artwork mode.');
  if(f.artSource!=null&&(f.artMode!=='custom'||!assetFolderId(f.artSource)))throw Error('Invalid artwork source.');
  ids.add(f.id);return {id:f.id,parentId:f.parentId,name:f.name.trim(),color:f.color,category:f.category,purpose:f.category==='Asset'&&typeof f.purpose==='string'?f.purpose.slice(0,100):'',...(f.category==='Character'&&f.characterId?{characterId:f.characterId}:{}),...(f.versionArc!=null?{versionArc:f.versionArc,versionForm:f.versionForm,...(f.versionLineage?{versionLineage:f.versionLineage}:{}),...(f.versionInactive===true?{versionInactive:true}:{}),...(f.versionForm&&f.artMode?{artMode:f.artMode,...(f.artMode==='custom'?{artSource:f.artSource||null}:{})}:{})}:{})}
 });
 const byId=new Map(out.map(f=>[f.id,f]));
 for(const f of out){let cursor=f,seen=new Set();while(cursor){if(seen.has(cursor.id)||seen.size>=assetFolderDepth)throw Error('Folder nesting is invalid or too deep.');seen.add(cursor.id);if(cursor.parentId===null)break;cursor=byId.get(cursor.parentId);if(!cursor)throw Error('Folder parent is missing.')}}
 const managed=new Set();for(const f of out.filter(r=>r.versionArc!=null)){const parent=byId.get(f.parentId);if(!parent||(f.versionForm===null?parent.category!=='Character':(f.versionArc==='1'&&parent.category==='Character')?false:parent.versionArc!==f.versionArc||parent.versionForm!==null))throw Error('Invalid managed version folder parent.');const owner=f.versionForm&&parent.versionForm===null?parent.parentId:parent.id;const key=owner+'/'+f.versionArc+'/'+(f.versionForm??'');if(managed.has(key))throw Error('Duplicate managed version folder.');managed.add(key)}
 return out.map(f=>{
  if(f.category!=='Asset')return f;
  const purpose=f.purpose.trim().toLowerCase(),name=f.name.trim().toLowerCase();
  if(purpose==='relationship portraits')return {...f,purpose:'Relationship emotion portraits',name:['portraits','relationship portraits'].includes(name)?'Emotion Portraits':f.name};
  if(purpose==='relationship emotions')return {...f,purpose:'Relationship emotional decorations',name:name==='emotions'?'Emotional Decorations':f.name};
  return f
 })
}
/* 12.4e1 — synchronize only folder metadata from successfully saved profile versions.
   Existing folders and files keep their IDs. No upload, deletion or inheritance yet. */
function assetFolderSyncVersions(rows,records=[],readVersions=null,makeId=()=>crypto.randomUUID(),entries=[]){
 const next=assetFolderRead(rows),catalog=new Map(records.filter(r=>assetFolderId(r?.$id)).map(r=>[r.$id,r])),pendingLineages=new Map();
 function ensure(parentId,arc,form,name,color){
  let folder=next.find(f=>f.parentId===parentId&&f.versionArc===arc&&f.versionForm===form);
  if(!folder){folder={id:makeId(),parentId,name,category:'None',purpose:'',color,versionArc:arc,versionForm:form};next.push(folder)}
  else if(folder.name!==name)folder.name=name;
  return folder
 }
 for(const root of next.filter(f=>f.category==='Character')){
  const row=catalog.get(root.characterId),model=row&&readVersions?readVersions(row):null,valid=model&&!model.invalid;
  // A legacy profile with additional saved arcs is treated as timeline-tagged.
  // Once wrapped, retain Arc I until a future explicit tag assignment says otherwise.
  const tagged=next.some(f=>f.parentId===root.id&&f.versionArc==='1'&&f.versionForm===null)||next.some(f=>f.parentId===root.id&&f.versionArc!=null&&f.versionArc!=='1')||(valid&&Object.keys(model.arcs||{}).some(id=>id!=='1'));
  const baseParent=tagged?ensure(root.id,'1',null,'Arc I','#e9c374'):root;
  if(tagged)for(const f of next)if(f.parentId===root.id&&f.versionArc==='1'&&f.versionForm)f.parentId=baseParent.id;
  const normal=ensure(baseParent.id,'1','normal','Normal Form','#78cbdc');
  // Existing purpose-tagged folders belong to the legacy base appearance.
  for(const child of next)if(child.parentId===root.id&&child.category==='Asset'&&child.versionArc==null&&assetFolderArtMode(normal)==='own')child.parentId=normal.id;
  if(!valid)continue;
  for(const [arc,data] of Object.entries(model.arcs||{})){
   if(!assetFolderId(arc)||!data?.enabled)continue;
   const parent=arc==='1'?baseParent:ensure(root.id,arc,null,'Arc '+({2:'II',3:'III',4:'IV'}[arc]||arc),'#e9c374');
   ensure(parent.id,arc,'normal','Normal Form','#78cbdc');
   for(const form of data.forms||[])if(assetFolderId(form.id)&&form.id!=='normal'){
    const folder=ensure(parent.id,arc,form.id,String(form.name||'Transformation').trim().slice(0,100)||'Transformation','#e58bb4');
    if(assetFolderId(form.artLineageId)&&!folder.versionLineage)pendingLineages.set(folder.id,form.artLineageId);
   }
  }
 }

 // Missing/disabled versions are marked, never inferred from a failed catalog.
 for(const f of next.filter(r=>r.versionArc!=null)){
  const owner=next.find(r=>r.id===assetFolderContext(next,f.id).characterFolderId),record=catalog.get(owner?.characterId);
  if(!record||!readVersions)continue;const model=readVersions(record);if(!model||model.invalid)continue;
  const arc=model.arcs?.[f.versionArc],exists=!!arc&&(f.versionForm==null||f.versionForm==='normal'||arc.forms?.some(x=>x.id===f.versionForm));
  if(!exists||!arc.enabled)f.versionInactive=true;else delete f.versionInactive;
 }
 // Match legacy/new single transformations once, not by a mutable name.
 // Multiple forms require an explicit copy lineage or a unique name match.
 for(const f of next.filter(r=>r.versionForm&&r.versionForm!=='normal').sort((a,b)=>Number(a.versionArc)-Number(b.versionArc))){
  const owner=assetFolderContext(next,f.id).characterFolderId,peers=next.filter(r=>r.versionForm&&r.versionForm!=='normal'&&assetFolderContext(next,r.id).characterFolderId===owner);
  if(f.versionLineage)continue;
  if(pendingLineages.has(f.id)){const raw=pendingLineages.get(f.id),origin=peers.find(r=>r.versionForm===raw);f.versionLineage=origin?.versionLineage||raw;continue}
  const previous=assetFolderPreviousForm(next,{...f,versionForm:'normal'});
  const prior=previous?peers.filter(r=>r.versionArc===previous.versionArc&&!r.versionInactive):[],local=peers.filter(r=>r.versionArc===f.versionArc&&!r.versionInactive);
  const named=prior.filter(r=>r.name.trim().toLowerCase()===f.name.trim().toLowerCase());
  const match=prior.length===1&&local.length===1?prior[0]:named.length===1&&local.filter(r=>r.name.trim().toLowerCase()===f.name.trim().toLowerCase()).length===1?named[0]:null;
  const lineage=match?.versionLineage||match?.versionForm;
  f.versionLineage=lineage&&!local.some(r=>r.id!==f.id&&r.versionLineage===lineage)?lineage:f.versionForm;
 }
 // Preserve prior explicit modes and local content. New matching transformations
 // inherit only from the directly preceding active arc's corresponding form.
 for(const f of next.filter(r=>r.versionForm))if(!f.artMode){
  const contents=next.some(r=>r.parentId===f.id)||entries.some(a=>a.folderId===f.id);
  f.artMode=!contents&&(f.versionForm==='normal'?f.versionArc!=='1':!!assetFolderPreviousForm(next,f))?'auto':'own';
 }
 return assetFolderRead(next)
}
/* 12.4e2 — collection graph. Edges are independent of file count. Automatic
   links use stable chronological IDs; callers can supply a future timeline order. */
function assetFolderManagedForm(rows,id){
 const map=new Map(rows.map(f=>[f.id,f]));let f=map.get(id),seen=new Set();
 while(f&&!seen.has(f.id)){seen.add(f.id);if(f.versionForm)return f;if(f.category==='Character'||f.category==='World')break;f=map.get(f.parentId)}return null
}
function assetFolderArtMode(f){return f?.artMode||'own'}
function assetFolderArtPeer(rows,a,b){return !!(a?.versionForm&&b?.versionForm&&assetFolderContext(rows,a.id).characterFolderId===assetFolderContext(rows,b.id).characterFolderId&&(a.versionForm==='normal')===(b.versionForm==='normal'))}
function assetFolderPreviousForm(rows,f,order=null){
 const ids=order||[...new Set(rows.filter(r=>r.versionArc!=null).map(r=>r.versionArc))].sort((a,b)=>Number(a)-Number(b)||a.localeCompare(b));
 const at=ids.indexOf(f.versionArc);if(at<=0)return null;
 const owner=assetFolderContext(rows,f.id).characterFolderId;
 for(let i=at-1;i>=0;i--){
  const candidates=rows.filter(r=>r.versionForm&&!r.versionInactive&&r.versionArc===ids[i]&&assetFolderContext(rows,r.id).characterFolderId===owner);
  if(!candidates.some(r=>r.versionForm==='normal'))continue;
  if(f.versionForm==='normal')return candidates.find(r=>r.versionForm==='normal');
  const matches=candidates.filter(r=>r.versionForm!=='normal'&&((r.versionLineage||r.versionForm)===(f.versionLineage||f.versionForm)||r.versionForm===f.versionLineage||r.versionLineage===f.versionForm));
  return matches.length===1?matches[0]:null;
 }return null
}
function assetFolderArcNormal(rows,folder){return folder?.versionForm===null&&folder.versionArc!=null?rows.find(r=>r.parentId===folder.id&&r.versionForm==='normal'):null}
function assetFolderArcLabel(f){return 'Arc '+({1:'I',2:'II',3:'III',4:'IV'}[f.versionArc]||f.versionArc)}
function assetFolderArtEdge(rows,f,order=null){
 if(!f?.versionForm||f.versionInactive||assetFolderArtMode(f)==='own')return null;
 if(f.artMode==='custom'){const target=rows.find(r=>r.id===f.artSource);return target&&!target.versionInactive&&assetFolderArtPeer(rows,f,target)?target.id:null}
 return assetFolderPreviousForm(rows,f,order)?.id||null
}
function assetFolderArtResolve(rows,id,order=null){
 const seen=new Set(),chain=[];let f=rows.find(r=>r.id===id);
 while(f?.versionForm&&!f.versionInactive){if(seen.has(f.id))return {status:'cycle',source:null,chain};seen.add(f.id);chain.push(f.id);
  if(assetFolderArtMode(f)==='own')return {status:'own',source:f,chain};
  const next=assetFolderArtEdge(rows,f,order);if(!next)return {status:'unresolved',source:null,chain};f=rows.find(r=>r.id===next)
 }return {status:'unresolved',source:null,chain}
}
function assetFolderArtSet(rows,id,mode,source=null,order=null){
 const f=rows.find(r=>r.id===id);if(!f?.versionForm||f.versionInactive||!['own','auto','custom'].includes(mode))throw Error('Invalid artwork settings.');
 if(mode==='custom'){const target=rows.find(r=>r.id===source);if(!target||target.versionInactive||!assetFolderArtPeer(rows,f,target)||target.id===id)throw Error('Select another available version of this character.')}
 const next=assetFolderRead(rows.map(r=>r.id===id?{...r,artMode:mode,artSource:mode==='custom'?source:undefined}:r));
 assetFolderArtValidate(next,order,mode==='own'?rows:null);return next
}
function assetFolderArtValidate(rows,order=null,previous=null){
 for(const f of rows.filter(r=>r.versionForm&&!r.versionInactive))if(assetFolderArtResolve(rows,f.id,order).status==='cycle'&&(!previous||assetFolderArtResolve(previous,f.id,order).status!=='cycle'))throw Error('This change would create circular artwork inheritance. Change an inheritance source first.');
 return rows
}
function assetFolderArtWritable(rows,id){const f=assetFolderManagedForm(rows,id);return !f||assetFolderArtMode(f)==='own'}
function assetFolderTransformationDestination(rows,record){
 const form=assetFolderManagedForm(rows,record.parentId);
 if(!form||form.versionForm==='normal')return true;
 if(record.category==='Asset')return assetFolderTransformationPurpose(record.purpose);
 return record.parentId!==form.id&&record.category==='None';
}
function assetFolderValidateTransformationChanges(previous,next){
 const old=new Map(previous.map(f=>[f.id,f]));
 for(const f of next){
  if(f.versionArc!=null)continue;
  const before=old.get(f.id);
  if(before&&before.parentId===f.parentId&&before.category===f.category&&before.purpose===f.purpose&&assetFolderManagedForm(previous,before.id)?.id===assetFolderManagedForm(next,f.id)?.id)continue;
  if(!assetFolderTransformationDestination(next,f))throw Error('Transformation folders support only Portraits, Turnaround and Abilities. Other artwork belongs in Normal Form.');
 }
 return next
}
function assetFolderDeletedVersions(rows,records,readVersions){
 if(!readVersions)return new Set();const catalog=new Map(records.map(r=>[r.$id,r])),removed=new Set();
 for(const f of rows.filter(r=>r.versionArc!=null)){const owner=rows.find(r=>r.id===assetFolderContext(rows,f.id).characterFolderId),record=catalog.get(owner?.characterId);if(!record)continue;const model=readVersions(record);if(!model||model.invalid)continue;const arc=model.arcs?.[f.versionArc];if(f.versionArc==='1'&&f.versionForm==='normal')continue;
  if(!arc||(f.versionForm&&f.versionForm!=='normal'&&!arc.forms?.some(x=>x.id===f.versionForm)))for(const id of assetFolderSubtree(rows,f.id))removed.add(id)
 }return removed
}
function assetFolderArtLabel(f){return assetFolderArcLabel(f)+(f.versionForm==='normal'?'':' · '+f.name)}
function assetFolderVersionContext(rows,id){
 const byId=new Map(rows.map(f=>[f.id,f]));let f=byId.get(id),seen=new Set();
 while(f&&!seen.has(f.id)){seen.add(f.id);if(f.versionArc!=null&&f.versionForm)return {arc:f.versionArc,form:f.versionForm};if(f.category==='Character'||f.category==='World')break;f=byId.get(f.parentId)}
 return {arc:'1',form:'normal'}
}
/* Nearest World/Character boundary wins. An unlinked Character blocks inheritance
   from a different character. World identity is the private folder ID until a
   real world catalog exists; it is never a Plot category ID. */
function assetFolderContext(rows,id){
 const byId=new Map(rows.map(f=>[f.id,f])),seen=new Set();let f=byId.get(id),worldFolderId=null,characterFolderId=null,characterId=null,purpose=null;
 while(f&&!seen.has(f.id)){seen.add(f.id);
  if(purpose===null&&f.category==='Asset'&&f.purpose)purpose=f.purpose;
  if(f.category==='Character'&&characterFolderId===null){characterFolderId=f.id;characterId=f.characterId||null}
  if(f.category==='World'){worldFolderId=f.id;break}
  f=byId.get(f.parentId)
 }
 return {worldFolderId,characterFolderId,characterId,purpose}
}
function assetFolderCharacterChoices(records){
 const choices=new Map();for(const r of records||[]){if(!assetFolderId(r?.$id))continue;const name=String(r.name||'Unnamed character').trim().slice(0,150)||'Unnamed character';choices.set(r.$id,{id:r.$id,name,creator:String(r.createdBy||'').trim().slice(0,150)})}
 return [...choices.values()].sort((a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id))
}
function assetFolderSubtree(rows,id){const found=new Set([id]);let changed=true;while(changed){changed=false;for(const f of rows)if(found.has(f.parentId)&&!found.has(f.id)){found.add(f.id);changed=true}}return found}
function assetFolderCopy(rows,id,makeId=()=>crypto.randomUUID()){
 const root=rows.find(f=>f.id===id);if(!root)throw Error('Folder not found.');if(root.versionArc!=null)throw Error('Version folders are created automatically.');
 const subtree=assetFolderSubtree(rows,id),map=new Map([...subtree].map(key=>[key,makeId()]));
 return assetFolderRead([...rows,...rows.filter(f=>subtree.has(f.id)).map(f=>({...f,characterId:undefined,artMode:f.versionForm?'own':undefined,artSource:undefined,versionInactive:undefined,id:map.get(f.id),parentId:f.id===id?root.parentId:map.get(f.parentId),name:f.id===id?f.name.slice(0,93)+' (copy)':f.name}))])
}
function assetFolderMove(rows,id,parentId){if(!rows.some(f=>f.id===id)||assetFolderSubtree(rows,id).has(parentId))throw Error('Cannot move a folder inside itself or a descendant.');return assetFolderRead(rows.map(f=>f.id===id?{...f,parentId}:f))}
function assetFolderStore(user){
 const base=workspaceBase+'asset_folders/rows',path=base+'/'+encodeURIComponent(user);
 const permissions=['read','update','delete'].map(p=>p+'("user:'+user+'")');
 let revision=null,loaded=false;
 function guard(){if(authorized?.$id!==user)throw Error('Account changed.')}
 return {async load(){guard();let row;try{row=await request(path)}catch(e){if(e.status!==404)throw e;guard();try{row=await request(base,'POST',{rowId:user,data:{folders:'[]'},permissions})}catch(err){if(err.status!==409)throw err;row=await request(path)}}guard();const rows=assetFolderRead(row.folders);revision=row.$updatedAt;loaded=true;return rows},
 async save(rows){guard();if(!loaded)throw Error('Load the folder library first.');const valid=assetFolderRead(rows),fresh=await request(path);guard();if(fresh.$updatedAt!==revision)throw Error('Your folders changed in another tab. Refresh before editing.');const json=JSON.stringify(valid);if(new TextEncoder().encode(json).length>250000)throw Error('Folder library exceeds its metadata limit.');const updated=await request(path,'PATCH',{data:{folders:json}});guard();revision=updated.$updatedAt;return assetFolderRead(updated.folders)}}
}
function assetFolderIcon(color){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 64 48');svg.setAttribute('aria-hidden','true');svg.classList.add('asset-folder-icon');
 const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d','M3 9Q3 5 7 5H25L32 12H57Q61 12 61 16V40Q61 44 57 44H7Q3 44 3 40Z');p.setAttribute('fill',color);p.setAttribute('fill-opacity','.18');p.setAttribute('stroke',color);p.setAttribute('stroke-width','2');svg.append(p);return svg
}
/* Find the requested saved version by stable character / arc / form IDs, never by folder name. */
function assetFolderCharacterDestination(rows,target){
 const roots=rows.filter(f=>f.category==='Character'&&f.characterId===target.characterId);
 if(roots.length!==1)return {status:roots.length?'ambiguous':'unlinked',id:null};
 const root=roots[0],forms=rows.filter(f=>f.versionArc===target.arc&&f.versionForm===target.form&&!f.versionInactive&&assetFolderContext(rows,f.id).characterFolderId===root.id);
 if(forms.length===1)return {status:'exact',id:forms[0].id};
 return {status:'missing-version',id:root.id}
}
/* UI scope only: keep the full library manifest for validation and persistence.
   Do not cross nested World/Character boundaries or infer sharing from names. */
function assetFolderCharacterScope(rows,characterId){
 const roots=rows.filter(f=>f.category==='Character'&&f.characterId===characterId),ids=new Set(roots.map(f=>f.id)),rootIds=new Set(ids);
 let changed=true;
 while(changed){changed=false;for(const f of rows)if(ids.has(f.parentId)&&!ids.has(f.id)&&f.category!=='Character'&&f.category!=='World'){ids.add(f.id);changed=true}}
 return {roots,rootIds,ids}
}
function assetFolderScopedSync(rows,records,readVersions,entries,characterId){
 if(!characterId)return assetFolderSyncVersions(rows,records,readVersions,undefined,entries);
 const scope=assetFolderCharacterScope(rows,characterId);
 const included=new Set(scope.ids);for(const root of scope.roots){let p=rows.find(r=>r.id===root.parentId);while(p){included.add(p.id);p=rows.find(r=>r.id===p.parentId)}}
 const synced=assetFolderSyncVersions(rows.filter(r=>included.has(r.id)),records.filter(r=>r.$id===characterId),readVersions,undefined,entries),nextScope=assetFolderCharacterScope(synced,characterId);
 const byId=new Map(synced.filter(r=>nextScope.ids.has(r.id)).map(r=>[r.id,r]));
 return assetFolderRead([...rows.map(r=>scope.ids.has(r.id)?byId.get(r.id)||r:r),...synced.filter(r=>nextScope.ids.has(r.id)&&!included.has(r.id))])
}
function assetFolderScopedPath(rows,id,scope=null){
 const path=[];let f=rows.find(r=>r.id===id);
 while(f&&(!scope||scope.ids.has(f.id))){path.unshift(f);if(scope?.rootIds.has(f.id))break;f=rows.find(r=>r.id===f.parentId)}
 return path
}
function mountAssetFolders(host,store,isCurrent=()=>true,assets=null,loadCharacters=async()=>[],readVersions=null,options={}){
 const target=options.target||null;let pendingTarget=!!target,scope=null;
 const visible=id=>!target||!!scope?.ids.has(id),scopeRoot=id=>!!scope?.rootIds.has(id);
 function updateScope(){scope=target?assetFolderCharacterScope(rows,target.characterId):null}
 function canChangeTree(id){return !target||visible(id)&&!scopeRoot(id)&&[...assetFolderSubtree(rows,id)].every(key=>visible(key)&&!scopeRoot(key))}
 function canAdd(){return (!target||visible(current))&&assetFolderArtWritable(rows,current)}
 let rows=[],current=null,busy=false,ready=false,characters=[],catalogRecords=[],catalogFailed=false,dependencyExtras={extra:[],issues:[]};const expanded=new Set();
 const root=el('section',undefined,'asset-folders'),toolbar=el('div',undefined,'asset-folder-toolbar'),breadcrumbs=el('nav',undefined,'asset-folder-breadcrumbs'),tree=el('aside',undefined,'asset-folder-tree'),grid=el('div',undefined,'asset-folder-grid'),status=el('p','','asset-folder-status'),layout=el('div',undefined,'asset-folder-layout'),mainArea=el('div',undefined,'asset-folder-main');
 status.setAttribute('role','status');breadcrumbs.setAttribute('aria-label','Folder path');tree.setAttribute('aria-label','Folder tree');
 const add=action('+ New folder',()=>edit(null)),refresh=action('Refresh',()=>void load());toolbar.append(el('span',target?'Character folders':'Private library','asset-folder-private'),add,refresh);const guidance=el('div',undefined,'asset-folder-guidance'),assetHost=el('div',undefined,'asset-folder-assets-host');if(!target)toolbar.append(action('Example library',()=>assetFolderShowExample(root)));if(assets&&typeof assetShareDialog==='function')toolbar.append(action('Sharing & permissions',()=>{if(!ready||busy)return;assetShareDialog(root,authorized.$id,isCurrent,target?.characterId||null)}));if(assets)toolbar.append(action('Artwork usage report',()=>{if(!ready||busy)return;const index=dependencyIndex();assetDependencyShow(root,index,target?index.entries.filter(a=>visible(a.folderId)).map(a=>a.id):null)}));const targetStatus=el('p','','tag-helper');if(target){targetStatus.setAttribute('role','status');toolbar.append(action('Current character folder',()=>goToTarget()));mainArea.append(targetStatus)}mainArea.append(breadcrumbs,guidance,grid,assetHost);layout.append(tree,mainArea);root.append(toolbar,status,layout);host.replaceChildren(root);
 function dependencyIndex(folders=rows,items=assets?.model?.list()||[]){return assetDependencyIndex({folders,entries:items,characters:catalogRecords,readVersions,extra:dependencyExtras.extra,issues:[...dependencyExtras.issues,...(catalogFailed?['Character catalog unavailable']:[]),...(catalogRecords.length>=1000?['Character scan reached the 1000-record limit']:[])]})}
 function message(t){status.textContent=t}
 function lock(on){busy=on;for(const b of root.querySelectorAll('button,input,select'))b.disabled=on;add.disabled=on||!ready||!canAdd()}
 function characterLabel(id){const c=characters.find(x=>x.id===id);return c?c.name:'Unavailable character ('+id+')'}
 function children(id){const parent=rows.find(f=>f.id===id);if(parent?.versionForm&&assetFolderArtMode(parent)!=='own')return [];const rank=f=>f.versionArc==null?100:f.versionForm==='normal'?0:f.versionForm===null?20+Number(f.versionArc||0):10;return rows.filter(f=>visible(f.id)&&(target&&id===null?scopeRoot(f.id):f.parentId===id&&(!target||!scopeRoot(f.id)))).sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name)||a.id.localeCompare(b.id))}
 function open(id){if(id!==null&&!visible(id))return;current=id;for(const f of assetFolderScopedPath(rows,id,scope))expanded.add(f.id);draw()}
 function goToTarget(){if(!target||!ready||busy||!isCurrent())return;const dest=assetFolderCharacterDestination(rows,target);pendingTarget=dest.status!=='exact';open(dest.id)}
 function draw(){if(!isCurrent())return;assets?.clearPreviews();assetHost.replaceChildren();tree.replaceChildren();grid.replaceChildren();breadcrumbs.replaceChildren();guidance.replaceChildren();
  if(!target||scope?.roots.length!==1){const home=action(target?'Character folders':'My folders',()=>open(null));home.classList.add('asset-folder-tree-root');home.setAttribute('aria-current',current===null?'page':'false');tree.append(home)}
  function branch(parent,depth){for(const f of children(parent)){const line=el('div',undefined,'asset-folder-tree-line');line.style.setProperty('--folder-depth',depth);const toggle=action(expanded.has(f.id)?'▾':'▸',()=>{expanded.has(f.id)?expanded.delete(f.id):expanded.add(f.id);draw()});toggle.classList.add('asset-folder-tree-toggle');toggle.setAttribute('aria-label','Expand or collapse '+f.name);toggle.setAttribute('aria-expanded',String(expanded.has(f.id)));toggle.style.visibility=children(f.id).length?'visible':'hidden';const link=action(f.name,()=>open(f.id));link.classList.add('asset-folder-tree-link');link.prepend(assetFolderIcon(f.color));link.setAttribute('aria-current',current===f.id?'page':'false');line.append(toggle,link);tree.append(line);if(expanded.has(f.id))branch(f.id,depth+1)}}
  branch(null,0);if(!target||scope?.roots.length!==1)breadcrumbs.append(action(target?'Character folders':'My folders',()=>open(null)));const path=assetFolderScopedPath(rows,current,scope);for(const item of path){if(breadcrumbs.childElementCount)breadcrumbs.append(el('span','/'));breadcrumbs.append(action(item.name,()=>open(item.id)))}
  const active=rows.find(f=>f.id===current&&visible(f.id)),managed=assetFolderManagedForm(rows,current),writable=assetFolderArtWritable(rows,current),binding=managed?assetFolderArtResolve(rows,managed.id):null,inherited=!!managed&&!writable,displayFolder=inherited&&active?.id===managed.id?binding?.source:null,suggestions=!writable||active?.category==='Character'&&rows.some(r=>r.parentId===active.id&&(r.versionForm==='normal'||r.versionArc!=null&&r.versionForm===null))?[]:assetFolderSuggestions(active,rows),slots=assetFolderSlotOverview(active);
  if(target){
   const dest=assetFolderCharacterDestination(rows,target);
   targetStatus.textContent=dest.status==='unlinked'?'No Character folder is linked to this profile ID. Create or link it in My Asset Library from your creator profile, then reopen or refresh Manage Folders.':dest.status==='ambiguous'?'Several Character folders link to this profile. Choose the intended folder manually; duplicate slot assignments can conflict.':dest.status==='missing-version'?'This Arc/Form folder is not available in the saved character yet. Save the character first if this is a new draft version, then reopen Manage Folders.':current===dest.id?'Current character Arc/Form folder. Folder changes are independent of your character draft.':'Use Current character folder to return to the selected Arc/Form.';
   if(dest.status==='exact'&&current===dest.id&&assets){
    const checks=el('section',undefined,'asset-folder-guide'),items=assets.model.list();checks.append(el('h3','Profile artwork bindings'),el('p','These are the named slots resolved for this character version, including inheritance. Empty or conflicting slots do not display old profile artwork. Showcase and Front may substitute for each other.','tag-helper'));
    for(const purpose of ['Portraits','Turnaround'])for(const [slot,label] of assetFolderSlots({category:'Asset',purpose})){
     const found=assetSlotResolve(items,rows,{...target,purpose,slot});
     checks.append(el('p',label+': '+(found.status==='bound'?'Linked — '+found.asset.name:found.status==='conflict'?'Conflict — '+found.matches.length+' assignments':found.status==='empty'?'No named image assigned':found.status)));
    }
    const gallery=assetProfileGalleryResolve(items,rows,target);checks.append(el('p','Additional Artwork: '+(gallery.status==='resolved'?gallery.assets.length+' image(s) · follows this Arc’s Normal Form':gallery.status)));guidance.append(checks)
   }
  }
  if(current===null&&!target){const intro=el('div',undefined,'asset-folder-guide');intro.append(el('h3','Not sure where to start?'),el('p','Explore the Paradox / Ness example library. Create only the folders you need.'),action('Explore example',()=>assetFolderShowExample(root)));guidance.append(intro)}
  if(active){const context=assetFolderContext(rows,active.id),section=el('section',undefined,'asset-folder-guide');section.append(el('h3','Folder connections'));
   const world=rows.find(f=>f.id===context.worldFolderId),character=rows.find(f=>f.id===context.characterFolderId);
   section.append(el('p','World: '+(world?world.name+(world.id===active.id?' (this folder)':' (inherited)'):'Not connected')));
   section.append(el('p','Character: '+(context.characterId?characterLabel(context.characterId)+(character?.id===active.id?' (linked)':' (inherited)'):character?'Not linked · '+character.name:'Not connected')));
   if(context.purpose)section.append(el('p','Asset purpose: '+context.purpose));if(active.versionArc!=null){const tagged=active.versionForm===null||rows.some(r=>r.id===active.parentId&&r.versionArc!=null&&r.versionForm===null);section.append(el('p','Managed character version'+(tagged?' · '+assetFolderArcLabel(active):' · No timeline assigned')+(active.versionForm?' · '+active.name:''),'tag-helper'))}
   if(active.category==='Character'&&!target)section.append(action('Edit character connection',()=>edit(active)));
   const arcNormal=assetFolderArcNormal(rows,active),setting=arcNormal||active;
   if(setting.versionForm){const mode=assetFolderArtMode(setting),settingBinding=assetFolderArtResolve(rows,setting.id),arcParent=rows.find(r=>r.id===setting.parentId&&r.versionForm===null&&r.versionArc!=null);section.append(el('p','Artwork: '+({own:'Custom Artwork',auto:'Automatic Inheritance',custom:'Custom Inheritance'}[mode])));if(setting.versionInactive)section.append(el('p','This version is not active in the saved character. Disabled versions retain their artwork; deleted versions can be removed on refresh.','tag-helper'));else{const edge=assetFolderArtEdge(rows,setting);if(mode!=='own')section.append(el('p',settingBinding?.source?'Source: '+assetFolderArtLabel(settingBinding.source)+(edge!==settingBinding.source.id?' (through inheritance chain)':''):settingBinding?.status==='cycle'?'Circular inheritance detected. Choose a different source or Custom Artwork.':'No source currently available. The inheritance setting is retained.','tag-helper'));
    if(active.versionForm==='normal'&&arcParent)section.append(action('Open Arc artwork settings',()=>open(arcParent.id)));
    else if(arcNormal||setting.versionForm!=='normal')section.append(action('Artwork settings',()=>editArt(setting)))}}
   if(active.versionForm&&active.versionForm!=='normal')section.append(el('p','Only Portraits, Turnaround and Abilities are form-specific. All other artwork follows this Arc’s Normal Form.','tag-helper'));
   if(catalogFailed)section.append(el('p','Character list unavailable. Existing links are preserved; refresh to retry.','tag-helper'));
   guidance.append(section)
  }
  if(suggestions.length){const guide=el('section',undefined,'asset-folder-guide'),choices=el('div',undefined,'asset-folder-suggestions');guide.append(el('h3','Suggested subfolders'),el('p','Optional starter folders for this category. You can rename, move or delete them.'));for(const [name,category,purpose,color,repeatable] of suggestions){const b=action('+ '+name,()=>edit(null,{name:repeatable?'':name,category,purpose,color}));b.style.setProperty('--folder-suggestion-color',color);choices.append(b)}guide.append(choices);guidance.append(guide)}
  if(slots&&!assets)guidance.append(slots);
  for(const item of inherited?(displayFolder?children(displayFolder.id):[]):children(current)){const card=el('article',undefined,'asset-folder-card');card.style.setProperty('--folder-color',item.color);card.dataset.folderId=item.id;const enter=action('',()=>open(item.id));enter.classList.add('asset-folder-enter');enter.setAttribute('aria-label','Open '+item.name);enter.append(assetFolderIcon(item.color),el('strong',item.name),el('small',item.category==='None'?'Folder':item.category+(item.purpose?' · '+item.purpose:'')),el('small',children(item.id).length+' subfolder(s)'));const connection=assetFolderContext(rows,item.id);if(connection.characterId)enter.append(el('small','↳ '+characterLabel(connection.characterId)));const tools=el('div',undefined,'asset-folder-card-tools');const rename=action('Edit',()=>edit(item)),copy=action('Copy',()=>void commit(()=>assetFolderCopy(rows,item.id),assets?'Folder structure copied. Explicit character links cleared; images remain in the original folder.':'Folder copied. Explicit character links cleared.')),remove=action('×',async()=>{const count=assetFolderSubtree(rows,item.id).size;if(await paradoxConfirm('Delete "'+item.name+'" and '+(count-1)+' nested folder(s)? This removes folder metadata only. Folders containing assets must be emptied first.',{title:'Delete folder?',confirmLabel:'Delete',danger:true}))void commit(()=>rows.filter(r=>!assetFolderSubtree(rows,item.id).has(r.id)),'Folder deleted.')});remove.setAttribute('aria-label','Delete '+item.name);if(inherited){enter.append(el('small','Inherited · opens source folder'));card.append(enter)}else if(target&&!canChangeTree(item.id)&&item.versionArc==null){card.append(enter)}else if(item.versionArc==null){if(managed&&managed.versionForm!=='normal'&&!assetFolderTransformationDestination(rows,item))enter.append(el('small','Existing folder · move to Normal Form'));tools.append(rename,copy,remove);card.append(enter,tools)}else{enter.append(el('small',item.versionInactive?'Inactive version':(item.versionForm||assetFolderArcNormal(rows,item))?({own:'Custom Artwork',auto:'Automatic Inheritance',custom:'Custom Inheritance'}[assetFolderArtMode(assetFolderArcNormal(rows,item)||item)]):'Automatically managed'));card.append(enter)}grid.append(card)}
  if(!children(current).length&&!slots&&!assets){const empty=el('div',undefined,'asset-folder-empty');empty.append(el('h3','This folder is empty'),el('p','Create a folder to organize your creative assets. File uploads arrive in a later phase.'),action('+ New folder',()=>edit(null)));grid.append(empty)}
  if(assets&&(!target||active)&&(!inherited||displayFolder)&&(active?.versionForm!==null||active.versionArc==null||assets.model.list().some(a=>a.folderId===active.id)))assets.render(assetHost,displayFolder||active,rows,{redraw:draw,message,lock,isCurrent,readOnly:inherited,scope:target?scope:null,dependencies:dependencyIndex()});
  lock(busy);add.disabled=busy||!ready||!canAdd();
 }
 async function load(){if(busy)return;lock(true);message('Loading private folders…');try{rows=await store.load();if(!isCurrent())return;await assets?.load(rows);if(!isCurrent())return;try{catalogRecords=await loadCharacters();characters=assetFolderCharacterChoices(catalogRecords);catalogFailed=false}catch{catalogRecords=[];characters=[];catalogFailed=true}if(!isCurrent())return;dependencyExtras=await assetDependencyExtraSources();if(!isCurrent())return;let synced=assetFolderScopedSync(rows,catalogRecords,readVersions,assets?.model?.list()||[],target?.characterId);
 const deleted=assetFolderDeletedVersions(synced,target?catalogRecords.filter(r=>r.$id===target.characterId):catalogRecords,readVersions);if(target){const allowed=assetFolderCharacterScope(synced,target.characterId);for(const id of [...deleted])if(![...assetFolderSubtree(synced,id)].every(key=>allowed.ids.has(key)&&!allowed.rootIds.has(key))){for(const key of assetFolderSubtree(synced,id))deleted.delete(key);let parent=synced.find(r=>r.id===id);while(parent){deleted.delete(parent.id);parent=synced.find(r=>r.id===parent.parentId)}}}const items=assets?.model?.list()||[],affected=items.filter(a=>deleted.has(a.folderId));
 if(deleted.size&&(!affected.length||(store.saveStructure&&await assetDependencyConfirm(dependencyIndex(synced,items),affected.map(a=>a.id),'Remove deleted-version folders and artwork assignments',['Other versions may lose inherited artwork.'])))){if(!isCurrent())return;
  synced=synced.filter(f=>!deleted.has(f.id));
  if(affected.length){rows=await store.saveStructure(synced,items.filter(a=>!deleted.has(a.folderId)));if(!isCurrent())return;await assets.load(rows);if(!isCurrent())return}
 }
 if(JSON.stringify(synced)!==JSON.stringify(rows)){assets?.validateFolders(synced);rows=await store.save(synced);if(!isCurrent())return}ready=true;updateScope();if(current&&(!rows.some(r=>r.id===current)||!visible(current)))current=scope?.roots.length===1?scope.roots[0].id:null;message('');if(pendingTarget){const dest=assetFolderCharacterDestination(rows,target);pendingTarget=dest.status!=='exact';open(dest.id)}else draw()}catch(e){if(isCurrent()){ready=false;message(e.status===404?'Folder storage is not configured. See the Phase 12.1 Appwrite setup guide.':e.message||'Unable to load folders.')}}finally{if(isCurrent()){lock(false);if(!ready)for(const b of [...grid.querySelectorAll('button'),...assetHost.querySelectorAll('button,input,select'),...guidance.querySelectorAll('button')])b.disabled=true}}}
 async function commit(change,success){if(busy||!ready||!isCurrent())return false;let next;try{const changed=change();if(target){const after=assetFolderCharacterScope(changed,target.characterId);for(const old of rows)if(!visible(old.id)||scopeRoot(old.id)){const updated=changed.find(r=>r.id===old.id);if(JSON.stringify(updated)!==JSON.stringify(old))throw Error('Manage this folder in My Asset Library.')}for(const folder of changed)if(!rows.some(r=>r.id===folder.id)&&!after.ids.has(folder.id))throw Error('Choose a destination inside this character’s folders.');for(const old of rows.filter(r=>visible(r.id)))if(changed.some(r=>r.id===old.id)&&!after.ids.has(old.id))throw Error('Choose a destination inside this character’s folders.')}
 next=assetFolderScopedSync(changed,catalogRecords,readVersions,assets?.model?.list()||[],target?.characterId);assetFolderArtValidate(next,null,rows);assetFolderValidateTransformationChanges(rows,next);assets?.validateFolders(next);if(assets){const before=dependencyIndex(),after=dependencyIndex(next),affected=before.entries.filter(a=>{const old=before.usage(a.id).refs.map(r=>r.kind+'/'+r.key).sort().join('|'),now=after.usage(a.id).refs.map(r=>r.kind+'/'+r.key).sort().join('|');return old!==now}).map(a=>a.id),lostFolders=[...before.folderRefs].filter(([id])=>rows.some(f=>f.id===id)&&!next.some(f=>f.id===id));if((affected.length||lostFolders.length)&&!await assetDependencyConfirm(before,affected,'Change folder connections',lostFolders.map(([id])=>'Saved relationship folder link may become unavailable: '+id)))return false;if(!isCurrent()||busy)return false}}catch(e){message(assets&&/Destination folder no longer exists|Invalid asset slot/.test(e.message)?'Move or unassign affected assets before deleting the folder or changing its purpose.':e.message);return false}lock(true);try{const saved=await store.save(next);if(!isCurrent())return false;rows=saved;updateScope();if(current&&(!rows.some(r=>r.id===current)||!visible(current)))current=scope?.roots.length===1?scope.roots[0].id:null;message(success);if(pendingTarget&&assetFolderCharacterDestination(rows,target).status==='exact'){pendingTarget=false;open(assetFolderCharacterDestination(rows,target).id)}else draw();return true}catch(e){if(isCurrent())message(e.message||'Unable to save folder.');return false}finally{if(isCurrent())lock(false)}}
 function editArt(item){
  if(!ready||busy||item.versionInactive||!visible(item.id))return;
  const d=el('dialog',undefined,'asset-folder-dialog'),form=el('form'),mode=el('select'),source=el('select'),error=el('p','','notice');
  for(const [id,label] of [['auto','Automatic Inheritance'],['custom','Custom Inheritance'],['own','Custom Artwork']]){const o=el('option',label);o.value=id;mode.append(o)}mode.value=assetFolderArtMode(item);
  const placeholder=el('option','Choose a source version');placeholder.value='';source.append(placeholder);
  for(const f of rows.filter(r=>r.id!==item.id&&!r.versionInactive&&assetFolderArtPeer(rows,item,r))){try{assetFolderArtSet(rows,item.id,'custom',f.id)}catch{continue}const o=el('option',assetFolderArtLabel(f));o.value=f.id;source.append(o)}
  if(item.artSource&&!Array.from(source.options).some(o=>o.value===item.artSource)){const o=el('option','Previous source unavailable');o.value=item.artSource;o.disabled=true;source.append(o)}
  source.value=item.artSource||'';const sourceField=workspaceField('Inherit from',source);
  function sync(){sourceField.hidden=mode.value!=='custom'}mode.addEventListener('change',sync);sync();
  const save=el('button','Save artwork settings','action');save.type='submit';form.append(el('h3',assetFolderArtLabel(item)),workspaceField('Artwork mode',mode),sourceField,el('p','Inheritance shares the complete live source collection, including empty slots. Choose Custom Artwork before adding independent illustrations. Existing independent assets must be moved or removed before switching to inheritance.','tag-helper'),error,action('Cancel',()=>d.close()),save);
  d.append(form);root.append(d);d.addEventListener('close',()=>d.remove(),{once:true});form.addEventListener('submit',async e=>{e.preventDefault();if(busy)return;const ids=assetFolderSubtree(rows,item.id);if(mode.value!=='own'&&assetFolderArtMode(item)==='own'&&(assets?.model?.list()||[]).some(a=>ids.has(a.folderId))){error.textContent='Move or remove your independent artwork before switching to inheritance.';return}const ok=await commit(()=>assetFolderArtSet(rows,item.id,mode.value,source.value),'Artwork settings saved.');if(ok)d.close();else error.textContent=status.textContent});d.showModal()
 }
 function edit(item,suggestion=null){if(!ready||busy||item?.versionArc!=null||!assetFolderArtWritable(rows,item?.id??current)||(target&&(item?!canChangeTree(item.id):!canAdd())))return;const d=el('dialog',undefined,'asset-folder-dialog'),form=el('form'),name=el('input'),color=el('input'),category=el('select'),purpose=el('input'),parent=el('select'),error=el('p','','notice');name.required=true;name.maxLength=100;name.value=item?.name||suggestion?.name||'';if(!item&&suggestion?.category==='Character')name.placeholder='Character name';color.type='color';color.value=item?.color||suggestion?.color||assetFolderDefaultColor;purpose.maxLength=100;purpose.value=item?.purpose||suggestion?.purpose||'';purpose.placeholder='e.g. Relationship sprites';for(const v of (target?['None','Asset']:assetFolderCategories)){const o=el('option',v);o.value=v;category.append(o)}category.value=item?.category||suggestion?.category||'None';
  const excluded=item?assetFolderSubtree(rows,item.id):new Set();if(!target){const rootOption=el('option','My folders');rootOption.value='';parent.append(rootOption)}function label(f){return assetFolderScopedPath(rows,f.id,scope).map(r=>r.name).join(' / ')}for(const f of rows.filter(r=>visible(r.id)&&!excluded.has(r.id)&&assetFolderArtWritable(rows,r.id)).sort((a,b)=>label(a).localeCompare(label(b)))){const o=el('option',label(f));o.value=f.id;parent.append(o)}parent.value=(item?item.parentId:current)||'';
  const purposeList=el('datalist');purposeList.id='asset-folder-purpose-options';for(const value of assetFolderPurposes){const option=el('option');option.value=value;purposeList.append(option)}purpose.setAttribute('list',purposeList.id);const purposeField=workspaceField('Asset purpose',purpose);purposeField.append(purposeList);const characterSelect=el('select'),none=el('option','Not linked');none.value='';characterSelect.append(none);
  for(const choice of (target?characters.filter(c=>c.id===target.characterId):characters)){const o=el('option',choice.name+(choice.creator?' · '+choice.creator:'')+' ['+choice.id+']');o.value=choice.id;characterSelect.append(o)}
  if(item?.characterId&&!characters.some(x=>x.id===item.characterId)){const o=el('option',characterLabel(item.characterId)+' · keep existing link');o.value=item.characterId;characterSelect.append(o)}
  characterSelect.value=item?.characterId||'';const characterField=workspaceField('Linked character',characterSelect);
  if(catalogFailed)characterField.append(el('small','Character list unavailable; refresh to select another character. Existing link can be kept or removed.','tag-helper'));
  function sync(){purposeField.hidden=category.value!=='Asset';characterField.hidden=category.value!=='Character'}
  let categoryManual=!!item||!!suggestion,purposeManual=!!item||!!suggestion,colorManual=!!item||!!suggestion;
  function applyDefaults(){if(item)return;const defaults=assetFolderCreationDefaults(rows.find(r=>r.id===parent.value),name.value);
   if(!categoryManual)category.value=defaults.category;
   if(!purposeManual)purpose.value=category.value==='Asset'&&defaults.category==='Asset'?defaults.purpose:'';
   if(!colorManual)color.value=category.value===defaults.category?defaults.color:assetFolderDefaultColor;
   sync()
  }
  category.addEventListener('change',()=>{categoryManual=true;sync()});
  purpose.addEventListener('input',()=>{purposeManual=true});color.addEventListener('input',()=>{colorManual=true});color.addEventListener('change',()=>{colorManual=true});
  parent.addEventListener('change',applyDefaults);name.addEventListener('input',applyDefaults);
  if(!item&&!suggestion)applyDefaults();else sync();
  const buttons=el('div',undefined,'asset-folder-toolbar asset-folder-dialog-actions'),cancel=action('Cancel',()=>d.close()),save=el('button',item?'Save folder':'Create','action');save.type='submit';buttons.append(cancel,save);form.append(el('h3',item?'Edit folder':'New folder'),workspaceField('Name',name),workspaceField('Category',category),purposeField,characterField,workspaceField('Parent folder',parent),workspaceField('Color',color),el('p','Character links are optional and use stable profile IDs. World folders establish a private world context. Nested folders inherit the nearest context; moving them can change it. Links never grant access to your library.','tag-helper'),error,buttons);d.append(form);root.append(d);d.addEventListener('close',()=>d.remove(),{once:true});form.addEventListener('submit',async e=>{e.preventDefault();if(!name.value.trim()){error.textContent='Enter a folder name.';return}const record={id:item?.id||crypto.randomUUID(),parentId:parent.value||null,name:name.value.trim(),color:color.value,category:category.value,purpose:category.value==='Asset'?purpose.value.trim():'',...(category.value==='Character'&&characterSelect.value?{characterId:characterSelect.value}:{})};if(target&&(!visible(record.parentId)||!['None','Asset'].includes(record.category))){error.textContent='Choose a folder inside this character’s collection.';return}if(!assetFolderTransformationDestination(rows,record)&&(!item||item.parentId!==record.parentId||item.category!==record.category||item.purpose!==record.purpose)){error.textContent='Transformation folders support only Portraits, Turnaround and Abilities. Other artwork belongs in Normal Form.';return}if(!assetFolderArtWritable(rows,record.parentId)||record.category==='Asset'&&rows.some(r=>r.versionArc==='1'&&r.versionForm==='normal'&&assetFolderContext(rows,r.id).characterFolderId===record.parentId&&assetFolderArtMode(r)!=='own')){error.textContent='Choose Custom Artwork in the destination version first.';return}if(item?.category==='Character'&&((record.category!=='Character'&&rows.some(r=>r.parentId===item.id&&r.versionArc!=null))||((item.characterId||'')!==(record.characterId||'')&&rows.some(r=>r.parentId===item.id&&r.versionArc!=null&&(r.versionArc!=='1'||r.versionForm!=='normal'))))){error.textContent='This character has managed version folders. Keep its character connection until version migration is available.';return}if(item&&(item.parentId!==record.parentId||item.category!==record.category||(item.characterId||'')!==(record.characterId||''))&&!await paradoxConfirm('This may change inherited folder connections for this folder and its descendants. No character profiles or images will be modified. Continue?',{title:'Change folder connection?',confirmLabel:'Continue'}))return;if(!isCurrent()||busy||!d.open)return;const ok=await commit(()=>item?rows.map(r=>r.id===item.id?record:r):[...rows,record],item?'Folder updated.':'Folder created.');if(ok&&d.open)d.close();else error.textContent=status.textContent});d.showModal();name.focus()
 }
 void load();return {reload:load,isBusy:()=>busy,async navigateAsset(chosen){if(busy||!isCurrent())return;await load();if(!ready||!isCurrent())return;const asset=assets?.model?.list().find(a=>a.id===chosen.assetId);if(!asset||!visible(asset.folderId)){message('Image is not available in this folder view.');return}open(asset.folderId);const tile=[...assetHost.querySelectorAll('[data-asset-id]')].find(x=>x.dataset.assetId===asset.id);if(tile){tile.classList.add('asset-search-target');tile.scrollIntoView({block:'nearest'});message('Found: '+asset.name)}}}
}
function renderAssetFolders(view){if(!authorized)return;const user=authorized.$id,body=characterShell('My Asset Library');body.append(action('← My profile',()=>{location.hash='profile'}));const host=el('div'),store=assetLibraryStore(user),assets=folderAssetController(folderAssetModel(),store),current=()=>alive(view,user)&&authorized?.labels?.includes('paradoxcreator');let library;
 body.append(action('Search library',async()=>{if(library.isBusy())return;try{const chosen=await chooseAssetLibraryImage({browseOnly:true,isCurrent:current});if(chosen&&current())await library.navigateAsset(chosen)}catch(e){if(current())alert(e.message||'Unable to search library.')}}),action('Preview automatic slots',async()=>{if(library.isBusy())return;try{await assetSlotPreview({load:()=>assetPickerReadOnlySource(user),isCurrent:current})}catch(e){if(current())alert(e.message||'Unable to preview slots.')}}),host);
 library=mountAssetFolders(host,store,current,assets,()=>listCharacters(1000),readCharacterVersions);const observer=new MutationObserver(()=>{if(!host.isConnected||!current()){assets.clearPreviews();observer.disconnect()}});observer.observe(main,{childList:true,subtree:true})
}
