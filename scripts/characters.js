'use strict';
const tagPath='/tablesdb/6b0d445d000f2de8cecf/tables/6b0d6604003a4a63a1bf/rows';
const tagDefaultColor='#29E8F1';
let showcasePage=0,showcaseSort='recent',showcaseSearch='',showcaseTags=new Set(),showcaseTagMode='all';
function tagRow(id){return tagPath+'/'+encodeURIComponent(id)}
function characterTagIds(row){return Array.isArray(row?.tagIds)?[...new Set(row.tagIds.filter(id=>typeof id==='string'&&id))]:[]}
function safeTagColor(color){return /^#[0-9a-f]{6}$/i.test(color??'')?color:tagDefaultColor}
function tagOrder(a,b){return (a.position??999999)-(b.position??999999)||String(a.name).localeCompare(String(b.name),undefined,{sensitivity:'base'})||String(a.$id).localeCompare(String(b.$id))}
function normalizedTagName(name){return String(name??'').trim().normalize('NFKC').toLowerCase()}
async function listTags(){
 const out=[];let cursor='';
 for(;;){
  const p=new URLSearchParams();p.append('queries[]',query('limit',[100]));if(cursor)p.append('queries[]',query('cursorAfter',[cursor]));
  const result=await request(tagPath+'?'+p);
  if(!Array.isArray(result?.rows))throw Error('Invalid tags response');
  out.push(...result.rows);if(result.rows.length<100)return out.sort(tagOrder);
  const next=result.rows.at(-1)?.$id;if(!next||next===cursor)throw Error('Tag pagination failed');cursor=next
 }
}
function tagError(e){return e.status===401||e.status===403?'Tag access denied. Check the creator label and Character Tags table permissions.':e.status===404?'Character Tags table or tag not found.':e.status===400?'Appwrite rejected the tag data. Check the table columns and tagIds array.':e.status===409?'Another change conflicts with this one. Refresh and try again.':'Could not load or save tags. Check your connection and try again.'}
function tagChip(tag,button=false){
 const chip=el(button?'button':'span',undefined,'tag-chip');if(button)chip.type='button';
 chip.style.setProperty('--tag-color',safeTagColor(tag.color));
 chip.append(el('span',tag.name||'Unnamed tag'));
 if(tag.isArchived){chip.classList.add('tag-archived');chip.append(el('small','Archived'))}
 return chip
}
function tagsFor(row,tags){const ids=new Set(characterTagIds(row));return tags.filter(t=>ids.has(t.$id))}
function legacyCategory(row,tags){
 const value=String(row?.category??'').trim();if(!value)return '';
 return tagsFor(row,tags).some(t=>normalizedTagName(t.name)===normalizedTagName(value))?'':value
}
function profileTags(row,tags,failed=false){
 const line=el('div',undefined,'profile-tags');
 for(const tag of tagsFor(row,tags))line.append(tagChip(tag));
 const unknown=characterTagIds(row).filter(id=>!tags.some(t=>t.$id===id));
 if(unknown.length&&!failed)line.append(el('span',unknown.length+' unavailable tag'+(unknown.length===1?'':'s'),'tag-legacy'));
 const legacy=legacyCategory(row,tags);if(legacy)line.append(el('span','Previous category: '+legacy,'tag-legacy'));
 if(failed)line.append(el('span','Tags unavailable — refresh to retry.','tag-legacy'));
 return line
}
function tagPicker(row){
 const wrap=el('fieldset',undefined,'tag-picker');wrap.append(el('legend','Tags'));
 const status=el('p','Loading available tags…','tag-helper'),choices=el('div',undefined,'tag-options');wrap.append(status,choices);
 const selected=new Set(characterTagIds(row));let loaded=false,changed=false,clearLegacy=null;
 const state={wrap,selected,get loaded(){return loaded},get changed(){return changed},get clearLegacy(){return !!clearLegacy?.checked},
 reset(){if(!loaded)return;for(const chip of choices.querySelectorAll('[aria-pressed=true]'))chip.click();if(clearLegacy)clearLegacy.checked=true},
 populate(tags){
  loaded=true;choices.replaceChildren();status.hidden=true;status.textContent='';
  for(const t of tags){
   if(t.isArchived&&!selected.has(t.$id))continue;
   const chip=tagChip(t,true);
   function sync(){chip.setAttribute('aria-pressed',String(selected.has(t.$id)));chip.classList.toggle('tag-selected',selected.has(t.$id));chip.disabled=!!t.isArchived&&!selected.has(t.$id)}
   chip.addEventListener('click',()=>{if(selected.has(t.$id))selected.delete(t.$id);else if(!t.isArchived)selected.add(t.$id);changed=true;sync()});sync();choices.append(chip)
  }
  for(const id of selected){if(tags.some(t=>t.$id===id))continue;const chip=tagChip({name:'Unavailable tag — remove',color:'#aeb5c2'},true);chip.classList.add('tag-selected');chip.setAttribute('aria-pressed','true');chip.addEventListener('click',()=>{selected.delete(id);changed=true;chip.remove()});choices.append(chip)}
  if(!choices.childElementCount)choices.append(el('p','No tags yet. Create your own in Settings → Character tags.'));
  if(row?.category){const legacy=el('div',undefined,'tag-legacy-box');legacy.append(el('p','Previous category: '+row.category));const label=el('label',' Remove previous category when saving');clearLegacy=el('input');clearLegacy.type='checkbox';label.prepend(clearLegacy);legacy.append(label);wrap.append(legacy)}
 },
 fail(){status.hidden=false;status.textContent='Tags could not be loaded. You can still edit other fields; existing tags and category will be kept.'}
 };return state
}
async function manageCharacterTags(){
 if(!authorized)return;
 const user=authorized.$id,view=++viewVersion,body=characterShell('Manage tags');body.classList.add('tag-manager');
 const toolbar=flexBar();toolbar.append(action('← Back to settings',()=>{location.hash='settings'}),action('Refresh',()=>void manageCharacterTags()));body.append(toolbar);
 body.append(el('p','Create your own shared tags. Renaming or recoloring a tag updates every assigned character. Archived tags stay on existing profiles but cannot be assigned to new characters.'));
 const status=el('p','Loading tags…','notice');status.setAttribute('role','status');body.append(status);
 try{
  const tags=await listTags();if(!alive(view,user))return;
  let chars=null;try{chars=await listCharacters(1000)}catch{}if(!alive(view,user))return;
  status.remove();
  const usage=new Map();if(chars)for(const row of chars)for(const id of characterTagIds(row))usage.set(id,(usage.get(id)||0)+1);
  if(!chars||chars.length>=1000)body.append(el('p',chars?'Usage counts include the first 1,000 characters only.':'Character usage counts are unavailable.','tag-helper'));
  const bar=flexBar();bar.append(action('+ Create tag',()=>tagManagerEditor(null,tags)));body.append(bar);
  if(!tags.length)body.append(el('p','No tags yet. Create your first tag together!','notice'));
  for(const archived of [false,true]){
   const group=tags.filter(t=>(t.isArchived===true)===archived);if(!group.length)continue;
   const section=el('section',undefined,'tag-manager-group');section.append(el('h3',archived?'Archived tags':'Active tags'));
   for(const tag of group){
    const line=el('div',undefined,'tag-manager-row');line.append(tagChip(tag),el('span',chars?(usage.get(tag.$id)||0)+' character'+((usage.get(tag.$id)||0)===1?'':'s'):'Usage unavailable','tag-helper'));
    const controls=el('div',undefined,'tag-manager-actions');controls.append(action('Edit',()=>tagManagerEditor(tag,tags)));
    const toggle=action(archived?'Restore':'Archive',async()=>{
     if(toggle.disabled||!alive(view,user))return;
     if(!archived&&!confirm('Archive "'+tag.name+'"? Existing character assignments will be kept.'))return;
     toggle.disabled=true;status.hidden=false;status.textContent='Saving…';body.append(status);
     try{const latest=await request(tagRow(tag.$id));if(!alive(view,user))return;if(latest.$updatedAt!==tag.$updatedAt){status.textContent='This tag changed. Refresh before editing.';return}await request(tagRow(tag.$id),'PATCH',{data:{isArchived:!archived}});if(alive(view,user))void manageCharacterTags()}
     catch(e){if(alive(view,user))status.textContent=tagError(e)}finally{toggle.disabled=false}
    });
    controls.append(toggle);line.append(controls);section.append(line)
   }body.append(section)
  }
 }catch(e){if(alive(view,user))status.textContent=tagError(e)}
}
function tagManagerEditor(tag,tags){
 if(!authorized)return;const user=authorized.$id,view=++viewVersion,body=characterShell(tag?'Edit tag':'Create tag');body.classList.add('tag-manager');
 const form=el('form',undefined,'tag-editor');
 const name=plotField(form,'Tag name *');name.required=true;name.maxLength=100;name.value=tag?.name??'';
 const color=plotField(form,'Tag color');color.type='color';color.value=safeTagColor(tag?.color);
 const position=plotField(form,'Display order (smaller numbers appear first)');position.type='number';position.min='0';position.max='1000000';position.step='1';position.required=true;position.value=String(tag?.position??Math.min(1000000,Math.max(0,...tags.map(t=>t.position??0))+10));
 const preview=el('div',undefined,'tag-options');
 function drawPreview(){preview.replaceChildren(tagChip({name:name.value.trim()||'Tag preview',color:color.value}))}
 name.addEventListener('input',drawPreview);color.addEventListener('input',drawPreview);drawPreview();form.append(preview);
 const status=el('p','','notice');status.hidden=true;status.setAttribute('role','status');
 const bar=flexBar(),save=el('button','Save tag','action');save.type='submit';const cancel=action('Cancel',()=>void manageCharacterTags());bar.append(save,cancel);form.append(status,bar);body.append(form);
 const id=tag?.$id??crypto.randomUUID();let saving=false;
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(saving||!alive(view,user))return;
  const value=name.value.trim(),pos=Number(position.value);status.hidden=false;
  if(!value||!Number.isInteger(pos)||pos<0||pos>1000000){status.textContent='Enter a tag name and valid display order.';return}
  saving=true;save.disabled=cancel.disabled=true;status.textContent='Saving…';
  const data={name:value,color:safeTagColor(color.value),position:pos,isArchived:tag?.isArchived===true};
  try{
   const fresh=await listTags();if(!alive(view,user))return;
   if(fresh.some(t=>t.$id!==id&&normalizedTagName(t.name)===normalizedTagName(value))){status.textContent='A tag with this name already exists (possibly archived).';return}
   if(tag){const latest=fresh.find(t=>t.$id===id);if(!latest||latest.$updatedAt!==tag.$updatedAt){status.textContent='This tag changed. Reopen it before editing.';return}await request(tagRow(id),'PATCH',{data})}
   else{const prior=fresh.find(t=>t.$id===id);if(prior){if(!Object.entries(data).every(([k,v])=>prior[k]===v))throw Object.assign(Error('Conflict'),{status:409})}else await request(tagPath,'POST',{rowId:id,data,permissions:[]})}
   if(alive(view,user))void manageCharacterTags()
  }catch(e){if(alive(view,user))status.textContent=tagError(e)}finally{saving=false;save.disabled=cancel.disabled=false}
 })
}


const characterArcs=[['1','Arc I','#39B9FF'],['2','Arc II','#DDB77E'],['3','Arc III','#72D9AC'],['4','Arc IV','#BBA0F1']];
let showcaseArc='1';

const profilePointGroups={appearance:['Hair color','Hairstyle','Eye color','Skin','Body type','Outfit','Misc.'],basic:['Height','Weight','Sexuality','Birthday','Birthplace','Profession'],personality:['Positive traits','Negative traits','Quirks','Mannerisms','Hobbies','Talents','Catchphrases']};
function readProfilePoints(value){
 try{const p=JSON.parse(value||'{}');return Object.fromEntries(Object.keys(profilePointGroups).map(k=>[k,Array.isArray(p?.[k])?p[k].filter(x=>x&&typeof x.label==='string'&&typeof x.value==='string').map(x=>({label:x.label,value:x.value})):[]]))}catch{return {appearance:[],basic:[],personality:[]}}
}
function profilePointsEditor(row,groups=['appearance','basic']){
 const points=readProfilePoints(row?.profilePoints),wrap=el('div',undefined,'profile-points-editor');
 let dirty=false;
 function draw(){
  wrap.replaceChildren();
  for(const [key,title] of [['appearance','Appearance'],['basic','Basic Information'],['personality','Personality']].filter(([key])=>groups.includes(key))){
   const section=el('fieldset',undefined,'profile-points-fieldset');section.dataset.pointGroup=key;section.append(el('legend',title));
   const choices=el('div',undefined,'profile-point-choices');
   function add(label){if(!label||points[key].some(p=>p.label.toLowerCase()===label.toLowerCase()))return;points[key].push({label,value:''});dirty=true;draw();wrap.querySelector('[data-point-group="'+key+'"]').querySelectorAll('.profile-point-value').item(points[key].length-1)?.focus()}
   for(const label of profilePointGroups[key]){const b=action(label,()=>add(label));b.disabled=points[key].some(p=>p.label.toLowerCase()===label.toLowerCase());choices.append(b)}
   const custom=action('+ Add custom point',()=>{const label=prompt('Name of the new information point:')?.trim().slice(0,100);if(label)add(label)});
   section.append(el('span','+ Add points','profile-points-label'),choices,custom);
   for(const p of points[key]){
    const line=el('div',undefined,'profile-point-input'),input=el(key==='personality'?'textarea':'input');if(key==='personality')input.rows=2;input.className='profile-point-value';input.value=p.value;input.maxLength=2000;input.setAttribute('aria-label',p.label);
    input.addEventListener('input',()=>{p.value=input.value;dirty=true});
    const remove=action('×',()=>{points[key]=points[key].filter(x=>x!==p);dirty=true;draw()});remove.title='Remove '+p.label;remove.setAttribute('aria-label',remove.title);
    line.append(workspaceField(p.label,input),remove);section.append(line)
   }
   wrap.append(section)
  }
 }
 draw();return {wrap,get changed(){return dirty},reset(){for(const key of groups)points[key]=[];dirty=true;draw()},value:()=>JSON.stringify(points)}
}
function profilePointCards(row){
 const p=readProfilePoints(row.profilePoints),grid=el('div',undefined,'profile-point-grid');
 for(const [key,title] of [['appearance','Appearance'],['basic','Basic Information']]){
  const values=p[key].filter(x=>x.value.trim()),legacy=key==='appearance'?row.appearance:null;
  if(!values.length&&!legacy)continue;
  const section=el('section',undefined,'profile-info-card profile-point-card'),list=el('dl');
  section.append(el('h2',title));
  for(const item of values){const line=el('div');line.append(el('dt',item.label+':'),el('dd',item.value));list.append(line)}
  if(values.length)section.append(list);if(legacy)section.append(el('p',legacy));grid.append(section)
 }
 return grid
}


const lifeStatuses=[['alive','Alive','#24e67d'],['dead','Dead','#888888'],['missing','Missing','#b9c9d8'],['revived','Revived','#e5c52e']];
function validLifeStatus(v){return lifeStatuses.some(([k])=>k===v)?v:'alive'}
function lifeStatusBadge(value){
 const key=validLifeStatus(value),[,label,color]=lifeStatuses.find(([k])=>k===key);
 const badge=el('span',undefined,'life-status-badge life-'+key);badge.style.setProperty('--life-color',color);badge.title=label;badge.setAttribute('role','img');badge.setAttribute('aria-label','Status: '+label);badge.tabIndex=0;
 const heart='<path fill="currentColor" d="M24 42C19 37 4 25 4 15C4 4 17 2 24 11C31 2 44 4 44 15C44 25 29 37 24 42Z"/>';
 const detail={alive:'<path d="M7 23h10l4-8 5 15 4-7h11" fill="none" stroke="#174c35" stroke-width="2.4" stroke-linejoin="round"/>',dead:'<path d="m13 14 7 7m0-7-7 7m15-7 7 7m0-7-7 7M14 28h20m-16-3v6m6-6v6m6-6v6" stroke="#414141" stroke-width="2" fill="none"/>',missing:'<path d="M19 17c0-7 13-7 13 0 0 5-8 5-8 11" fill="none" stroke="#455461" stroke-width="2.8" stroke-linecap="round"/><circle cx="24" cy="33" r="1.8" fill="#455461"/>',revived:'<ellipse cx="24" cy="4" rx="11" ry="3" stroke="currentColor" stroke-width="2" fill="none"/><path d="m5 34 2 4 4 2-4 2-2 4-2-4-3-2 3-2Zm34 0 2 4 4 2-4 2-2 4-2-4-3-2 3-2Z" fill="currentColor"/>'};
 badge.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true">'+heart+detail[key]+'</svg>';return badge
}
function lifeStatusPicker(value,onChange){
 const wrap=el('fieldset',undefined,'life-status-picker');wrap.append(el('legend','Status'));const group=el('div',undefined,'life-status-options');group.setAttribute('role','group');group.setAttribute('aria-label','Character status');
 let selected=validLifeStatus(value);const buttons=[];
 function paint(){for(const [key,b] of buttons){b.classList.toggle('selected',key===selected);b.setAttribute('aria-pressed',String(key===selected))}}
 for(const [key,label] of lifeStatuses){const b=action('',()=>{selected=key;paint();onChange(key)});b.className='life-status-choice';b.append(lifeStatusBadge(key),el('span',label));b.querySelector('.life-status-badge').removeAttribute('tabindex');buttons.push([key,b]);group.append(b)}
 wrap.append(group);paint();wrap.setLifeStatus=value=>{selected=validLifeStatus(value);paint()};return wrap
}


function validEmotionSheetId(value){return typeof value==='string'&&value.length<=36&&value.length>0?value:null}
function personalityContent(row){
 const points=readProfilePoints(row.profilePoints).personality.filter(x=>x.value.trim());
 const image=validEmotionSheetId(row.emotionSheetId);
 if(!points.length&&!String(row.personality??'').trim()&&!image)return null;
 const content=el('div',undefined,'profile-personality-content');
 if(points.length){
  const list=el('dl',undefined,'profile-personality-points');
  for(const item of points){const line=el('div');line.append(el('dt',item.label+':'),el('dd',item.value));list.append(line)}
  content.append(list)
 }
 if(String(row.personality??'').trim())content.append(el('p',row.personality));
 if(image){
  const title=el('div',undefined,'profile-emotions-heading');title.append(el('span','Emotions'));
  const button=el('button',undefined,'profile-emotion-sheet profile-artwork-tile');button.type='button';button.setAttribute('aria-label','View emotion sheet');button.append(profileArtworkImage(image,'Emotion sheet',row.moduleArtworkBindings?.[image]));button.addEventListener('click',()=>openProfileArtworkLightbox(image,'Emotion sheet',button,row.moduleArtworkBindings?.[image]));
  content.append(title,button)
 }
 return content
}
function emotionSheetEditor(value,onChange,context=null){
 const wrap=el('fieldset',undefined,'profile-points-fieldset profile-emotion-editor');wrap.append(el('legend','Emotions'));
 const preview=el('div',undefined,'profile-emotion-preview'),file=el('input'),status=el('p','','notice');status.hidden=true;status.setAttribute('role','status');
 file.type='file';file.accept='.png,.jpg,.jpeg,.webp,.gif';file.setAttribute('aria-label','Upload emotion sheet');
 let id=validEmotionSheetId(value),pending=null,changed=false,artContext=context?.row?.$id?{loading:true}:null,refreshToken=0;
 const remove=action('Remove emotion sheet',()=>{if(!confirm('Remove this emotion sheet from this version? The original image will be kept.'))return;id=null;pending=null;changed=true;file.value='';render();onChange()});
 function render(){
  preview.replaceChildren();remove.disabled=!id&&!pending;file.closest('label')?.toggleAttribute('hidden',!!artContext?.linked);file.hidden=!!(artContext?.linked||artContext?.loading);remove.hidden=!!(artContext?.linked||artContext?.loading);if(artContext?.loading){preview.append(el('p','Loading artwork…','tag-helper'));return}
  if(artContext?.linked){const r=moduleArtworkResolve(artContext,{},'emotionSheetId','Emotion sheets','sheet');if(r.id){const b=el('button',undefined,'profile-artwork-tile');b.type='button';b.append(profileArtworkImage(r.id,'Emotion sheet',r.binding));b.addEventListener('click',()=>openProfileArtworkLightbox(r.id,'Emotion sheet',b,r.binding));preview.append(b)}else preview.append(el('p','No Emotion Sheet assigned.'));preview.append(el('p','Manage Folders → Emotion Sheets → Emotion Sheet.','tag-helper'));return}
  if(pending){const img=el('img');img.alt='Emotion sheet preview';const url=URL.createObjectURL(pending.file);const clean=()=>URL.revokeObjectURL(url);img.addEventListener('load',clean,{once:true});img.addEventListener('error',clean,{once:true});img.src=url;preview.append(img)}
  else if(id){const button=el('button',undefined,'profile-artwork-tile');button.type='button';button.append(profileArtworkImage(id,'Emotion sheet'));button.addEventListener('click',()=>openProfileArtworkLightbox(id,'Emotion sheet',button));preview.append(button)}
  else preview.append(el('p','No emotion sheet yet.'));
 }
 file.addEventListener('change',()=>{if(artContext?.linked||artContext?.loading)return;const image=file.files?.[0];if(!image)return;if(!validPlotImage(image)){status.hidden=false;status.textContent='Choose a supported image up to 5 MB.';file.value='';return}pending={file:image,id:crypto.randomUUID()};changed=true;status.hidden=true;render();onChange()});
 wrap.append(el('p','Upload one complete expression sheet with your own drawings and labels. PNG transparency is preserved. Up to 5 MB.'),preview,workspaceField('Choose or replace emotion sheet',file),remove,status);render();
 async function refreshArtwork(){if(!context?.row?.$id)return;const token=++refreshToken,source=await characterArtworkSource(context.user);if(token!==refreshToken||!alive(context.view,context.user))return;artContext=moduleArtworkContext(context.row,context.arc,context.form,source);render()}
 void refreshArtwork();return {wrap,refreshArtwork,get changed(){return changed},get id(){return id},get pending(){return pending},reset(){if(artContext?.linked)return;id=null;pending=null;changed=true;file.value='';render();onChange()}}
}

const formContentSections=['personality','backstory','abilities','inventory'];
function readFormContentModes(value){const out={};for(const key of formContentSections){if(['inherit','custom','empty'].includes(value?.[key]))out[key]=value[key]}return out}
const formCoreFields=['nickname','pronouns','age','race','description','appearance','notes','gender','appearancePoints','basicPoints'];
function readFormCoreModes(value){const out={};for(const key of formCoreFields){if(['inherit','custom','empty'].includes(value?.[key]))out[key]=value[key]}return out}
function variantData(row){return {...Object.fromEntries([...fields.filter(([k])=>k!=='name').map(([k])=>k),'race','gender','portraitId','profilePoints',...turnaroundImageViews.map(([k])=>k)].map(k=>[k,typeof row?.[k]==='string'?row[k]:null])),profileArtwork:readProfileArtwork(row?.profileArtwork),emotionSheetId:validEmotionSheetId(row?.emotionSheetId),backstoryBlocks:readBackstoryBlocks(row?.backstoryBlocks),abilityEntries:readAbilities(row?.abilityEntries),inventory:readInventory(row?.inventory)}}

function readCharacterVersions(row){
 const fallback={arcs:{'1':{enabled:true,normal:null,forms:[],showcase:'normal',lifeStatus:'alive'}},defaultArc:'1'};
 if(!row?.characterVersions)return fallback;
 try{
  const p=JSON.parse(row.characterVersions),arcs={};
  if(!p.arcs||typeof p.arcs!=='object')throw Error('arcs');
  for(const [id] of characterArcs){
   const a=p.arcs[id];if(!a)continue;
   if(!Array.isArray(a.forms)||(id!=='1'&&!a.normal))throw Error('variant');
   const seen=new Set(),forms=a.forms.map(f=>{if(!f||typeof f.id!=='string'||f.id==='normal'||seen.has(f.id)||typeof f.name!=='string'||!f.data)throw Error('form');seen.add(f.id);return {id:f.id,name:f.name,...(typeof f.artLineageId==='string'&&/^[a-zA-Z0-9._-]{1,36}$/.test(f.artLineageId)?{artLineageId:f.artLineageId}:{}),symbol:typeof f.symbol==='string'?f.symbol:'✦',data:variantData(f.data),contentModes:readFormContentModes(f.contentModes),coreModes:readFormCoreModes(f.coreModes)}});
   arcs[id]={enabled:a.enabled!==false,normal:id==='1'?null:variantData(a.normal),forms,showcase:seen.has(a.showcase)?a.showcase:'normal',lifeStatus:validLifeStatus(a.lifeStatus),...(id==='1'?{profileArtwork:readProfileArtwork(a.profileArtwork),emotionSheetId:validEmotionSheetId(a.emotionSheetId),backstoryBlocks:readBackstoryBlocks(a.backstoryBlocks),abilityEntries:readAbilities(a.abilityEntries),inventory:readInventory(a.inventory),rightSideViewId:validEmotionSheetId(a.rightSideViewId),race:typeof a.race==='string'?a.race.slice(0,150):null}:{})}
  }
  const first=characterArcs.find(([id])=>arcs[id]?.enabled);if(!first)throw Error('empty');
  return {arcs,defaultArc:arcs[p.defaultArc]?.enabled?p.defaultArc:first[0],relationshipOverview:readRelationshipOverview(p.relationshipOverview),relationshipPairs:readRelationshipPairs(p.relationshipPairs,'1'),relationshipArcOverviews:readRelationshipArcOverviews(p.relationshipArcOverviews),relationshipArcPairs:readRelationshipArcPairs(p.relationshipArcPairs)}
 }catch{return {...fallback,invalid:true}}
}
function resolveCharacterVariant(row,v,arc,form='normal'){
 const a=v.arcs[arc];if(!a?.enabled)return row;
 const selected=a.forms.find(f=>f.id===form),data=selected?.data||a.normal||{};const resolved={...row,...data,race:arc==='1'&&form==='normal'?a.race??null:data.race??null,profileArtwork:readProfileArtwork(arc==='1'&&form==='normal'?a.profileArtwork:data.profileArtwork),emotionSheetId:validEmotionSheetId(arc==='1'&&form==='normal'?a.emotionSheetId:data.emotionSheetId),backstoryBlocks:readBackstoryBlocks(arc==='1'&&form==='normal'?a.backstoryBlocks:data.backstoryBlocks),abilityEntries:readAbilities(arc==='1'&&form==='normal'?a.abilityEntries:data.abilityEntries),inventory:readInventory(arc==='1'&&form==='normal'?a.inventory:data.inventory),rightSideViewId:validEmotionSheetId(arc==='1'&&form==='normal'?a.rightSideViewId:data.rightSideViewId),lifeStatus:validLifeStatus(a.lifeStatus)};
 if(selected){const modes=readFormContentModes(selected.contentModes),normal=resolveCharacterVariant(row,v,arc,'normal');
  const core=readFormCoreModes(selected.coreModes);
  for(const key of formCoreFields.filter(k=>!k.endsWith('Points'))){if(core[key]==='inherit')resolved[key]=normal[key]??null;else if(core[key]==='empty')resolved[key]=null}
  const points=readProfilePoints(resolved.profilePoints),normalPoints=readProfilePoints(normal.profilePoints);
  for(const [key,group] of [['appearancePoints','appearance'],['basicPoints','basic']]){if(core[key]==='inherit')points[group]=normalPoints[group];else if(core[key]==='empty')points[group]=[]}
  resolved.profilePoints=JSON.stringify(points);
  resolved.moduleEmotionEmpty=modes.personality==='empty';resolved.moduleAbilityForm=modes.abilities==='inherit'?'normal':form;
  if(modes.personality==='inherit'||modes.personality==='empty'){const p=readProfilePoints(resolved.profilePoints);p.personality=modes.personality==='inherit'?readProfilePoints(normal.profilePoints).personality:[];resolved.profilePoints=JSON.stringify(p);resolved.personality=modes.personality==='inherit'?normal.personality:null;resolved.emotionSheetId=modes.personality==='inherit'?normal.emotionSheetId:null}
  if(modes.backstory==='inherit'||modes.backstory==='empty'){resolved.backstory=modes.backstory==='inherit'?normal.backstory:null;resolved.backstoryBlocks=modes.backstory==='inherit'?normal.backstoryBlocks:[]}
  if(modes.abilities==='inherit'||modes.abilities==='empty'){resolved.abilities=modes.abilities==='inherit'?normal.abilities:null;resolved.abilityEntries=modes.abilities==='inherit'?normal.abilityEntries:[]}
  if(modes.inventory==='inherit'||modes.inventory==='empty')resolved.inventory=modes.inventory==='inherit'?normal.inventory:null;
 }return resolved
}
function characterArcButtons(selected,available,choose,filter=false){
 const group=el('div',undefined,'character-arc-buttons');group.setAttribute('role','group');group.setAttribute('aria-label',filter?'Filter by story arc':'Character story arc');
 for(const [id,label,color] of characterArcs){
  const b=action(label,()=>choose(id));b.className='character-arc-button';b.style.setProperty('--arc-color',color);b.disabled=!available(id);b.classList.toggle('arc-selected',id===selected&&!b.disabled);b.setAttribute('aria-pressed',String(id===selected&&!b.disabled));b.title=b.disabled?'Absent in '+label:filter&&id===selected?'Click again to show all arcs':label;group.append(b)
 }return group
}
function characterFormButtons(a,selected,choose){
 if(!a.forms.length)return null;
 const layer=el('div',undefined,'character-form-buttons'),normal=action('⊙',()=>choose('normal'));
 normal.className='character-form-button';normal.title='Normal form';normal.setAttribute('aria-label','Normal form');normal.setAttribute('aria-pressed',String(selected==='normal'));normal.classList.toggle('form-selected',selected==='normal');
 const current=a.forms.find(f=>f.id===selected)||a.forms.find(f=>f.id===a.showcase)||a.forms[0];
 const right=el('div',undefined,'character-form-choice'),menu=el('div',undefined,'character-form-menu');menu.hidden=true;
 const alternate=action(current.symbol||'✦',()=>{if(a.forms.length===1){choose(current.id);return}menu.hidden=!menu.hidden;alternate.setAttribute('aria-expanded',String(!menu.hidden))});
 alternate.className='character-form-button';alternate.title=current.name;alternate.setAttribute('aria-label',a.forms.length>1?'Choose transformation':current.name);alternate.classList.toggle('form-selected',selected!=='normal');alternate.setAttribute('aria-pressed',String(selected!=='normal'));
 if(a.forms.length>1){alternate.append(el('small',' ▾'));alternate.setAttribute('aria-expanded','false');for(const form of a.forms)menu.append(action((form.symbol||'✦')+' '+form.name,()=>choose(form.id)))}
 right.append(alternate,menu);layer.append(normal,right);return layer
}

/* Copy a transformation as an independent version; share only immutable artwork references. */
function duplicateCharacterForm(model,sourceArc,sourceForm,targetArc,id){
 const source=model.arcs[sourceArc]?.forms.find(f=>f.id===sourceForm),target=model.arcs[targetArc];
 if(!source||!target?.enabled||target.forms.some(f=>f.id===id))return null;
 const names=new Set(target.forms.map(f=>f.name.trim().toLowerCase()));
 const original=(source.name.trim()||'New form').slice(0,80);
 let name=original,n=1;
 while(names.has(name.toLowerCase())){const suffix=n===1?' (copy)':' (copy '+n+')';name=original.slice(0,80-suffix.length)+suffix;n++}
 const lineage=source.artLineageId||source.id,artLineageId=sourceArc!==targetArc&&!target.forms.some(f=>(f.artLineageId||f.id)===lineage)?lineage:id;
 const form={id,name,artLineageId,symbol:source.symbol,data:variantData(source.data),contentModes:readFormContentModes(source.contentModes),coreModes:readFormCoreModes(source.coreModes)};
 target.forms.push(form);return form
}

/* Private library bindings are render-only, never written to shared profiles. */
async function characterArtworkSource(user){try{return await assetPickerReadOnlySource(user)}catch(error){console.warn('Private character artwork library unavailable:',error?.message||'Unknown error');return null}}
function characterArtworkDisplay(row,arc,form,source){
 if(!source)return {...row,showcaseImage:row.fullBodyId||null};
 const roots=source.folders.filter(f=>f.category==='Character'&&f.characterId===row.$id);
 if(!roots.length)return {...row,showcaseImage:row.fullBodyId||null};
 const result={...row},bindings={};
 const fields=[['portraitId','Portraits','portrait'],['showcaseImage','Portraits','showcase'],['fullBodyId','Turnaround','front'],['sideViewId','Turnaround','side-left'],['rightSideViewId','Turnaround','side-right'],['backViewId','Turnaround','back']];
 // A connected private library is authoritative even when slots are empty.
 // Do not display obsolete shared references, and do not persist this projection.
 for(const [key,purpose,slot] of fields){
  result[key]=null;
  if(roots.length!==1)continue;
  const requestedForm=assetFolderTransformationPurpose(purpose)?form:'normal';
  const version=source.folders.find(f=>f.versionArc===arc&&f.versionForm===requestedForm&&assetFolderContext(source.folders,f.id).characterFolderId===roots[0].id);
  if(!version||!assetFolderArtResolve(source.folders,version.id).source)continue;
  const found=assetSlotResolve(source.entries,source.folders,{characterId:row.$id,arc,form,purpose,slot});
  if(found.status==='bound'){result[key]=found.asset.file.remoteId;bindings[key]={source,asset:found.asset}}
 }
 if(bindings.showcaseImage&&!bindings.fullBodyId){result.fullBodyId=result.showcaseImage;bindings.fullBodyId=bindings.showcaseImage}
 if(!result.showcaseImage&&bindings.fullBodyId){result.showcaseImage=result.fullBodyId;bindings.showcaseImage=bindings.fullBodyId}
 const gallery=assetProfileGalleryResolve(source.entries,source.folders,{characterId:row.$id,arc,form});
 result.privateGallery=gallery.assets.map(asset=>({id:asset.id,fileId:asset.file.remoteId,title:asset.name,privateBinding:{source,asset}}));
 result.privateGalleryStatus=gallery.status;result.privateArtwork=bindings;
 return moduleArtworkProjection(result,moduleArtworkContext(row,arc,form,source))
}
function fullBodyFrame(row,key='fullBodyId',placeholder=true){
 const frame=el('div',undefined,'showcase-figure');
 if(placeholder)frame.innerHTML='<svg viewBox="0 0 140 320" aria-hidden="true" fill="currentColor"><ellipse cx="70" cy="30" rx="21" ry="25"/><path d="M65 51h10v14l23 8 9 67-7 43-8-1 2-43-8-48-5 82 14 120 29 10v5l-43-1-13-112-13 112-43 4v-5l30-13 15-120-6-82-8 48 2 43-8 1-7-43 9-67 23-8Z"/></svg>';
 if(row[key]&&authorized){artworkPending(frame);portraitNodes.set(frame,{id:row[key],user:authorized.$id,url:'',privateBinding:row.privateArtwork?.[key]});portraitObserver.observe(frame)}
 return frame
}
function showcaseCard(row,arc,form){
 const card=el('button',undefined,'showcase-card');card.type='button';card.setAttribute('aria-label','Open '+(row.name||'Unnamed')+' profile');
 card.append(el('strong',row.name||'Unnamed','showcase-name'),fullBodyFrame(row,'showcaseImage'));
 card.addEventListener('click',()=>void openCharacter(row.$id,arc,form));return card
}
function sortShowcase(items,sort){
 const byName=(a,b)=>String(a.name??'').localeCompare(String(b.name??''),undefined,{sensitivity:'base',numeric:true})||String(a.$id).localeCompare(String(b.$id));
 return items.sort((a,b)=>sort==='az'?byName(a,b):sort==='za'?-byName(a,b):String(b[sort==='created'?'$createdAt':'$updatedAt']??'').localeCompare(String(a[sort==='created'?'$createdAt':'$updatedAt']??''))||byName(a,b))
}
async function renderCharacters(view){
 const user=authorized.$id,wrap=el('section',undefined,'character-showcase');wrap.setAttribute('aria-label','Characters');
 const tools=el('div',undefined,'showcase-tools'),search=el('input');search.type='search';search.placeholder='Search characters';search.setAttribute('aria-label','Search characters');search.value=showcaseSearch;
 const sort=el('select');sort.setAttribute('aria-label','Sort characters');
 for(const [value,label] of [['recent','Recently updated'],['az','Name A–Z'],['za','Name Z–A'],['created','Newest added']]){const opt=el('option',label);opt.value=value;sort.append(opt)}
 if(showcaseSort==='category')showcaseSort='recent';sort.value=showcaseSort;const sortLabel=el('label','Sort by…');sortLabel.append(sort);const arcFilters=el('div',undefined,'showcase-arc-filters');tools.append(arcFilters,search,sortLabel);wrap.append(tools);const filters=el('div',undefined,'showcase-tag-filters');wrap.append(filters);
 const status=el('p','Loading characters…','showcase-status');status.setAttribute('role','status');wrap.append(status);
 const grid=el('div',undefined,'showcase-grid');wrap.append(grid);
 const bottom=el('div',undefined,'showcase-bottom'),paging=el('div',undefined,'showcase-paging'),actions=el('div',undefined,'showcase-actions');
 const next=action('↓',()=>{showcasePage++;draw()}),prev=action('↑',()=>{showcasePage--;draw()});next.className='showcase-arrow showcase-next';prev.className='showcase-arrow showcase-prev';next.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path fill="currentColor" d="M13 3h14v18h9L20 38 4 21h9z"/></svg>';prev.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20 2 36 19h-9v18H13V19H4z"/></svg>';next.setAttribute('aria-label','Next characters');prev.setAttribute('aria-label','Previous characters');next.title='Next characters';prev.title='Previous characters';next.disabled=prev.disabled=true;
 const page=el('span','','showcase-page');paging.append(next,prev,page);
 actions.append(action('+ Add character',()=>editor(null)),action('Refresh',()=>show('characters')));bottom.append(paging,actions);wrap.append(bottom);const loading=beginPageLoad(view,user,'Loading characters…');
 let rows=[],tags=[],artSource=null;let loaded=false;
 function draw(){
  if(!loaded||!alive(view,user))return;
  arcFilters.replaceChildren(characterArcButtons(showcaseArc,()=>true,id=>{showcaseArc=showcaseArc===id?null:id;showcasePage=0;draw()},true));
  const term=showcaseSearch.toLowerCase().trim(),variants=rows.flatMap(row=>{const v=readCharacterVersions(row),arc=showcaseArc||v.defaultArc,a=v.arcs[arc];return a?.enabled?[{...characterArtworkDisplay(resolveCharacterVariant(row,v,arc,a.showcase),arc,a.showcase,artSource),arc,form:a.showcase}]:[]}),items=sortShowcase(variants.filter(r=>{const ids=characterTagIds(r);const matchesText=[r.name,r.nickname,r.category,r.pronouns,...tagsFor(r,tags).map(t=>t.name)].some(v=>String(v??'').toLowerCase().includes(term));const matchesTags=!showcaseTags.size||(showcaseTagMode==='all'?[...showcaseTags].every(id=>ids.includes(id)):[...showcaseTags].some(id=>ids.includes(id)));return matchesText&&matchesTags}),showcaseSort);
  const pages=Math.max(1,Math.ceil(items.length/4));showcasePage=Math.max(0,Math.min(showcasePage,pages-1));
  grid.replaceChildren(...items.slice(showcasePage*4,showcasePage*4+4).map(r=>showcaseCard(r,r.arc,r.form)));
  status.textContent=rows.length===0?'No characters yet. Add your first character!':items.length===0?'No matching characters.':items.length+' character'+(items.length===1?'':'s')+(rows.length===1000?' · First 1,000 loaded':'');
  page.textContent=items.length?'Page '+(showcasePage+1)+' / '+pages:'';next.disabled=showcasePage+1>=pages;prev.disabled=showcasePage===0;
 }
 search.addEventListener('input',()=>{showcaseSearch=search.value;showcasePage=0;draw()});sort.addEventListener('change',()=>{showcaseSort=sort.value;showcasePage=0;draw()});
 try{
 rows=await listCharacters();if(!alive(view,user))return;artSource=await characterArtworkSource(user);if(!alive(view,user))return;
 try{
  tags=await listTags();if(!alive(view,user))return;
  showcaseTags=new Set([...showcaseTags].filter(id=>tags.some(t=>t.$id===id&&!t.isArchived)));
  const active=tags.filter(t=>!t.isArchived);
  if(active.length){
   const chips=el('div',undefined,'tag-options showcase-filter-options');chips.setAttribute('role','group');chips.setAttribute('aria-label','Filter characters by tags');chips.title='Select tags to match all selected tags. Deselect every tag to show all characters.';filters.append(chips);
   showcaseTagMode='all';
   const buttons=new Map();
   for(const tag of active){
    const b=tagChip(tag,true);b.classList.add('showcase-filter-tag');b.title='Filter by '+tag.name;buttons.set(tag.$id,b);
    b.addEventListener('click',()=>{if(showcaseTags.has(tag.$id))showcaseTags.delete(tag.$id);else showcaseTags.add(tag.$id);showcasePage=0;refreshChips();draw()});chips.append(b)
   }
   function refreshChips(){for(const [id,b] of buttons){b.classList.toggle('tag-selected',showcaseTags.has(id));b.setAttribute('aria-pressed',String(showcaseTags.has(id)))}}
   refreshChips()
  }else filters.append(el('p','No active tags yet. Create your own in Settings → Character tags.','tag-helper'))
 }catch(e){if(!alive(view,user))return;showcaseTags.clear();filters.append(el('p',tagError(e),'tag-helper'))}
 loaded=true;draw();loading.finish(wrap)
 }catch(e){if(alive(view,user)){status.textContent=charsError(e);loading.finish(wrap)}}finally{loading.cancel()}
}


const turnaroundViews=[['fullBodyId','Front'],['sideViewId','Side'],['backViewId','Back']];
const turnaroundSideViews=[['sideViewId','Left'],['rightSideViewId','Right']];
const turnaroundImageViews=[turnaroundViews[0],...turnaroundSideViews,turnaroundViews[2]];
function turnaroundGroup(key){return key==='rightSideViewId'?'sideViewId':key}
function turnaroundAvailable(row,key){return key==='sideViewId'?turnaroundSideViews.some(([k])=>!!row[k]):!!row[key]}
function turnaroundSideChoice(row,preferred='sideViewId'){return row[preferred]?preferred:turnaroundSideViews.find(([k])=>row[k])?.[0]||'sideViewId'}

function creatorCreditName(row){return typeof row?.createdBy==='string'?row.createdBy.trim():''}
function creatorCreditId(row){return typeof row?.createdById==='string'&&/^[a-zA-Z0-9._-]{1,36}$/.test(row.createdById)?row.createdById:null}
function isOwnCreatorCredit(row){const id=creatorCreditId(row);return !!authorized&&(id?id===authorized.$id:!!creatorCreditName(row)&&creatorCreditName(row)===String(authorized.name||'').trim())}
function characterCreatorCredit(row){
 const name=creatorCreditName(row),credit=el('p',undefined,'character-creator-credit');credit.append(el('span','Created by: '));
 if(name){const link=el('a',isOwnCreatorCredit(row)?authorized.name||name:name,'creator-credit-link');link.href=isOwnCreatorCredit(row)?'#profile':'#creator/'+encodeURIComponent(row.$id);link.title='Open creator profile';credit.append(link)}else credit.append(el('strong','Not specified'));
 return credit
}
function turnaroundViewer(row){
 const wrap=el('div',undefined,'profile-turnaround'),illustration=el('div',undefined,'profile-illustration');
 const tabs=el('div',undefined,'turnaround-tabs'),sides=el('div',undefined,'turnaround-side-tabs'),status=el('span','','sr');
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Character reference view');sides.setAttribute('role','group');sides.setAttribute('aria-label','Side view direction');status.setAttribute('aria-live','polite');
 let current=turnaroundImageViews.find(([key])=>row[key])?.[0]||'fullBodyId',lastSide=turnaroundSideChoice(row);
 const buttons=new Map(),sideButtons=new Map();
 function draw(){
  const group=turnaroundGroup(current),label=group==='sideViewId'?(current==='rightSideViewId'?'Right side':'Left side'):turnaroundViews.find(([key])=>key===current)[1];
  const frame=fullBodyFrame(row,current,false);frame.hidden=!row[current];frame.setAttribute('aria-label',label+' view of '+(row.name||'character'));
  const previous=illustration.querySelector('.showcase-figure');if(previous)previous.replaceWith(frame);else illustration.prepend(frame);
  status.textContent=label+' view';
  for(const [key,button] of buttons){const selected=key===group;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));button.disabled=!turnaroundAvailable(row,key)}
  sides.hidden=group!=='sideViewId';
  for(const [key,button] of sideButtons){const selected=key===current;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));button.disabled=!row[key]}
 }
 for(const [key,label] of turnaroundViews){
  const button=action(label,()=>{if(!turnaroundAvailable(row,key)||turnaroundGroup(current)===key)return;current=key==='sideViewId'?turnaroundSideChoice(row,lastSide):key;draw()});
  button.className='turnaround-button';button.title=turnaroundAvailable(row,key)?label+' view':label+' view not uploaded yet';buttons.set(key,button);tabs.append(button)
 }
 for(const [key,label] of turnaroundSideViews){
  const button=action(label,()=>{if(!row[key]||current===key)return;current=lastSide=key;draw()});
  button.className='turnaround-button';button.title=row[key]?label+' side view':label+' side not uploaded yet';sideButtons.set(key,button);sides.append(button)
 }
 wrap.append(illustration,tabs,sides,characterCreatorCredit(row),status);draw();return wrap
}

const genderOptions=[['male','Male'],['nonbinary','Nonbinary'],['female','Female']];
let genderSymbolSequence=0;
function genderSymbol(value){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 64 64');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.classList.add('gender-symbol','gender-'+value);
 const id='gender-gradient-'+(++genderSymbolSequence);
 const shapes=value==='male'?'<circle cx="24" cy="40" r="15"/><path d="M35 29 55 9M41 9h14v14"/>':value==='female'?'<circle cx="32" cy="22" r="15"/><path d="M32 37v20M22 48h20"/>':'<circle cx="32" cy="43" r="15"/><path d="M32 28V4M23 7l18 18M41 7 23 25"/>';
 svg.innerHTML='<defs><linearGradient id="'+id+'" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="var(--cyan)"/><stop offset="100%" stop-color="var(--pink)"/></linearGradient></defs><g fill="none" stroke="'+(value==='nonbinary'?'url(#'+id+')':'currentColor')+'" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">'+shapes+'</g>';
 return svg
}
function genderBadge(value){
 const entry=genderOptions.find(([key])=>key===value);if(!entry)return null;
 const badge=el('div',undefined,'profile-gender gender-'+value);badge.setAttribute('role','img');badge.setAttribute('aria-label','Gender: '+entry[1]);badge.title=entry[1];badge.append(genderSymbol(value));return badge
}
function genderPicker(row){
 const wrap=el('fieldset',undefined,'gender-picker');wrap.append(el('legend','Gender'));
 let selected=genderOptions.some(([key])=>key===row?.gender)?row.gender:null,changed=false;
 const group=el('div',undefined,'gender-slider');const track=el('div',undefined,'gender-track');track.setAttribute('aria-hidden','true');
 const stripe=el('div',undefined,'gender-stripe'),knob=el('div',undefined,'gender-knob');
 for(let i=0;i<2;i++){const rail=el('div',undefined,'gender-rail gender-rail-'+i);track.append(rail)}
 for(let i=0;i<3;i++){const stop=el('span',undefined,'gender-stop');stop.style.setProperty('--stop',String(i));track.append(stop)}track.append(stripe,knob);
 const choices=el('div',undefined,'gender-choices'),inputs=[],radioGroup='character-gender-'+crypto.randomUUID();
 for(const [key,label] of genderOptions){
  const item=el('label',undefined,'gender-choice gender-'+key),radio=el('input');radio.type='radio';radio.name=radioGroup;radio.value=key;radio.setAttribute('aria-label',label);
  item.append(radio,genderSymbol(key),el('span',label,'gender-choice-label'));choices.append(item);inputs.push(radio);
  radio.addEventListener('change',()=>{selected=key;changed=true;draw()})
 }
 const footer=el('div',undefined,'gender-footer'),status=el('span','','sr gender-selection-status');status.setAttribute('aria-live','polite');
 const clear=action('Clear selection',()=>{selected=null;changed=true;draw()});clear.className='gender-clear';footer.append(status,clear);
 group.append(track,choices);wrap.append(group,footer);
 function draw(){const index=genderOptions.findIndex(([key])=>key===selected);knob.hidden=index<0;knob.style.setProperty('--stop',String(Math.max(0,index)));for(const radio of inputs){radio.checked=radio.value===selected;radio.parentElement.classList.toggle('chosen',radio.checked)}status.textContent=index<0?'Not specified':'Selected: '+genderOptions[index][1];clear.disabled=index<0}
 if(row&&!Object.hasOwn(row,'gender'))wrap.append(el('p','The gender column must be added in Appwrite before this selection can be saved. Other profile fields can still be edited.','tag-helper'));
 draw();return {wrap,get value(){return selected},get changed(){return changed},reset(){selected=null;changed=true;draw()}}
}


/* Keep an ordered prefix of artwork alongside information, only if it fits. */
function adaptiveArtworkPrefix(available,heights,gap=18){
 let count=0,used=0;
 for(const height of heights){
  const next=used+(count?gap:0)+height;
  if(!Number.isFinite(height)||height<=0||next>available+0.5)break;
  used=next;count++;
 }
 return count
}
function mountAdaptiveProfile(body,layout,details,viewer,gallery){
 const host=el('div',undefined,'profile-adaptive-flow');
 const sections=[...details.children].filter(n=>n.classList.contains('profile-expandable'));
 const tiles=gallery?[...gallery.querySelector('.profile-artwork-grid').children]:[];
 const bottomGrid=gallery?.querySelector('.profile-artwork-grid'),bottomHeading=gallery?.querySelector('h2');
 const left=viewer?el('div',undefined,'profile-adaptive-left'):null;
 const side=viewer&&gallery?el('section',undefined,'profile-artwork-gallery profile-artwork-side'):null;
 const sideGrid=side?el('div',undefined,'profile-artwork-side-grid'):null;
 if(left){viewer.replaceWith(left);left.append(viewer);if(side){side.append(el('h2','Artwork'),sideGrid);left.append(side)}}
 host.append(layout);if(gallery)host.append(gallery);body.append(host);
 let raf=0,disposed=false,lastWidth=-1;
 const measure=n=>n.getBoundingClientRect();
 function placeIn(parent,nodes){for(const node of nodes)parent.append(node)}
 function packBottom(){
  if(!bottomGrid||gallery.hidden)return;
  // Small grid rows provide masonry packing without altering image proportions.
  for(const tile of bottomGrid.children){
   const span=Math.max(1,Math.ceil((measure(tile).height+18)/4));
   if(tile.style.gridRowEnd!=='span '+span)tile.style.gridRowEnd='span '+span;
  }
 }
 function reflow(){
  raf=0;if(disposed||!host.isConnected)return;
  const focused=host.contains(document.activeElement)?document.activeElement:null;
  // Measure narrow content, then commit final positions in the same frame.
  // Keep every information section in its original column; only artwork reflows.
  const desktop=!!left&&getComputedStyle(layout).gridTemplateColumns.trim().split(/\s+/).length>1;
  let count=0;
  if(side){
   side.hidden=false;gallery.hidden=false;bottomHeading.hidden=false;
   for(const tile of tiles)tile.style.gridRowEnd='';
   if(desktop&&sections.length&&measure(details).bottom>measure(viewer).bottom){
    placeIn(sideGrid,tiles);
    const available=measure(details).bottom-measure(sideGrid).top;
    const heights=tiles.map(tile=>{const img=tile.querySelector('img');return img?.naturalWidth&&img?.naturalHeight?measure(tile).height:NaN});
    count=adaptiveArtworkPrefix(available,heights);
   }
   placeIn(sideGrid,tiles.slice(0,count));placeIn(bottomGrid,tiles.slice(count));
   side.hidden=count===0;gallery.hidden=count===tiles.length;
   bottomHeading.hidden=count>0;
  }else if(gallery){gallery.hidden=false}

  packBottom();
  if(focused?.isConnected&&document.activeElement!==focused)focused.focus({preventScroll:true})
 }
 function schedule(){if(!disposed&&!raf)raf=requestAnimationFrame(reflow)}
 const resize=new ResizeObserver(()=>{const width=measure(host).width;if(Math.abs(width-lastWidth)>.5){lastWidth=width;schedule()}});
 resize.observe(host);
 const onAsset=()=>schedule();
 host.addEventListener('load',onAsset,true);host.addEventListener('error',onAsset,true);host.addEventListener('toggle',onAsset,true);
 const removal=new MutationObserver(()=>{if(!host.isConnected)dispose()});removal.observe(main,{childList:true,subtree:true});
 function dispose(){if(disposed)return;disposed=true;if(raf)cancelAnimationFrame(raf);resize.disconnect();removal.disconnect();host.removeEventListener('load',onAsset,true);host.removeEventListener('error',onAsset,true);host.removeEventListener('toggle',onAsset,true)}
 reflow();return dispose
}

function expandableProfileSection(key,label,content,expanded,onToggle){
 const section=el('details',undefined,'profile-info-card profile-expandable');
 section.dataset.section=key;section.open=expanded;
 const heading=el('summary',undefined,'profile-section-summary');
 heading.append(el('span',label),el('span',undefined,'profile-section-toggle'));
 heading.lastChild.setAttribute('aria-hidden','true');
 const inner=el('div',undefined,'profile-section-content');
 inner.append(content);section.append(heading,inner);
 section.addEventListener('toggle',()=>onToggle(key,section.open));
 return section
}

async function openCharacter(id,requestedArc,requestedForm){
 if(!authorized)return;
 const route='characters/profile/'+encodeURIComponent(id),hash='#'+route;
 if(location.hash!==hash)history.pushState(null,'',hash);
 main.dataset.section=route;
 const user=authorized.$id,view=++viewVersion,body=characterShell('Character profile',false);
 const shell=body.parentElement.parentElement;
 main.replaceChildren();
 const mount=()=>{if(alive(view,user)&&!shell.isConnected)main.replaceChildren(shell)};
 body.classList.add('profile-view');
 const back=action('← Back to characters',()=>{if(location.hash==='#characters')show('characters');else location.hash='characters'}),status=el('p','Loading profile…','notice');body.append(back,status);
 const loadingTimer=setTimeout(mount,200);
 try{
  const original=await request(profilePath(id));if(!alive(view,user))return;const versions=readCharacterVersions(original);let arc=versions.arcs[requestedArc]?.enabled?requestedArc:versions.defaultArc,form=versions.arcs[arc].forms.some(f=>f.id===requestedForm)?requestedForm:(requestedArc?'normal':versions.arcs[arc].showcase);status.remove();
  const artSource=await characterArtworkSource(user);if(!alive(view,user))return;let tags=[],tagFailed=false;const openSections=new Set();let disposeAdaptive=()=>{};
  function draw(){if(!alive(view,user))return;disposeAdaptive();const row=characterArtworkDisplay(resolveCharacterVariant(original,versions,arc,form),arc,form,artSource),a=versions.arcs[arc];body.replaceChildren();
  const toolbar=el('div',undefined,'profile-toolbar');back.remove();toolbar.append(back);
  toolbar.classList.add('profile-arc-toolbar');const edit=el('div',undefined,'profile-actions');edit.append(action('Edit profile',()=>editor(original,arc,form)));const more=el('details',undefined,'profile-more-menu'),summary=el('summary','⋯','action');summary.setAttribute('aria-label','Character actions');more.append(summary,characterDeleteButton(original,view,user));edit.append(more);toolbar.append(characterArcButtons(arc,id=>!!versions.arcs[id]?.enabled,id=>{arc=id;form='normal';draw()}),edit);body.append(toolbar);if(versions.invalid)body.append(el('p','Arc data could not be read; showing the original profile.','notice'));if(!artSource)body.append(el('p','Private library artwork could not be loaded. Saved profile artwork is shown where available. Open Manage Folders to check your library connection.','notice'));else if(row.privateGalleryStatus&&row.privateGalleryStatus!=='resolved')body.append(el('p','The connected private artwork collection is unavailable ('+row.privateGalleryStatus+'). Open Manage Folders to repair the connection. Legacy profile artwork is not shown.','notice'));
  const header=el('div',undefined,'profile-identity');
  if(row.portraitId){const face=portraitImage(row,'profile');face.classList.add('profile-face');header.append(face)}
  const identity=el('div',undefined,'profile-name-block'),nameLine=el('div',undefined,'profile-name-line');nameLine.append(el('h1',row.name||'Unnamed'));
  if(row.nickname)nameLine.append(el('span','('+row.nickname+')','profile-nickname'));identity.append(nameLine);if(row.description)identity.append(el('p',row.description,'profile-header-description'));
  identity.append(profileTags(row,tags,tagFailed));
  header.append(identity);body.append(header);
  const layout=el('div',undefined,'profile-reading-layout');
  let viewer=null;const hasArtwork=turnaroundImageViews.some(([key])=>!!row[key])||a.forms.length>0;if(hasArtwork){viewer=turnaroundViewer(row);const buttons=characterFormButtons(a,form,id=>{form=id;draw()});if(buttons)viewer.querySelector('.profile-illustration').append(buttons);layout.append(viewer);layout.classList.add('with-art')}
  const details=el('div',undefined,'profile-details');
  const facts=el('div',undefined,'profile-facts');
  const gender=genderBadge(row.gender);if(gender||row.pronouns){const disclosure=el('details',undefined,'profile-gender-disclosure'),toggle=el('summary');toggle.setAttribute('aria-label','Show gender and pronouns');toggle.append(gender||el('span','?'));disclosure.append(toggle,el('div',(genderOptions.find(([key])=>key===row.gender)?.[1]||'Not specified')+(row.pronouns?' — '+row.pronouns:''),'profile-gender-popover'));disclosure.style.gridArea='gender';facts.append(disclosure)}else facts.classList.add('no-gender');facts.classList.add('profile-facts-race');
  for(const [key,label] of [['age','Age'],['race','Race']]){const fact=el('div',undefined,'profile-fact');fact.style.gridArea=key;fact.append(el('span',label),el('strong',row[key]||'Not specified'));facts.append(fact)}
  const lifeBadge=lifeStatusBadge(row.lifeStatus);lifeBadge.style.gridArea='life';facts.append(lifeBadge);details.append(facts);
  const pointCards=profilePointCards(row);if(pointCards.childElementCount)details.append(pointCards);
  for(const key of ['personality','backstory','abilities','inventory','relationships','notes']){
   if(key==='relationships'){details.append(relationshipOverviewSection(original,arc,form,versions,body,view,user));continue}
   if(key==='inventory'){if(!row.inventory)continue;const content=inventoryContent(row);details.append(expandableProfileSection(key,'Inventory',content,openSections.has(key),(id,isOpen)=>{if(isOpen)openSections.add(id);else openSections.delete(id)}));continue}
   const field=longFields.find(([id])=>id===key),content=key==='personality'?personalityContent(row):key==='backstory'?backstoryVisualContent(row):key==='abilities'?abilityContent(row):String(row[key]??'').trim()?el('p',row[key]):null;if(!field||!content)continue;
   details.append(expandableProfileSection(key,field[1],content,openSections.has(key),(id,isOpen)=>{if(isOpen)openSections.add(id);else openSections.delete(id)}));
  }
  if(details.childElementCount)layout.append(details);else if(hasArtwork)layout.classList.add('art-only');
  const gallery=profileArtworkGallery(row);if(!hasArtwork)body.append(characterCreatorCredit(row));
  disposeAdaptive=mountAdaptiveProfile(body,layout,details,viewer,gallery);
  }
  mount();draw();void listTags().then(result=>{if(alive(view,user)){tags=result;body.querySelector('.profile-tags')?.replaceWith(profileTags(original,tags))}}).catch(()=>{if(alive(view,user)){tagFailed=true;body.querySelector('.profile-tags')?.replaceWith(profileTags(original,[],true))}});
 }catch(e){if(alive(view,user)){mount();status.textContent=charsError(e);if(!body.contains(status))body.append(status)}}finally{clearTimeout(loadingTimer)}
}

async function renderRecent(view){
  const user=authorized.$id;
  try{const rows=await listCharacters(3);if(!alive(view,user))return;if(!rows.length)return;const artSource=await characterArtworkSource(user);if(!alive(view,user))return;
    const left=main.querySelector('.left');if(!left)return;
    const recent=left.querySelectorAll('.panel-inner')[1];if(!recent)return;recent.replaceChildren();
    const bar=el('div',undefined,'portraits');
    for(const row of rows){const link=el('a',undefined,'portrait');link.href='#characters/profile/'+encodeURIComponent(row.$id);link.setAttribute('aria-label','Open '+(row.name||'Unnamed')+' profile');link.style.cssText='color:white;overflow-wrap:anywhere';const icon=el('span',String(row.name||'?').slice(0,1).toUpperCase());icon.style.cssText='display:grid;place-items:center;background:#90C1CE;color:#173d49;border-radius:50%;aspect-ratio:1;font:36px var(--heading);max-width:100px;margin:0 auto 8px';const versions=readCharacterVersions(row),display=characterArtworkDisplay(resolveCharacterVariant(row,versions,versions.defaultArc,versions.arcs[versions.defaultArc].showcase),versions.defaultArc,versions.arcs[versions.defaultArc].showcase,artSource);link.append(display.portraitId?portraitImage(display,'home'):icon,el('span',row.name));bar.append(link)}
    recent.append(bar)
  }catch{}
}

