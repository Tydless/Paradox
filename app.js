'use strict';let authorized=null,viewVersion=0;const main=document.querySelector('#main'),menu=document.querySelector('#menu'),hamb=document.querySelector('#hamb'),dialog=document.querySelector('#dialog');const portrait='<div class="portrait" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="43" r="18" fill="#6C8C94"/><path d="M15 100a35 39 0 0 1 70 0" fill="#6C8C94"/></svg><i></i></div>';const art='<div class="tile" aria-hidden="true"><svg class="gallery-icon" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="34" height="34"/><circle cx="27" cy="12" r="4"/><path d="M3 30l12-12 9 9 6-6 7 7"/></svg></div>';const panels=['<rect x="6" y="8" width="21" height="25"/><rect x="32" y="8" width="32" height="52"/><rect x="6" y="38" width="21" height="22"/><rect x="6" y="67" width="58" height="25"/>','<rect x="6" y="7" width="17" height="26"/><rect x="27" y="7" width="17" height="26"/><rect x="48" y="7" width="16" height="26"/><rect x="6" y="40" width="26" height="52"/><rect x="36" y="40" width="28" height="52"/>','<rect x="6" y="7" width="30" height="53"/><rect x="40" y="7" width="24" height="53"/><rect x="6" y="67" width="16" height="25"/><rect x="27" y="67" width="17" height="25"/><rect x="49" y="67" width="15" height="25"/>','<rect x="6" y="7" width="58" height="31"/><rect x="6" y="45" width="29" height="47"/><rect x="42" y="45" width="22" height="20"/><rect x="42" y="72" width="22" height="20"/>'];const comic=panels.map(p=>'<div class="tile" aria-hidden="true"><svg viewBox="0 0 70 100" fill="#d8d8d8">'+p+'</svg></div>').join('');
function home(){return `<div class="layout"><div class="left"><section class="panel"><h2>Newly added</h2><div class="panel-inner"><p class="empty">Nothing added yet.<small>Your latest project activity will appear here.</small></p><div class="activity" aria-hidden="true">${'<div class="skeleton"><span></span><i></i></div>'.repeat(3)}</div></div></section><section class="panel"><h2><a href="#characters">Updated Characters</a></h2><div class="panel-inner"><p class="empty">No characters yet.</p><div class="portraits">${portrait.repeat(3)}</div></div></section></div><section class="panel"><h2><a href="#gallery">Gallery</a></h2><div class="panel-inner" style="flex:0;padding-bottom:0"><p class="empty" style="margin-bottom:0">No artwork yet.</p></div><div class="media">${art.repeat(4)}</div></section><section class="panel"><h2><a href="#comic">Comic</a></h2><div class="panel-inner" style="flex:0;padding-bottom:0"><p class="empty" style="margin-bottom:0">No comic pages yet.</p></div><div class="media">${comic}</div></section></div>`}
const sections={plot:['Plot','Your story starts here.','Story arcs, chapters, scenes, worldbuilding and ideas will live here.','Add plot entry'],characters:['Characters','An empty cast awaits.','Create your own profiles, categories, character art and relationships.','Add character'],gallery:['Gallery','Your shared art collection.','Organize original artwork and references in albums, with credits and links to characters.','Upload artwork'],comic:['Comic','Your first chapter awaits.','Manage chapters and comic pages, then read them in a clean reader.','Add chapter']};function show(route){if(!authorized){main.hidden=true;return}const view=++viewVersion; main.dataset.section=route; if(route==='messages'||route==='tasks'){document.querySelectorAll('.nav a').forEach(a=>a.removeAttribute('aria-current'));closeMenu();document.title=(route==='messages'?'Direct messages':'Tasks')+' — Paradox';if(route==='messages')void renderDirectMessages(view);else void renderTaskPage(view);return} if(/^creator\/[a-zA-Z0-9._-]{1,36}$/.test(route)){document.querySelectorAll('.nav a').forEach(a=>a.removeAttribute('aria-current'));document.title='Creator profile — Paradox';closeMenu();void renderLinkedCreator(route.slice(8),view);return} if(route==='profile'||route==='settings/profile'){document.querySelectorAll('.nav a').forEach(a=>a.removeAttribute('aria-current'));document.title=(route==='profile'?'My profile':'Profile settings')+' — Paradox';closeMenu();if(route==='profile')renderCreatorProfile();else renderCreatorProfileSettings();return} if(route==='settings'||route==='settings/tags'){document.querySelectorAll('.nav a').forEach(a=>a.removeAttribute('aria-current'));document.title='Settings — Paradox';closeMenu();if(route==='settings/tags')void manageCharacterTags();else renderSettings();return} if(route==='plot'||route.startsWith('plot/')){document.querySelectorAll('.nav a').forEach(a=>{if(a.hash==='#plot')a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});document.title='Plot — Paradox';closeMenu();renderPlotHub(route);return} if(route==='characters'||route==='characters/new'||/^characters\/profile\/[a-zA-Z0-9._-]{1,36}$/.test(route)){document.querySelectorAll('.nav a').forEach(a=>{if(a.hash==='#characters')a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});document.title='Characters — Paradox';closeMenu();if(route==='characters/new'){history.replaceState(null,'','#characters');editor(null)}else if(route.startsWith('characters/profile/'))void openCharacter(route.slice('characters/profile/'.length));else void renderCharacters(view);return}const s=Object.hasOwn(sections,route)?sections[route]:undefined;main.innerHTML=s?`<div class="section"><section class="panel"><h2>${s[0]}</h2><div class="panel-inner"><h3>${s[1]}</h3><p>${s[2]}</p><p class="notice">You are signed in. Editing and private storage will be enabled in the next stage.</p><button class="action" data-tool="${s[3]}">${s[3]}</button></div></section></div>`:home();document.querySelectorAll('.nav a').forEach(a=>{if(a.hash==='#'+route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});document.title=(s?s[0]+' — ':'')+'Paradox';closeMenu();if(!s)void renderRecent(view)}
/* Header menu: content creation disclosure and future unread indicator. */
menu.innerHTML='<button type="button" data-tool="My profile">◎ My profile</button><button type="button" data-tool="Direct messages">▤ Direct messages</button><hr><button type="button" id="add-content-toggle" aria-expanded="false" aria-controls="add-content-options"><span>＋ Add new content</span><svg class="menu-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div id="add-content-options" class="menu-content-options" hidden><button type="button" data-tool="Menu add plot">Plot</button><button type="button" data-tool="Add character">Character</button><button type="button" data-tool="Menu add art">Art</button><button type="button" data-tool="Menu add comic">Comic</button></div><hr><button type="button" data-tool="Settings">⚙ Settings</button><button type="button" data-tool="Backup &amp; export">↓ Backup &amp; export</button><button type="button" data-tool="Log out">↪ Log out</button>';
const addContentToggle=document.querySelector('#add-content-toggle'),addContentOptions=document.querySelector('#add-content-options'),profileButton=document.querySelector('#profile');
function setContentMenuExpanded(expanded){addContentOptions.hidden=!expanded;addContentToggle.setAttribute('aria-expanded',String(expanded))}
addContentToggle.addEventListener('click',()=>setContentMenuExpanded(addContentOptions.hidden));
const notificationDot=document.createElement('span');notificationDot.className='profile-notification-dot';notificationDot.hidden=true;notificationDot.setAttribute('aria-hidden','true');profileButton.append(notificationDot);
function setUnreadNotificationCount(count){const unread=Number.isFinite(count)&&count>0;notificationDot.hidden=!unread;profileButton.setAttribute('aria-label',unread?'My profile — unread notifications':'My profile');if(unread)profileButton.title='Unread notifications';else profileButton.removeAttribute('title')}
function closeMenu(){setContentMenuExpanded(false);menu.hidden=true;hamb.setAttribute('aria-expanded','false');hamb.setAttribute('aria-label','Open menu')}hamb.addEventListener('click',()=>{if(!menu.hidden){closeMenu();return}menu.hidden=false;hamb.setAttribute('aria-expanded','true');hamb.setAttribute('aria-label','Close menu')});document.addEventListener('click',e=>{const btn=e.target.closest('[data-tool]');if(btn){openTool(btn.dataset.tool);return}if(!e.target.closest('#menu,#hamb'))closeMenu()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();hamb.focus()}});document.querySelector('#profile').addEventListener('click',()=>openTool('My profile'));function openTool(name){closeMenu();if(!authorized)return;if(name==='Log out'){void logout();return}if(name==='Settings'){if(location.hash==='#settings')show('settings');else location.hash='settings';return}if(name==='Idea board'){location.hash='plot/ideas';return}if(name==='Add character'){if(location.hash==='#characters')show('characters/new');else location.hash='characters/new';return}if(name==='Menu add plot'||name==='Menu add art'||name==='Menu add comic'){const target=name==='Menu add plot'?'plot':name==='Menu add art'?'gallery':'comic';if(location.hash==='#'+target)show(target);else location.hash=target;return}if(name==='Direct messages'){if(location.hash==='#messages')show('messages');else location.hash='messages';return}if(name==='My profile'){if(location.hash==='#profile')show('profile');else location.hash='profile';return}document.querySelector('#dialog-title').textContent=name;document.querySelector('#dialog-text').textContent='This feature is planned for a later development stage. Shared content storage and messaging are not configured yet.';dialog.showModal()}document.querySelector('#close').addEventListener('click',()=>dialog.close());window.addEventListener('hashchange',()=>show(location.hash.slice(1)));show(location.hash.slice(1));

const endpoint='https://fra.cloud.appwrite.io/v1';
const project='6b0d3fff002d8ebe875e';
const creatorLabel='paradoxcreator';
const gate=document.querySelector('#auth-gate'),form=document.querySelector('#login-form'),notice=document.querySelector('#auth-message'),submit=document.querySelector('#sign-in'),connection=document.querySelector('#connection-status'),nav=document.querySelector('.nav'),tools=document.querySelector('.tools'),footer=document.querySelector('.status');
let fallback='',busy=false;
async function request(path,method='GET',body){
  const headers={'X-Appwrite-Project':project,'Accept':'application/json'};
  if(fallback)headers['X-Fallback-Cookies']=fallback;
  if(body!==undefined)headers['Content-Type']='application/json';
  const res=await fetch(endpoint+path,{method,headers,credentials:'include',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000),...(body===undefined?{}:{body:JSON.stringify(body)})});
  const cookie=res.headers.get('X-Fallback-Cookies');
  if(cookie!==null&&res.ok)fallback=cookie==='{}'?'':cookie;
  if(!res.ok){const error=new Error('Appwrite request failed');error.status=res.status;if(res.status===400&&path.startsWith('/tablesdb/')){try{const detail=await res.json();if(typeof detail?.message==='string')error.appwriteDetail=detail.message.slice(0,600);if(typeof detail?.type==='string'&&/^[a-zA-Z0-9_]{1,100}$/.test(detail.type))error.appwriteType=detail.type}catch{}}throw error}
  if(res.status===204)return null;
  const raw=await res.text();if(!raw)return null;
  try{return JSON.parse(raw)}catch{return raw}
}
function lock(message=''){
  authorized=null;stopWorkspacePolling();refreshCreatorAvatar();setUnreadNotificationCount(0);applyPersonalTheme(null);++viewVersion;showcaseTags.clear();showcaseSearch='';showcasePage=0;showcaseArc='1';main.replaceChildren();main.hidden=true;nav.hidden=true;tools.hidden=true;closeMenu();
  if(dialog.open)dialog.close();
  gate.hidden=false;notice.textContent=message;footer.textContent='PARADOX / Private workspace · Sign-in required · Content storage not configured.';
}
function unlock(user){
  authorized=user;applyPersonalTheme(user.prefs?.paradoxAppearance);refreshCreatorAvatar();gate.hidden=true;nav.hidden=false;tools.hidden=false;main.hidden=false;notice.textContent='';
  footer.textContent='PARADOX / Signed in · Characters database connected · Portrait uploads, character tags and Plot categories available · Other sections pending.';show(location.hash.slice(1)||'home');startWorkspacePolling();
}
async function accept(user){
  if(!user||!Array.isArray(user.labels)||!user.labels.includes(creatorLabel)){
    let ended=true;
    try{await request('/account/sessions/current','DELETE')}catch(e){ended=e.status===401}
    if(ended)fallback='';
    lock(ended?'This account has not been authorized by the project owner.':'Access denied. Session could not be ended; please contact the project owner.');
    return false;
  }
  unlock(user);return true;
}
function errorMessage(e){if(e.status===401)return 'Sign-in failed. Check your email and password, and make sure your account was created in Appwrite.';if(e.status===429)return 'Too many attempts. Try again later.';if(e.status===403)return 'Appwrite denied the request. Check the registered website hostname and project settings.';if(e.status===409)return 'An existing session may still be active. Reload the page or contact the project owner.';return 'Could not connect. Check your internet connection, the Appwrite project and its registered hostname.'}
function setBusy(value){busy=value;submit.disabled=value;submit.textContent=value?'Connecting…':'Sign in';}
form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||authorized)return;setBusy(true);notice.textContent='';
  const email=form.elements.email.value.trim(),password=form.elements.password.value;
  form.elements.password.value='';
  try{
    await request('/account/sessions/email','POST',{email,password});
    await accept(await request('/account'));
  }catch(err){lock(errorMessage(err))}
  finally{setBusy(false)}
});
async function logout(){
  if(busy||appearanceSaving)return;setBusy(true);
  try{await request('/account/sessions/current','DELETE');fallback='';form.reset();lock('Signed out.')}
  catch(e){if(e.status===401){fallback='';form.reset();lock('Signed out.')}else{document.querySelector('#dialog-title').textContent='Sign-out failed';document.querySelector('#dialog-text').textContent='The server session could not be ended. Please try again before leaving a shared device.';if(!dialog.open)dialog.showModal()}}
  finally{setBusy(false)}
}
async function initialize(){
  lock();setBusy(true);
  request('/ping').then(()=>{connection.textContent='Appwrite connection available.'}).catch(()=>{connection.textContent='Connection check not confirmed. Sign-in may still work.'});
  try{await accept(await request('/account'))}catch(e){if(e.status!==401)notice.textContent=errorMessage(e)}finally{setBusy(false)}
}

const characterPath='/tablesdb/6b0d445d000f2de8cecf/tables/6b0d44aa00311c9c5996/rows';
const shortFields=[['name','Name',150],['nickname','Nickname',150],['pronouns','Pronouns',100],['age','Age',100]];
const longFields=[['description','Description',10000],['personality','Personality',10000],['abilities','Abilities',10000],['appearance','Appearance',10000],['backstory','Backstory',100000],['notes','Notes',10000]];
const fields=[...shortFields,...longFields];
function el(tag,value,cls){const e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls;return e}
function action(label,fn){const b=el('button',label,'action');b.type='button';b.addEventListener('click',fn);return b}
function alive(view,user){return view===viewVersion&&authorized&&authorized.$id===user}
function characterShell(title){const wrap=el('div',undefined,'section'),panel=el('section',undefined,'panel'),body=el('div',undefined,'panel-inner');panel.append(el('h2',title),body);wrap.append(panel);main.replaceChildren(wrap);return body}
function charsError(e){if(e.status===401||e.status===403)return 'Access denied or session expired. Check your creator permissions or sign in again.';if(e.status===404)return 'Characters table or profile not found. Check the Appwrite configuration.';if(e.status===400)return 'Appwrite rejected the data. Check the field lengths and table columns.';if(e.status===429)return 'Too many requests. Try again shortly.';return 'Unable to complete the request. Please check your connection and try again.'}
function query(method,values){return JSON.stringify({method,values,...(method==='orderDesc'?{attribute:'$updatedAt'}:{})})}
async function listCharacters(max=1000){
  const out=[];let cursor='';
  while(out.length<max){
    const p=new URLSearchParams();p.append('queries[]',query('orderDesc',[]));p.append('queries[]',query('limit',[Math.min(100,max-out.length)]));if(cursor)p.append('queries[]',query('cursorAfter',[cursor]));
    const result=await request(characterPath+'?'+p);
    if(!result||!Array.isArray(result.rows))throw Error('Invalid list response');
    out.push(...result.rows);if(result.rows.length<Math.min(100,max-(out.length-result.rows.length)))break;
    const last=result.rows.at(-1)?.$id;if(!last||last===cursor)break;cursor=last;
  }return out
}
function profilePath(id){return characterPath+'/'+encodeURIComponent(id)}
function flexBar(){const b=el('div');b.style.cssText='display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:0 0 20px';return b}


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
 draw();return {wrap,get changed(){return dirty},value:()=>JSON.stringify(points)}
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
 wrap.append(group);paint();return wrap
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
  const button=el('button',undefined,'profile-emotion-sheet profile-artwork-tile');button.type='button';button.setAttribute('aria-label','View emotion sheet');button.append(profileArtworkImage(image,'Emotion sheet'));button.addEventListener('click',()=>openProfileArtworkLightbox(image,'Emotion sheet',button));
  content.append(title,button)
 }
 return content
}
function emotionSheetEditor(value,onChange){
 const wrap=el('fieldset',undefined,'profile-points-fieldset profile-emotion-editor');wrap.append(el('legend','Emotions'));
 const preview=el('div',undefined,'profile-emotion-preview'),file=el('input'),status=el('p','','notice');status.hidden=true;status.setAttribute('role','status');
 file.type='file';file.accept='.png,.jpg,.jpeg,.webp,.gif';file.setAttribute('aria-label','Upload emotion sheet');
 let id=validEmotionSheetId(value),pending=null,changed=false;
 const remove=action('Remove emotion sheet',()=>{if(!confirm('Remove this emotion sheet from this version? The original image will be kept.'))return;id=null;pending=null;changed=true;file.value='';render();onChange()});
 function render(){
  preview.replaceChildren();remove.disabled=!id&&!pending;
  if(pending){const img=el('img');img.alt='Emotion sheet preview';const url=URL.createObjectURL(pending.file);const clean=()=>URL.revokeObjectURL(url);img.addEventListener('load',clean,{once:true});img.addEventListener('error',clean,{once:true});img.src=url;preview.append(img)}
  else if(id){const button=el('button',undefined,'profile-artwork-tile');button.type='button';button.append(profileArtworkImage(id,'Emotion sheet'));button.addEventListener('click',()=>openProfileArtworkLightbox(id,'Emotion sheet',button));preview.append(button)}
  else preview.append(el('p','No emotion sheet yet.'));
 }
 file.addEventListener('change',()=>{const image=file.files?.[0];if(!image)return;if(!validPlotImage(image)){status.hidden=false;status.textContent='Choose a supported image up to 5 MB.';file.value='';return}pending={file:image,id:crypto.randomUUID()};changed=true;status.hidden=true;render();onChange()});
 wrap.append(el('p','Upload one complete expression sheet with your own drawings and labels. PNG transparency is preserved. Up to 5 MB.'),preview,workspaceField('Choose or replace emotion sheet',file),remove,status);render();
 return {wrap,get changed(){return changed},get id(){return id},get pending(){return pending}}
}

function readProfileArtwork(value){
 if(value==null)return [];
 if(!Array.isArray(value)||value.some(x=>!x||typeof x.id!=='string'||!x.id||x.id.length>36||typeof x.fileId!=='string'||!x.fileId||x.fileId.length>36))throw Error('Invalid profile artwork data');
 if(new Set(value.map(x=>x.id)).size!==value.length)throw Error('Duplicate artwork IDs');
 return value.map(x=>({id:x.id,fileId:x.fileId,title:typeof x.title==='string'?x.title:''}))
}

function readBackstoryBlocks(value){
 if(value==null)return [];
 if(!Array.isArray(value)||value.some(b=>!b||typeof b.id!=='string'||!b.id||b.id.length>36)||new Set(value.map(b=>b.id)).size!==value.length)throw Error('Invalid backstory chapters');
 const str=v=>typeof v==='string'?v:'',pick=(v,allowed,def)=>allowed.includes(v)?v:def,num=(v,def,min,max)=>typeof v==='number'&&Number.isFinite(v)?Math.min(max,Math.max(min,v)):def;
 return value.map(b=>({id:b.id,title:str(b.title),text:str(b.text),align:pick(b.align,['left','center','right'],'left'),titleAlign:pick(b.titleAlign,['left','center','right'],'center'),imageId:validEmotionSheetId(b.imageId),imageLayout:pick(b.imageLayout,['left','right','above','below'],'right'),imageWidth:num(b.imageWidth,38,20,60),backgroundId:validEmotionSheetId(b.backgroundId),opacity:num(b.opacity,25,0,100),backgroundX:num(b.backgroundX,50,0,100),backgroundY:num(b.backgroundY,50,0,100),backgroundFit:pick(b.backgroundFit,['cover','contain'],'cover')}));
}
function backstoryVisualContent(row,makeImage,subject='Backstory'){
 const blocks=readBackstoryBlocks(row.backstoryBlocks),intro=String(row.backstory??'');
 const content=el('div',undefined,'profile-backstory-content');
 if(intro.trim())content.append(el('p',intro,'profile-backstory-intro'));
 for(const b of blocks){
  const chapter=el('article',undefined,'backstory-chapter');chapter.style.setProperty('--story-image-width',b.imageWidth+'%');
  function art(key,label){
   if(makeImage)return makeImage(b,key,label);
   if(!b[key])return null;
   const node=el('button',undefined,'profile-artwork-tile');node.type='button';node.setAttribute('aria-label','View '+label);node.append(profileArtworkImage(b[key],label));node.addEventListener('click',()=>openProfileArtworkLightbox(b[key],label,node));return node
  }
  const bg=art('backgroundId','Background — '+(b.title||subject)),image=art('imageId','Illustration — '+(b.title||subject));
  if(!b.title.trim()&&!b.text.trim()&&!bg&&!image)continue;
  if(bg){bg.classList.add('backstory-background-art');bg.tabIndex=-1;bg.setAttribute('aria-hidden','true');bg.style.setProperty('--story-bg-opacity',String(b.opacity/100));bg.style.setProperty('--story-bg-x',b.backgroundX+'%');bg.style.setProperty('--story-bg-y',b.backgroundY+'%');bg.style.setProperty('--story-bg-fit',b.backgroundFit);chapter.append(bg)}
  const foreground=el('div',undefined,'backstory-chapter-content');
  if(b.title.trim()){const title=el('div',undefined,'backstory-chapter-title');title.dataset.align=b.titleAlign;title.append(el('span',b.title));foreground.append(title)}
  const line=el('div',undefined,'backstory-chapter-layout story-layout-'+b.imageLayout);
  if(b.text.trim()){const copy=el('p',b.text,'backstory-chapter-text');copy.style.textAlign=b.align;line.append(copy)}else line.classList.add('story-no-text');
  if(image){image.classList.add('backstory-inline-art');line.append(image)}else line.classList.add('story-no-image');
  if(line.childElementCount)foreground.append(line);
  if(bg){const view=action('View background',()=>{bg.click();const modal=main.querySelector('.profile-art-lightbox');if(modal)modal.addEventListener('close',()=>{if(view.isConnected)view.focus()},{once:true})});view.className='backstory-view-background';foreground.append(view)}
  chapter.append(foreground);content.append(chapter)
 }
 return content.childElementCount?content:null
}
function editIllustratedBackstory(row,arc='1',form='normal',relationship=null){
 if(!authorized)return;const user=authorized.$id,view=++viewVersion,body=characterShell(relationship?'Edit relationship timeline':'Edit illustrated Backstory'),model=readCharacterVersions(row),a=model.arcs[arc],base=arc==='1'&&form==='normal',target=relationship?relationshipTimelinePair(model,arc,relationship.otherId):base?a:form==='normal'?a?.normal:a?.forms.find(f=>f.id===form)?.data;
 const back=()=>relationship?void editRelationshipShared(relationship.source,relationship.target,arc,relationship.form):void openCharacter(row.$id,arc,form);
 const noun=relationship?'event':'chapter',heading=relationship?'Timeline':'Backstory';
 if(model.invalid||!target||!a?.enabled||(relationship&&(!relationshipPresent(relationship.source,arc)||!relationshipPresent(relationship.target,arc)))){body.append(el('p','Stored version data cannot be edited safely.'),action('Back',back));return}
 let blocks=readBackstoryBlocks(relationship?target.timeline:target.backstoryBlocks),intro=relationship?'':String((base?row.backstory:target.backstory)??''),dirty=false,busy=false;
 const pending=new Map(),status=el('p','','notice'),list=el('div',undefined,'backstory-editor-list'),preview=el('section',undefined,'backstory-editor-preview profile-info-card'),top=flexBar(),bottom=flexBar();
 status.hidden=true;status.setAttribute('role','status');preview.hidden=true;
 const report=t=>{status.hidden=false;status.textContent=t};
 const mark=()=>{dirty=true;preview.hidden=true;preview.replaceChildren();status.hidden=true};
 const leave=()=>{if(!busy&&(!dirty||confirm('Discard unsaved '+heading.toLowerCase()+' changes?')))back()};
 body.append(el('h3',relationship?(relationshipPortraitRow(relationship.source,arc).name||'Character')+' & '+(relationshipPortraitRow(relationship.target,arc).name||'Character')+' · '+relationshipArcLabel(arc):(row.name||'Character')+' · '+(characterArcs.find(([id])=>id===arc)?.[1]||'Arc')+' · '+(form==='normal'?'Normal form':a.forms.find(f=>f.id===form)?.name||'Form')));
 const introInput=el('textarea');introInput.rows=5;introInput.maxLength=longFields.find(([key])=>key==='backstory')?.[2]||10000;introInput.value=intro;introInput.addEventListener('input',()=>{intro=introInput.value;mark()});
 for(const bar of [top,bottom])bar.append(action('Save',()=>void persist()),action('Cancel',leave));
 const add=action('+ Add '+noun,()=>{if(busy)return;blocks.push(readBackstoryBlocks([{id:crypto.randomUUID()}])[0]);mark();draw();list.lastElementChild?.querySelector('input')?.focus()});
 const showPreview=action('Preview '+heading,()=>{if(busy)return;preview.replaceChildren(el('h2',heading+' preview'));preview.append(backstoryVisualContent({backstory:intro,backstoryBlocks:blocks},previewArt,relationship?'Relationship event':'Backstory')||el('p','Nothing to preview yet.'));preview.hidden=false;preview.scrollIntoView({block:'nearest'})});
 body.append(top,status);
 if(!relationship)body.append(workspaceField('Introduction / existing backstory (optional)',introInput));
 body.append(el('p',relationship?'Add events in chronological order for '+relationshipArcLabel(arc)+'. This timeline is shared by both characters. Titles, text, illustrations and backgrounds are optional. Include a chapter number or date in the title if desired.':'Add individual illustrated chapters. Titles, text, illustrations and backgrounds are optional.'),add,list,showPreview,preview,bottom);
 function draftImage(file,title){const frame=el('div',undefined,'profile-gallery-image'),img=el('img');img.alt=title;const url=URL.createObjectURL(file),release=()=>URL.revokeObjectURL(url);img.addEventListener('load',release,{once:true});img.addEventListener('error',release,{once:true});img.src=url;frame.append(img);return frame}
 function previewArt(b,key,title){
  const draft=pending.get(b.id+'/'+key);if(!draft&&!b[key])return null;
  const node=el('button',undefined,'profile-artwork-tile');node.type='button';node.setAttribute('aria-label','View '+title);node.append(draft?draftImage(draft.file,title):profileArtworkImage(b[key],title));
  if(draft)node.addEventListener('click',()=>{const dialog=el('dialog',undefined,'profile-art-lightbox'),close=action('×',()=>dialog.close());close.className='profile-art-close';close.setAttribute('aria-label','Close artwork');dialog.setAttribute('aria-label',title);dialog.append(close,draftImage(draft.file,title));dialog.addEventListener('close',()=>{dialog.remove();if(node.isConnected)node.focus()},{once:true});main.append(dialog);dialog.showModal()});
  else node.addEventListener('click',()=>openProfileArtworkLightbox(b[key],title,node));return node
 }
 function selectField(label,b,key,choices){const input=el('select');for(const [v,n] of choices){const opt=el('option',n);opt.value=v;input.append(opt)}input.value=b[key];input.addEventListener('change',()=>{b[key]=input.value;mark()});return workspaceField(label,input)}
 function slider(label,b,key,min,max){const wrap=el('label',undefined,'backstory-slider'),name=el('span',label+' · '+b[key]+'%'),input=el('input');input.type='range';input.min=String(min);input.max=String(max);input.value=String(b[key]);input.addEventListener('input',()=>{b[key]=Number(input.value);name.textContent=label+' · '+b[key]+'%';mark()});wrap.append(name,input);return wrap}
 function imageEditor(b,key,label){
  const wrap=el('fieldset',undefined,'profile-points-fieldset backstory-image-editor');wrap.append(el('legend',label));const image=previewArt(b,key,label);if(image){image.classList.add('backstory-editor-thumb');wrap.append(image)}
  const input=el('input');input.type='file';input.accept='.png,.jpg,.jpeg,.webp,.gif';input.addEventListener('change',()=>{const file=input.files?.[0];if(!file)return;if(!validPlotImage(file)){report('Choose a supported image up to 5 MB.');input.value='';return}pending.set(b.id+'/'+key,{file,id:crypto.randomUUID()});mark();draw()});
  wrap.append(workspaceField(image?'Replace image':'Choose image',input));
  if(image){const remove=action('Remove image',()=>{if(!confirm('Remove this image? Original file is kept.'))return;pending.delete(b.id+'/'+key);b[key]=null;mark();draw()});remove.classList.add('profile-delete');wrap.append(remove)}
  if(key==='imageId')wrap.append(selectField('Illustration placement',b,'imageLayout',[['left','Left of text'],['right','Right of text'],['above','Above text'],['below','Below text']]),slider('Side illustration width',b,'imageWidth',20,60));
  else wrap.append(slider('Background opacity',b,'opacity',0,100),slider('Horizontal position',b,'backgroundX',0,100),slider('Vertical position',b,'backgroundY',0,100),selectField('Background fit',b,'backgroundFit',[['cover','Fill chapter'],['contain','Fit entire image']]));
  return wrap
 }
 function draw(){list.replaceChildren();if(!blocks.length)list.append(el('p',relationship?'No relationship events yet.':'No illustrated chapters yet.'));
  blocks.forEach((b,index)=>{
   const card=el('section',undefined,'backstory-editor-card'),bar=flexBar(),name=el('input'),copy=el('textarea');
   name.maxLength=150;name.value=b.title;name.placeholder=relationship?'Optional event title / chapter number':'Optional chapter title';name.addEventListener('input',()=>{b.title=name.value;mark()});copy.rows=7;copy.maxLength=30000;copy.value=b.text;copy.addEventListener('input',()=>{b.text=copy.value;mark()});
   function move(delta){if(busy)return;const next=index+delta;if(next<0||next>=blocks.length)return;[blocks[index],blocks[next]]=[blocks[next],blocks[index]];mark();draw()}
   const up=action('↑',()=>move(-1)),down=action('↓',()=>move(1)),remove=action('Delete '+noun,()=>{if(busy||!confirm('Delete this '+noun+' and its text? Original images are kept.'))return;pending.delete(b.id+'/imageId');pending.delete(b.id+'/backgroundId');blocks.splice(index,1);mark();draw()});
   up.disabled=index===0;down.disabled=index===blocks.length-1;up.setAttribute('aria-label','Move '+noun+' up');down.setAttribute('aria-label','Move '+noun+' down');remove.classList.add('profile-delete');bar.append(up,down,remove);
   const align=[['left','Left'],['center','Centered'],['right','Right']],images=el('div',undefined,'backstory-editor-images');images.append(imageEditor(b,'imageId','Illustration'),imageEditor(b,'backgroundId','Background image'));
   card.append(el('h3',(relationship?'Event ':'Chapter ')+(index+1)),bar,workspaceField('Title',name),selectField('Title alignment',b,'titleAlign',align),workspaceField(relationship?'Event description':'Story text',copy),selectField('Text alignment',b,'align',align),images);list.append(card)
  })
 }
 async function persist(){
  if(busy||!alive(view,user))return;if(!dirty){back();return}
  busy=true;const enabled=[...body.querySelectorAll('button,input,textarea,select')].filter(n=>!n.disabled);enabled.forEach(n=>n.disabled=true);report('Saving '+(relationship?'relationship timeline':'illustrated Backstory')+'…');
  try{const fresh=await request(profilePath(row.$id));if(!alive(view,user))return;if(fresh.$updatedAt!==row.$updatedAt){report('Profile changed elsewhere. Your draft is retained; reopen before saving.');return}if(!Object.hasOwn(fresh,'characterVersions')){report('The characterVersions column is missing.');return}
   const draft=readBackstoryBlocks(blocks);for(const b of draft)for(const key of ['imageId','backgroundId']){const item=pending.get(b.id+'/'+key);if(item)b[key]=item.id}
   if(relationship)relationshipSaveTimeline(model,arc,relationship.otherId,draft);else{target.backstoryBlocks=draft;if(!base)target.backstory=intro.trim()||null}
   const json=JSON.stringify(model);if(new TextEncoder().encode(json).length>1000000){report('Character version data exceeds the 1 MB editor limit.');return}
   for(const item of pending.values()){await uploadPlotImage(item.file,item.id);if(!alive(view,user))return}
   const latest=await request(profilePath(row.$id));if(!alive(view,user))return;if(latest.$updatedAt!==row.$updatedAt){report('Profile changed during upload. Your draft is retained.');return}
   const data={characterVersions:json};if(!relationship&&base&&intro!==String(row.backstory??''))data.backstory=intro.trim()||null;
   await request(profilePath(row.$id),'PATCH',{data});if(alive(view,user)){dirty=false;back()}
  }catch(e){if(alive(view,user))report(e.status===400?workspaceError(e):charsError(e))}finally{busy=false;enabled.forEach(n=>n.disabled=false)}
 }
 draw()
}


/* Structured abilities belong to the selected arc/form, like illustrated chapters. */
function readAbilities(value){
 if(value==null)return [];
 if(!Array.isArray(value)||value.some(a=>!a||typeof a.id!=='string'||!a.id||a.id.length>36)||new Set(value.map(a=>a.id)).size!==value.length)throw Error('Invalid ability data');
 const str=v=>typeof v==='string'?v:'';
 return value.map(a=>({id:a.id,name:str(a.name),category:a.category==='distance'?'distance':'melee',power:Number.isInteger(a.power)?Math.min(5,Math.max(1,a.power)):1,description:str(a.description),limitations:str(a.limitations),icon:str(a.icon)||'sparkles',color:typeof a.color==='string'&&/^#[0-9a-f]{6}$/i.test(a.color)?a.color:'#25DDE8',iconId:validEmotionSheetId(a.iconId),imageId:validEmotionSheetId(a.imageId)}))
}

/* Phase 7.2: ability cards and visual power/category indicators. */
function abilitySymbol(kind){
 const parts={...{"zap":"<path d=\"M27 3 8 27h15l-2 18 19-25H25Z\" fill=\"currentColor\" stroke=\"none\"/>","sword":"<path d=\"m12 35 25-29 5 1-1 6-25 27M8 28l13 13M5 43l9-10\" stroke-width=\"4\"/>","fire":"<path d=\"M25 3c5 12 15 15 15 26a16 16 0 0 1-32 0c0-8 5-13 9-17-1 8 3 11 5 12 5-6 5-14 3-21Z\" fill=\"currentColor\" stroke=\"none\"/>","ice":"<path d=\"M24 3v42M6 13l36 22M6 35l36-22M17 7l7 7 7-7M17 41l7-7 7 7M7 21l10-2-2-10M33 39l-2-10 10-2M7 27l10 2-2 10M33 9l-2 10 10 2\" stroke-width=\"2.5\"/>","shield":"<path d=\"M24 4 41 11v14c0 10-10 16-17 20C17 41 7 35 7 25V11Z\" stroke-width=\"3\"/><path d=\"m15 24 6 6 12-13\" stroke-width=\"3\"/>","heart":"<path d=\"M24 42 7 25C-7 9 15-1 24 13 33-1 55 9 41 25Z\" fill=\"currentColor\" stroke=\"none\"/>","eye":"<path d=\"M3 24Q24-2 45 24 24 50 3 24Z\" stroke-width=\"3\"/><circle cx=\"24\" cy=\"24\" r=\"8\" fill=\"currentColor\"/>","moon":"<path d=\"M34 4A21 21 0 1 0 44 31 19 19 0 0 1 34 4Z\" fill=\"currentColor\" stroke=\"none\"/>","sun":"<circle cx=\"24\" cy=\"24\" r=\"10\" fill=\"currentColor\"/><path d=\"M24 3v7m0 28v7M3 24h7m28 0h7M9 9l5 5m20 20 5 5M9 39l5-5m20-20 5-5\" stroke-width=\"3\"/>","wind":"<path d=\"M4 14h29c13 0 11-14 2-10M4 24h38M4 34h25c13 0 11 14 2 10\" stroke-width=\"3\"/>","water":"<path d=\"M24 3C18 15 8 23 8 31a16 16 0 0 0 32 0C40 23 30 15 24 3Z\" stroke-width=\"3\"/><path d=\"M15 31q0 8 9 9\" stroke-width=\"3\"/>","skull":"<path d=\"M24 4C3 4 1 29 13 33v10h22V33C47 29 45 4 24 4Z\" stroke-width=\"3\"/><circle cx=\"15\" cy=\"22\" r=\"5\" fill=\"currentColor\"/><circle cx=\"33\" cy=\"22\" r=\"5\" fill=\"currentColor\"/><path d=\"M24 28l-3 5h6ZM19 37v6m10-6v6\" stroke-width=\"2\"/>","portal":"<ellipse cx=\"24\" cy=\"24\" rx=\"14\" ry=\"21\" transform=\"rotate(35 24 24)\" stroke-width=\"3\"/><ellipse cx=\"24\" cy=\"24\" rx=\"7\" ry=\"15\" transform=\"rotate(35 24 24)\" stroke-width=\"2\"/><path d=\"m7 8 5 4m24 24 5 4\" stroke-width=\"3\"/>","music":"<path d=\"M16 35V9l25-5v25M16 15l25-5\" stroke-width=\"3\"/><ellipse cx=\"9\" cy=\"36\" rx=\"7\" ry=\"5\" fill=\"currentColor\"/><ellipse cx=\"34\" cy=\"30\" rx=\"7\" ry=\"5\" fill=\"currentColor\"/>","star":"<path d=\"m24 3 6 14 15 2-11 11 3 15-13-7-13 7 3-15L3 19l15-2Z\" fill=\"currentColor\" stroke=\"none\"/>","target":"<circle cx=\"24\" cy=\"24\" r=\"19\" stroke-width=\"3\"/><circle cx=\"24\" cy=\"24\" r=\"10\" stroke-width=\"3\"/><circle cx=\"24\" cy=\"24\" r=\"3\" fill=\"currentColor\"/>","clock":"<circle cx=\"24\" cy=\"24\" r=\"20\" stroke-width=\"3\"/><path d=\"M24 11v14l11 6\" stroke-width=\"3\"/>","glitch":"<path d=\"M5 8h29v8h9v12H29v12H5V28h10V16H5Z\" stroke-width=\"3\"/><path d=\"M2 21h19m4 13h20M30 3h12M9 45h12\" stroke-width=\"3\"/>"},
  sparkles:'<path d="M24 3c-2 12-9 19-21 21 12 2 19 9 21 21 2-12 9-19 21-21C33 22 26 15 24 3Z" fill="currentColor" stroke="none"/><path d="M39 3v10M34 8h10" stroke-width="2"/>',
  distance:'<path d="M8 5C31 4 44 17 43 40L8 5ZM8 5l4 31 31 4M6 42 43 5M31 5h12v12" fill="none" stroke-width="2.5"/><path d="m6 42 3-10 7 7Z" fill="currentColor"/>',
  melee:'<path d="M8 23v-6a5 5 0 0 1 9-3v-4a5 5 0 0 1 10-1v3a5 5 0 0 1 9 1v3a5 5 0 0 1 8 4v9c0 6-4 10-8 13H16l-8-9-4-10a4 4 0 0 1 7-4l5 8h13l4-5H18a4 4 0 0 1 0-8h8M17 14v7M27 12v8M36 16v8M15 35h23" fill="none" stroke-width="2.5"/>'
 };
 const wrap=el('span',undefined,'ability-symbol');wrap.setAttribute('aria-hidden','true');
 wrap.innerHTML='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" focusable="false">'+(Object.hasOwn(parts,kind)?parts[kind]:parts.sparkles)+'</svg>';return wrap
}
function abilityPowerMeter(power){
 const meter=el('span',undefined,'ability-power-meter');
 meter.setAttribute('role','img');meter.setAttribute('aria-label','Power level '+power+' out of 5');meter.title='Power '+power+'/5';
 const segments=Array.from({length:5},(_,i)=>{const x=i*27;return '<path d="M'+(x+22)+' 3H'+(x+45)+'L'+(x+24)+' 25H'+(x+1)+'Z" stroke="currentColor" stroke-width="2" fill="'+(i<power?'currentColor':'none')+'"/>'}).join('');
 meter.innerHTML='<svg viewBox="0 0 155 28" aria-hidden="true" focusable="false">'+segments+'</svg>';return meter
}
function abilityCategoryBadge(category){
 const label=category==='distance'?'Distance':'Melee',badge=el('span',undefined,'ability-category-badge');
 badge.title=label;badge.setAttribute('role','img');badge.setAttribute('aria-label',label+' attack');badge.append(abilitySymbol(category));return badge
}
function abilityContent(row){
 const abilities=readAbilities(row.abilityEntries),notes=String(row.abilities??'');
 if(!abilities.length&&!notes.trim())return null;
 const content=el('div',undefined,'profile-abilities-content');
 if(notes.trim())content.append(el('p',notes,'profile-ability-notes'));
 for(const a of abilities){
  const entry=el('article',undefined,'profile-ability-basic profile-ability-card');entry.style.setProperty('--ability-accent',a.color);
  const header=el('div',undefined,'ability-card-header'),icon=el('span',undefined,'ability-card-icon'),identity=el('div',undefined,'ability-card-identity');
  icon.append(a.iconId?profileArtworkImage(a.iconId,a.name+' icon'):abilitySymbol(a.icon));identity.append(el('h3',a.name),abilityPowerMeter(a.power));header.append(icon,identity,abilityCategoryBadge(a.category));entry.append(header);
  if(a.description.trim()||a.limitations.trim()||a.imageId){
   const layout=el('div',undefined,'ability-card-body'+(a.imageId?' with-illustration':'')),copy=el('div',undefined,'ability-card-copy');
   for(const [label,value] of [['Description:',a.description],['Limitations:',a.limitations]])if(value.trim()){const p=el('p');p.append(el('strong',label),document.createTextNode(' '+value));copy.append(p)}
   layout.append(copy);if(a.imageId){const image=el('button',undefined,'profile-artwork-tile ability-move-art');image.type='button';image.setAttribute('aria-label','View '+a.name+' illustration');image.append(profileArtworkImage(a.imageId,a.name));image.addEventListener('click',()=>openProfileArtworkLightbox(a.imageId,a.name,image));layout.append(image)}entry.append(layout)
  }
  content.append(entry)
 }
 return content
}
function editAbilities(row,arc='1',form='normal'){
 if(!authorized)return;
 const user=authorized.$id,view=++viewVersion,body=characterShell('Edit abilities'),model=readCharacterVersions(row),a=model.arcs[arc],base=arc==='1'&&form==='normal',target=base?a:form==='normal'?a?.normal:a?.forms.find(f=>f.id===form)?.data;
 const back=()=>void openCharacter(row.$id,arc,form);
 if(model.invalid||!target||!a?.enabled){body.append(el('p','Stored version data cannot be edited safely.'),action('Back to profile',back));return}
 let entries=readAbilities(target.abilityEntries),notes=String((base?row.abilities:target.abilities)??''),dirty=false,busy=false;
 const pending=new Map(),list=el('div',undefined,'ability-editor-list'),status=el('p','','notice'),top=flexBar(),bottom=flexBar();
 status.hidden=true;status.setAttribute('role','status');
 const report=t=>{status.hidden=false;status.textContent=t};
 const mark=()=>{dirty=true;status.hidden=true};
 const leave=()=>{if(!busy&&(!dirty||confirm('Discard unsaved ability changes?')))back()};
 for(const bar of [top,bottom])bar.append(action('Save',()=>void persist()),action('Cancel',leave));
 body.append(el('h3',(row.name||'Character')+' · '+(characterArcs.find(([id])=>id===arc)?.[1]||'Arc')+' · '+(form==='normal'?'Normal form':a.forms.find(f=>f.id===form)?.name||'Form')),top,status);
 const intro=el('textarea');intro.rows=4;intro.maxLength=10000;intro.value=notes;intro.addEventListener('input',()=>{notes=intro.value;mark()});
 const add=action('+ Add ability',()=>{if(busy)return;entries.push(readAbilities([{id:crypto.randomUUID()}])[0]);mark();draw();list.lastElementChild?.querySelector('input')?.focus()});
 body.append(workspaceField('General ability notes (optional)',intro),el('p','Add individual abilities for this arc and form. Customize the icon, accent color, category, power level and optional move illustration for each ability.'),add,list,bottom);

 function draftImage(file,label){const frame=el('div',undefined,'profile-gallery-image'),img=el('img');img.alt=label;const url=URL.createObjectURL(file),release=()=>URL.revokeObjectURL(url);img.addEventListener('load',release,{once:true});img.addEventListener('error',release,{once:true});img.src=url;frame.append(img);return frame}
 function imagePreview(entry,key,label){const draft=pending.get(entry.id+'/'+key);return draft?draftImage(draft.file,label):entry[key]?profileArtworkImage(entry[key],label):null}
 function imageEditor(entry,key,label){
  const wrap=el('fieldset',undefined,'profile-points-fieldset ability-image-editor');wrap.append(el('legend',label));
  const preview=imagePreview(entry,key,label);if(preview){preview.classList.add('ability-upload-preview');wrap.append(preview)}
  const input=el('input');input.type='file';input.accept='.png,.jpg,.jpeg,.webp,.gif';input.addEventListener('change',()=>{const file=input.files?.[0];if(!file)return;if(!validPlotImage(file)){report('Choose a supported image up to 5 MB.');input.value='';return}pending.set(entry.id+'/'+key,{file,id:crypto.randomUUID()});mark();draw()});
  wrap.append(workspaceField(preview?'Replace image':'Choose image',input));
  if(preview){const remove=action('Remove image',()=>{if(busy)return;pending.delete(entry.id+'/'+key);entry[key]=null;mark();draw()});remove.classList.add('profile-delete');wrap.append(remove)}
  return wrap
 }
 function draw(){
  list.replaceChildren();if(!entries.length)list.append(el('p','No individual abilities yet.'));
  entries.forEach((entry,index)=>{
   const card=el('section',undefined,'ability-editor-card'),bar=flexBar();
   const name=el('input');name.maxLength=150;name.value=entry.name;name.placeholder='Ability name';name.addEventListener('input',()=>{entry.name=name.value;mark()});
   const category=el('select');for(const [v,label] of [['melee','Melee'],['distance','Distance']]){const opt=el('option',label);opt.value=v;category.append(opt)}category.value=entry.category;category.addEventListener('change',()=>{entry.category=category.value;mark()});
   const power=el('select');for(let i=1;i<=5;i++){const opt=el('option',i+' / 5');opt.value=String(i);power.append(opt)}power.value=String(entry.power);power.addEventListener('change',()=>{entry.power=Number(power.value);mark()});
   function area(key){const input=el('textarea');input.rows=4;input.maxLength=10000;input.value=entry[key];input.addEventListener('input',()=>{entry[key]=input.value;mark()});return input}
   function move(delta){if(busy)return;const next=index+delta;if(next<0||next>=entries.length)return;[entries[index],entries[next]]=[entries[next],entries[index]];mark();draw()}
   const up=action('↑',()=>move(-1)),down=action('↓',()=>move(1)),duplicate=action('Duplicate',()=>{if(busy)return;const copy=readAbilities([{...entry,id:crypto.randomUUID(),name:entry.name?entry.name.slice(0,143)+' (copy)':''}])[0];for(const key of ['iconId','imageId']){const draft=pending.get(entry.id+'/'+key);if(draft)pending.set(copy.id+'/'+key,draft)}entries.splice(index+1,0,copy);mark();draw()}),remove=action('Delete',()=>{if(busy||!confirm('Delete this ability from this version?'))return;for(const key of ['iconId','imageId'])pending.delete(entry.id+'/'+key);entries.splice(index,1);mark();draw()});
   up.disabled=index===0;down.disabled=index===entries.length-1;up.setAttribute('aria-label','Move ability up');down.setAttribute('aria-label','Move ability down');remove.classList.add('profile-delete');bar.append(up,down,duplicate,remove);
   const options=el('div',undefined,'ability-editor-options');options.append(workspaceField('Category',category),workspaceField('Power level',power));
   const indicators=el('div',undefined,'ability-editor-indicators');indicators.style.setProperty('--ability-accent',entry.color);indicators.setAttribute('aria-live','polite');
   function paintIndicators(){indicators.style.setProperty('--ability-accent',entry.color);const icon=el('span',undefined,'ability-card-icon');icon.append(imagePreview(entry,'iconId','Ability icon')||abilitySymbol(entry.icon));indicators.replaceChildren(icon,abilityPowerMeter(entry.power),abilityCategoryBadge(entry.category));palette.style.setProperty('--ability-accent',entry.color);for(const b of palette.querySelectorAll('button')){const active=b.dataset.icon===entry.icon&&!entry.iconId&&!pending.has(entry.id+'/iconId');b.setAttribute('aria-pressed',String(active));b.classList.toggle('selected',active)}}category.addEventListener('change',paintIndicators);power.addEventListener('change',paintIndicators);
   const palette=el('div',undefined,'ability-icon-picker');palette.setAttribute('role','group');palette.setAttribute('aria-label','Ability icon');
   for(const kind of ["sparkles","zap","sword","fire","ice","shield","heart","eye","moon","sun","wind","water","skull","portal","music","star","target","clock","glitch","melee","distance"]){const b=action('',()=>{entry.icon=kind;entry.iconId=null;pending.delete(entry.id+'/iconId');mark();draw()});b.className='ability-icon-choice';b.dataset.icon=kind;b.title=kind[0].toUpperCase()+kind.slice(1);b.setAttribute('aria-label',b.title);b.append(abilitySymbol(kind));palette.append(b)}
   const color=el('input');color.type='color';color.value=entry.color;const hex=el('span',entry.color,'ability-color-value');color.addEventListener('input',()=>{entry.color=color.value;hex.textContent=entry.color;mark();paintIndicators()});
   const colors=el('div',undefined,'ability-color-picker');colors.append(workspaceField('Accent color',color),hex);for(const value of ['#25DDE8','#FF35D5','#A886FF','#55E58C','#FFB547','#FF6767','#E5E5EF']){const b=action('',()=>{entry.color=value;color.value=value;hex.textContent=value;mark();paintIndicators()});b.className='ability-color-swatch';b.style.backgroundColor=value;b.title=value;b.setAttribute('aria-label','Accent '+value);colors.append(b)}
   paintIndicators();
   card.append(el('h3','Ability '+(index+1)),bar,workspaceField('Ability name',name),options,colors,el('h3','Ability icon'),palette,imageEditor(entry,'iconId','Custom icon (optional)'),indicators,workspaceField('Description',area('description')),workspaceField('Limitations / costs',area('limitations')),imageEditor(entry,'imageId','Move illustration (optional)'));list.append(card)
  })
 }
 async function persist(){
  if(busy||!alive(view,user))return;if(!dirty){back();return}
  const missing=entries.findIndex(e=>!e.name.trim());if(missing>=0){report('Please enter a name for ability '+(missing+1)+'.');list.children[missing]?.querySelector('input')?.focus();return}
  busy=true;const enabled=[...body.querySelectorAll('button,input,textarea,select')].filter(n=>!n.disabled);enabled.forEach(n=>n.disabled=true);report('Saving abilities…');
  try{
   const fresh=await request(profilePath(row.$id));if(!alive(view,user))return;
   if(fresh.$updatedAt!==row.$updatedAt){report('This profile changed elsewhere. Your draft is retained; reopen before saving to avoid overwriting changes.');return}
   if(!Object.hasOwn(fresh,'characterVersions')){report('The characterVersions column is missing.');return}
   target.abilityEntries=readAbilities(entries.map(e=>({...e,name:e.name.trim(),description:e.description.trim(),limitations:e.limitations.trim()})));for(const entry of target.abilityEntries)for(const key of ['iconId','imageId']){const item=pending.get(entry.id+'/'+key);if(item)entry[key]=item.id}
   if(!base)target.abilities=notes.trim()||null;
   const json=JSON.stringify(model);if(new TextEncoder().encode(json).length>1000000){report('Character version data exceeds the 1 MB editor limit.');return}
   const uploads=new Map([...pending.values()].map(item=>[item.id,item]));for(const item of uploads.values()){await uploadPlotImage(item.file,item.id);if(!alive(view,user))return}const latest=await request(profilePath(row.$id));if(!alive(view,user))return;if(latest.$updatedAt!==row.$updatedAt){report('Profile changed during upload. Your draft is retained.');return}
   const data={characterVersions:json};if(base&&notes!==String(row.abilities??''))data.abilities=notes.trim()||null;
   await request(profilePath(row.$id),'PATCH',{data});if(alive(view,user)){dirty=false;back()}
  }catch(e){if(alive(view,user))report(e.status===400?workspaceError(e):charsError(e))}
  finally{busy=false;enabled.forEach(n=>n.disabled=false)}
 }
 draw()
}


/* Phase 8.1: one grid-free inventory per character arc/form. Artwork is stored in
   the existing private artwork bucket; only metadata and file IDs are serialized.
   Coordinates and drop area use normalized canvas fractions, scale is a multiplier. */
function readInventory(value){
 if(value==null)return null;
 if(typeof value!=='object'||Array.isArray(value)||!value.bag||typeof value.bag!=='object'||!Array.isArray(value.items))throw Error('Invalid inventory');
 if(!Number.isSafeInteger(value.capacity)||value.capacity<0)throw Error('Invalid inventory capacity');
 if(value.items.some(i=>!i||typeof i.id!=='string'||!i.id||i.id.length>36)||new Set(value.items.map(i=>i.id)).size!==value.items.length)throw Error('Invalid inventory item IDs');
 const str=v=>typeof v==='string'?v:'',num=(v,d)=>typeof v==='number'&&Number.isFinite(v)?v:d;
 const position=(p,x=.5,y=.5)=>({x:num(p?.x,x),y:num(p?.y,y)});
 const layout=(p,i=0)=>({...position(p),scale:Math.max(.01,num(p?.scale,1)),rotation:num(p?.rotation,0),layer:Number.isSafeInteger(p?.layer)?p.layer:i});
 const color=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:null;
 const b=value.bag;
 return {capacity:value.capacity,layoutVersion:value.layoutVersion===1?1:0,canvasHeight:Math.min(400,Math.max(45,num(value.canvasHeight,65))),customDrop:value.customDrop===true,bag:{name:str(b.name),description:str(b.description),closedImageId:validEmotionSheetId(b.closedImageId),openImageId:validEmotionSheetId(b.openImageId),layout:layout(b.layout),glow:color(b.glow),dropArea:{...position(b.dropArea),width:Math.max(.01,num(b.dropArea?.width,.4)),height:Math.max(.01,num(b.dropArea?.height,.4))},infoPosition:position(b.infoPosition)},items:value.items.map((i,index)=>({id:i.id,name:str(i.name),description:str(i.description),imageId:validEmotionSheetId(i.imageId),stored:i.stored!==false,layout:layout(i.layout,index),infoPosition:position(i.infoPosition),customInfo:i.customInfo===true,glow:color(i.glow)}))};
}
function newInventory(){return readInventory({capacity:3,bag:{name:'Bag'},items:[]})}
function inventoryCounter(inventory){
 const count=inventory.items.filter(i=>i.stored).length,valid=Number.isSafeInteger(inventory.capacity)&&inventory.capacity>=0;
 return {count,over:valid&&count>inventory.capacity,label:'Items stored: '+count+' / '+(valid?inventory.capacity:'—')};
}

/* Phase 8.2: profile inventory is an explorable preview, never a database write.
   Opening and unpacking are independent; closing leaves unpacked objects outside. The editor remains
   the sole source of canonical item state and layout data. */

/* Phase 8.3: normalized, responsive layout shared by editor and profile. */
function inventoryClamp(n,min,max){return Math.max(min,Math.min(max,n))}
function inventoryDefaultHeight(inventory){return Math.max(254,Math.ceil(inventory.items.length/2)*112+24)}
function inventoryPreparedLayout(value){
 const draft=readInventory(value);
 if(draft.layoutVersion===1)return draft;
 const height=inventoryDefaultHeight(draft);
 draft.canvasHeight=inventoryClamp(height/560*100,45,400);
 draft.bag.layout={...draft.bag.layout,x:.24,y:120/height,layer:0};
 draft.items.forEach((item,index)=>{
  const row=Math.floor(index/2),column=index%2;
  item.layout={...item.layout,x:((column===0?57:82)+(row%2===0?0:3))/100,y:inventoryClamp((67+row*112+(column===1?8:-4))/height,.03,.97),layer:index+1}
 });
 draft.layoutVersion=1;return draft
}
function inventoryStageLayout(stage,draft){
 stage.classList.add('inventory-authored-stage');stage.style.height='auto';stage.style.aspectRatio='100 / '+draft.canvasHeight
}
function inventoryOrderedObjects(draft){
 return [{id:'bag',object:draft.bag},...draft.items.map(item=>({id:item.id,object:item}))].sort((a,b)=>a.object.layout.layer-b.object.layout.layer)
}
function inventoryApplyGlow(node,object){
 if(object.glow)node.style.setProperty('--inventory-glow',object.glow);else node.style.removeProperty('--inventory-glow');
}
function inventoryPlaceObject(node,object,isBag,z){
 inventoryApplyGlow(node,object);
 const p=object.layout,scale=inventoryClamp(p.scale,.25,2);
 node.style.left=inventoryClamp(p.x,0,1)*100+'%';node.style.top=inventoryClamp(p.y,0,1)*100+'%';
 node.style.width=((isBag?36.6:20.5)*scale)+'%';node.style.height='auto';node.style.maxWidth='none';
 node.style.aspectRatio=isBag?'205 / 176':'115 / 88';node.style.zIndex=String(2+z);
 node.style.setProperty('--object-angle',p.rotation+'deg');
 node.classList.add(isBag?'inventory-authored-bag':'inventory-authored-item')
}
function inventoryDropRect(draft){
 const bag=draft.bag.layout,scale=inventoryClamp(bag.scale,.25,2);
 if(draft.customDrop)return draft.bag.dropArea;
 return {x:bag.x,y:bag.y,width:.366*scale,height:.366*176/205*scale/(draft.canvasHeight/100)}
}
function inventoryDropContains(draft,x,y){
 const p=inventoryDropRect(draft);
 return Math.abs(x-p.x)<=p.width/2&&Math.abs(y-p.y)<=p.height/2
}
function inventoryMoveLayout(draft,id,x,y){
 const obj=id==='bag'?draft.bag:draft.items.find(i=>i.id===id);if(!obj)return;
 x=inventoryClamp(x,.015,.985);y=inventoryClamp(y,.015,.985);
 if(id==='bag'&&draft.customDrop){
  const area=draft.bag.dropArea;area.x=inventoryClamp(area.x+x-obj.layout.x,0,1);area.y=inventoryClamp(area.y+y-obj.layout.y,0,1)
 }
 obj.layout.x=x;obj.layout.y=y
}
function inventoryReorder(draft,id,delta){
 const sorted=inventoryOrderedObjects(draft),i=sorted.findIndex(v=>v.id===id),j=i+delta;
 if(i<0||j<0||j>=sorted.length)return false;
 [sorted[i],sorted[j]]=[sorted[j],sorted[i]];sorted.forEach((v,index)=>v.object.layout.layer=index);return true
}

function inventoryPreviewState(inventory){
 return {open:false,stored:new Set(inventory.items.filter(i=>i.stored).map(i=>i.id))}
}
function inventoryPreviewTransition(state,kind,id){
 const next={open:state.open,stored:new Set(state.stored)};
 if(kind==='toggle')next.open=!state.open;
 else if(kind==='unpack'){next.open=true;next.stored.clear()}
 else if(kind==='pack'&&next.open&&id)next.stored.add(id);
 return next
}
function inventoryPreviewCounter(inventory,state){
 return inventoryCounter({...inventory,items:inventory.items.map(i=>({...i,stored:state.stored.has(i.id)}))})
}
function inventoryContent(row){
 const inventory=readInventory(row.inventory),content=el('div',undefined,'inventory-basic inventory-showcase');
 if(!inventory){content.append(el('p','No inventory configured for this arc and form.'));return content}
 let state=inventoryPreviewState(inventory),selected=null,drag=null,suppressClick=null;
 const authored=inventory.layoutVersion===1,order=new Map(inventoryOrderedObjects(inventory).map((v,i)=>[v.id,i]));
 const nodes=new Map(),motions=new Map(),heading=el('div',undefined,'inventory-basic-heading'),counter=el('strong',undefined,'inventory-count'),stage=el('div',undefined,'inventory-stage'),info=el('div',undefined,'inventory-inspector'),announcement=el('span',undefined,'inventory-sr-only');
 counter.setAttribute('aria-live','polite');announcement.setAttribute('role','status');
 stage.setAttribute('role','group');stage.setAttribute('aria-label','Interactive inventory');
 heading.append(el('h3',inventory.bag.name||'Bag'),counter);
 const reset=action('Reset',resetPreview);reset.classList.add('inventory-reset');reset.setAttribute('aria-label','Reset inventory preview');
 const bag=el('button',undefined,'inventory-object inventory-bag-object');bag.type='button';
 const bagId=inventory.bag.closedImageId||inventory.bag.openImageId,openId=inventory.bag.openImageId||inventory.bag.closedImageId;
 function fallback(kind,title){
  const node=el('span',undefined,'inventory-object-fallback');
  if(kind==='bag'){
   node.innerHTML='<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 18v-5a10 10 0 0 1 20 0v5M15 17h34a7 7 0 0 1 7 7v29a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7V24a7 7 0 0 1 7-7Z"/><rect x="17" y="35" width="30" height="17" rx="3"/><path d="M25 35v7m14-7v7M8 28h48"/></svg>';
  }else{
   node.innerHTML='<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" aria-hidden="true"><path d="m32 5 25 14v27L32 60 7 46V19L32 5Z M7 19l25 15 25-15M32 34v26M19 12l25 15"/></svg>';
  }
  node.append(el('small',title));return node
 }
 function art(id,kind,title){return id?profileArtworkImage(id,title):fallback(kind,title)}
 const closedLayer=el('span',undefined,'inventory-bag-layer inventory-bag-closed'),openLayer=el('span',undefined,'inventory-bag-layer inventory-bag-open');
 closedLayer.setAttribute('aria-hidden','true');openLayer.setAttribute('aria-hidden','true');
 closedLayer.append(art(bagId,'bag','Closed bag'));
 if(openId===bagId&&bagId){
  // The same uploaded artwork can cover both states; do not download it twice.
  closedLayer.classList.add('inventory-bag-shared');
 }else openLayer.append(art(openId,'bag','Open bag'));
 bag.append(closedLayer,openLayer);inventoryApplyGlow(bag,inventory.bag);
 const bagGroup=el('div',undefined,'inventory-bag-group'),bagActions=el('div',undefined,'inventory-bag-actions');
 const openClose=action('Open',toggleBag),unpack=action('Unpack',unpackBag);
 bagActions.append(openClose,unpack);bagGroup.append(bag,bagActions);stage.append(bagGroup);
 bag.addEventListener('click',toggleBag);
 if(authored){inventoryStageLayout(stage,inventory);inventoryPlaceObject(bagGroup,inventory.bag,true,order.get('bag'))}
 const total=inventory.items.length,rows=Math.ceil(total/2),spreadHeight=Math.max(254,rows*112+24);
 inventory.items.forEach((item,index)=>{
  const button=el('button',undefined,'inventory-object inventory-item-object');button.type='button';
  button.setAttribute('aria-label','Inspect '+(item.name||'item'));button.title=item.name||'Item';
  const picture=art(item.imageId,'item',item.name||'Item');
  picture.setAttribute('aria-hidden','true');button.append(picture);inventoryApplyGlow(button,item);
  // Temporary staggered display. These positions are deliberately not saved;
  // 8.3 will expose the authored per-object layout coordinates.
  const rowIndex=Math.floor(index/2),column=index%2;
  button.style.left=(column===0?57:82)+(rowIndex%2===0?0:3)+'%';
  button.style.top=(67+rowIndex*112+(column===1?8:-4))+'px';
  button.style.setProperty('--item-size',String(Math.min(2,Math.max(.25,item.layout.scale))));
  if(authored)inventoryPlaceObject(button,item,false,order.get(item.id));
  button.setAttribute('aria-expanded','false');
  button.setAttribute('aria-description','Press P to return this item to the open bag.');
  button.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='p'&&state.open&&!state.stored.has(item.id)){e.preventDefault();packItem(item.id)}});
  button.addEventListener('click',e=>{if(e.detail!==0&&suppressClick===item.id){suppressClick=null;return}if(!state.stored.has(item.id))inspect(item.id)});
  button.addEventListener('pointerdown',e=>startDrag(e,item,button));
  button.addEventListener('pointermove',e=>moveDrag(e,item,button));
  button.addEventListener('pointerup',e=>endDrag(e,item,button,false));
  button.addEventListener('pointercancel',e=>endDrag(e,item,button,true));
  button.addEventListener('lostpointercapture',e=>endDrag(e,item,button,true));
  stage.append(button);nodes.set(item.id,button)
 });
 stage.append(info);
 const bagDescription=el('p',inventory.bag.description,'inventory-bag-description');
 const footer=el('div',undefined,'inventory-showcase-footer');footer.append(reset);
 content.append(heading);if(inventory.bag.description.trim())content.append(bagDescription);content.append(stage,footer,announcement);
 const outsideClick=e=>{if(selected!==null&&!info.contains(e.target)&&![...nodes.values()].some(node=>node.contains(e.target)))closeInfo()};
 document.addEventListener('click',outsideClick,true);
 const outsideCleanup=new MutationObserver(()=>{if(!content.isConnected){document.removeEventListener('click',outsideClick,true);outsideCleanup.disconnect()}});
 outsideCleanup.observe(main,{childList:true,subtree:true});
 stage.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected!==null){e.preventDefault();closeInfo(true)}});
 if(typeof ResizeObserver==='function'){
  const resize=new ResizeObserver(()=>positionInfo());resize.observe(stage);
  const cleanup=new MutationObserver(()=>{if(!stage.isConnected){resize.disconnect();cleanup.disconnect()}});
  cleanup.observe(main,{childList:true,subtree:true});
 }
 function cancelMotion(id){const active=motions.get(id);if(active){motions.delete(id);active.cancel()}nodes.get(id)?.classList.remove('inventory-packing')}
 function sync(){
  const stats=inventoryPreviewCounter(inventory,state);
  counter.textContent=stats.label+(stats.over?' — capacity exceeded':'');counter.classList.toggle('inventory-over',stats.over);
  stage.classList.toggle('inventory-is-open',state.open);
  bag.setAttribute('aria-expanded',String(state.open));
  bag.setAttribute('aria-label',(state.open?'Close ':'Open ')+(inventory.bag.name||'bag'));
  bag.removeAttribute('title');openClose.textContent=state.open?'Close':'Open';unpack.disabled=state.stored.size===0;
  if(!authored)stage.style.height=(state.stored.size<total?spreadHeight:254)+'px';
  for(const [id,button] of nodes){
   const stored=state.stored.has(id);button.classList.toggle('inventory-hidden',stored);
   button.tabIndex=stored?-1:0;button.setAttribute('aria-hidden',String(stored));
   button.classList.toggle('inventory-selected',selected===id&&!stored);button.setAttribute('aria-expanded',String(selected===id&&!stored))
  }
  renderInfo()
 }
 function animateItem(id,packing,order=0){
  const button=nodes.get(id);if(!button)return;cancelMotion(id);
  if(!button.animate||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
  const from=button.getBoundingClientRect(),to=bag.getBoundingClientRect();
  if(!from.width||!to.width)return;
  const bounds=stage.getBoundingClientRect(),drop=authored&&inventory.customDrop?inventoryDropRect(inventory):null;
  const dx=(drop?bounds.left+drop.x*bounds.width:to.left+to.width/2)-from.left-from.width/2,dy=(drop?bounds.top+drop.y*bounds.height:to.top+to.height*.46)-from.top-from.height/2;
  const atBag={translate:dx+'px '+dy+'px',scale:.28,opacity:0},atPlace={translate:'0px 0px',scale:1,opacity:1};
  if(packing)button.classList.add('inventory-packing');
  const animation=button.animate(packing?[atPlace,atBag]:[atBag,atPlace],{duration:packing?260:460,delay:packing?0:Math.min(order,10)*65,easing:packing?'cubic-bezier(.5,0,.8,.4)':'cubic-bezier(.15,.75,.22,1)',fill:'backwards'});
  motions.set(id,animation);
  const settle=()=>{if(motions.get(id)===animation){motions.delete(id);button.classList.remove('inventory-packing')}};
  animation.finished.then(settle,settle)
 }
 function toggleBag(){
  if(drag)finishDrag();
  state=inventoryPreviewTransition(state,'toggle');sync();
  announcement.textContent=state.open?'Bag opened.':'Bag closed. Unpacked items stay outside.'
 }
 function unpackBag(){
  if(drag)finishDrag();
  const spilled=[...state.stored];if(!spilled.length)return;
  state=inventoryPreviewTransition(state,'unpack');sync();
  spilled.forEach((id,index)=>animateItem(id,false,index));
  announcement.textContent=spilled.length+' items unpacked.'
 }
 function packItem(id){
  if(!state.open||state.stored.has(id)||!nodes.has(id))return;
  const button=nodes.get(id),focused=button===document.activeElement||info.contains(document.activeElement);
  state=inventoryPreviewTransition(state,'pack',id);if(selected===id)selected=null;
  sync();animateItem(id,true);
  if(focused)bag.focus({preventScroll:true});
  announcement.textContent=(inventory.items.find(i=>i.id===id)?.name||'Item')+' returned to the bag.'
 }
 function inspect(id){
  if(state.stored.has(id))return;
  selected=selected===id?null:id;
  for(const [itemId,button] of nodes){button.classList.toggle('inventory-selected',itemId===selected);button.setAttribute('aria-expanded',String(itemId===selected))}
  renderInfo()
 }
 function closeInfo(focus=false){
  const old=selected;selected=null;
  for(const button of nodes.values()){button.classList.remove('inventory-selected');button.setAttribute('aria-expanded','false')}
  renderInfo();if(focus)nodes.get(old)?.focus({preventScroll:true})
 }
 function positionInfo(){
  if(info.hidden||selected===null||!stage.isConnected)return;
  const object=nodes.get(selected);if(!object)return;
  const bounds=stage.getBoundingClientRect(),anchor=object.getBoundingClientRect();
  if(!bounds.width||!bounds.height)return;
  const w=info.offsetWidth,h=info.offsetHeight,gap=8;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const item=inventory.items.find(i=>i.id===selected),custom=authored&&item?.customInfo;
  const left=clamp(custom?item.infoPosition.x*bounds.width-w/2:anchor.left+anchor.width/2-bounds.left-w/2,gap,Math.max(gap,bounds.width-w-gap));
  const below=anchor.bottom-bounds.top+gap,above=anchor.top-bounds.top-h-gap;
  const top=custom?clamp(item.infoPosition.y*bounds.height-h/2,gap,Math.max(gap,bounds.height-h-gap)):below+h<=bounds.height-gap?below:above>=gap?above:clamp(below,gap,Math.max(gap,bounds.height-h-gap));
  info.style.left=left+'px';info.style.top=top+'px';
 }
 function renderInfo(){
  info.replaceChildren();info.hidden=selected===null;
  if(selected===null)return;
  const object=inventory.items.find(i=>i.id===selected);
  if(!object){info.hidden=true;return}
  info.append(el('h3',object.name||'Item'));
  if(object.description.trim())info.append(el('p',object.description));
  positionInfo()
 }
 function resetPreview(){
  if(drag)finishDrag();for(const id of motions.keys())cancelMotion(id);
  state=inventoryPreviewState(inventory);selected=null;suppressClick=null;sync();announcement.textContent='Inventory preview reset.'
 }
 function overBag(x,y){
  if(authored&&inventory.customDrop){const bounds=stage.getBoundingClientRect();return !!bounds.width&&!!bounds.height&&inventoryDropContains(inventory,(x-bounds.left)/bounds.width,(y-bounds.top)/bounds.height)}
  const rect=bag.getBoundingClientRect();
  return x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom
 }
 function startDrag(e,item,button){
  suppressClick=null;if(!state.open||state.stored.has(item.id)||drag||e.button!==0)return;
  cancelMotion(item.id);
  drag={id:item.id,pointer:e.pointerId,x:e.clientX,y:e.clientY,moved:false,button};
  try{button.setPointerCapture(e.pointerId)}catch{}
 }
 function moveDrag(e,item,button){
  if(!drag||drag.id!==item.id||drag.pointer!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<6)return;
  if(!drag.moved&&selected!==null)closeInfo();drag.moved=true;button.classList.add('inventory-dragging');button.style.translate=dx+'px '+dy+'px';
  bag.classList.toggle('inventory-drop-ready',overBag(e.clientX,e.clientY));if(e.cancelable)e.preventDefault()
 }
 function finishDrag(){
  if(!drag)return;
  const previous=drag;drag=null;previous.button.style.translate='';previous.button.classList.remove('inventory-dragging');bag.classList.remove('inventory-drop-ready');
  try{if(previous.button.hasPointerCapture(previous.pointer))previous.button.releasePointerCapture(previous.pointer)}catch{}
 }
 function endDrag(e,item,button,cancelled){
  if(!drag||drag.id!==item.id||drag.pointer!==e.pointerId)return;
  const moved=drag.moved,drop=moved&&!cancelled&&state.open&&overBag(e.clientX,e.clientY);
  if(moved)suppressClick=item.id;
  finishDrag();
  if(drop)packItem(item.id)
 }
 sync();return content
}




/* Phase 8.4: independent version-local inventory snapshots. */
function inventoryVersionTarget(model,arc,form='normal'){
 const a=model.arcs[arc];if(!a)return null;
 return form==='normal'?(arc==='1'?a:a.normal):a.forms.find(f=>f.id===form)?.data||null
}
function inventoryCopySources(model,destinationArc,destinationForm){
 if(model.invalid)return [];
 return characterArcs.flatMap(([arc,label])=>{
  const a=model.arcs[arc];if(!a)return [];
  return [{id:'normal',name:'Normal form'},...a.forms].flatMap(form=>{
   if(arc===destinationArc&&form.id===destinationForm)return [];
   const inventory=inventoryVersionTarget(model,arc,form.id)?.inventory;if(!inventory)return [];
   return [{arc,form:form.id,label:label+' · '+form.name+(a.enabled?'':' (hidden arc)'),name:inventory.bag.name||'Bag',count:inventory.items.length}]
  })
 })
}
function inventoryCopyFrom(model,sourceArc,sourceForm,destinationArc,destinationForm){
 if(model.invalid||sourceArc===destinationArc&&sourceForm===destinationForm)return null;
 if(!inventoryVersionTarget(model,destinationArc,destinationForm)||!model.arcs[destinationArc]?.enabled)return null;
 const source=inventoryVersionTarget(model,sourceArc,sourceForm);
 return source?.inventory?readInventory(source.inventory):null
}

function inventoryEditorLinks(row,arc,form,canLeave){
 const group=el('section',undefined,'inventory-editor-links'),bar=flexBar(),model=readCharacterVersions(row),target=inventoryVersionTarget(model,arc,form);
 group.append(el('h3','Inventory'));
 if(model.invalid||!model.arcs[arc]?.enabled||!target){group.append(el('p','Save this arc or form before editing its inventory.'));return group}
 if(target.inventory){const inv=readInventory(target.inventory);group.append(el('p',(inv.bag.name||'Bag')+' · '+inv.items.length+' '+(inv.items.length===1?'item':'items')))}
 else group.append(el('p','No inventory in this version. The Inventory section is hidden on the profile.'));
 bar.append(action(target.inventory?'Edit inventory':'+ Create inventory',()=>{if(canLeave())editInventory(row,arc,form)}));
 if(target.inventory)bar.append(action('Edit layout',()=>{if(canLeave())editInventoryLayout(row,arc,form)}));
 group.append(bar);
 const sources=inventoryCopySources(model,arc,form);
 if(sources.length){
  const copyBar=el('div',undefined,'inventory-copy-bar'),select=el('select'),placeholder=el('option','Choose an arc or form…');
  placeholder.value='';select.append(placeholder);
  sources.forEach((source,index)=>{const option=el('option',source.label+' — '+source.name+' ('+source.count+' items)');option.value=String(index);select.append(option)});
  const copy=action('Copy inventory',()=>{
   if(!select.value)return;const source=sources[Number(select.value)];if(!source)return;
   if(target.inventory&&!confirm('Replace the inventory in this arc and form with an independent copy of '+source.label+'? Nothing is changed until you save the inventory editor.'))return;
   if(canLeave())editInventory(row,arc,form,{arc:source.arc,form:source.form,label:source.label})
  });
  copy.disabled=true;select.addEventListener('change',()=>{copy.disabled=select.value===''});
  copyBar.append(workspaceField('Copy inventory from another version',select),copy);group.append(copyBar,el('small','Copies the bag, items, illustrations, stored states and layout. Other profile details stay unchanged.'));
 }
 return group
}

function editInventoryLayout(row,arc='1',form='normal'){
 if(!authorized)return;
 const user=authorized.$id,view=++viewVersion,body=characterShell('Edit inventory layout'),model=readCharacterVersions(row),a=model.arcs[arc],base=arc==='1'&&form==='normal',target=base?a:form==='normal'?a?.normal:a?.forms.find(f=>f.id===form)?.data;
 const back=()=>void openCharacter(row.$id,arc,form);
 if(model.invalid||!target||!a?.enabled||!target.inventory){body.append(el('p','Create a valid inventory before editing its layout.'),action('Back to profile',back));return}
 let draft=inventoryPreparedLayout(target.inventory),dirty=false,busy=false,selected='bag',open=true,mode='object',drag=null,preview=false;
 const top=flexBar(),bottom=flexBar(),status=el('p','','notice'),workspace=el('div',undefined,'inventory-layout-workspace'),canvas=el('div',undefined,'inventory-stage inventory-layout-canvas'),panel=el('div',undefined,'inventory-layout-controls'),previewHost=el('div',undefined,'inventory-layout-preview'),canvasWrap=el('div',undefined,'inventory-layout-canvas-wrap'),nodes=new Map();
 status.hidden=true;status.setAttribute('role','status');
 const report=t=>{status.hidden=false;status.textContent=t};
 const mark=()=>{dirty=true;status.hidden=true};
 const leave=()=>{if(!busy&&(!dirty||confirm('Discard unsaved inventory layout changes?')))back()};
 for(const bar of [top,bottom])bar.append(action('Save layout',()=>void persist()),action('Cancel',leave));
 const tabs=flexBar(),editButton=action('Layout editor',()=>switchPreview(false)),previewButton=action('Test interactions',()=>switchPreview(true)),reset=action('Reset arrangement',()=>{
  if(busy||!confirm('Reset positions, layers, drop area and information positions? Existing item sizes and all artwork will be retained.'))return;
  const previous=draft;draft=inventoryPreparedLayout({...draft,layoutVersion:0,customDrop:false,items:draft.items.map(i=>({...i,customInfo:false,layout:{...i.layout,rotation:0}})),bag:{...draft.bag,layout:{...draft.bag.layout,rotation:0}}});
  mark();switchPreview(false);paint()
 });
 tabs.append(editButton,previewButton,reset);
 body.append(el('h3',(row.name||'Character')+' · '+(characterArcs.find(([id])=>id===arc)?.[1]||'Arc')+' · '+(form==='normal'?'Normal form':a.forms.find(f=>f.id===form)?.name||'Form')),top,status,tabs,el('p','Drag objects freely. Select an object to adjust size, rotation and layer; use the drop area or item-info modes for finer placement. Save to apply the layout to the profile.'));
 canvas.setAttribute('role','group');canvas.setAttribute('aria-label','Inventory layout canvas');
 canvasWrap.append(el('p','Canvas preview · all items shown'),canvas);workspace.append(canvasWrap,panel);body.append(workspace,previewHost,bottom);
 const zone=el('div','Storage / drop area','inventory-layout-drop'),pop=el('div',undefined,'inventory-layout-info-marker');
 zone.tabIndex=0;zone.setAttribute('role','button');zone.setAttribute('aria-label','Move storage area');
 pop.tabIndex=0;pop.setAttribute('role','button');pop.setAttribute('aria-label','Move item information box');
 function objectFor(id){return id==='bag'?draft.bag:draft.items.find(i=>i.id===id)}
 function labelFor(id){return objectFor(id)?.name||(id==='bag'?'Bag':'Unnamed item')}
 function makeImage(id,label){return id?profileArtworkImage(id,label):el('span',label,'inventory-layout-placeholder')}
 const bagNode=el('button',undefined,'inventory-object inventory-layout-object inventory-layout-bag');bagNode.type='button';
 const closed=el('div',undefined,'inventory-layout-art inventory-layout-closed'),opened=el('div',undefined,'inventory-layout-art inventory-layout-open');
 const closedId=draft.bag.closedImageId||draft.bag.openImageId,openId=draft.bag.openImageId||draft.bag.closedImageId;
 closed.append(makeImage(closedId,'Closed bag'));if(openId!==closedId)opened.append(makeImage(openId,'Open bag'));
 bagNode.append(closed,opened);canvas.append(bagNode);nodes.set('bag',bagNode);
 draft.items.forEach(item=>{const node=el('button',undefined,'inventory-object inventory-layout-object');node.type='button';node.append(makeImage(item.imageId,item.name||'Item'));canvas.append(node);nodes.set(item.id,node)});
 canvas.append(zone,pop);
 for(const [id,node] of nodes){
  node.setAttribute('aria-label','Select '+labelFor(id));
  node.addEventListener('pointerdown',e=>start(e,id,'object',node));
  node.addEventListener('click',()=>{if(busy)return;selected=id;mode='object';paint();controls()});
  node.addEventListener('keydown',e=>nudge(e,id,'object'));
 }
 for(const [node,kind] of [[zone,'drop'],[pop,'info']]){
  node.addEventListener('pointerdown',e=>start(e,selected,kind,node));
  node.addEventListener('keydown',e=>nudge(e,selected,kind));
 }
 function switchPreview(value){
  if(busy)return;preview=value;workspace.hidden=value;previewHost.hidden=!value;
  editButton.disabled=!value;previewButton.disabled=value;reset.disabled=value;
  previewHost.replaceChildren();if(value)previewHost.append(inventoryContent({...row,inventory:readInventory(draft)}));else paint()
 }
 function paint(){
  inventoryStageLayout(canvas,draft);
  const order=new Map(inventoryOrderedObjects(draft).map((v,i)=>[v.id,i]));
  for(const [id,node] of nodes){
   inventoryPlaceObject(node,objectFor(id),id==='bag',order.get(id));
   node.classList.toggle('inventory-layout-selected',mode==='object'&&selected===id);
   node.setAttribute('aria-pressed',String(mode==='object'&&selected===id));
  }
  closed.hidden=open&&openId!==closedId;opened.hidden=!open||openId===closedId;
  zone.hidden=mode!=='drop';const rect=inventoryDropRect(draft);
  zone.style.left=rect.x*100+'%';zone.style.top=rect.y*100+'%';zone.style.width=rect.width*100+'%';zone.style.height=rect.height*100+'%';
  pop.hidden=mode!=='info'||selected==='bag';
  if(!pop.hidden){const item=objectFor(selected);pop.replaceChildren(el('strong',item.name||'Item'),el('p',item.description||'Item information'));const pos=item.customInfo?item.infoPosition:{x:inventoryClamp(item.layout.x,.15,.85),y:inventoryClamp(item.layout.y+.2,.15,.85)};pop.style.left=pos.x*100+'%';pop.style.top=pos.y*100+'%'}
 }
 function positionFor(id,kind){
  if(kind==='drop'){const p=inventoryDropRect(draft);return {x:p.x,y:p.y}}
  const obj=objectFor(id);
  if(kind==='info')return obj.customInfo?{...obj.infoPosition}:{x:inventoryClamp(obj.layout.x,.15,.85),y:inventoryClamp(obj.layout.y+.2,.15,.85)};
  return {x:obj.layout.x,y:obj.layout.y}
 }
 function setPosition(id,kind,x,y){
  x=inventoryClamp(x,.015,.985);y=inventoryClamp(y,.015,.985);
  if(kind==='drop'){if(!draft.customDrop)draft.bag.dropArea={...inventoryDropRect(draft)};draft.customDrop=true;Object.assign(draft.bag.dropArea,{x,y})}
  else if(kind==='info'){const item=objectFor(id);item.customInfo=true;item.infoPosition={x,y}}
  else inventoryMoveLayout(draft,id,x,y);
  mark();paint()
 }
 function start(e,id,kind,node){
  if(busy||e.button!==0||drag)return;
  if(kind==='object'){selected=id;mode='object';paint();controls()}
  const bounds=canvas.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
  const p=positionFor(id,kind);drag={id,kind,node,pointer:e.pointerId,x:e.clientX,y:e.clientY,origin:p,width:bounds.width,height:bounds.height,moved:false};
  try{node.setPointerCapture(e.pointerId)}catch{}
  e.preventDefault();node.focus({preventScroll:true})
 }
 canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.moved&&Math.hypot(dx,dy)<3)return;d.moved=true;
  setPosition(d.id,d.kind,d.origin.x+dx/d.width,d.origin.y+dy/d.height);if(e.cancelable)e.preventDefault()
 });
 function end(e){if(!drag||drag.pointer!==e.pointerId)return;const d=drag;drag=null;try{if(d.node.hasPointerCapture(d.pointer))d.node.releasePointerCapture(d.pointer)}catch{}controls()}
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,end);
 function nudge(e,id,kind){
  const vectors={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(busy||!vectors[e.key])return;
  e.preventDefault();const p=positionFor(id,kind),[x,y]=vectors[e.key],step=e.shiftKey?.05:.01;setPosition(id,kind,p.x+x*step,p.y+y*step);controls()
 }
 function slider(label,min,max,step,value,change,suffix='%'){
  const wrap=el('div',undefined,'inventory-layout-slider'),input=el('input');input.type='range';input.min=String(min);input.max=String(max);input.step=String(step);input.value=String(value);input.setAttribute('aria-label',label);
  const out=el('output',input.value+suffix);input.addEventListener('input',()=>{if(busy)return;out.textContent=input.value+suffix;change(Number(input.value));mark();paint()});
  wrap.append(workspaceField(label,input),out);return wrap
 }
 function controls(){
  panel.replaceChildren(el('h3','Canvas settings'),slider('Canvas height relative to width',45,400,1,Math.round(draft.canvasHeight),v=>{draft.canvasHeight=v}));
  const toggle=action(open?'Show closed bag':'Show open bag',()=>{if(busy)return;open=!open;paint();controls()});panel.append(toggle);
  const select=el('select');for(const {id} of inventoryOrderedObjects(draft)){const option=el('option',labelFor(id));option.value=id;select.append(option)}select.value=selected;select.addEventListener('change',()=>{selected=select.value;mode='object';paint();controls()});
  panel.append(el('h3','Selected object'),workspaceField('Object',select));
  const modes=el('div',undefined,'inventory-layout-mode-buttons');
  for(const [id,label] of [['object','Object'],['drop','Drop area'],['info','Item info']]){
   const b=action(label,()=>{mode=id;paint();controls()});b.disabled=id===mode||(id==='info'&&selected==='bag');modes.append(b)
  }
  panel.append(modes);
  if(mode==='drop'){
   panel.append(el('p','The pink rectangle is invisible on the published profile. Drag it to choose where objects must be dropped.'));
   const rect=inventoryDropRect(draft);
   function resize(key,v){if(!draft.customDrop)draft.bag.dropArea={...inventoryDropRect(draft)};draft.customDrop=true;draft.bag.dropArea[key]=v/100}
   panel.append(slider('Drop width',5,100,1,Math.round(inventoryClamp(rect.width,.05,1)*100),v=>resize('width',v)),slider('Drop height',5,100,1,Math.round(inventoryClamp(rect.height,.05,1)*100),v=>resize('height',v)),action('Use automatic bag area',()=>{draft.customDrop=false;mark();paint();controls()}));return
  }
  if(mode==='info'){
   const item=objectFor(selected);panel.append(el('p','Drag the information box independently of its item. It will be shown on click in the profile.'));
   panel.append(action('Use automatic item info position',()=>{item.customInfo=false;mark();paint();controls()}));return
  }
  const obj=objectFor(selected);
  panel.append(slider('Size',25,200,5,Math.round(inventoryClamp(obj.layout.scale,.25,2)*100),v=>{obj.layout.scale=v/100}),slider('Rotation',-180,180,1,inventoryClamp(obj.layout.rotation,-180,180),v=>{obj.layout.rotation=v},'°'));
  const glowRow=el('div',undefined,'inventory-glow-controls'),glow=el('input');glow.type='color';glow.value=obj.glow||'#25dde8';glow.setAttribute('aria-label','Object glow color');
  const glowValue=el('small',obj.glow||'Default theme color'),defaultGlow=action('Use default',()=>{if(busy)return;obj.glow=null;mark();paint();controls()});
  defaultGlow.disabled=!obj.glow;
  glow.addEventListener('input',()=>{if(busy)return;obj.glow=glow.value;glowValue.textContent=obj.glow;defaultGlow.disabled=false;mark();paint()});
  glowRow.append(workspaceField('Glow color',glow),glowValue,defaultGlow);
  panel.append(glowRow);
  const layer=el('div',undefined,'inventory-layout-mode-buttons'),order=inventoryOrderedObjects(draft),idx=order.findIndex(v=>v.id===selected);
  const backLayer=action('Send backward',()=>{if(inventoryReorder(draft,selected,-1)){mark();paint();controls()}}),frontLayer=action('Bring forward',()=>{if(inventoryReorder(draft,selected,1)){mark();paint();controls()}});
  backLayer.disabled=idx===0;frontLayer.disabled=idx===order.length-1;layer.append(backLayer,frontLayer);
  panel.append(el('p','Layer '+(idx+1)+' / '+order.length+' · back to front'),layer,el('small','Tip: arrow keys move the selected object. Hold Shift for larger steps.'));
 }
 async function persist(){
  if(busy||!alive(view,user))return;
  busy=true;const enabled=[...body.querySelectorAll('button,input,select')].filter(n=>!n.disabled);enabled.forEach(n=>n.disabled=true);report('Saving layout…');
  try{
   const fresh=await request(profilePath(row.$id));if(!alive(view,user))return;
   if(fresh.$updatedAt!==row.$updatedAt){report('Profile changed elsewhere. Your layout draft is retained; reopen before saving to avoid overwriting changes.');return}
   if(!Object.hasOwn(fresh,'characterVersions')){report('The characterVersions column is missing.');return}
   target.inventory=readInventory(draft);const json=JSON.stringify(model);
   if(new TextEncoder().encode(json).length>1000000){report('Character version data exceeds the 1 MB editor limit.');return}
   await request(profilePath(row.$id),'PATCH',{data:{characterVersions:json}});
   if(alive(view,user)){dirty=false;back()}
  }catch(e){if(alive(view,user))report(e.status===400?workspaceError(e):charsError(e))}
  finally{busy=false;enabled.forEach(n=>n.disabled=false)}
 }
 paint();controls();switchPreview(false)
}

function editInventory(row,arc='1',form='normal',copySource=null){
 if(!authorized)return;
 const user=authorized.$id,view=++viewVersion,body=characterShell('Edit inventory'),model=readCharacterVersions(row),a=model.arcs[arc],base=arc==='1'&&form==='normal',target=base?a:form==='normal'?a?.normal:a?.forms.find(f=>f.id===form)?.data;
 const back=()=>void openCharacter(row.$id,arc,form);
 if(model.invalid||!target||!a?.enabled){body.append(el('p','Stored version data cannot be edited safely.'),action('Back to profile',back));return}
 const existing=readInventory(target.inventory),copied=copySource?inventoryCopyFrom(model,copySource.arc,copySource.form,arc,form):null,pending=new Map();
 if(copySource&&!copied){body.append(el('p','The selected source inventory is unavailable.'),action('Back to profile',back));return}
 const draft=copied||existing||newInventory();
 let dirty=!!copied,busy=false;
 const top=flexBar(),bottom=flexBar(),status=el('p','','notice'),counter=el('p',undefined,'inventory-count'),list=el('div',undefined,'ability-editor-list'),bag=el('section',undefined,'ability-editor-card inventory-editor-bag'),bagImages=el('div',undefined,'inventory-editor-images');
 status.hidden=true;status.setAttribute('role','status');counter.setAttribute('aria-live','polite');
 const report=t=>{status.hidden=false;status.textContent=t};
 function updateCounter(){const state=inventoryCounter(draft);counter.textContent=state.label+(state.over?' — capacity exceeded':'');counter.classList.toggle('inventory-over',state.over)}
 const mark=()=>{dirty=true;status.hidden=true;updateCounter()};
 const leave=()=>{if(!busy&&(!dirty||confirm('Discard unsaved inventory changes?')))back()};
 for(const bar of [top,bottom])bar.append(action('Save',()=>void persist()),action('Cancel',leave));
 body.append(el('h3',(row.name||'Character')+' · '+(characterArcs.find(([id])=>id===arc)?.[1]||'Arc')+' · '+(form==='normal'?'Normal form':a.forms.find(f=>f.id===form)?.name||'Form')),top,status,el('p','Configure the bag and individual items for this arc and form. Edit layout is available in the Profile Editor.'),counter);
 function textField(obj,key,label,limit,multiline=false){
  const control=el(multiline?'textarea':'input');control.maxLength=limit;control.value=obj[key];if(multiline)control.rows=3;
  control.addEventListener('input',()=>{obj[key]=control.value;mark()});return workspaceField(label,control)
 }
 if(copied)body.append(el('p','Independent copy from '+copySource.label+'. Save to apply it to this version, or Cancel to keep the original.','inventory-copy-notice'));
 const capacity=el('input');capacity.type='number';capacity.min='0';capacity.step='1';capacity.value=String(draft.capacity);
 capacity.addEventListener('input',()=>{draft.capacity=capacity.valueAsNumber;mark()});
 bag.append(el('h3','Bag'),textField(draft.bag,'name','Bag name',150),workspaceField('Storage capacity (individual items)',capacity),textField(draft.bag,'description','Bag information (optional)',10000,true),bagImages);
 body.append(bag,el('h3','Inventory items'));
 const add=action('+ Add item',()=>{
  if(busy)return;
  const n=draft.items.length,id=crypto.randomUUID();
  draft.items.push({id,name:'',description:'',imageId:null,stored:true,layout:{x:draft.layoutVersion===1?.7:.5,y:draft.layoutVersion===1?Math.min(.9,.25+n*.12):.5,scale:1,rotation:0,layer:Math.max(0,draft.bag.layout.layer,...draft.items.map(i=>i.layout.layer))+1},infoPosition:{x:.5,y:.5},customInfo:false});
  mark();drawItems();list.lastElementChild?.querySelector('input')?.focus()
 });
 body.append(add,list,bottom);
 if(existing){
  const removeInventory=action('Remove inventory from this version',()=>{
   if(busy||!confirm('Remove the entire inventory from this arc and form? Its section will be hidden. Other versions and uploaded artwork are kept. Any unsaved inventory edits will be discarded.'))return;
   void persist(true)
  });removeInventory.classList.add('profile-delete');body.append(removeInventory)
 }
 function draftPreview(file,title){
  const frame=el('div',undefined,'profile-gallery-image'),img=el('img');img.alt=title;const url=URL.createObjectURL(file),release=()=>URL.revokeObjectURL(url);
  img.addEventListener('load',release,{once:true});img.addEventListener('error',release,{once:true});img.src=url;frame.append(img);return frame
 }
 function imageEditor(obj,key,mapKey,label,redraw){
  const field=el('fieldset',undefined,'profile-points-fieldset ability-image-editor');field.append(el('legend',label));
  const pendingFile=pending.get(mapKey),preview=pendingFile?draftPreview(pendingFile.file,label):obj[key]?profileArtworkImage(obj[key],label):null;
  if(preview){preview.classList.add('ability-upload-preview');field.append(preview)}
  const input=el('input');input.type='file';input.accept='.png,.jpg,.jpeg,.webp,.gif';
  input.addEventListener('change',()=>{if(busy)return;const file=input.files?.[0];if(!file)return;if(!validPlotImage(file)){report('Choose a JPG, PNG, WebP or GIF up to 5 MB.');input.value='';return}pending.set(mapKey,{file,id:crypto.randomUUID()});mark();redraw()});
  field.append(workspaceField(preview?'Replace image':'Choose image',input));
  if(preview){const remove=action('Remove image',()=>{if(busy)return;pending.delete(mapKey);obj[key]=null;mark();redraw()});remove.classList.add('profile-delete');field.append(remove)}
  return field
 }
 function drawBagImages(){bagImages.replaceChildren(imageEditor(draft.bag,'closedImageId','bag/closedImageId','Closed bag illustration (optional)',drawBagImages),imageEditor(draft.bag,'openImageId','bag/openImageId','Open bag illustration (optional)',drawBagImages))}
 function drawItems(){
  list.replaceChildren();if(!draft.items.length){list.append(el('p','No individual items yet.'));return}
  draft.items.forEach((item,index)=>{
   const card=el('section',undefined,'ability-editor-card inventory-editor-item'),bar=flexBar(),stored=el('input');
   const size=el('input');size.type='range';size.min='25';size.max='200';size.step='5';size.value=String(Math.round(Math.min(2,Math.max(.25,item.layout.scale))*100));const sizeValue=el('output',size.value+'%');
   size.addEventListener('input',()=>{item.layout.scale=Number(size.value)/100;sizeValue.textContent=size.value+'%';mark()});const sizeField=workspaceField('Item display size',size);sizeField.append(sizeValue);stored.type='checkbox';stored.checked=item.stored;stored.addEventListener('change',()=>{item.stored=stored.checked;mark()});
   const remove=action('Delete item',()=>{if(busy||!confirm('Delete this item from this version?'))return;pending.delete('item/'+item.id);draft.items.splice(index,1);mark();drawItems()});remove.classList.add('profile-delete');bar.append(remove);
   const label=el('label',' Stored inside the bag');label.prepend(stored);
   card.append(el('h3','Item '+(index+1)),textField(item,'name','Item name',150),textField(item,'description','Item information (optional)',10000,true),sizeField,label,imageEditor(item,'imageId','item/'+item.id,'Item illustration (optional)',drawItems),bar);list.append(card)
  })
 }
 async function persist(remove=false){
  if(busy||!alive(view,user))return;if(!remove&&!dirty&&existing){back();return}
  if(!remove&&!draft.bag.name.trim()){report('Please enter a bag name.');bag.querySelector('input')?.focus();return}
  if(!remove&&(!Number.isSafeInteger(draft.capacity)||draft.capacity<0)){report('Enter a non-negative whole number for storage capacity.');capacity.focus();return}
  const missing=remove?-1:draft.items.findIndex(i=>!i.name.trim());if(missing>=0){report('Please enter a name for item '+(missing+1)+'.');list.children[missing]?.querySelector('input')?.focus();return}
  busy=true;const enabled=[...body.querySelectorAll('button,input,textarea,select')].filter(n=>!n.disabled);enabled.forEach(n=>n.disabled=true);report(remove?'Removing inventory…':'Saving inventory…');
  try{
   const fresh=await request(profilePath(row.$id));if(!alive(view,user))return;
   if(fresh.$updatedAt!==row.$updatedAt){report('This profile changed elsewhere. Your draft is retained; reopen before saving to avoid overwriting changes.');return}
   if(!Object.hasOwn(fresh,'characterVersions')){report('The existing characterVersions column is missing.');return}
   if(remove)target.inventory=null;
   else{
   const value=readInventory(draft);value.bag.name=value.bag.name.trim();value.bag.description=value.bag.description.trim();
   for(const key of ['closedImageId','openImageId']){const file=pending.get('bag/'+key);if(file)value.bag[key]=file.id}
   for(const i of value.items){i.name=i.name.trim();i.description=i.description.trim();const file=pending.get('item/'+i.id);if(file)i.imageId=file.id}
   target.inventory=value;
   }
   const json=JSON.stringify(model);if(new TextEncoder().encode(json).length>1000000){report('Character version data exceeds the 1 MB editor limit.');return}
   if(!remove)for(const item of pending.values()){await uploadPlotImage(item.file,item.id);if(!alive(view,user))return}
   const latest=await request(profilePath(row.$id));if(!alive(view,user))return;
   if(latest.$updatedAt!==row.$updatedAt){report('Profile changed during upload. Your draft is retained; uploaded originals remain in private storage.');return}
   await request(profilePath(row.$id),'PATCH',{data:{characterVersions:json}});
   if(alive(view,user)){dirty=false;back()}
  }catch(e){if(alive(view,user))report(e.status===400?workspaceError(e):charsError(e))}
  finally{busy=false;enabled.forEach(n=>n.disabled=false)}
 }
 drawBagImages();drawItems();updateCounter()
}

function variantData(row){return {...Object.fromEntries([...fields.filter(([k])=>k!=='name').map(([k])=>k),'gender','portraitId','profilePoints',...turnaroundImageViews.map(([k])=>k)].map(k=>[k,typeof row?.[k]==='string'?row[k]:null])),profileArtwork:readProfileArtwork(row?.profileArtwork),emotionSheetId:validEmotionSheetId(row?.emotionSheetId),backstoryBlocks:readBackstoryBlocks(row?.backstoryBlocks),abilityEntries:readAbilities(row?.abilityEntries),inventory:readInventory(row?.inventory)}}

/* Phase 9.2: character-wide, directional relationship overview.
   Future relationship sheets can build on stable target character IDs. */

/* Phase 9.3: two independent perspectives, one canonical shared pair record.
   A connection is visible from both ends without writing a second profile.
   Shared edits are saved separately to one deterministic owner row. */
const relationshipMoods=[['none','None','','#ffffff'],['confused','Confused','?','#ded9e9'],['love','In love','♥','#ff70b7'],['angry','Angry','💢','#ff6565'],['happy','Happy','✦','#ffd36b'],['nervous','Nervous','💧','#63d6fa'],['sad','Sad','…','#a4a8d7'],['surprised','Surprised','!','#ffc36e']];
const relationshipText=(v,max)=>typeof v==='string'?v.slice(0,max):'';
const relationshipColor=(v,f)=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)?v:f;
/* Standard relationship barometers use the same palette in every perspective. */
const relationshipMeterPresets=[
 ['Attraction','#ed248c'],['Trust','#25dde8'],['Affection','#f18bdc'],['Respect','#4d9eff'],
 ['Interest','#e7c56e'],['Friendship','#50d89a'],['Comfort','#89d9be'],['Loyalty','#8c8af5'],
 ['Admiration','#bca0ff'],['Jealousy','#a5d94b'],['Rivalry','#ff9b45'],['Annoyance','#e78046'],
 ['Fear','#778ce0'],['Suspicion','#b6a36c'],['Resentment','#b85b87'],['Hatred','#f05261']
];
function relationshipMeterPreset(name){
 const key=String(name||'').trim().toLowerCase();
 return relationshipMeterPresets.find(([label])=>label.toLowerCase()===key)||null
}
function relationshipReadMeter(m){
 const name=relationshipText(m.name,80),preset=relationshipMeterPreset(name);
 return {name:preset?preset[0]:name,value:typeof m.value==='number'&&Number.isFinite(m.value)?Math.max(0,Math.min(100,Math.round(m.value))):0,color:preset?preset[1]:relationshipColor(m.color,'#25dde8')}
}
function relationshipAvailableMeterPresets(meters){
 return relationshipMeterPresets.filter(([name])=>!meters.some(m=>relationshipMeterPreset(m.name)?.[0]===name))
}

/* Phase 9.4: character-local reusable artwork, referenced by stable library IDs. */
function readRelationshipLibrary(value){
 if(!Array.isArray(value))return [];
 const seen=new Set(),result=[];
 for(const a of value){
  if(!a||!validEmotionSheetId(a.id)||seen.has(a.id)||!['art','symbol'].includes(a.kind))continue;
  seen.add(a.id);result.push({id:a.id,kind:a.kind,name:relationshipText(a.name,100),fileId:validEmotionSheetId(a.fileId)})
 }
 return result
}
function relationshipLibraryAsset(cfg,id,kind){
 return id?cfg?.library?.find(a=>a.id===id&&a.kind===kind)||null:null
}
function relationshipReactionArt(cfg,entry){
 return relationshipLibraryAsset(cfg,entry?.reactionLibraryId,'art')?.fileId||entry?.reactionId||relationshipLibraryAsset(cfg,cfg?.defaultReactionLibraryId,'art')?.fileId||cfg?.artId||null
}
function relationshipRemoveLibraryAsset(cfg,id){
 cfg.library=cfg.library.filter(a=>a.id!==id);
 if(cfg.defaultReactionLibraryId===id)cfg.defaultReactionLibraryId=null;
 for(const entry of cfg.entries)for(const key of ['reactionLibraryId','portraitLibraryId','symbolLibraryId'])if(entry[key]===id)entry[key]=null
}
function relationshipLibraryUsage(cfg,id){
 return Number(cfg.defaultReactionLibraryId===id)+cfg.entries.reduce((n,e)=>n+['reactionLibraryId','portraitLibraryId','symbolLibraryId'].filter(k=>e[k]===id).length,0)
}
function relationshipLibraryFrame(asset,pending=null){
 const file=pending?.get('library/'+asset.id);
 if(!file)return profileArtworkImage(asset.fileId,asset.name||'Expression artwork');
 const frame=el('div',undefined,'profile-gallery-image'),img=el('img');img.alt=asset.name||'Expression artwork';
 const url=URL.createObjectURL(file.file),release=()=>URL.revokeObjectURL(url);
 img.addEventListener('load',release,{once:true});img.addEventListener('error',release,{once:true});img.src=url;frame.append(img);return frame
}


/* 9.6: overview presentation settings and temporary reader controls. */
const relationshipBubbleStyles=['neutral','happy','angry','sad'];
/* Four tail directions; the bubble body and text never rotate. */
const relationshipBubbleDirections=['bottom-left','bottom-right','top-left','top-right'];
function relationshipBubbleDirection(value={}){
 if(relationshipBubbleDirections.includes(value?.bubbleDirection))return value.bubbleDirection;
 const raw=value?.bubbleRotation,angle=typeof raw==='number'&&Number.isFinite(raw)?raw:0;
 const radians=(135+angle)*Math.PI/180;
 return (Math.sin(radians)>=-1e-10?'bottom':'top')+'-'+(Math.cos(radians)>1e-10?'right':'left')
}
function relationshipLayout(value={}){
 const number=(v,f,min,max)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,Math.round(v))):f;
 return {bubbleStyle:relationshipBubbleStyles.includes(value?.bubbleStyle)?value.bubbleStyle:'neutral',bubbleX:number(value?.bubbleX,65,0,95),bubbleY:number(value?.bubbleY,3,0,85),artScale:number(value?.artScale,100,50,175),artX:number(value?.artX,0,-100,100),artY:number(value?.artY,0,-100,100),bubbleDirection:relationshipBubbleDirection(value),bubbleTextScale:number(value?.bubbleTextScale,100,60,180)}
}
function relationshipEffectiveLayout(cfg,entry){return relationshipLayout(entry?.overviewLayout||cfg.overviewLayout)}
function relationshipApplyLayout(stage,bubble,layout){
 const v=relationshipLayout(layout);
 stage.style.setProperty('--reaction-scale',String(v.artScale/100));
 stage.style.setProperty('--reaction-x',v.artX+'%');stage.style.setProperty('--reaction-y',v.artY+'%');
 stage.style.setProperty('--bubble-x',v.bubbleX+'%');stage.style.setProperty('--bubble-y',v.bubbleY+'%');
 bubble.style.setProperty('--bubble-text-scale',String(v.bubbleTextScale/100));
 bubble.dataset.bubbleStyle=v.bubbleStyle;
 bubble.dataset.bubbleDirection=v.bubbleDirection
}

function relationshipDragLayout(start,kind,dx,dy,width,height){
 const w=Math.max(1,width),h=Math.max(1,height);
 if(kind==='bubble')return relationshipLayout({...start,bubbleX:start.bubbleX+dx/w*100,bubbleY:start.bubbleY+dy/h*100});
 if(kind==='art')return relationshipLayout({...start,artX:start.artX+dx/w*100,artY:start.artY+dy/h*100});
 return relationshipLayout({...start,artScale:start.artScale-dy/h*100})
}
/* Visual dialogue editing: local changes are committed only by Apply layout. */
function relationshipCompositionSession(cfg,connections){
 const changes=new Map(),byId=new Map(connections.map(e=>[e.targetId,e]));
 function state(id){
  const entry=id==null?null:byId.get(id),change=changes.get(id)||{};
  const defaults=changes.get(null)||{};
  const neutral=defaults.quote??cfg.neutralQuote;
  const quote=change.quote??(entry?entry.quote:neutral);
  const layout=relationshipLayout(change.layout||entry?.overviewLayout||defaults.layout||cfg.overviewLayout);
  return {quote:quote||'',display:quote||neutral||'',layout}
 }
 function edit(id,patch){
  if(id!==null&&!byId.has(id))return;
  const prev=changes.get(id)||{},next={...prev};
  if(Object.hasOwn(patch,'quote'))next.quote=String(patch.quote??'').slice(0,500);
  if(patch.layout)next.layout=relationshipLayout(patch.layout);
  changes.set(id,next)
 }
 function apply(){
  for(const [id,c] of changes){
   if(id===null){if(Object.hasOwn(c,'quote'))cfg.neutralQuote=c.quote;if(c.layout)cfg.overviewLayout=c.layout;continue}
   let entry=cfg.entries.find(e=>e.targetId===id);
   if(!entry){const source=byId.get(id);if(!source)continue;const {incoming,...own}=source;entry=own;cfg.entries.push(entry)}
   if(Object.hasOwn(c,'quote'))entry.quote=c.quote;
   if(c.layout)entry.overviewLayout=c.layout
  }
  return changes.size>0
 }
 return {state,edit,apply}
}
function relationshipOverviewListRow(entry,resolved){
 const b=el('button',undefined,'relationship-list-row');b.type='button';b.style.setProperty('--relationship-color',entry.color);
 const info=el('div',undefined,'relationship-list-copy');info.append(el('strong',resolved?.name||'Unavailable character'),el('span',entry.status||(entry.incoming?'Perspective not specified':'Relationship not specified')));
 const face=portraitImage(resolved||{name:'?'},'profile');face.classList.add('relationship-list-portrait');
 b.append(info,face);return b
}
function relationshipReaderSwitch(label,checked,change){
 const b=el('button',undefined,'relationship-reader-switch'),knob=el('span',undefined,'relationship-switch-knob'),tip=el('span',label,'relationship-switch-tooltip');
 b.type='button';b.setAttribute('role','switch');b.setAttribute('aria-label',label);
 function update(on){b.setAttribute('aria-checked',String(on));b.classList.toggle('is-on',on)}
 update(checked);b.append(knob,tip);b.addEventListener('click',()=>{checked=b.getAttribute('aria-checked')!=='true';update(checked);change(checked)});return b
}

function relationshipPerspective(value={}){
 const mood=relationshipMoods.find(m=>m[0]===value.mood)||relationshipMoods[0];
 return {meters:Array.isArray(value.meters)?value.meters.filter(m=>m&&typeof m==='object').slice(0,30).map(relationshipReadMeter):[],
 hidden:relationshipText(value.hidden,10000),mood:mood[0],moodColor:relationshipColor(value.moodColor,mood[3]),motion:value.motion!==false,reactionLibraryId:validEmotionSheetId(value.reactionLibraryId),portraitLibraryId:validEmotionSheetId(value.portraitLibraryId),symbolLibraryId:validEmotionSheetId(value.symbolLibraryId),overviewLayout:value.overviewLayout?relationshipLayout(value.overviewLayout):null}
}
function relationshipSelectMood(entry,id){
 const mood=relationshipMoods.find(m=>m[0]===id);if(!mood)return false;
 entry.mood=mood[0];entry.moodColor=mood[3];entry.symbolLibraryId=null;entry.motion=true;return true
}

/* 9.5.1: existing root relationship records are Arc I. Later arcs are
   explicit snapshots. The root overview owns the reusable artwork library. */
function readRelationshipArcOverviews(value){
 if(value==null)return {};
 if(typeof value!=='object'||Array.isArray(value))throw Error('Invalid relationship arc overviews');
 const out={};
 for(const id of ['2','3','4'])if(value[id]!=null){const v=readRelationshipOverview(value[id]);delete v.library;out[id]=v}
 return out
}
function readRelationshipArcPairs(value){
 if(value==null)return {};
 if(typeof value!=='object'||Array.isArray(value))throw Error('Invalid relationship arc pairs');
 const out={};
 for(const id of ['2','3','4'])if(value[id]!=null)out[id]=readRelationshipPairs(value[id],id);
 return out
}
function relationshipArcOverview(model,arc='1'){
 const raw=arc==='1'?model.relationshipOverview:model.relationshipArcOverviews?.[arc];
 const cfg=readRelationshipOverview(raw)||newRelationshipOverview();
 cfg.library=readRelationshipLibrary(model.relationshipOverview?.library);
 return cfg
}
function relationshipArcConfigured(model,arc){
 return arc==='1'?!!model.relationshipOverview:!!model.relationshipArcOverviews?.[arc]
}
function relationshipArcPairList(model,arc='1'){
 return readRelationshipPairs(arc==='1'?model.relationshipPairs:model.relationshipArcPairs?.[arc],arc)
}
function relationshipSaveArcOverview(model,arc,value){
 const cfg=readRelationshipOverview(value);
 const root=arc==='1'?cfg:relationshipArcOverview(model,'1');
 root.library=readRelationshipLibrary(cfg.library);
 model.relationshipOverview=root;
 model.relationshipArcOverviews=readRelationshipArcOverviews(model.relationshipArcOverviews);
 if(arc!=='1'){delete cfg.library;model.relationshipArcOverviews[arc]=cfg}
}
function relationshipSaveArcPair(model,arc,value){
 const list=relationshipArcPairList(model,arc).filter(p=>p.targetId!==value.targetId);
 list.push(readRelationshipPairs([value],arc)[0]);
 if(arc==='1')model.relationshipPairs=list;
 else{model.relationshipArcPairs=readRelationshipArcPairs(model.relationshipArcPairs);model.relationshipArcPairs[arc]=list}
}
function relationshipCopyArcOverview(model,source,arc){
 if(source===arc||!relationshipArcConfigured(model,source))return null;
 return relationshipArcOverview(model,source)
}
function relationshipCopyArcPair(model,source,arc,targetId){
 if(source===arc)return null;
 const pair=relationshipArcPairList(model,source).find(p=>p.targetId===targetId);
 return pair?{...pair,spoiler:arc!=='1',timeline:[]}:null
}
function relationshipPresent(row,arc){
 if(!row)return false;const model=readCharacterVersions(row);return !model.invalid&&!!model.arcs[arc]?.enabled
}
function relationshipAllLibraryUsage(model,draft,arc,id){
 return relationshipLibraryUsage(draft,id)+characterArcs.reduce((n,[key])=>n+(key!==arc?relationshipLibraryUsage(relationshipArcOverview(model,key),id):0),0)
}
function relationshipClearLibraryAcrossArcs(model,draft,arc,id){
 relationshipRemoveLibraryAsset(draft,id);
 for(const [key] of characterArcs){
  if(key===arc)continue;
  const cfg=key==='1'?model.relationshipOverview:model.relationshipArcOverviews?.[key];
  if(cfg){if(cfg.defaultReactionLibraryId===id)cfg.defaultReactionLibraryId=null;for(const e of cfg.entries)for(const k of ['reactionLibraryId','portraitLibraryId','symbolLibraryId'])if(e[k]===id)e[k]=null}
 }
}
function relationshipArcLabel(arc){return characterArcs.find(([id])=>id===arc)?.[1]||'Arc '+arc}

function relationshipPairOwner(a,b){return a<b?a:b}
function readRelationshipPairs(value,arc='1'){
 if(value==null)return [];
 if(!Array.isArray(value))throw Error('Invalid shared relationship data');
 const seen=new Set();return value.map(p=>{
  if(!p||typeof p.targetId!=='string'||!/^[a-zA-Z0-9._-]{1,36}$/.test(p.targetId)||seen.has(p.targetId))throw Error('Invalid shared pair');
  seen.add(p.targetId);return {targetId:p.targetId,dynamic:relationshipText(p.dynamic,10000),artwork:readProfileArtwork(p.artwork),spoiler:typeof p.spoiler==='boolean'?p.spoiler:arc!=='1',timeline:readBackstoryBlocks(p.timeline)}
 })
}
function relationshipShared(a,b,arc='1'){
 if(!a||!b)return null;const owner=relationshipPairOwner(a.$id,b.$id)===a.$id?a:b,other=owner===a?b:a;
 const model=readCharacterVersions(owner);if(model.invalid)return null;
 return relationshipArcPairList(model,arc).find(p=>p.targetId===other.$id)||null
}
function relationshipReverse(target,ownerId,arc='1'){
 return relationshipPresent(target,arc)?relationshipArcOverview(readCharacterVersions(target),arc).entries.find(e=>e.targetId===ownerId)||null:null
}
function relationshipListEntries(owner,cfg,rows,arc='1',editing=false){
 const result=cfg.entries.filter(e=>editing||!!relationshipPageEntry(owner,rows.get(e.targetId),arc)),seen=new Set(result.map(e=>e.targetId));
 if(!editing&&!relationshipPresent(owner,arc))return [];
 for(const target of rows.values()){
  if(target.$id===owner.$id||seen.has(target.$id))continue;
  const reverse=relationshipReverse(target,owner.$id,arc);
  if(reverse&&(editing||relationshipPageEntry(owner,target,arc))){result.push(relationshipIncomingEntry(target.$id));seen.add(target.$id)}
 }
 return result
}

/* 9.5.2: only explicit relationship pages, and no future content mounted
   until the reader deliberately chooses the next page. */
function relationshipIncomingEntry(targetId){return {targetId,status:'',quote:'',color:'#ff83ef',reactionId:null,...relationshipPerspective(),incoming:true}}
function relationshipPageEntry(row,target,arc){
 if(!relationshipPresent(row,arc)||!relationshipPresent(target,arc)||row.$id===target.$id)return null;
 const own=relationshipReverse(row,target.$id,arc);
 if(own)return own;
 if(!relationshipReverse(target,row.$id,arc))return null;
 return relationshipIncomingEntry(target.$id)
}
function relationshipPageArcs(row,target){
 return characterArcs.map(([id])=>id).filter(id=>!!relationshipPageEntry(row,target,id))
}
function relationshipPageNeighbors(row,target,arc){
 const pages=relationshipPageArcs(row,target),index=pages.indexOf(arc);
 return {previous:index>0?pages[index-1]:null,next:index>=0&&index<pages.length-1?pages[index+1]:null}
}
function relationshipPageNeedsWarning(row,target,from,to){
 return Number(to)>Number(from)&&(relationshipShared(row,target,to)?.spoiler??(to!=='1'))
}
function relationshipPageNavigation(row,target,arc,onPage){
 const {previous,next}=relationshipPageNeighbors(row,target,arc);
 if(!previous&&!next)return null;
 const nav=el('nav',undefined,'relationship-page-navigation'),bar=el('div',undefined,'relationship-page-controls'),left=el('div',undefined,'relationship-page-side previous'),center=el('span',relationshipArcLabel(arc),'relationship-page-current'),right=el('div',undefined,'relationship-page-side next');
 nav.setAttribute('aria-label','Relationship story pages');
 function arcButton(id,backwards){
  const button=action(backwards?'← '+relationshipArcLabel(id):relationshipArcLabel(id)+' →',()=>choose(id,button));
  button.classList.add('relationship-page-button');button.style.setProperty('--relationship-arc-color',characterArcs.find(([key])=>key===id)?.[2]||'#25dde8');
  return button
 }
 if(previous)left.append(arcButton(previous,true));
 if(next){
  const nextButton=arcButton(next,false);
  if(relationshipPageNeedsWarning(row,target,arc,next)){const warning=el('span','⚠ Spoiler','relationship-page-spoiler');right.append(warning);nextButton.setAttribute('aria-label',relationshipArcLabel(next)+' — spoiler warning')}
  right.append(nextButton)
 }
 const warningPanel=el('div',undefined,'relationship-page-warning');warningPanel.hidden=true;warningPanel.setAttribute('role','group');warningPanel.setAttribute('aria-label','Spoiler confirmation');
 function choose(id,trigger){
  if(id!==previous&&id!==next)return;
  if(!relationshipPageNeedsWarning(row,target,arc,id)){onPage(id);return}
  warningPanel.replaceChildren();warningPanel.hidden=false;bar.hidden=true;
  const title=el('h3','⚠ Spoiler — '+relationshipArcLabel(id)),text=el('p','This page contains information from a later story arc. Do you want to continue?'),actions=el('div',undefined,'relationship-page-warning-actions');
  const cancel=action('Go back',()=>{warningPanel.hidden=true;bar.hidden=false;warningPanel.replaceChildren();trigger.focus()}),proceed=action('Continue to '+relationshipArcLabel(id),()=>onPage(id));
  proceed.classList.add('relationship-spoiler-continue');actions.append(cancel,proceed);warningPanel.append(title,text,actions);cancel.focus();warningPanel.scrollIntoView({block:'nearest',behavior:'instant'})
 }
 bar.append(left,center,right);nav.append(bar,warningPanel);return nav
}

function relationshipNavigate(row,arc,modal){
 if(!row)return;modal.close();const hash='#characters/profile/'+encodeURIComponent(row.$id);
 if(location.hash!==hash)history.pushState(null,'',hash);void openCharacter(row.$id,arc,'normal')
}
function relationshipDetailPortrait(row,name,color,entry,arc,modal,preview=false,libraryConfig=null,pending=null){
 const p=relationshipPerspective(entry||{}),mood=relationshipMoods.find(m=>m[0]===p.mood)||relationshipMoods[0],wrap=el('div',undefined,'relationship-detail-person');
 wrap.style.setProperty('--person-color',color);
 const label=el('h3',name),button=el(preview?'div':'button',undefined,'relationship-portrait-button'),animated=el('span',undefined,'relationship-portrait-sway'),tooltip=el('span','To Profile','relationship-profile-tooltip');
 if(!preview){button.type='button';button.disabled=!row;button.setAttribute('aria-label','Go to '+name+' profile')}else button.classList.add('relationship-portrait-preview');
 if(!p.motion)animated.classList.add('still');

 const cfg=libraryConfig||(row?relationshipArcOverview(readCharacterVersions(row),arc):null),portrait=relationshipLibraryAsset(cfg,p.portraitLibraryId,'art'),customSymbol=relationshipLibraryAsset(cfg,p.symbolLibraryId,'symbol');
 const face=portrait&&(portrait.fileId||pending?.has('library/'+portrait.id))?relationshipLibraryFrame(portrait,pending):portraitImage(row?relationshipPortraitRow(row,arc):{name:'?'},'profile');
 face.classList.add('relationship-detail-face');if(portrait&&(portrait.fileId||pending?.has('library/'+portrait.id)))face.classList.add('relationship-library-face');animated.append(face);
 const hasCustom=customSymbol&&(customSymbol.fileId||pending?.has('library/'+customSymbol.id));
 if(hasCustom||mood[2])for(let i=0;i<4;i++){
  const symbol=el('span',hasCustom?undefined:mood[2],'relationship-mood-symbol mood-'+i);
  if(hasCustom){symbol.classList.add('relationship-custom-symbol');symbol.append(relationshipLibraryFrame(customSymbol,pending))}else symbol.style.color=p.moodColor;
  symbol.setAttribute('aria-hidden','true');animated.append(symbol)
 }
 button.append(animated);if(!preview){button.append(tooltip);button.addEventListener('click',()=>relationshipNavigate(row,arc,modal))}wrap.append(label,button);return wrap
}
function relationshipDetailMeters(name,color,entry){
 const col=el('div',undefined,'relationship-meter-column'),title=el('h3',name+'’s perspective');title.style.color=color;col.append(title);
 const meters=relationshipPerspective(entry||{}).meters.filter(m=>m.name.trim());
 if(!meters.length)col.append(el('p','No barometers configured.','relationship-detail-muted'));
 for(const m of meters){
  const block=el('div',undefined,'relationship-meter'),labels=el('div',undefined,'relationship-meter-label'),track=el('div',undefined,'relationship-meter-track'),fill=el('div');
  labels.append(el('span',m.name),el('span',m.value+'%'));track.setAttribute('role','meter');track.setAttribute('aria-label',m.name);track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');track.setAttribute('aria-valuenow',String(m.value));
  fill.style.width=m.value+'%';fill.style.background=m.color;track.append(fill);block.append(labels,track);col.append(block)
 }
 return col
}

/* 9.5.3: shared, arc-local relationship events reuse the illustrated Backstory format. */
function relationshipTimelinePair(model,arc,targetId){
 return relationshipArcPairList(model,arc).find(p=>p.targetId===targetId)||{targetId,dynamic:'',artwork:[],spoiler:arc!=='1',timeline:[]}
}
function relationshipSaveTimeline(model,arc,targetId,blocks){
 const pair=relationshipTimelinePair(model,arc,targetId);
 pair.timeline=readBackstoryBlocks(blocks);
 relationshipSaveArcPair(model,arc,pair)
}
function relationshipTimelineContent(shared,arc){
 const content=backstoryVisualContent({backstoryBlocks:shared?.timeline},null,'Relationship event');
 if(!content)return null;
 const section=el('section',undefined,'relationship-timeline-section'),title=el('h3','Timeline');
 title.style.color=characterArcs.find(([id])=>id===arc)?.[2]||'#25dde8';
 section.append(title,content);return section
}

function renderRelationshipDetail(row,target,entry,arc,modal,onBack,onPage,reader={animation:true}){
 const reverse=relationshipReverse(target,row.$id,arc),shared=relationshipShared(row,target,arc),leftColor=reverse?.color||'#ed52e4',rightColor=entry.color||'#f4ac52';
 const leftName=relationshipPortraitRow(row,arc).name||'Unnamed character',rightName=target?relationshipPortraitRow(target,arc).name||'Unnamed character':'Unavailable character';
 const shell=el('div',undefined,'relationship-detail-shell'),title=el('h2','Details'),body=el('div',undefined,'relationship-detail-scroll'),header=el('div',undefined,'relationship-detail-header'),arrows=el('div',undefined,'relationship-detail-arrows');
 title.tabIndex=-1;title.append(el('span',relationshipArcLabel(arc),'relationship-detail-arc-label'));
 title.style.setProperty('--relationship-arc-color',characterArcs.find(([id])=>id===arc)?.[2]||'#25dde8');
 const forward=el('div',undefined,'relationship-direction forward'),backward=el('div',undefined,'relationship-direction backward');
 forward.style.color=leftColor;backward.style.color=rightColor;
 forward.append(el('span',entry.status||'Not specified'),el('i'));backward.append(el('i'),el('span',reverse?.status||'Not specified'));arrows.append(forward,backward);
 header.append(relationshipDetailPortrait(row,leftName,leftColor,entry,arc,modal),arrows,relationshipDetailPortrait(target,rightName,rightColor,reverse,arc,modal));
 const meters=el('div',undefined,'relationship-detail-perspectives');meters.append(relationshipDetailMeters(leftName,leftColor,entry),relationshipDetailMeters(rightName,rightColor,reverse));body.append(header,meters);
 const dynamic=el('section',undefined,'relationship-detail-dynamic');dynamic.append(el('h3','Relationship dynamic'),el('p',shared?.dynamic||'No shared description yet.'));body.append(dynamic);
 const hidden=el('details',undefined,'relationship-hidden-details'),summary=el('summary','Hidden thoughts & feelings'),secrets=el('div',undefined,'relationship-hidden-content');
 for(const [name,color,side] of [[leftName,leftColor,entry],[rightName,rightColor,reverse]]){const text=relationshipPerspective(side||{}).hidden;if(text.trim()){const h=el('h4',name);h.style.color=color;secrets.append(h,el('p',text))}}
 if(!secrets.childElementCount)secrets.append(el('p','No hidden thoughts recorded.'));
 hidden.append(summary,el('p','Click to reveal','relationship-hidden-hint'),secrets);body.append(hidden);
 if(shared?.artwork.length){
  const gallery=el('div',undefined,'relationship-shared-artwork');gallery.setAttribute('aria-label','Relationship artwork');
  for(const item of shared.artwork){const b=el('button',undefined,'relationship-shared-artwork-tile');b.type='button';b.setAttribute('aria-label','View '+(item.title||'relationship artwork'));b.append(profileArtworkImage(item.fileId,item.title||'Relationship artwork'));if(item.title)b.append(el('span',item.title));b.addEventListener('click',()=>openProfileArtworkLightbox(item.fileId,item.title,b));gallery.append(b)}body.append(gallery)
 }
 const timeline=relationshipTimelineContent(shared,arc);if(timeline)body.append(timeline);
 const nav=relationshipPageNavigation(row,target,arc,onPage);if(nav)body.append(nav);
 const footer=el('div',undefined,'relationship-detail-footer'),back=action('← Relationships',onBack),close=action('Close',()=>modal.close());const motion=relationshipReaderSwitch('Enable Animation',reader.animation,on=>{reader.animation=on;shell.classList.toggle('reader-motion-off',!on)});shell.classList.toggle('reader-motion-off',!reader.animation);footer.append(back,motion,close);shell.append(title,body,footer);return {shell,back,title}
}
async function editRelationshipShared(row,target,arc,form){
 if(!authorized||!target||row.$id===target.$id)return;
 const user=authorized.$id,view=++viewVersion,body=characterShell('Edit shared relationship'),ownerId=relationshipPairOwner(row.$id,target.$id),otherId=ownerId===row.$id?target.$id:row.$id;
 const back=async()=>{try{const fresh=await request(profilePath(row.$id));if(alive(view,user))void editRelationshipOverview(fresh,arc,form)}catch{if(alive(view,user))status.textContent='Unable to reload the profile. Please reopen it.'}},status=el('p','Loading shared relationship…','notice');status.setAttribute('role','status');body.append(status);
 let owner,model;
 try{owner=await request(profilePath(ownerId));if(!alive(view,user))return;model=readCharacterVersions(owner);if(model.invalid||!Object.hasOwn(owner,'characterVersions'))throw Error('Invalid owner data')}
 catch(e){if(alive(view,user)){status.textContent='Shared relationship data could not be loaded safely.';body.append(action('Back',back))}return}
 let draft=relationshipArcPairList(model,arc).find(p=>p.targetId===otherId)||{targetId:otherId,dynamic:'',artwork:[],spoiler:arc!=='1',timeline:[]};const pending=new Map();
 let busy=false,dirty=false;
 const top=flexBar(),bottom=flexBar(),list=el('div',undefined,'ability-editor-list'),text=el('textarea');text.rows=5;text.maxLength=10000;text.value=draft.dynamic;
 const report=t=>{status.hidden=false;status.textContent=t},mark=()=>{dirty=true;status.hidden=true};
 const leave=()=>{if(!busy&&(!dirty||confirm('Discard unsaved shared relationship changes?')))back()};
 for(const bar of [top,bottom])bar.append(action('Save shared relationship',()=>void persist()),action('Cancel',leave));
 text.addEventListener('input',()=>{draft.dynamic=text.value;mark()});
 const upload=el('input');upload.type='file';upload.multiple=true;upload.accept='.jpg,.jpeg,.png,.webp,.gif';upload.setAttribute('aria-label','Add relationship artwork');
 upload.addEventListener('change',()=>{if(busy)return;const files=[...upload.files];if(files.some(f=>!validPlotImage(f))){report('Choose images up to 5 MB each.');upload.value='';return}
  for(const file of files){const id=crypto.randomUUID(),fileId=crypto.randomUUID();draft.artwork.push({id,fileId,title:''});pending.set(id,{file,id:fileId})}upload.value='';mark();draw()});
 
 const arcCopy=el('div',undefined,'relationship-arc-copy'),spoiler=el('input');spoiler.type='checkbox';spoiler.checked=draft.spoiler;
 const spoilerLabel=el('label',' Mark this arc page as a spoiler');spoilerLabel.prepend(spoiler);spoiler.addEventListener('change',()=>{draft.spoiler=spoiler.checked;mark()});
 const sources=characterArcs.filter(([id])=>Number(id)<Number(arc)&&relationshipArcPairList(model,id).some(p=>p.targetId===otherId));
 if(sources.length){
  const select=el('select');for(const [id,label] of sources){const o=el('option',label);o.value=id;select.append(o)}select.value=sources.at(-1)[0];
  arcCopy.append(workspaceField('Copy shared description & artwork from',select),action('Copy shared state',()=>{
   if(busy||!confirm('Replace this arc’s shared description and artwork with a copy? Timeline events in this arc will be kept. Save to apply.'))return;
   const copied=relationshipCopyArcPair(model,select.value,arc,otherId);if(!copied)return;
   pending.clear();draft={...copied,timeline:draft.timeline,spoiler:draft.spoiler};text.value=draft.dynamic;spoiler.checked=draft.spoiler;mark();draw()
  }))
 }
 
 const timelineEditor=el('section',undefined,'ability-editor-card relationship-timeline-editor-link'),timelineCount=draft.timeline.length;
 timelineEditor.append(el('h3','Relationship timeline'),el('p',timelineCount+' '+(timelineCount===1?'event':'events')+' · '+relationshipArcLabel(arc)+' · Shared by both characters'),action('Edit illustrated timeline',()=>{
  if(busy)return;
  if(dirty){report('Save or cancel your shared description and artwork changes before editing the timeline.');status.scrollIntoView({block:'nearest'});return}
  editIllustratedBackstory(owner,arc,'normal',{source:row,target,otherId,form})
 }));
 body.append(el('h3',(relationshipPortraitRow(row,arc).name||'Character')+' & '+(relationshipPortraitRow(target,arc).name||'Character')+' · '+relationshipArcLabel(arc)),top,arcCopy,spoilerLabel,workspaceField('Shared relationship dynamic',text),el('h3','Shared artwork'),el('p','The same description and gallery appear on both profiles in this arc only.'),workspaceField('Add illustrations',upload),list,timelineEditor,bottom);status.hidden=true;
 function draw(){
  list.replaceChildren();
  draft.artwork.forEach((item,index)=>{
   const card=el('section',undefined,'ability-editor-card'),file=pending.get(item.id);
   if(file){const img=el('img');img.className='relationship-shared-editor-preview';img.alt='New artwork';const url=URL.createObjectURL(file.file);img.addEventListener('load',()=>URL.revokeObjectURL(url),{once:true});img.addEventListener('error',()=>URL.revokeObjectURL(url),{once:true});img.src=url;card.append(img)}
   else{const frame=profileArtworkImage(item.fileId,item.title||'Artwork');frame.classList.add('relationship-shared-editor-preview');card.append(frame)}
   const name=el('input');name.maxLength=150;name.value=item.title;name.addEventListener('input',()=>{item.title=name.value;mark()});
   const bar=flexBar(),up=action('Move up',()=>{if(!busy&&relationshipMove(draft.artwork,index,-1)){mark();draw()}}),down=action('Move down',()=>{if(!busy&&relationshipMove(draft.artwork,index,1)){mark();draw()}});
   up.disabled=index===0;down.disabled=index===draft.artwork.length-1;
   bar.append(up,down,action('Remove artwork',()=>{if(!busy&&confirm('Remove this artwork from the shared gallery? The uploaded file is retained.')){pending.delete(item.id);draft.artwork.splice(index,1);mark();draw()}}));card.append(workspaceField('Caption (optional)',name),bar);list.append(card)
  })
 }
 async function persist(){
  if(busy||!alive(view,user))return;
  busy=true;const enabled=[...body.querySelectorAll('button,input,textarea')].filter(n=>!n.disabled);enabled.forEach(n=>n.disabled=true);report('Saving shared relationship…');
  try{
   const fresh=await request(profilePath(ownerId));if(!alive(view,user))return;
   if(fresh.$updatedAt!==owner.$updatedAt){report('The shared record’s profile changed elsewhere. Reopen before saving. Your draft is retained.');return}
   relationshipSaveArcPair(model,arc,draft);
   const json=JSON.stringify(model);if(new TextEncoder().encode(json).length>1000000){report('Character version data exceeds the 1 MB editor limit.');return}
   for(const file of pending.values()){await uploadPlotImage(file.file,file.id);if(!alive(view,user))return}
   const latest=await request(profilePath(ownerId));if(!alive(view,user))return;
   if(latest.$updatedAt!==owner.$updatedAt){report('Shared record changed during upload. Your draft is retained.');return}
   await request(profilePath(ownerId),'PATCH',{data:{characterVersions:json}});
   if(alive(view,user)){dirty=false;const refreshed=await request(profilePath(row.$id));if(alive(view,user))void editRelationshipOverview(refreshed,arc,form)}
  }catch(e){if(alive(view,user))report(charsError(e))}
  finally{busy=false;enabled.forEach(n=>n.disabled=false)}
 }
 draw()
}

function readRelationshipOverview(value){
 if(value==null)return null;
 if(typeof value!=='object'||Array.isArray(value)||!Array.isArray(value.entries))throw Error('Invalid relationship overview');
 const str=(v,max)=>typeof v==='string'?v.slice(0,max):'',color=(v,f)=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)?v:f;
 const seen=new Set(),entries=value.entries.map(e=>{
  if(!e||typeof e.targetId!=='string'||!/^[a-zA-Z0-9._-]{1,36}$/.test(e.targetId)||seen.has(e.targetId))throw Error('Invalid relationship target');
  seen.add(e.targetId);
  return {targetId:e.targetId,status:str(e.status,120),quote:str(e.quote,500),color:color(e.color,'#ff83ef'),reactionId:validEmotionSheetId(e.reactionId),...relationshipPerspective(e)}
 });
 return {artId:validEmotionSheetId(value.artId),backgroundId:validEmotionSheetId(value.backgroundId),backgroundTop:color(value.backgroundTop,'#360d46'),backgroundBottom:color(value.backgroundBottom,'#b52da9'),neutralQuote:str(value.neutralQuote,500),typing:value.typing!==false,overviewLayout:relationshipLayout(value.overviewLayout),library:readRelationshipLibrary(value.library),defaultReactionLibraryId:validEmotionSheetId(value.defaultReactionLibraryId),entries}
}
function newRelationshipOverview(){return readRelationshipOverview({entries:[]})}
function relationshipMove(entries,index,delta){
 const next=index+delta;if(index<0||next<0||index>=entries.length||next>=entries.length)return false;
 [entries[index],entries[next]]=[entries[next],entries[index]];return true
}
function relationshipPortraitRow(row,arc){
 const model=readCharacterVersions(row);
 return row&&model.arcs[arc]?.enabled&&!model.invalid?resolveCharacterVariant(row,model,arc,'normal'):{name:'Unavailable character'}
}
function relationshipMatches(entry,row,term){
 return [row?.name,row?.nickname,entry.status].some(v=>String(v||'').toLowerCase().includes(term.trim().toLowerCase()))
}
function relationshipOverviewSection(original,arc,form,model,host,view,user){
 const section=el('details',undefined,'profile-info-card profile-expandable relationship-launch-section');
 section.dataset.section='relationships';const heading=el('summary',undefined,'profile-section-summary');
 heading.append(el('span','Relationships'),el('span','↗','relationship-launch-icon'));
 heading.setAttribute('aria-haspopup','dialog');heading.addEventListener('click',e=>{e.preventDefault();openRelationshipOverview(original,arc,form,host,view,user,heading)});
 section.append(heading);return section
}
function openRelationshipOverview(row,arc,form,host,view,user,trigger){
 if(!alive(view,user)||host.querySelector('.relationship-overview-dialog'))return;
 const model=readCharacterVersions(row),cfg=relationshipArcOverview(model,arc),owner=resolveCharacterVariant(row,model,arc,form);
 const overviewLabel=(owner.name||'Character')+' relationships — '+relationshipArcLabel(arc);
 const modal=el('dialog',undefined,'relationship-overview-dialog');modal.setAttribute('aria-label',overviewLabel);
 const shell=el('div',undefined,'relationship-overview-shell'),stage=el('div',undefined,'relationship-reaction-stage'),backdrop=el('div',undefined,'relationship-reaction-backdrop'),art=el('div',undefined,'relationship-reaction-art'),bubble=el('div',undefined,'relationship-speech'),right=el('div',undefined,'relationship-overview-right'),title=el('h2','Relationships:'),list=el('div',undefined,'relationship-overview-list'),footer=el('div',undefined,'relationship-overview-footer'),search=el('input'),status=el('p','Loading connections…','relationship-overview-status');
 title.append(el('span',relationshipArcLabel(arc),'relationship-overview-arc-label'));
 title.style.setProperty('--relationship-arc-color',characterArcs.find(([id])=>id===arc)?.[2]||'#25dde8');
 search.type='search';search.placeholder='Search…';search.setAttribute('aria-label','Search relationships in '+relationshipArcLabel(arc));status.setAttribute('role','status');
 backdrop.style.background='linear-gradient(180deg,'+cfg.backgroundTop+','+cfg.backgroundBottom+')';
 if(cfg.backgroundId)backdrop.append(profileArtworkImage(cfg.backgroundId,'Relationship background'));
 const bubbleText=el('div',undefined,'relationship-speech-text'),dismiss=action('×',()=>{dismissed=true;stopTyping();bubble.hidden=true;spoken.textContent=''});dismiss.className='relationship-speech-dismiss';dismiss.setAttribute('aria-label','Dismiss speech bubble');bubble.append(bubbleText,dismiss);
 bubble.setAttribute('aria-live','off');const spoken=el('span','','sr');spoken.setAttribute('aria-live','polite');
 stage.append(backdrop,art,bubble,spoken);right.append(title,list,footer);list.append(status);
 const reader={bubbles:true,animation:true};
 const bubbleSwitch=relationshipReaderSwitch('Enable Bubbles',true,on=>{reader.bubbles=on;dismissed=false;lastQuote=null;typeQuote(currentQuote)});
 const close=action('Close',()=>modal.close());footer.append(bubbleSwitch,search,close);shell.append(stage,right);modal.append(shell);host.append(modal);
 let timer=null,active=null,lastQuote=null,lastArt=undefined,rows=new Map(),mode='list',closed=false,detailShell=null,dismissed=false,currentQuote='';
 const frames=new Map(),buttons=new Map();
 function stopTyping(){if(timer!==null){clearTimeout(timer);timer=null}}
 function dispose(){if(closed)return;closed=true;stopTyping();modal.remove();if(alive(view,user)&&trigger.isConnected)trigger.focus({preventScroll:true})}
 modal.addEventListener('close',dispose,{once:true});
 const removal=new MutationObserver(()=>{if(!modal.isConnected){stopTyping();closed=true;removal.disconnect()}});
 removal.observe(main,{childList:true,subtree:true});modal.addEventListener('close',()=>removal.disconnect(),{once:true});
 function showArt(id){
  const key=id||'fallback';if(lastArt===key)return;lastArt=key;
  if(!frames.has(key)){
   const frame=id?profileArtworkImage(id,(owner.name||'Character')+' reaction'):fullBodyFrame(owner);
   frame.classList.add('relationship-reaction-image');art.append(frame);frames.set(key,frame)
  }
  for(const [k,frame] of frames)frame.hidden=k!==key
 }
 function typeQuote(quote){
  currentQuote=quote;if(quote===lastQuote)return;lastQuote=quote;stopTyping();bubble.hidden=!quote||!reader.bubbles||dismissed;spoken.textContent=bubble.hidden?'':quote;
  if(bubble.hidden){bubbleText.textContent='';return}
  if(!cfg.typing||matchMedia('(prefers-reduced-motion: reduce)').matches){bubbleText.textContent=quote;return}
  const chars=Array.from(quote);let n=0;bubbleText.textContent='';
  const tick=()=>{if(closed||!modal.isConnected||bubble.hidden)return;n=Math.min(chars.length,n+(chars.length>160?3:1));bubbleText.textContent=chars.slice(0,n).join('');if(n<chars.length)timer=setTimeout(tick,18);else timer=null};
  tick()
 }
 function react(entry){
  const next=entry?.targetId||null;if(active!==next){dismissed=false;lastQuote=null}active=next;
  relationshipApplyLayout(stage,bubble,relationshipEffectiveLayout(cfg,entry));
  showArt(relationshipReactionArt(cfg,entry));typeQuote(entry?.quote||cfg.neutralQuote);
  for(const [id,b] of buttons){b.classList.toggle('selected',id===active);b.setAttribute('aria-current',id===active?'true':'false')}
 }


 function detail(entry){
  const target=rows.get(entry.targetId);
  if(!relationshipPageEntry(row,target,arc))return;
  const originalScroll=list.scrollTop;
  mode='detail';react(entry);stopTyping();shell.hidden=true;modal.classList.add('relationship-detail-mode');
  let pageArc=arc;
  function returnToOverview(){
   detailShell?.remove();detailShell=null;shell.hidden=false;modal.classList.remove('relationship-detail-mode');modal.setAttribute('aria-label',overviewLabel);
   mode='list';lastQuote=null;active=entry.targetId;draw();list.scrollTop=originalScroll;buttons.get(entry.targetId)?.focus({preventScroll:true})
  }
  function showPage(id,initial=false){
   if(closed||!alive(view,user)||mode!=='detail')return;
   const pageEntry=relationshipPageEntry(row,target,id);
   if(!pageEntry)return;
   if(!initial){const {previous,next}=relationshipPageNeighbors(row,target,pageArc);if(id!==previous&&id!==next)return}
   const rendered=renderRelationshipDetail(row,target,pageEntry,id,modal,returnToOverview,showPage,reader);
   detailShell?.remove();detailShell=rendered.shell;pageArc=id;modal.setAttribute('aria-label','Relationship details — '+relationshipArcLabel(id));
   modal.append(detailShell);rendered.title.focus({preventScroll:true})
  }
  showPage(arc,true)
 }
 function draw(){
  if(mode!=='list'||closed)return;
  list.replaceChildren();buttons.clear();
  const connections=relationshipListEntries(row,cfg,rows,arc),matches=connections.filter(e=>relationshipMatches(e,relationshipPortraitRow(rows.get(e.targetId),arc),search.value));
  for(const entry of matches){
   const target=rows.get(entry.targetId),resolved=target?relationshipPortraitRow(target,arc):null;
   const b=relationshipOverviewListRow(entry,resolved);b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')react(entry)});b.addEventListener('focus',()=>react(entry));b.addEventListener('click',()=>detail(entry));list.append(b);buttons.set(entry.targetId,b)
  }
  if(!matches.length)list.append(el('p',connections.length?'No matching characters.':'No relationships configured for '+relationshipArcLabel(arc)+'.','relationship-overview-status'));
  react(matches.find(e=>e.targetId===active)||matches[0]||null)
 }
 search.addEventListener('input',draw);
 react(null);modal.showModal();close.focus();
 void listCharacters().then(data=>{if(closed||!alive(view,user))return;rows=new Map(data.map(r=>[r.$id,r]));draw()}).catch(e=>{if(!closed&&alive(view,user)){status.textContent=charsError(e);list.replaceChildren(status)}})
}
function relationshipEditorLink(row,arc,form,canLeave){
 const group=el('section',undefined,'inventory-editor-links'),cfg=relationshipArcOverview(readCharacterVersions(row),arc);
 group.append(el('h3','Relationships'),el('p',cfg?.entries.length?cfg.entries.length+' connection'+(cfg.entries.length===1?'':'s'):'No connections configured yet.'),action('Edit relationships',()=>{if(canLeave())void editRelationshipOverview(row,arc,form)}));return group
}
async function editRelationshipOverview(row,arc='1',form='normal'){
 if(!authorized)return;const user=authorized.$id,view=++viewVersion,body=characterShell('Edit relationships'),model=readCharacterVersions(row),back=()=>void openCharacter(row.$id,arc,form);
 if(model.invalid){body.append(el('p','Stored character version data could not be read safely.'),action('Back',back));return}
 let draft=relationshipArcOverview(model,arc);const pending=new Map();
 let dirty=false,busy=false,characters=[];
 const status=el('p','','notice'),top=flexBar(),bottom=flexBar(),settings=el('section',undefined,'ability-editor-card relationship-settings'),entries=el('div',undefined,'ability-editor-list'),library=el('section',undefined,'ability-editor-card relationship-library-editor'),addBar=el('div',undefined,'relationship-add-bar'),choose=el('select');
 status.hidden=true;status.setAttribute('role','status');choose.setAttribute('aria-label','Character to connect');
 const report=t=>{status.hidden=false;status.textContent=t};
 const mark=()=>{dirty=true;status.hidden=true};
 const leave=()=>{if(!busy&&(!dirty||confirm('Discard unsaved relationship changes?')))back()};
 for(const bar of [top,bottom])bar.append(action('Save relationships',()=>void persist()),action('Cancel',leave));
 
 const arcPanel=el('section',undefined,'ability-editor-card relationship-arc-editor'),copyPanel=el('div',undefined,'relationship-arc-copy');
 const arcTabs=characterArcButtons(arc,id=>!!model.arcs[id]?.enabled,id=>{
  if(busy||id===arc||dirty&&!confirm('Discard unsaved relationship changes before changing arcs?'))return;
  void editRelationshipOverview(row,id,'normal')
 });
 arcPanel.append(el('h3','Relationship story arc'),arcTabs,el('p',relationshipArcLabel(arc)+' · '+(relationshipArcConfigured(model,arc)?'Saved state':'No saved state yet')),copyPanel);
 const sources=characterArcs.filter(([id])=>Number(id)<Number(arc)&&relationshipArcConfigured(model,id));
 if(sources.length){
  const select=el('select');for(const [id,label] of sources){const o=el('option',label);o.value=id;select.append(o)}select.value=sources.at(-1)[0];
  copyPanel.append(workspaceField('Copy overview and own perspectives from',select),action('Copy arc state',()=>{
   if(busy||!confirm('Replace this arc’s overview and your character’s perspectives with independent copies? Existing shared descriptions, artwork and the other character’s perspectives will not change. Save to apply.'))return;
   const copied=relationshipCopyArcOverview(model,select.value,arc);if(!copied)return;
   copied.library=draft.library;
   for(const key of [...pending.keys()])if(!key.startsWith('library/'))pending.delete(key);
   draft=copied;mark();drawSettings();drawEntries();drawLibrary()
  }))
 }
 if(arc!=='1')copyPanel.append(action('Start from scratch',()=>{
  if(busy||!confirm('Clear this arc’s overview and your character’s perspectives? The shared expression library, other arcs and shared relationship records are retained. Save to apply.'))return;
  const kept=draft.library;draft=newRelationshipOverview();draft.library=kept;for(const key of [...pending.keys()])if(!key.startsWith('library/'))pending.delete(key);mark();drawSettings();drawEntries();drawLibrary()
 }));
 body.append(el('h3',relationshipPortraitRow(row,arc).name||'Character'),top,status,arcPanel,el('p','Relationships belong to the selected story arc, not an individual transformation. The reusable expression library is shared across all arcs.'),settings,library,el('h3','Connections'),addBar,entries,bottom);
 function field(obj,key,label,limit,multiline=false){
  const input=el(multiline?'textarea':'input');input.maxLength=limit;input.value=obj[key];if(multiline)input.rows=3;
  input.addEventListener('input',()=>{obj[key]=input.value;mark()});return workspaceField(label,input)
 }
 function color(obj,key,label){
  const input=el('input');input.type='color';input.value=obj[key];input.addEventListener('input',()=>{obj[key]=input.value;mark()});return workspaceField(label,input)
 }
 function imageField(obj,key,slot,label,redraw){
  const fieldset=el('fieldset',undefined,'profile-points-fieldset relationship-image-field');fieldset.append(el('legend',label));
  const change=pending.get(slot);
  if(change){
   const img=el('img');img.alt=label+' preview';const url=URL.createObjectURL(change.file),release=()=>URL.revokeObjectURL(url);
   img.addEventListener('load',release,{once:true});img.addEventListener('error',release,{once:true});img.src=url;fieldset.append(img)
  }else if(obj[key])fieldset.append(profileArtworkImage(obj[key],label));
  const input=el('input');input.type='file';input.accept='.jpg,.jpeg,.png,.webp,.gif';input.setAttribute('aria-label',label);
  input.addEventListener('change',()=>{if(busy)return;const file=input.files?.[0];if(!file)return;if(!validPlotImage(file)){report('Choose a JPG, PNG, WebP or GIF up to 5 MB.');input.value='';return}pending.set(slot,{file,id:crypto.randomUUID()});mark();redraw()});
  fieldset.append(input);
  if(change||obj[key])fieldset.append(action('Remove image',()=>{if(busy)return;pending.delete(slot);obj[key]=null;mark();redraw()}));
  return fieldset
 }

 function libraryPicker(obj,key,kind,label,fallback,changed=()=>{}){
  const wrap=el('div',undefined,'relationship-library-picker'),select=el('select'),sample=el('div',undefined,'relationship-library-sample');
  select.setAttribute('aria-label',label);
  const none=el('option',fallback);none.value='';select.append(none);
  for(const a of draft.library.filter(a=>a.kind===kind)){
   const option=el('option',a.name.trim()||'Unnamed artwork');option.value=a.id;option.dataset.libraryAsset=a.id;select.append(option)
  }
  select.value=relationshipLibraryAsset(draft,obj[key],kind)?obj[key]:'';
  function drawSample(){
   sample.replaceChildren();const a=relationshipLibraryAsset(draft,select.value,kind);sample.hidden=!a;
   if(a&&(a.fileId||pending.has('library/'+a.id)))sample.append(relationshipLibraryFrame(a,pending));
   else if(a)sample.append(el('small','Upload an image in the library first.'))
  }
  select.addEventListener('change',()=>{if(busy)return;obj[key]=select.value||null;mark();drawSample();changed()});
  wrap.append(workspaceField(label,select),sample);drawSample();return wrap
 }
 function refreshLibraryConsumers(){drawSettings();drawEntries()}
 function drawLibrary(){
  library.replaceChildren(el('h3','Reusable expression library'),el('p','Upload artwork once, then use it in multiple relationships. Illustrations can be used as overview reactions or detail portraits. Decorations are repeated around the animated portrait.'));
  const add=el('div',undefined,'relationship-library-actions');
  for(const [kind,label] of [['art','+ Add illustration'],['symbol','+ Add decoration']]){
   const b=action(label,()=>{if(busy||draft.library.length>=120)return;draft.library.push({id:crypto.randomUUID(),kind,name:'',fileId:null});mark();drawLibrary();refreshLibraryConsumers()});b.disabled=draft.library.length>=120;add.append(b)
  }
  library.append(add);
  const oldImages=[{id:draft.artId,name:'Default reaction'},...draft.entries.map(e=>({id:e.reactionId,name:'Reaction to '+(characters.find(c=>c.$id===e.targetId)?.name||'character')}))].filter(a=>a.id&&!draft.library.some(b=>b.kind==='art'&&b.fileId===a.id));
  const distinct=[...new Map(oldImages.map(a=>[a.id,a])).values()];
  if(distinct.length){
   const select=el('select'),blank=el('option','Choose existing artwork…');blank.value='';select.append(blank);
   for(const a of distinct){const o=el('option',a.name);o.value=a.id;select.append(o)}
   const reuse=action('Add existing artwork',()=>{if(busy||draft.library.length>=120)return;const a=distinct.find(a=>a.id===select.value);if(!a)return;draft.library.push({id:crypto.randomUUID(),kind:'art',name:a.name,fileId:a.id});mark();drawLibrary();refreshLibraryConsumers()});
   reuse.disabled=true;select.addEventListener('change',()=>{reuse.disabled=busy||!select.value||draft.library.length>=120});
   const importBar=el('div',undefined,'relationship-library-actions');importBar.append(workspaceField('Reuse an already uploaded reaction',select),reuse);library.append(importBar)
  }
  for(const [kind,label] of [['art','Reaction illustrations & chibi portraits'],['symbol','Custom emotional decorations']]){
   const grid=el('div',undefined,'relationship-library-grid');library.append(el('h4',label),grid);
   for(const a of draft.library.filter(x=>x.kind===kind)){
    const card=el('div',undefined,'relationship-library-card'),name=field(a,'name','Name',100),nameInput=name.querySelector('input');
    nameInput.addEventListener('input',()=>{for(const option of body.querySelectorAll('option[data-library-asset]'))if(option.dataset.libraryAsset===a.id)option.textContent=a.name.trim()||'Unnamed artwork'});
    const remove=action('Remove from library',()=>{
     if(busy)return;const count=relationshipAllLibraryUsage(model,draft,arc,a.id);
     if(!confirm(count?'Remove this artwork from the library and clear its '+count+' assignment(s) across all arcs? Existing individual artwork and original uploaded files are retained.':'Remove this library artwork? The original uploaded file is retained.'))return;
     pending.delete('library/'+a.id);relationshipClearLibraryAcrossArcs(model,draft,arc,a.id);mark();drawLibrary();refreshLibraryConsumers()
    });remove.classList.add('profile-delete');
    card.append(name,imageField(a,'fileId','library/'+a.id,kind==='symbol'?'Decoration image (transparent PNG recommended)':'Illustration image',()=>{drawLibrary();refreshLibraryConsumers()}),el('small',relationshipAllLibraryUsage(model,draft,arc,a.id)+' assignment(s) across arcs'),remove);grid.append(card)
   }
   if(!grid.childElementCount)grid.append(el('p','No artwork added yet.'))
  }
 }



 function overviewLayoutEditor(entry=null){
  const wrap=el('section',undefined,'relationship-layout-editor'),label=el('h4',entry?'Reaction artwork & bubble layout':'Default artwork & bubble layout');
  wrap.append(label);
  const summary=el('small'),open=action('Open visual layout editor',show);
  function refresh(){summary.textContent=entry&&!entry.overviewLayout?'Uses the default layout. Applying a visual edit creates an independent layout.':'Custom layout saved in this draft.';if(!entry)summary.textContent='Edit dialogue and compose reactions in the full-size overview.'}
  if(entry){
   const use=el('input');use.type='checkbox';use.checked=!!entry.overviewLayout;
   const line=el('label',' Customize this reaction separately');line.prepend(use);wrap.append(line);
   use.addEventListener('change',()=>{if(busy)return;entry.overviewLayout=use.checked?relationshipEffectiveLayout(draft,entry):null;mark();refresh()});
   open.addEventListener('layoutapplied',()=>{use.checked=!!entry.overviewLayout;refresh()})
  }
  wrap.append(summary,open);refresh();return wrap;
  function show(){
   if(busy||!alive(view,user)||document.querySelector('.relationship-layout-dialog'))return;
   const connections=relationshipListEntries(row,draft,new Map(characters.map(c=>[c.$id,c])),arc,true).filter(e=>e.targetId!==row.$id&&relationshipPresent(characters.find(c=>c.$id===e.targetId),arc));
   const session=relationshipCompositionSession(draft,connections);
   let selectedId=entry&&connections.some(e=>e.targetId===entry.targetId)?entry.targetId:null,layout=session.state(selectedId).layout,clean=false,writing=false,showBubbles=true,drag=null,observer=null,applied=false;
   const modal=el('dialog',undefined,'relationship-overview-dialog relationship-layout-dialog'),scene=el('div',undefined,'relationship-overview-shell'),stage=el('div',undefined,'relationship-reaction-stage'),bg=el('div',undefined,'relationship-reaction-backdrop'),art=el('div',undefined,'relationship-reaction-art'),bubble=el('div',undefined,'relationship-speech'),copy=el('div',undefined,'relationship-speech-text'),right=el('div',undefined,'relationship-overview-right'),title=el('h2','Relationships:'),list=el('div',undefined,'relationship-overview-list'),footer=el('div',undefined,'relationship-overview-footer'),search=el('input');
   modal.setAttribute('aria-label','Visual relationship layout editor — '+relationshipArcLabel(arc));
   title.append(el('span',relationshipArcLabel(arc),'relationship-overview-arc-label'));title.style.setProperty('--relationship-arc-color',characterArcs.find(([id])=>id===arc)?.[2]||'#25dde8');
  bg.style.background='linear-gradient(180deg,'+draft.backgroundTop+','+draft.backgroundBottom+')';
  function pendingFrame(file,alt){const frame=el('div',undefined,'profile-gallery-image'),img=el('img');img.alt=alt;const url=URL.createObjectURL(file.file);const release=()=>URL.revokeObjectURL(url);img.addEventListener('load',release,{once:true});img.addEventListener('error',release,{once:true});img.src=url;frame.append(img);return frame}
  const background=pending.get('background');if(background)bg.append(pendingFrame(background,'Background preview'));else if(draft.backgroundId)bg.append(profileArtworkImage(draft.backgroundId,'Background preview'));
  const frames=new Map();
  function showArt(){
  const entry=connections.find(e=>e.targetId===selectedId)||null;
  if(frames.has(selectedId)){for(const [id,frame] of frames)frame.hidden=id!==selectedId;return}
  const selected=relationshipLibraryAsset(draft,entry?.reactionLibraryId,'art'),defaultSelected=relationshipLibraryAsset(draft,draft.defaultReactionLibraryId,'art');
  const selectedPending=selected&&pending.get('library/'+selected.id),defaultPending=defaultSelected&&pending.get('library/'+defaultSelected.id);
  let frame;
  if(selected&&(selected.fileId||selectedPending))frame=relationshipLibraryFrame(selected,pending);
  else if(entry&&(pending.has('entry/'+entry.targetId)||entry.reactionId))frame=pending.has('entry/'+entry.targetId)?pendingFrame(pending.get('entry/'+entry.targetId),'Reaction preview'):profileArtworkImage(entry.reactionId,'Reaction preview');
  else if(defaultSelected&&(defaultSelected.fileId||defaultPending))frame=relationshipLibraryFrame(defaultSelected,pending);
  else if(pending.has('neutral'))frame=pendingFrame(pending.get('neutral'),'Default reaction preview');
  else if(draft.artId)frame=profileArtworkImage(draft.artId,'Default reaction preview');
  else frame=fullBodyFrame(resolveCharacterVariant(row,model,arc,form));
  frame.classList.add('relationship-reaction-image');art.append(frame);frames.set(selectedId,frame);
  for(const [id,node] of frames)node.hidden=id!==selectedId
  }
   showArt();
   const writer=el('textarea',undefined,'relationship-bubble-writer');writer.maxLength=500;writer.rows=1;writer.hidden=true;writer.setAttribute('aria-label','Write speech bubble dialogue');
   const dismiss=action('×',()=>{showBubbles=false;paint()});dismiss.className='relationship-speech-dismiss';dismiss.setAttribute('aria-label','Dismiss preview speech bubble');
   bubble.append(copy,writer,dismiss);const dragSurface=el('div',undefined,'relationship-art-drag-surface');dragSurface.tabIndex=0;dragSurface.setAttribute('aria-label','Drag artwork or move with arrow keys');stage.append(bg,art,dragSurface,bubble);
   const handle=action('↗',()=>{});handle.className='relationship-art-resize';handle.title='Drag up or down to resize artwork';handle.setAttribute('aria-label','Resize artwork, use up and down arrow keys');stage.append(handle);
   bubble.tabIndex=0;bubble.setAttribute('aria-label','Move speech bubble with arrow keys');
   search.type='search';search.placeholder='Search…';search.setAttribute('aria-label','Search preview relationships');
   function drawList(){
    list.replaceChildren();const matches=connections.filter(e=>relationshipMatches(e,relationshipPortraitRow(characters.find(c=>c.$id===e.targetId),arc),search.value));
    for(const e of matches){
     const b=relationshipOverviewListRow(e,relationshipPortraitRow(characters.find(c=>c.$id===e.targetId),arc));b.classList.toggle('selected',e.targetId===selectedId);b.setAttribute('aria-current',String(e.targetId===selectedId));b.addEventListener('click',()=>selectReaction(e.targetId));list.append(b)
    }
    if(!matches.length)list.append(el('p',connections.length?'No matching characters.':'No relationships configured for '+relationshipArcLabel(arc)+'.','relationship-overview-status'))
   }
   search.addEventListener('input',drawList);drawList();
   const toggle=relationshipReaderSwitch('Enable Bubbles',true,on=>{showBubbles=on;paint()});
   footer.append(toggle,search,action('Close',()=>modal.close()));right.append(title,list,footer);scene.append(stage,right);
   const tools=el('div',undefined,'relationship-layout-tools'),styleSelect=el('select'),help=el('small','Drag artwork or bubble · ↗ resize artwork · choose a tail corner'),buttons=el('div',undefined,'relationship-layout-tool-buttons'),context=el('small',undefined,'relationship-layout-context');
   const neutral=action('Default reaction',()=>selectReaction(null)),write=action('Write',()=>setWriting(!writing));
   write.setAttribute('aria-pressed','false');
   const fontTools=el('div',undefined,'relationship-bubble-font-tools'),fontValue=el('output',undefined,'relationship-bubble-font-value'),smaller=action('A−',()=>changeLayout({...layout,bubbleTextScale:layout.bubbleTextScale-10})),larger=action('A+',()=>changeLayout({...layout,bubbleTextScale:layout.bubbleTextScale+10}));
   fontTools.setAttribute('role','group');fontTools.setAttribute('aria-label','Speech bubble text size');
   smaller.title='Decrease text size';smaller.setAttribute('aria-label','Decrease speech bubble text size');larger.title='Increase text size';larger.setAttribute('aria-label','Increase speech bubble text size');fontValue.setAttribute('aria-live','polite');fontTools.append(smaller,fontValue,larger);
   const directionTools=el('div',undefined,'relationship-bubble-direction-tools'),directionButtons=new Map();
   directionTools.setAttribute('role','group');directionTools.setAttribute('aria-label','Speech bubble tail direction');
   for(const [id,symbol,label] of [['top-left','↖','Top left'],['top-right','↗','Top right'],['bottom-left','↙','Bottom left'],['bottom-right','↘','Bottom right']]){
    const button=action(symbol,()=>changeLayout({...layout,bubbleDirection:id}));
    button.title='Tail: '+label;button.setAttribute('aria-label','Speech bubble tail: '+label);directionButtons.set(id,button);directionTools.append(button)
   }
   function setWriting(on){
    writing=on;modal.classList.toggle('is-writing-dialogue',on);write.setAttribute('aria-pressed',String(on));write.textContent=on?'Done writing':'Write';
    if(on){showBubbles=true;loadWriter();paint();writer.focus();writer.setSelectionRange(writer.value.length,writer.value.length)}else{paint()}
   }
   function loadWriter(){
    const state=session.state(selectedId);writer.value=state.quote;writer.placeholder=selectedId!==null?(session.state(null).quote||'Write your dialogue…'):'Write your default dialogue…'
   }
   function selectReaction(id){
    if(drag||id===selectedId)return;
    const scroll=list.scrollTop;selectedId=id;layout=session.state(id).layout;styleSelect.value=layout.bubbleStyle;showBubbles=true;showArt();loadWriter();drawList();list.scrollTop=scroll;paint();
    if(writing)writer.focus({preventScroll:true})
   }
   function changeLayout(value){layout=relationshipLayout(value);session.edit(selectedId,{layout});paint()}
   writer.addEventListener('input',()=>{session.edit(selectedId,{quote:writer.value});paint()});
   styleSelect.setAttribute('aria-label','Speech bubble style');
   for(const style of relationshipBubbleStyles){const o=el('option',style[0].toUpperCase()+style.slice(1));o.value=style;styleSelect.append(o)}
   styleSelect.value=layout.bubbleStyle;styleSelect.addEventListener('change',()=>changeLayout({...layout,bubbleStyle:styleSelect.value}));
   const cleanButton=action('Clean preview',()=>{if(writing)setWriting(false);clean=!clean;modal.classList.toggle('clean-layout-preview',clean);cleanButton.textContent=clean?'Edit layout':'Clean preview';paint()});
   const reset=action('Reset layout',()=>{showBubbles=true;changeLayout(relationshipLayout());styleSelect.value=layout.bubbleStyle});
   const apply=action('Apply layout',()=>{if(busy||!alive(view,user))return;applied=session.apply();if(applied)mark();modal.close()});
   buttons.append(reset,apply,action('Cancel',()=>modal.close()));tools.append(styleSelect,write,fontTools,directionTools,neutral,context,help,buttons,cleanButton);
   modal.append(scene,tools);body.append(modal);
   function paint(){
    relationshipApplyLayout(stage,bubble,layout);
    const state=session.state(selectedId);
    bubble.hidden=!showBubbles||(clean&&!state.display);copy.hidden=writing;writer.hidden=!writing;
    copy.textContent=state.display||'Speech bubble preview';
    context.textContent=selectedId===null?'Editing: Default reaction':'Editing: '+(relationshipPortraitRow(characters.find(c=>c.$id===selectedId),arc).name||'Character');
    neutral.classList.toggle('selected',selectedId===null);
    fontValue.textContent=layout.bubbleTextScale+'%';
    smaller.disabled=layout.bubbleTextScale<=60;larger.disabled=layout.bubbleTextScale>=180;
    for(const [id,button] of directionButtons){button.setAttribute('aria-pressed',String(id===layout.bubbleDirection));button.classList.toggle('selected',id===layout.bubbleDirection)}
    if(writing&&!bubble.hidden){writer.style.height='auto';writer.style.height=Math.max(24,Math.min(writer.scrollHeight,Math.max(24,stage.clientHeight*.55)))+'px'}
    // The resize grip follows the rendered artwork box, but remains within reach.
    const sr=stage.getBoundingClientRect(),ar=art.getBoundingClientRect();
    const x=Math.max(12,Math.min(sr.width-16,ar.right-sr.left-10)),y=Math.max(12,Math.min(sr.height-16,ar.top-sr.top+12));
    handle.style.left=x+'px';handle.style.top=y+'px';
    toggle.setAttribute('aria-checked',String(showBubbles));toggle.classList.toggle('is-on',showBubbles)
   }
   function bindDrag(node,kind){
    node.addEventListener('pointerdown',e=>{
     if(clean||busy||e.button!==0||e.target.closest('.relationship-speech-dismiss,.relationship-bubble-writer')||(writing&&kind==='bubble'))return;
     if(drag)return;e.preventDefault();e.stopPropagation();
     const dims=kind==='bubble'?stage:art;
     const start={...layout};
     if(kind==='bubble'){
      // Start from the rendered bubble coordinates.
      start.bubbleX=bubble.offsetLeft/Math.max(1,stage.clientWidth)*100;start.bubbleY=bubble.offsetTop/Math.max(1,stage.clientHeight)*100
     }
     drag={id:e.pointerId,x:e.clientX,y:e.clientY,start,width:dims.offsetWidth,height:dims.offsetHeight,node};node.setPointerCapture(e.pointerId);modal.classList.add('is-layout-dragging')
    });
    node.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||drag.node!==node)return;changeLayout(relationshipDragLayout(drag.start,kind,e.clientX-drag.x,e.clientY-drag.y,drag.width,drag.height))});
    const end=e=>{if(drag?.id===e.pointerId&&drag.node===node){drag=null;modal.classList.remove('is-layout-dragging')}};
    for(const event of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(event,end);
    node.addEventListener('keydown',e=>{
     if(clean||busy||e.target===writer||(writing&&kind==='bubble')||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();e.stopPropagation();
     const step=e.shiftKey?5:1,dx=e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0,dy=e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0;
     if(kind==='resize')layout=relationshipLayout({...layout,artScale:layout.artScale+(dx||-dy)});
     else if(kind==='bubble')layout=relationshipLayout({...layout,bubbleX:layout.bubbleX+dx,bubbleY:layout.bubbleY+dy});
     else layout=relationshipLayout({...layout,artX:layout.artX+dx,artY:layout.artY+dy});changeLayout(layout)
    })
   }
   bindDrag(dragSurface,'art');bindDrag(bubble,'bubble');bindDrag(handle,'resize');
   modal.addEventListener('close',()=>{observer?.disconnect();modal.remove();if(applied&&alive(view,user)){drawSettings();drawEntries();drawLibrary();const target=entry?entries:settings;target.querySelector('.relationship-layout-editor>.action')?.focus({preventScroll:true})}else if(open.isConnected)open.focus({preventScroll:true})},{once:true});
   modal.showModal();loadWriter();paint();observer=new ResizeObserver(paint);observer.observe(stage);cleanButton.focus({preventScroll:true})
  }
 }

 function drawSettings(){
  settings.replaceChildren(el('h3','Overview appearance'));
  const typing=el('input');typing.type='checkbox';typing.checked=draft.typing;typing.addEventListener('change',()=>{draft.typing=typing.checked;mark()});const label=el('label',' Animate speech bubble text');label.prepend(typing);
  const colors=el('div',undefined,'relationship-editor-colors');colors.append(color(draft,'backgroundTop','Gradient top'),color(draft,'backgroundBottom','Gradient bottom'));
  const images=el('div',undefined,'relationship-editor-images');images.append(imageField(draft,'artId','neutral','Default reaction illustration',()=>{drawSettings();drawLibrary()}),imageField(draft,'backgroundId','background','Optional background image',drawSettings));
  settings.append(label,colors,images,libraryPicker(draft,'defaultReactionLibraryId','art','Default reaction from library','Use uploaded default / full-body artwork',()=>{drawSettings();drawEntries();drawLibrary()}),overviewLayoutEditor())
 }
 const add=action('+ Add connection',()=>{
  if(busy||!choose.value||draft.entries.some(e=>e.targetId===choose.value)||!characters.some(c=>c.$id===choose.value))return;
  draft.entries.push({targetId:choose.value,status:'',quote:'',color:'#ff83ef',reactionId:null,...relationshipPerspective()});mark();drawEntries()
 });
 addBar.append(workspaceField('Connect an existing character',choose),add);
 function populate(){
  choose.replaceChildren();const blank=el('option','Choose character…');blank.value='';choose.append(blank);
  for(const c of characters.filter(c=>c.$id!==row.$id&&relationshipPresent(c,arc)&&!draft.entries.some(e=>e.targetId===c.$id)).sort((a,b)=>String(a.name||'').localeCompare(String(b.name||'')))){const opt=el('option',c.name||'Unnamed character');opt.value=c.$id;choose.append(opt)}
  add.disabled=true
 }
 choose.addEventListener('change',()=>{add.disabled=busy||!choose.value});
 function drawEntries(){

  entries.replaceChildren();populate();
  for(const incoming of relationshipListEntries(row,draft,new Map(characters.map(c=>[c.$id,c])),arc,true).filter(e=>e.incoming)){
   const target=characters.find(c=>c.$id===incoming.targetId),card=el('section',undefined,'ability-editor-card');
   card.append(el('h3',target?.name||'Character'),el('p','This character already has a connection to yours. Your perspective is not yet configured.'),action('Set your perspective',()=>{if(busy)return;const {incoming:unused,...entry}=incoming;draft.entries.push(entry);mark();drawEntries()}),action('Edit shared description & artwork',()=>{if(!busy&&target){if(dirty){report('Save or cancel your perspective changes before editing the shared relationship.');return}void editRelationshipShared(row,target,arc,form)}}));entries.append(card)
  }
  for(const [index,entry] of draft.entries.entries()){
   const target=characters.find(c=>c.$id===entry.targetId),card=el('section',undefined,'ability-editor-card relationship-entry-editor'),head=el('div',undefined,'relationship-entry-head'),bar=flexBar();
   const face=portraitImage(target?relationshipPortraitRow(target,arc):{name:'?'},'profile');face.classList.add('relationship-list-portrait');head.append(face,el('h3',target?relationshipPortraitRow(target,arc).name||'Unnamed character':'Unavailable character'));if(target&&!relationshipPresent(target,arc))card.append(el('p','This character has no enabled version in this arc; this connection is hidden from the viewer.'));
   const up=action('Move up',()=>{if(!busy&&relationshipMove(draft.entries,index,-1)){mark();drawEntries()}}),down=action('Move down',()=>{if(!busy&&relationshipMove(draft.entries,index,1)){mark();drawEntries()}});
   up.disabled=index===0;down.disabled=index===draft.entries.length-1;
   const remove=action('Remove connection',()=>{if(busy||!confirm('Remove your character’s perspective? If the other character still has a connection, it will remain visible with your perspective unspecified. Shared artwork and description are retained. Save to apply.'))return;pending.delete('entry/'+entry.targetId);draft.entries.splice(index,1);mark();drawEntries();drawLibrary()});remove.classList.add('profile-delete');
   bar.append(up,down,remove);

   const perspective=el('section',undefined,'relationship-perspective-editor'),mood=el('select');mood.setAttribute('aria-label','Emotional decorations');
   for(const [id,label,symbol] of relationshipMoods){const option=el('option',(symbol?symbol+'  ':'')+label);option.value=id;mood.append(option)}mood.value=entry.mood;
   const moodColor=color(entry,'moodColor','Symbol color'),colorInput=moodColor.querySelector('input');
   const motion=el('input');motion.type='checkbox';motion.checked=entry.motion;motion.setAttribute('aria-label','Enable portrait and symbol animations');const motionLabel=el('label',' Enable portrait and symbol animations');motionLabel.prepend(motion);
   const preview=el('div',undefined,'relationship-animation-preview'),previewStatus=el('small');
   function drawAnimationPreview(){
    preview.replaceChildren(relationshipDetailPortrait(row,row.name||'Your character',entry.moodColor,entry,arc,null,true,draft,pending),previewStatus);
    previewStatus.textContent=entry.motion?'Animation on':'Animation off';
    if(entry.motion&&matchMedia('(prefers-reduced-motion: reduce)').matches)previewStatus.textContent='Animation on · device reduced-motion preference is active'
   }
   mood.addEventListener('change',()=>{if(!relationshipSelectMood(entry,mood.value))return;colorInput.value=entry.moodColor;motion.checked=entry.motion;mark();drawEntries();drawLibrary()});
   motion.addEventListener('change',()=>{entry.motion=motion.checked;mark();drawAnimationPreview()});
   
   colorInput.addEventListener('change',drawAnimationPreview);drawAnimationPreview();
   const customDecoration=libraryPicker(entry,'symbolLibraryId','symbol','Custom decoration from library','Use standard emotional symbols',()=>{entry.motion=true;motion.checked=true;drawAnimationPreview();drawLibrary()});
   const portraitPicker=libraryPicker(entry,'portraitLibraryId','art','Detail portrait / chibi from library','Use regular character portrait',()=>{drawAnimationPreview();drawLibrary()});
   const reactionPicker=libraryPicker(entry,'reactionLibraryId','art','Overview reaction from library','Use individual upload / default',()=>{drawEntries();drawLibrary()});


   const meterList=el('div',undefined,'relationship-meter-editor-list'),meterAddBar=el('div',undefined,'relationship-meter-add-bar'),presetSelect=el('select');
   presetSelect.setAttribute('aria-label','Standard barometer');
   const addPreset=action('+ Add standard',()=>{
    if(busy||entry.meters.length>=30)return;
    const preset=relationshipAvailableMeterPresets(entry.meters).find(([name])=>name===presetSelect.value);
    if(!preset)return;
    entry.meters.push({name:preset[0],value:50,color:preset[1]});mark();drawMeters()
   });
   const addMeter=action('+ Add custom barometer',()=>{if(!busy&&entry.meters.length<30){entry.meters.push({name:'',value:50,color:'#25dde8'});mark();drawMeters()}});
   presetSelect.addEventListener('change',()=>{addPreset.disabled=busy||!presetSelect.value||entry.meters.length>=30});
   meterAddBar.append(workspaceField('Standard barometer',presetSelect),addPreset,addMeter);
   function drawMeters(){
    meterList.replaceChildren();
    for(const [i,m] of entry.meters.entries()){
     const line=el('div',undefined,'relationship-meter-editor-row'),range=el('input'),out=el('output',m.value+'%'),preset=relationshipMeterPreset(m.name);
     range.type='range';range.min='0';range.max='100';range.value=String(m.value);range.setAttribute('aria-label',m.name||'Barometer value');range.addEventListener('input',()=>{m.value=Number(range.value);out.textContent=m.value+'%';mark()});
     if(preset){
      const fixed=el('div',undefined,'relationship-meter-fixed'),swatch=el('span',undefined,'relationship-meter-swatch');
      swatch.style.background=preset[1];fixed.append(swatch,el('strong',preset[0]),el('small','Standard color'));line.append(fixed)
     }else{
      const nameField=field(m,'name','Barometer name',80);
      const originalName=m.name;
      nameField.querySelector('input').addEventListener('change',()=>{
       const standard=relationshipMeterPreset(m.name);if(!standard)return;
       if(entry.meters.some((other,j)=>i!==j&&relationshipMeterPreset(other.name)?.[0]===standard[0])){
        m.name=originalName;nameField.querySelector('input').value=originalName;mark();report('This standard barometer is already present. Choose another name.');return
       }
       Object.assign(m,relationshipReadMeter(m));mark();drawMeters()
      });
      line.append(nameField,color(m,'color','Bar color'))
     }
     line.append(workspaceField('Value',range),out,action('Remove',()=>{if(!busy){entry.meters.splice(i,1);mark();drawMeters()}}));meterList.append(line)
    }
    const available=relationshipAvailableMeterPresets(entry.meters),last=presetSelect.value;
    presetSelect.replaceChildren();const blank=el('option','Choose a standard…');blank.value='';presetSelect.append(blank);
    for(const [name] of available){const option=el('option',name);option.value=name;presetSelect.append(option)}
    presetSelect.value=available.some(([name])=>name===last)?last:'';
    presetSelect.disabled=!available.length||entry.meters.length>=30;
    addPreset.disabled=!presetSelect.value||presetSelect.disabled;
    addMeter.disabled=entry.meters.length>=30
   }
   drawMeters();
   perspective.append(el('h3','Your character’s perspective'),workspaceField('Emotional decorations',mood),moodColor,customDecoration,portraitPicker,motionLabel,preview,el('h4','Barometers'),el('small','Standard barometers always use the same colors on both sides. Custom barometers retain your chosen colors.'),meterList,meterAddBar,field(entry,'hidden','Hidden thoughts & feelings',10000,true));

   const earlier=characterArcs.filter(([id])=>Number(id)<Number(arc)&&relationshipArcOverview(model,id).entries.some(e=>e.targetId===entry.targetId));
   if(earlier.length){
    const select=el('select'),line=el('div',undefined,'relationship-arc-copy');for(const [id,label] of earlier){const o=el('option',label);o.value=id;select.append(o)}select.value=earlier.at(-1)[0];
    line.append(workspaceField('Copy this perspective from',select),action('Copy perspective',()=>{
     if(busy||!confirm('Replace only this perspective in '+relationshipArcLabel(arc)+'? Save to apply.'))return;
     const copied=relationshipArcOverview(model,select.value).entries.find(e=>e.targetId===entry.targetId);if(!copied)return;
     pending.delete('entry/'+entry.targetId);draft.entries[index]=copied;mark();drawEntries();drawLibrary()
    }));card.append(line)
   }
   const shared=action('Edit shared description & artwork',()=>{if(busy||!target)return;if(dirty){report('Save or cancel your perspective changes before editing the shared relationship.');return}void editRelationshipShared(row,target,arc,form)});shared.disabled=!target||!relationshipPresent(target,arc);
   card.append(head,field(entry,'status','Relationship status',120),color(entry,'color','Other character’s name / portrait accent color'),reactionPicker,imageField(entry,'reactionId','entry/'+entry.targetId,'Optional individual reaction illustration (used when no library reaction is selected)',()=>{drawEntries();drawLibrary()}),overviewLayoutEditor(entry),perspective,shared,bar);
   entries.append(card)
  }
  if(!draft.entries.length)entries.append(el('p','Add a character to begin building the relationship list.'))
 }
 async function persist(){
  if(busy||!alive(view,user))return;
  if(draft.library.some(a=>!a.name.trim()||(!a.fileId&&!pending.has('library/'+a.id)))){report('Give every library entry a name and an image, or remove unfinished entries before saving.');return}
  busy=true;const enabled=[...body.querySelectorAll('button,input,textarea,select')].filter(n=>!n.disabled);enabled.forEach(n=>n.disabled=true);report('Saving relationships…');
  try{
   const fresh=await request(profilePath(row.$id));if(!alive(view,user))return;
   if(fresh.$updatedAt!==row.$updatedAt){report('Profile changed elsewhere. Your draft is retained; reopen before saving to avoid overwriting changes.');return}
   if(!Object.hasOwn(fresh,'characterVersions')){report('The existing characterVersions column is missing.');return}
   const value=readRelationshipOverview(draft);
   for(const a of value.library){a.name=a.name.trim();const file=pending.get('library/'+a.id);if(file)a.fileId=file.id}
   if(pending.has('neutral'))value.artId=pending.get('neutral').id;if(pending.has('background'))value.backgroundId=pending.get('background').id;
   for(const e of value.entries){const file=pending.get('entry/'+e.targetId);if(file)e.reactionId=file.id}
   relationshipSaveArcOverview(model,arc,value);const json=JSON.stringify(model);
   if(new TextEncoder().encode(json).length>1000000){report('Character version data exceeds the 1 MB editor limit.');return}
   for(const item of pending.values()){await uploadPlotImage(item.file,item.id);if(!alive(view,user))return}
   const latest=await request(profilePath(row.$id));if(!alive(view,user))return;
   if(latest.$updatedAt!==row.$updatedAt){report('Profile changed during upload. Your draft is retained; uploaded files remain private.');return}
   await request(profilePath(row.$id),'PATCH',{data:{characterVersions:json}});
   if(alive(view,user)){dirty=false;back()}
  }catch(e){if(alive(view,user))report(charsError(e))}
  finally{busy=false;enabled.forEach(n=>n.disabled=false)}
 }
 drawSettings();drawLibrary();drawEntries();choose.disabled=true;report('Loading characters…');
 try{characters=await listCharacters();if(!alive(view,user))return;choose.disabled=false;drawLibrary();drawEntries();status.hidden=true}
 catch(e){if(alive(view,user))report(charsError(e))}
}

function readCharacterVersions(row){
 const fallback={arcs:{'1':{enabled:true,normal:null,forms:[],showcase:'normal',lifeStatus:'alive'}},defaultArc:'1'};
 if(!row?.characterVersions)return fallback;
 try{
  const p=JSON.parse(row.characterVersions),arcs={};
  if(!p.arcs||typeof p.arcs!=='object')throw Error('arcs');
  for(const [id] of characterArcs){
   const a=p.arcs[id];if(!a)continue;
   if(!Array.isArray(a.forms)||(id!=='1'&&!a.normal))throw Error('variant');
   const seen=new Set(),forms=a.forms.map(f=>{if(!f||typeof f.id!=='string'||f.id==='normal'||seen.has(f.id)||typeof f.name!=='string'||!f.data)throw Error('form');seen.add(f.id);return {id:f.id,name:f.name,symbol:typeof f.symbol==='string'?f.symbol:'✦',data:variantData(f.data)}});
   arcs[id]={enabled:a.enabled!==false,normal:id==='1'?null:variantData(a.normal),forms,showcase:seen.has(a.showcase)?a.showcase:'normal',lifeStatus:validLifeStatus(a.lifeStatus),...(id==='1'?{profileArtwork:readProfileArtwork(a.profileArtwork),emotionSheetId:validEmotionSheetId(a.emotionSheetId),backstoryBlocks:readBackstoryBlocks(a.backstoryBlocks),abilityEntries:readAbilities(a.abilityEntries),inventory:readInventory(a.inventory),rightSideViewId:validEmotionSheetId(a.rightSideViewId)}:{})}
  }
  const first=characterArcs.find(([id])=>arcs[id]?.enabled);if(!first)throw Error('empty');
  return {arcs,defaultArc:arcs[p.defaultArc]?.enabled?p.defaultArc:first[0],relationshipOverview:readRelationshipOverview(p.relationshipOverview),relationshipPairs:readRelationshipPairs(p.relationshipPairs,'1'),relationshipArcOverviews:readRelationshipArcOverviews(p.relationshipArcOverviews),relationshipArcPairs:readRelationshipArcPairs(p.relationshipArcPairs)}
 }catch{return {...fallback,invalid:true}}
}
function resolveCharacterVariant(row,v,arc,form='normal'){
 const a=v.arcs[arc];if(!a?.enabled)return row;
 const data=a.forms.find(f=>f.id===form)?.data||a.normal||{};return {...row,...data,profileArtwork:readProfileArtwork(arc==='1'&&form==='normal'?a.profileArtwork:data.profileArtwork),emotionSheetId:validEmotionSheetId(arc==='1'&&form==='normal'?a.emotionSheetId:data.emotionSheetId),backstoryBlocks:readBackstoryBlocks(arc==='1'&&form==='normal'?a.backstoryBlocks:data.backstoryBlocks),abilityEntries:readAbilities(arc==='1'&&form==='normal'?a.abilityEntries:data.abilityEntries),inventory:readInventory(arc==='1'&&form==='normal'?a.inventory:data.inventory),rightSideViewId:validEmotionSheetId(arc==='1'&&form==='normal'?a.rightSideViewId:data.rightSideViewId),lifeStatus:validLifeStatus(a.lifeStatus)}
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
 const form={id,name,symbol:source.symbol,data:variantData(source.data)};
 target.forms.push(form);return form
}

function editCharacterVersions(row,initialArc='1',initialForm='normal'){
 if(!authorized)return;const user=authorized.$id,view=++viewVersion,body=characterShell('Edit story arcs & forms'),model=readCharacterVersions(row);
 const status=el('p','','notice');status.hidden=true;status.setAttribute('role','status');
 const report=t=>{status.hidden=false;status.textContent=t};
 if(model.invalid){body.append(el('p','Stored arc data could not be read. It has not been overwritten.'),action('← Back to profile',()=>void openCharacter(row.$id)));return}
 let active=initialArc,formId=initialForm,busy=false,dirty=false;
 const pending=new Map(),urls=new Set(),top=flexBar(),content=el('div',undefined,'version-editor-content'),bottom=flexBar();
 const save=()=>action('Save',()=>void persist()),cancel=()=>action('Cancel',leave);top.append(save(),cancel());bottom.append(save(),cancel());body.append(el('h3',row.name||'Unnamed'),top,status,content,bottom);
 function release(){for(const url of urls)URL.revokeObjectURL(url);urls.clear()}
 function leave(){if(busy||dirty&&!confirm('Discard unsaved arc and form changes?'))return;release();void openCharacter(row.$id,initialArc,initialForm)}
 function previousArc(){return [...characterArcs].reverse().find(([id])=>Number(id)<Number(active)&&model.arcs[id]?.enabled)}
 function dataFor(a,form){return form==='normal'?a.normal:a.forms.find(f=>f.id===form)?.data}
 function mark(){dirty=true;status.hidden=true}
 function removePending(arc,form){for(const k of pending.keys())if(k.startsWith(arc+'/'+form+'/'))pending.delete(k)}
 function copyPending(from,fromForm,to,toForm){for(const [k,v] of [...pending])if(k.startsWith(from+'/'+fromForm+'/'))pending.set(to+'/'+toForm+'/'+k.split('/')[2],v)}
 function draw(){
  release();content.replaceChildren(characterArcButtons(active,()=>true,id=>{active=id;formId='normal';draw()}));
  let a=model.arcs[active];const section=el('section',undefined,'version-editor-section');content.append(section);section.append(el('h3',characterArcs.find(([id])=>id===active)[1]));
  const prev=previousArc();
  if(!a){section.append(el('p','This character does not appear in this arc.'),action(prev?'Add arc — copy '+prev[1]:'Add arc — copy original profile',()=>{
   model.arcs[active]={enabled:true,normal:active==='1'?null:variantData(prev?resolveCharacterVariant(row,model,prev[0]):{...row,inventory:inventoryVersionTarget(model,'1','normal')?.inventory}),forms:[],showcase:'normal',lifeStatus:prev?validLifeStatus(model.arcs[prev[0]].lifeStatus):'alive'};if(prev&&active!=='1')copyPending(prev[0],'normal',active,'normal');formId='normal';mark();draw()
  }));return}
  const checkbox=el('input');checkbox.type='checkbox';checkbox.checked=a.enabled;const label=el('label',' Appears in this arc');label.prepend(checkbox);
  checkbox.addEventListener('change',()=>{if(!checkbox.checked&&Object.values(model.arcs).filter(x=>x.enabled).length===1){checkbox.checked=true;report('Keep at least one arc enabled.');return}a.enabled=checkbox.checked;if(!a.enabled&&model.defaultArc===active)model.defaultArc=characterArcs.find(([id])=>model.arcs[id]?.enabled)[0];mark();draw()});section.append(label);
  if(!a.enabled){section.append(el('p','Hidden from this arc. Saved artwork and details are retained.'));return}
  section.append(lifeStatusPicker(a.lifeStatus,value=>{a.lifeStatus=value;mark()}));
  const def=action(model.defaultArc===active?'Default arc ✓':'Set as default arc',()=>{model.defaultArc=active;mark();draw()});def.disabled=model.defaultArc===active;section.append(def);
  const select=el('select');select.setAttribute('aria-label','Form to edit');for(const f of [{id:'normal',name:'Normal form',symbol:'⊙'},...a.forms]){const opt=el('option',(f.symbol||'✦')+' '+f.name);opt.value=f.id;select.append(opt)}
  if(formId!=='normal'&&!a.forms.some(f=>f.id===formId))formId='normal';select.value=formId;select.addEventListener('change',()=>{formId=select.value;draw()});
  const bar=el('div',undefined,'version-form-bar');bar.append(select,action('+ Add form',()=>{const id=crypto.randomUUID();a.forms.push({id,name:'New form',symbol:'✦',data:variantData(resolveCharacterVariant(row,model,active))});copyPending(active,'normal',active,id);formId=id;mark();draw()}));section.append(bar);
  const sources=characterArcs.flatMap(([arcId,arcLabel])=>(model.arcs[arcId]?.forms||[]).map(f=>({arcId,arcLabel,form:f})));
  if(sources.length){
   const copyBar=el('div',undefined,'version-copy-form'),sourceSelect=el('select');sourceSelect.setAttribute('aria-label','Transformation to copy');
   const ordered=[...sources].sort((x,y)=>Number(y.arcId===active&&y.form.id===formId)-Number(x.arcId===active&&x.form.id===formId));
   ordered.forEach((source,index)=>{const opt=el('option',source.arcLabel+' — '+(source.form.symbol||'✦')+' '+source.form.name);opt.value=String(index);sourceSelect.append(opt)});
   const copy=action('Copy form',()=>{
    if(busy)return;const source=ordered[Number(sourceSelect.value)];if(!source)return;
    const id=crypto.randomUUID(),duplicate=duplicateCharacterForm(model,source.arcId,source.form.id,active,id);
    if(!duplicate){report('Could not copy this form.');return}
    copyPending(source.arcId,source.form.id,active,id);formId=id;mark();draw();report('Form copied into '+characterArcs.find(([arcId])=>arcId===active)[1]+'. Save to keep the new form.')
   });
   copyBar.append(workspaceField('Copy existing transformation into this arc',sourceSelect),copy);section.append(copyBar)
  }
  const showcase=el('input');showcase.type='checkbox';showcase.checked=a.showcase===formId;const sl=el('label',' Use this form in the Character Showcase');sl.prepend(showcase);showcase.addEventListener('change',()=>{a.showcase=showcase.checked?formId:'normal';mark();draw()});section.append(sl);
  const alt=a.forms.find(f=>f.id===formId),data=dataFor(a,formId);
  if(alt){
   for(const [key,title,limit] of [['name','Form name',80],['symbol','Symbol (e.g. ✦, ☾, ⚡)',12]]){const input=el('input');input.maxLength=limit;input.value=alt[key];input.addEventListener('input',()=>{alt[key]=input.value;mark()});section.append(workspaceField(title,input))}
   const del=action('Delete form',()=>{if(!confirm('Remove this form? Original artwork files will be kept.'))return;a.forms=a.forms.filter(f=>f.id!==formId);removePending(active,formId);if(a.showcase===formId)a.showcase='normal';formId='normal';mark();draw()});del.classList.add('profile-delete');section.append(del)
  }
  section.append(inventoryEditorLinks(row,active,formId,()=>{if(busy||dirty&&!confirm('Discard unsaved arc changes before opening inventory management?'))return false;release();return true}),relationshipEditorLink(row,active,formId,()=>{if(busy||dirty&&!confirm('Discard unsaved arc changes before opening relationship management?'))return false;release();return true}));
  if(!data){section.append(el('p','Arc I normal form uses your original character profile.'),action('Edit original profile',()=>{if(dirty&&!confirm('Discard unsaved version changes?'))return;release();editor(row)}));return}
  const savedModel=readCharacterVersions(row);const savedArc=savedModel.arcs[active];if(savedArc?.enabled&&(formId==='normal'||savedArc.forms.some(f=>f.id===formId)))section.append(action('Edit artwork',()=>{if(busy||dirty&&!confirm('Discard unsaved version changes before opening artwork management?'))return;release();editProfileArtwork(row,active,formId)}));else section.append(el('p','Save this arc or form before adding additional artwork.'));
  if(formId==='normal'&&prev)section.append(action('Copy '+prev[1]+' normal form',()=>{if(!confirm('Replace these normal-form details and artwork references with the previous arc?'))return;removePending(active,formId);a.normal=variantData(resolveCharacterVariant(row,model,prev[0]));copyPending(prev[0],'normal',active,'normal');mark();draw()}));
  const pointsEditor=profilePointsEditor(data),personalityEditor=profilePointsEditor(data,['personality']);
  function syncPoints(){const p=readProfilePoints(pointsEditor.value());p.personality=readProfilePoints(personalityEditor.value()).personality;data.profilePoints=JSON.stringify(p);mark()}
  for(const ed of [pointsEditor,personalityEditor]){ed.wrap.addEventListener('input',syncPoints);ed.wrap.addEventListener('click',()=>{if(ed.changed)syncPoints()})}
  const emotionKey=active+'/'+formId+'/emotionSheetId',emotion=emotionSheetEditor(data.emotionSheetId,()=>{if(emotion.pending)pending.set(emotionKey,emotion.pending);else{pending.delete(emotionKey);data.emotionSheetId=emotion.id}mark()});
  if(pending.has(emotionKey)){const draft=pending.get(emotionKey),img=el('img');const url=URL.createObjectURL(draft.file);urls.add(url);img.src=url;img.alt='Unsaved emotion sheet';emotion.wrap.querySelector('.profile-emotion-preview').replaceChildren(img);emotion.wrap.querySelector('.profile-emotion-editor > .action')?.removeAttribute('disabled')}
  for(const [key,title,limit] of fields.filter(([k])=>k!=='name')){
   const long=longFields.some(([k])=>k===key),input=el(long?'textarea':'input');input.maxLength=limit;input.value=data[key]||'';if(long)input.rows=4;
   input.addEventListener('input',()=>{data[key]=input.value||null;mark()});section.append(workspaceField(key==='appearance'?'Appearance notes (optional)':title,input));if(key==='appearance')section.append(pointsEditor.wrap);if(key==='personality')section.append(personalityEditor.wrap,emotion.wrap);if(key==='abilities'&&savedArc?.enabled&&(formId==='normal'||savedArc.forms.some(f=>f.id===formId)))section.append(action('Edit abilities',()=>{if(busy||dirty&&!confirm('Discard unsaved arc changes before opening the ability editor?'))return;release();editAbilities(row,active,formId)}));if(key==='backstory'&&savedArc?.enabled&&(formId==='normal'||savedArc.forms.some(f=>f.id===formId)))section.append(action('Edit illustrated Backstory',()=>{if(busy||dirty&&!confirm('Discard unsaved arc changes?'))return;release();editIllustratedBackstory(row,active,formId)}))
  }
  const g=el('select');for(const [key,title] of [['','Not specified'],...genderOptions]){const opt=el('option',title);opt.value=key;g.append(opt)}g.value=data.gender||'';g.addEventListener('change',()=>{data.gender=g.value||null;mark()});section.append(workspaceField('Gender',g));
  const images=el('div',undefined,'version-image-grid');section.append(el('h3','Form artwork'),images);
  const sideGroup=el('section',undefined,'version-side-group'),sideGrid=el('div',undefined,'version-side-grid');sideGroup.append(el('h3','Side'),sideGrid);
  for(const [key,title] of [['portraitId','Portrait'],...turnaroundImageViews]){
   const k=active+'/'+formId+'/'+key,card=el('div',undefined,'version-image-slot'),file=pending.get(k),upload=el('input');upload.type='file';upload.accept='.jpg,.jpeg,.png,.webp,.gif';upload.setAttribute('aria-label','Upload '+title);card.append(el('strong',title));
   if(file){const url=URL.createObjectURL(file.file);urls.add(url);const img=el('img');img.src=url;img.alt=title+' preview';card.append(img,el('small',file.file.name))}
   else card.append(key==='portraitId'?portraitImage({...row,...data},'profile'):fullBodyFrame({...row,...data},key));
   upload.addEventListener('change',()=>{const file=upload.files?.[0];if(!file)return;if(!validPlotImage(file)){report('Choose a JPG, PNG, WebP or GIF up to 5 MB.');upload.value='';return}pending.set(k,{file,id:crypto.randomUUID()});mark();draw()});
   const remove=action('Remove',()=>{pending.delete(k);data[key]=null;mark();draw()});remove.disabled=!file&&!data[key];card.append(upload,remove);if(turnaroundGroup(key)==='sideViewId'){if(!sideGroup.parentElement)images.append(sideGroup);sideGrid.append(card)}else images.append(card)
  }
 }
 async function persist(){
  if(busy||!alive(view,user))return;
  for(const a of Object.values(model.arcs))for(const f of a.forms)if(!f.name.trim()){report('Every alternative form needs a name.');return}
  busy=true;const enabled=[...body.querySelectorAll('button,input,textarea,select')].filter(n=>!n.disabled);enabled.forEach(n=>n.disabled=true);report('Saving arc versions…');
  try{
   const fresh=await request(profilePath(row.$id));if(!alive(view,user))return;
   if(fresh.$updatedAt!==row.$updatedAt){report('This profile changed elsewhere. Your draft is still here; reopen the profile before saving to avoid overwriting changes.');return}
   if(!Object.hasOwn(fresh,'characterVersions')){report('Add the optional characterVersions column in the Characters table before saving arc versions.');return}
   const draft=JSON.parse(JSON.stringify(model)),uploaded=new Map();
   for(const [k,v] of pending){const [arc,form,key]=k.split('/'),data=dataFor(draft.arcs[arc],form);if(!data)continue;if(!uploaded.has(v.id))uploaded.set(v.id,await uploadPlotImage(v.file,v.id));data[key]=uploaded.get(v.id);if(!alive(view,user))return}
   const json=JSON.stringify(draft);if(new TextEncoder().encode(json).length>1000000){report('Arc data exceeds the 1 MB editor limit. Shorten descriptions before saving.');return}
   const latest=await request(profilePath(row.$id));if(!alive(view,user))return;
   if(latest.$updatedAt!==row.$updatedAt){report('Profile changed during upload. Your draft is still here; uploaded originals remain in private storage.');return}
   await request(profilePath(row.$id),'PATCH',{data:{characterVersions:json}});
   if(alive(view,user)){dirty=false;release();void openCharacter(row.$id,model.arcs[active]?.enabled?active:model.defaultArc,formId)}
  }catch(e){if(alive(view,user))report(e.status===400?workspaceError(e):charsError(e))}
  finally{busy=false;enabled.forEach(n=>n.disabled=false)}
 }
 draw()
}

function fullBodyFrame(row,key='fullBodyId'){
 const frame=el('div',undefined,'showcase-figure');
 frame.innerHTML='<svg viewBox="0 0 140 320" aria-hidden="true" fill="currentColor"><ellipse cx="70" cy="30" rx="21" ry="25"/><path d="M65 51h10v14l23 8 9 67-7 43-8-1 2-43-8-48-5 82 14 120 29 10v5l-43-1-13-112-13 112-43 4v-5l30-13 15-120-6-82-8 48 2 43-8 1-7-43 9-67 23-8Z"/></svg>';
 if(row[key]&&authorized){portraitNodes.set(frame,{id:row[key],user:authorized.$id,url:''});portraitObserver.observe(frame)}
 return frame
}
function showcaseCard(row,arc,form){
 const card=el('button',undefined,'showcase-card');card.type='button';card.setAttribute('aria-label','Open '+(row.name||'Unnamed')+' profile');
 card.append(el('strong',row.name||'Unnamed','showcase-name'),fullBodyFrame(row));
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
 actions.append(action('+ Add character',()=>editor(null)),action('Refresh',()=>show('characters')));bottom.append(paging,actions);wrap.append(bottom);main.replaceChildren(wrap);
 let rows=[],tags=[];let loaded=false;
 function draw(){
  if(!loaded||!alive(view,user))return;
  arcFilters.replaceChildren(characterArcButtons(showcaseArc,()=>true,id=>{showcaseArc=showcaseArc===id?null:id;showcasePage=0;draw()},true));
  const term=showcaseSearch.toLowerCase().trim(),variants=rows.flatMap(row=>{const v=readCharacterVersions(row),arc=showcaseArc||v.defaultArc,a=v.arcs[arc];return a?.enabled?[{...resolveCharacterVariant(row,v,arc,a.showcase),arc,form:a.showcase}]:[]}),items=sortShowcase(variants.filter(r=>{const ids=characterTagIds(r);const matchesText=[r.name,r.nickname,r.category,r.pronouns,...tagsFor(r,tags).map(t=>t.name)].some(v=>String(v??'').toLowerCase().includes(term));const matchesTags=!showcaseTags.size||(showcaseTagMode==='all'?[...showcaseTags].every(id=>ids.includes(id)):[...showcaseTags].some(id=>ids.includes(id)));return matchesText&&matchesTags}),showcaseSort);
  const pages=Math.max(1,Math.ceil(items.length/4));showcasePage=Math.max(0,Math.min(showcasePage,pages-1));
  grid.replaceChildren(...items.slice(showcasePage*4,showcasePage*4+4).map(r=>showcaseCard(r,r.arc,r.form)));
  status.textContent=rows.length===0?'No characters yet. Add your first character!':items.length===0?'No matching characters.':items.length+' character'+(items.length===1?'':'s')+(rows.length===1000?' · First 1,000 loaded':'');
  page.textContent=items.length?'Page '+(showcasePage+1)+' / '+pages:'';next.disabled=showcasePage+1>=pages;prev.disabled=showcasePage===0;
 }
 search.addEventListener('input',()=>{showcaseSearch=search.value;showcasePage=0;draw()});sort.addEventListener('change',()=>{showcaseSort=sort.value;showcasePage=0;draw()});
 try{
 rows=await listCharacters();if(!alive(view,user))return;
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
 loaded=true;draw()
 }catch(e){if(alive(view,user))status.textContent=charsError(e)}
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
  const frame=fullBodyFrame(row,current);frame.setAttribute('aria-label',label+' view of '+(row.name||'character'));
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
 const choices=el('div',undefined,'gender-choices'),inputs=[];
 for(const [key,label] of genderOptions){
  const item=el('label',undefined,'gender-choice gender-'+key),radio=el('input');radio.type='radio';radio.name='character-gender';radio.value=key;radio.setAttribute('aria-label',label);
  item.append(radio,genderSymbol(key),el('span',label,'gender-choice-label'));choices.append(item);inputs.push(radio);
  radio.addEventListener('change',()=>{selected=key;changed=true;draw()})
 }
 const footer=el('div',undefined,'gender-footer'),status=el('span','','sr gender-selection-status');status.setAttribute('aria-live','polite');
 const clear=action('Clear selection',()=>{selected=null;changed=true;draw()});clear.className='gender-clear';footer.append(status,clear);
 group.append(track,choices);wrap.append(group,footer);
 function draw(){const index=genderOptions.findIndex(([key])=>key===selected);knob.hidden=index<0;knob.style.setProperty('--stop',String(Math.max(0,index)));for(const radio of inputs){radio.checked=radio.value===selected;radio.parentElement.classList.toggle('chosen',radio.checked)}status.textContent=index<0?'Not specified':'Selected: '+genderOptions[index][1];clear.disabled=index<0}
 if(row&&!Object.hasOwn(row,'gender'))wrap.append(el('p','The gender column must be added in Appwrite before this selection can be saved. Other profile fields can still be edited.','tag-helper'));
 draw();return {wrap,get value(){return selected},get changed(){return changed}}
}


/* Private, original-size artwork, shared by profile gallery and future illustrated sections. */
function profileArtworkImage(fileId,title='Artwork'){
 const frame=el('div',undefined,'profile-gallery-image');frame.append(el('span','Loading artwork…','profile-gallery-loading'));
 if(fileId&&authorized){portraitNodes.set(frame,{id:fileId,user:authorized.$id,url:'',artTitle:title});portraitObserver.observe(frame)}
 return frame
}
function openProfileArtworkLightbox(fileId,title,trigger){
 if(!authorized||!fileId||main.querySelector('.profile-art-lightbox'))return;
 const modal=el('dialog',undefined,'profile-art-lightbox');modal.setAttribute('aria-label',title||'Artwork preview');
 const close=action('×',()=>modal.close());close.className='profile-art-close';close.setAttribute('aria-label','Close artwork');
 const frame=profileArtworkImage(fileId,title);modal.append(close,frame);
 if(title)modal.append(el('p',title,'profile-art-caption'));
 modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
 modal.addEventListener('close',()=>{modal.remove();if(trigger?.isConnected)trigger.focus()},{once:true});
 main.append(modal);modal.showModal();close.focus()
}
function profileArtworkGallery(row){
 const items=readProfileArtwork(row.profileArtwork);if(!items.length)return null;
 const gallery=el('section',undefined,'profile-artwork-gallery'),heading=el('h2','Artwork'),grid=el('div',undefined,'profile-artwork-grid');
 for(const item of items){const button=el('button',undefined,'profile-artwork-tile');button.type='button';button.setAttribute('aria-label','View '+(item.title||'artwork'));button.append(profileArtworkImage(item.fileId,item.title||'Character artwork'));if(item.title)button.append(el('span',item.title,'profile-art-caption'));button.addEventListener('click',()=>openProfileArtworkLightbox(item.fileId,item.title,button));grid.append(button)}
 gallery.append(heading,grid);return gallery
}
function editProfileArtwork(row,arc='1',form='normal'){
 if(!authorized)return;const user=authorized.$id,view=++viewVersion,body=characterShell('Edit artwork'),model=readCharacterVersions(row);
 const a=model.arcs[arc],target=arc==='1'&&form==='normal'?a:form==='normal'?a?.normal:a?.forms.find(x=>x.id===form)?.data;
 const back=()=>void openCharacter(row.$id,arc,form);
 if(model.invalid||!target||!a?.enabled){body.append(el('p','Artwork cannot be edited for this version. Existing data has not been changed.'),action('Back to profile',back));return}
 let items=readProfileArtwork(target.profileArtwork),busy=false,dirty=false;
 const pending=new Map(),list=el('div',undefined,'profile-art-edit-list'),status=el('p','','notice');status.hidden=true;status.setAttribute('role','status');
 const report=t=>{status.hidden=false;status.textContent=t};
 const label=characterArcs.find(([id])=>id===arc)?.[1]||'Arc';
 const formName=form==='normal'?'Normal form':a.forms.find(x=>x.id===form)?.name||'Form';
 body.append(el('h3',(row.name||'Character')+' · '+label+' · '+formName));
 const top=flexBar(),bottom=flexBar(),file=el('input');file.type='file';file.multiple=true;file.accept='.jpg,.jpeg,.png,.webp,.gif';file.setAttribute('aria-label','Add artwork images');
 const choose=el('label','Add artwork','profile-art-upload-label');choose.append(file);
 function leave(){if(!busy&&(!dirty||confirm('Discard unsaved artwork changes?')))back()}
 for(const bar of [top,bottom])bar.append(action('Save',()=>void persist()),action('Cancel',leave));
 body.append(top,choose,el('p','JPG, PNG, WebP or GIF · Up to 5 MB per file. Original images are preserved.'),status,list,bottom);
 function redraw(){
  list.replaceChildren();if(!items.length)list.append(el('p','No additional artwork yet.'));
  items.forEach((item,index)=>{
   const card=el('div',undefined,'profile-art-edit-card'),preview=el('div',undefined,'profile-art-edit-preview'),controls=el('div',undefined,'profile-art-edit-controls');
   const draft=pending.get(item.id);
   if(draft){const img=el('img');img.alt='Selected artwork';img.src=URL.createObjectURL(draft.file);const url=img.src;const clean=()=>URL.revokeObjectURL(url);img.addEventListener('load',clean,{once:true});img.addEventListener('error',clean,{once:true});preview.append(img)}
   else {const button=el('button',undefined,'profile-artwork-tile');button.type='button';button.setAttribute('aria-label','Preview artwork');button.append(profileArtworkImage(item.fileId,item.title));button.addEventListener('click',()=>openProfileArtworkLightbox(item.fileId,item.title,button));preview.append(button)}
   const title=el('input');title.maxLength=150;title.value=item.title;title.placeholder='Optional caption';title.setAttribute('aria-label','Artwork caption');title.addEventListener('input',()=>{item.title=title.value;dirty=true});
   const buttons=flexBar(),up=action('↑',()=>move(index,-1)),down=action('↓',()=>move(index,1)),remove=action('Remove',()=>{if(!confirm('Remove this artwork from this version? The original file will not be deleted.'))return;items.splice(index,1);pending.delete(item.id);dirty=true;redraw()});
   up.disabled=index===0;down.disabled=index===items.length-1;up.setAttribute('aria-label','Move artwork up');down.setAttribute('aria-label','Move artwork down');remove.classList.add('profile-delete');
   const replace=el('input');replace.type='file';replace.accept=file.accept;replace.setAttribute('aria-label','Replace artwork');replace.addEventListener('change',()=>{const selected=replace.files?.[0];if(!selected)return;if(!validPlotImage(selected)){report('Choose a supported image up to 5 MB.');replace.value='';return}pending.set(item.id,{file:selected,id:crypto.randomUUID()});dirty=true;redraw()});
   buttons.append(up,down,remove);controls.append(title,workspaceField('Replace image',replace),buttons);card.append(preview,controls);list.append(card)
  })
 }
 function move(index,delta){const next=index+delta;if(next<0||next>=items.length)return;[items[index],items[next]]=[items[next],items[index]];dirty=true;redraw()}
 file.addEventListener('change',()=>{let rejected=0;for(const image of file.files||[]){if(!validPlotImage(image)){rejected++;continue}const id=crypto.randomUUID(),fileId=crypto.randomUUID();items.push({id,fileId,title:''});pending.set(id,{file:image,id:fileId});dirty=true}file.value='';redraw();if(rejected)report('Some files were skipped. Use supported images up to 5 MB.');else status.hidden=true});
 async function persist(){
  if(busy||!alive(view,user))return;if(!dirty){back();return}
  busy=true;const enabled=[...body.querySelectorAll('button,input')].filter(n=>!n.disabled);enabled.forEach(n=>n.disabled=true);report('Saving artwork…');
  try{
   const fresh=await request(profilePath(row.$id));if(!alive(view,user))return;
   if(fresh.$updatedAt!==row.$updatedAt){report('This profile changed elsewhere. Reopen it before saving to avoid overwriting changes.');return}
   if(!Object.hasOwn(fresh,'characterVersions')){report('The characterVersions column is missing.');return}
   for(const item of items){const upload=pending.get(item.id);if(upload){item.fileId=await uploadPlotImage(upload.file,upload.id);if(!alive(view,user))return}}
   target.profileArtwork=readProfileArtwork(items);const json=JSON.stringify(model);
   if(new TextEncoder().encode(json).length>1000000){report('Character version data exceeds the 1 MB editor limit.');return}
   const latest=await request(profilePath(row.$id));if(!alive(view,user))return;
   if(latest.$updatedAt!==row.$updatedAt){report('Profile changed during upload. Your draft is retained here; uploaded originals remain in private storage.');return}
   await request(profilePath(row.$id),'PATCH',{data:{characterVersions:json}});if(alive(view,user)){dirty=false;back()}
  }catch(e){if(alive(view,user))report(e.status===400?workspaceError(e):charsError(e))}
  finally{busy=false;enabled.forEach(n=>n.disabled=false)}
 }
 redraw()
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
function adaptiveSectionSplit(tops,leftBottom,remainingArtwork=0){
 // The art column is still conceptually occupied while artwork remains in the lower gallery.
 // Do not widen information bars prematurely just because the next image did not fit beside them.
 if(remainingArtwork>0)return tops.length;
 const first=tops.findIndex(top=>top>=leftBottom+0.5);
 return first<0?tops.length:first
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
 if(!authorized)return;const user=authorized.$id,view=++viewVersion,body=characterShell('Character profile');
 body.classList.add('profile-view');
 const back=action('← Back to characters',()=>{if(location.hash==='#characters')show('characters');else location.hash='characters'}),status=el('p','Loading profile…','notice');body.append(back,status);
 try{
  const original=await request(profilePath(id));if(!alive(view,user))return;const versions=readCharacterVersions(original);let arc=versions.arcs[requestedArc]?.enabled?requestedArc:versions.defaultArc,form=versions.arcs[arc].forms.some(f=>f.id===requestedForm)?requestedForm:(requestedArc?'normal':versions.arcs[arc].showcase);status.remove();
  let tags=[],tagFailed=false;const openSections=new Set();let disposeAdaptive=()=>{};
  function draw(){if(!alive(view,user))return;disposeAdaptive();const row=resolveCharacterVariant(original,versions,arc,form),a=versions.arcs[arc];body.replaceChildren();
  const toolbar=el('div',undefined,'profile-toolbar');back.remove();toolbar.append(back);
  toolbar.classList.add('profile-arc-toolbar');const edit=el('div',undefined,'profile-actions');edit.append(action('Edit profile',()=>arc==='1'&&form==='normal'?editor(original):editCharacterVersions(original,arc,form)));toolbar.append(characterArcButtons(arc,id=>!!versions.arcs[id]?.enabled,id=>{arc=id;form='normal';draw()}),edit);body.append(toolbar);if(versions.invalid)body.append(el('p','Arc data could not be read; showing the original profile.','notice'));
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
  const gender=genderBadge(row.gender);if(gender){gender.style.gridArea='gender';facts.append(gender)}else facts.classList.add('no-gender');
  for(const [key,label] of [['pronouns','Pronouns'],['age','Age']])if(row[key]){const fact=el('div',undefined,'profile-fact');fact.style.gridArea=key;fact.append(el('span',label),el('strong',row[key]));facts.append(fact)}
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
  draw();void listTags().then(result=>{if(alive(view,user)){tags=result;body.querySelector('.profile-tags')?.replaceWith(profileTags(original,tags))}}).catch(()=>{if(alive(view,user)){tagFailed=true;body.querySelector('.profile-tags')?.replaceWith(profileTags(original,[],true))}});
 }catch(e){if(alive(view,user)){status.textContent=charsError(e);if(!status.isConnected)body.append(status)}}
}

function openImageDialog(row,view,user,host,trigger,onRightSaved=()=>{}){
 if(!row||!alive(view,user)||host.querySelector('.image-edit-dialog'))return;
 const slots=[['portraitId','Portrait'],...turnaroundViews];
 const modal=el('dialog',undefined,'image-edit-dialog');modal.setAttribute('aria-label','Edit character images');
 const tabs=el('div',undefined,'image-dialog-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Image view');
 const content=el('div',undefined,'image-dialog-content'),buttons=[];
 let current='portraitId',busy=false,file=null,pending=null,sideDraft=new Map();
 const cancel=action('Cancel',()=>close());cancel.classList.add('image-dialog-cancel');
 function discardOkay(){return (!file?.files?.length&&!sideDraft.size)||confirm('Discard the selected image changes without saving them?')}
 function close(){if(busy||!discardOkay())return;modal.close()}
 modal.addEventListener('cancel',e=>{e.preventDefault();close()});
 modal.addEventListener('close',()=>{modal.remove();if(alive(view,user))trigger.focus()},{once:true});
 for(const [key,label] of slots){
  const button=action(label,()=>{if(busy||current===key||!discardOkay())return;current=key;pending=null;sideDraft.clear();render()});
  button.classList.add('image-dialog-tab');buttons.push([key,button]);tabs.append(button)
 }
 modal.append(tabs,content);host.append(modal);
 function render(message=''){
  if(!alive(view,user)||!modal.isConnected)return;
  for(const [key,button] of buttons){button.classList.toggle('selected',key===current);button.setAttribute('aria-pressed',String(key===current));button.disabled=busy}
  if(current==='sideViewId'){file=null;renderSides(message);return}
  const key=current,portrait=key==='portraitId',kind=portrait?'portrait':slots.find(([k])=>k===key)[1].toLowerCase()+' view',ready=portrait||Object.hasOwn(row,key);
  const title=el('h3',(row[key]?'Replace ':'Upload ')+kind,'image-dialog-heading');
  const grid=el('div',undefined,'image-dialog-grid'),preview=el('div',undefined,'image-dialog-preview '+(portrait?'image-dialog-portrait':'image-dialog-full'));
  preview.append(portrait?portraitImage(row,'profile'):fullBodyFrame(row,key));
  const controls=el('div',undefined,'image-dialog-inputs');
  file=el('input');file.type='file';file.accept='.jpg,.jpeg,.png,.webp,.gif';file.setAttribute('aria-label','Choose '+kind+' image');file.disabled=!ready;
  const help=el('p','JPG, PNG, WebP or GIF · Up to 5 MB · Original file is uploaded without AI or compression.','image-dialog-help');
  const status=el('p',message,'image-dialog-status');status.setAttribute('role','status');status.hidden=!message;
  controls.append(file,help,status);
  if(!ready){status.hidden=false;status.textContent='The corresponding image column is not available in Appwrite yet.'}
  grid.append(preview,controls);
  const footer=el('div',undefined,'image-dialog-footer'),save=action('Save',()=>void change(false)),remove=action('Remove',()=>void change(true));
  save.disabled=true;remove.disabled=!ready||!row[key];
  file.addEventListener('change',()=>{pending=null;save.disabled=!ready||!file.files?.length;status.hidden=true});
  footer.append(save,remove,cancel);content.replaceChildren(title,grid,footer);
  function setStatus(message){status.hidden=false;status.textContent=message}
  function setBusy(value){busy=value;for(const [,button] of buttons)button.disabled=value;cancel.disabled=value;file.disabled=value||!ready;save.disabled=value||!ready||!file.files?.length;remove.disabled=value||!ready||!row[key]}
  async function change(removing){
   if(busy||!ready||!alive(view,user))return;
   const selected=file.files?.[0];
   if(!removing&&(!selected||!imageTypes.has(selected.type)||!/\.(jpe?g|png|webp|gif)$/i.test(selected.name)||!selected.size||selected.size>5000000)){setStatus('Choose a JPG, PNG, WebP or GIF image no larger than 5 MB.');return}
   if(removing&&!confirm('Remove this '+kind+' from the character profile? The original file will remain in private storage.'))return;
   setBusy(true);setStatus(removing?'Removing '+kind+'…':'Uploading '+kind+'…');
   let success=false;
   try{
    const latest=await request(profilePath(row.$id));if(!alive(view,user))return;
    if(latest.$updatedAt!==row.$updatedAt){setStatus('This profile changed elsewhere. Close the editor and reopen the profile before changing the image.');return}
    let id=null;
    if(!removing){
     if(!pending||pending.file!==selected)pending={file:selected,id:crypto.randomUUID()};
     id=pending.id;const data=new FormData();data.append('fileId',id);data.append('file',selected,selected.name);
     try{await artworkRequest(artworkPath,'POST',data)}catch(e){if(e.status!==409)throw e;const existing=await request(filePath(id));if(existing.sizeOriginal!==selected.size||existing.name!==selected.name||existing.chunksUploaded!==existing.chunksTotal)throw e}
    }
    if(!alive(view,user))return;
    const fresh=await request(profilePath(row.$id));if(!alive(view,user))return;
    if(fresh.$updatedAt!==row.$updatedAt){setStatus('Profile changed during upload. Your uploaded file remains private; reopen the profile and try again.');return}
    const updated=await request(profilePath(row.$id),'PATCH',{data:{[key]:id}});
    if(!alive(view,user))return;
    // Update the editor's existing row only with our own successful image change.
    // Text inputs and the original text comparison baseline stay intact.
    row[key]=updated[key];row.$updatedAt=updated.$updatedAt;pending=null;success=true;
   }catch(e){if(alive(view,user))setStatus(e.status===413?'The file exceeds the server upload limit. Choose a smaller image.':e.status===401||e.status===403?'Artwork access denied. Check the bucket creator permissions or sign in again.':e.status===400?'Upload rejected. Check the file type, size and bucket settings.':'Image could not be saved. Please try again.')}
   finally{setBusy(false);if(success&&alive(view,user))render(removing?'Image removed.':'Image saved.')}
  }
 }

 function renderSides(message=''){
  const model=readCharacterVersions(row),baseArc=model.arcs['1'],rightReady=!model.invalid&&!!baseArc&&Object.hasOwn(row,'characterVersions'),leftReady=Object.hasOwn(row,'sideViewId');
  const currentIds={sideViewId:row.sideViewId||null,rightSideViewId:baseArc?.rightSideViewId||null},ready={sideViewId:leftReady,rightSideViewId:rightReady};
  const title=el('h3','Side views','image-dialog-heading'),grid=el('div',undefined,'image-dialog-side-grid'),footer=el('div',undefined,'image-dialog-footer'),status=el('p',message,'image-dialog-status');
  status.setAttribute('role','status');status.hidden=!message;
  const save=action('Save',()=>void persistSides());footer.append(save,cancel);
  const controls=[];
  const setStatus=t=>{status.hidden=false;status.textContent=t};
  for(const [key,label] of turnaroundSideViews){
   const column=el('section',undefined,'image-dialog-side-column'),preview=el('div',undefined,'image-dialog-preview image-dialog-full'),change=sideDraft.get(key);
   column.append(el('h3',label));
   if(change?.file){
    const img=el('img');img.alt=label+' side preview';const url=URL.createObjectURL(change.file),release=()=>URL.revokeObjectURL(url);
    img.addEventListener('load',release,{once:true});img.addEventListener('error',release,{once:true});img.src=url;preview.append(img)
   }else if(change?.remove)preview.append(fullBodyFrame({},key));
   else preview.append(fullBodyFrame({...row,[key]:currentIds[key]},key));
   const input=el('input');input.type='file';input.accept='.jpg,.jpeg,.png,.webp,.gif';input.setAttribute('aria-label','Choose '+label+' side image');input.disabled=!ready[key];
   input.addEventListener('change',()=>{if(busy)return;const selected=input.files?.[0];if(!selected)return;if(!validPlotImage(selected)){setStatus('Choose a JPG, PNG, WebP or GIF image up to 5 MB.');input.value='';return}sideDraft.set(key,{file:selected,id:crypto.randomUUID()});renderSides()});
   const remove=action('Remove',()=>{if(busy||!confirm('Remove the '+label.toLowerCase()+' side image? The original file remains in private storage. Save to apply.'))return;if(currentIds[key])sideDraft.set(key,{remove:true});else sideDraft.delete(key);renderSides()});
   remove.disabled=!ready[key]||(!change?.file&&(!currentIds[key]||change?.remove));
   const undo=action('Undo change',()=>{if(busy)return;sideDraft.delete(key);renderSides()});undo.disabled=!change;
   const bar=el('div',undefined,'image-dialog-side-actions');bar.append(remove,undo);
   column.append(preview,input,bar);
   if(change?.file)column.append(el('small',change.file.name));
   if(!ready[key])column.append(el('small',key==='rightSideViewId'?'Valid characterVersions data is required.':'The existing sideViewId column is missing.'));
   controls.push({key,input,remove,undo});grid.append(column)
  }
  save.disabled=!sideDraft.size;
  content.replaceChildren(title,grid,el('p','JPG, PNG, WebP or GIF · Up to 5 MB each · Original files are retained.','image-dialog-help'),status,footer);
  function setBusy(value){
   busy=value;for(const [,button] of buttons)button.disabled=value;cancel.disabled=value;save.disabled=value||!sideDraft.size;
   for(const c of controls){c.input.disabled=value||!ready[c.key];const change=sideDraft.get(c.key);c.remove.disabled=value||!ready[c.key]||(!change?.file&&(!currentIds[c.key]||change?.remove));c.undo.disabled=value||!change}
  }
  async function persistSides(){
   if(busy||!sideDraft.size||!alive(view,user))return;
   setBusy(true);setStatus('Saving side views…');let success=false;
   try{
    const latest=await request(profilePath(row.$id));if(!alive(view,user))return;
    if(latest.$updatedAt!==row.$updatedAt){setStatus('This profile changed elsewhere. Reopen the editor before saving images.');return}
    const data={},versions=readCharacterVersions(latest);
    if(sideDraft.has('rightSideViewId')&&(versions.invalid||!versions.arcs['1']||!Object.hasOwn(latest,'characterVersions'))){setStatus('Character version data cannot be edited safely.');return}
    for(const [key,change] of sideDraft){
     const id=change.remove?null:change.id;
     if(!change.remove){await uploadPlotImage(change.file,id);if(!alive(view,user))return}
     if(key==='sideViewId')data.sideViewId=id;
     else{versions.arcs['1'].rightSideViewId=id;data.characterVersions=JSON.stringify(versions)}
    }
    if(data.characterVersions&&new TextEncoder().encode(data.characterVersions).length>1000000){setStatus('Character version data exceeds the 1 MB editor limit.');return}
    const fresh=await request(profilePath(row.$id));if(!alive(view,user))return;
    if(fresh.$updatedAt!==row.$updatedAt){setStatus('Profile changed during upload. Your uploaded images remain private; reopen before saving.');return}
    const updated=await request(profilePath(row.$id),'PATCH',{data});if(!alive(view,user))return;
    if(Object.hasOwn(data,'sideViewId'))row.sideViewId=updated.sideViewId;
    if(Object.hasOwn(data,'characterVersions')){row.characterVersions=updated.characterVersions;onRightSaved(versions.arcs['1'].rightSideViewId)}
    row.$updatedAt=updated.$updatedAt;sideDraft.clear();success=true
   }catch(e){if(alive(view,user))setStatus(charsError(e))}
   finally{setBusy(false);if(success&&alive(view,user))render('Side views saved.')}
  }
 }

 render();modal.showModal();buttons[0][1].focus()
}
function characterDeleteButton(row,view,user){
 let deleting=false;
 const del=action('Delete character',async()=>{
  if(deleting||!alive(view,user)||!confirm('Permanently delete this character? This cannot be undone.'))return;
  deleting=true;del.disabled=true;
  try{const latest=await request(profilePath(row.$id));if(!alive(view,user))return;if(latest.$updatedAt!==row.$updatedAt){alert('This profile changed. Reopen it before deleting.');void openCharacter(row.$id);return}await request(profilePath(row.$id),'DELETE');if(alive(view,user))show('characters')}
  catch(e){if(alive(view,user))alert(charsError(e))}
  finally{deleting=false;del.disabled=false}
 });del.classList.add('profile-delete');return del
}
function editor(row){
  if(!authorized)return;const user=authorized.$id,view=++viewVersion,body=characterShell(row?'Edit character':'New character');
  const f=el('form');f.style.cssText='display:grid;gap:14px;max-width:900px';
  const imageBar=el('div',undefined,'editor-image-toolbar'),topActions=el('div',undefined,'editor-top-actions');let imageButton=null;
  const topSave=action('Save character',()=>f.requestSubmit(save)),topCancel=action('Cancel',()=>cancel.click());topActions.append(topSave,topCancel);imageBar.append(topActions);
  if(row){imageButton=action('Edit images',()=>{if(!saving)openImageDialog(row,view,user,body,imageButton,id=>{if(!lifeModel.invalid&&lifeModel.arcs['1'])lifeModel.arcs['1'].rightSideViewId=id})});imageBar.append(action('Arcs & forms',()=>{if(!saving&&confirm('Open arc and form management? Unsaved profile text changes will be discarded.'))editCharacterVersions(row)}),imageButton,action('Edit artwork',()=>{if(!saving&&confirm('Open artwork management? Unsaved profile text changes will be discarded.'))editProfileArtwork(row,'1','normal')}))}else f.append(el('p','Create the character first to add images.'));body.append(imageBar);
  const controls={},picker=tagPicker(row),gender=genderPicker(row),pointsEditor=profilePointsEditor(row),personalityEditor=profilePointsEditor(row,['personality']);const lifeModel=readCharacterVersions(row);const emotion=emotionSheetEditor(lifeModel.arcs['1']?.emotionSheetId,()=>{});let lifeChanged=false;const lifePicker=lifeStatusPicker(lifeModel.arcs['1']?.lifeStatus,value=>{if(lifeModel.invalid)return;lifeModel.arcs['1']??={enabled:true,normal:null,forms:[],showcase:'normal'};lifeModel.arcs['1'].lifeStatus=value;lifeChanged=true});if(lifeModel.invalid)lifePicker.disabled=true;
  for(const [key,label,limit] of fields){
    const long=longFields.some(x=>x[0]===key),l=el('label',label+(key==='name'?' *':'')),input=el(long?'textarea':'input');l.style.cssText='display:grid;gap:6px;color:white;font:24px var(--heading)';
    input.name=key;input.maxLength=limit;input.required=key==='name';input.value=row?.[key]??'';input.style.cssText='padding:12px;border:2px solid #90C1CE;width:100%;background:white;color:#173d49;font:16px var(--body);border-radius:0';
    if(long){input.rows=key==='backstory'?7:4;input.style.resize='vertical'}l.append(input);f.append(l);controls[key]=input;if(key==='appearance'){l.firstChild.textContent='Appearance notes (optional)';f.append(pointsEditor.wrap)}if(key==='nickname')f.append(picker.wrap,gender.wrap);if(key==='age')f.append(lifePicker);if(key==='personality')f.append(personalityEditor.wrap,emotion.wrap);if(key==='abilities'){l.firstChild.textContent='General ability notes (optional)';if(row)f.append(action('Edit abilities',()=>{if(!saving&&confirm('Open the ability editor? Unsaved profile changes will be discarded.'))editAbilities(row,'1','normal')}));else f.append(el('p','Save the character before adding individual abilities.'))}if(key==='backstory'&&row)f.append(action('Edit illustrated Backstory',()=>{if(!saving&&confirm('Open illustrated Backstory editor? Unsaved profile changes will be discarded.'))editIllustratedBackstory(row,'1','normal')}));
  }
  const status=el('p', '', 'notice');status.setAttribute('role','status');status.hidden=true;
  if(row)f.append(inventoryEditorLinks(row,'1','normal',()=>!saving&&confirm('Open inventory management? Unsaved profile changes will be discarded.')),relationshipEditorLink(row,'1','normal',()=>!saving&&confirm('Open relationship management? Unsaved profile changes will be discarded.')));
  else f.append(el('p','Save the character before configuring an inventory.'));
  const bar=flexBar(),save=el('button','Save character','action');save.type='submit';const cancel=action('Cancel',()=>row?void openCharacter(row.$id):show('characters'));bar.append(save,cancel);f.append(status,bar);body.append(f);
  const topStatus=el('p','','notice');topStatus.hidden=true;topStatus.setAttribute('role','status');imageBar.after(topStatus);const statusMirror=new MutationObserver(()=>{topStatus.hidden=status.hidden;topStatus.textContent=status.textContent});statusMirror.observe(status,{attributes:true,attributeFilter:['hidden'],childList:true,characterData:true,subtree:true});
  if(row){const danger=el('div',undefined,'profile-danger');danger.append(characterDeleteButton(row,view,user));body.append(danger)}
  let saving=false;let createId=crypto.randomUUID();save.disabled=topSave.disabled=true;void listTags().then(tags=>{if(alive(view,user))picker.populate(tags)}).catch(()=>{if(alive(view,user))picker.fail()}).finally(()=>{if(alive(view,user))save.disabled=topSave.disabled=false});
  f.addEventListener('submit',async e=>{
    e.preventDefault();if(saving||!alive(view,user))return;const data={};for(const [key] of fields){const value=controls[key].value.trim();if(key==='name'&&!value){status.hidden=false;status.textContent='Please enter a name.';controls[key].focus();return}if(!row||value!==String(row[key]??''))data[key]=value||null}
    if(!row){data.createdBy=String(authorized.name||'Creator').trim().slice(0,150)||'Creator';data.createdById=user;}
    if(lifeChanged)data.characterVersions=JSON.stringify(lifeModel);if(gender.changed)data.gender=gender.value;if(pointsEditor.changed||personalityEditor.changed){const p=readProfilePoints(pointsEditor.value());p.personality=readProfilePoints(personalityEditor.value()).personality;data.profilePoints=JSON.stringify(p)}
    if(picker.loaded&&picker.changed)data.tagIds=[...picker.selected];if(picker.loaded&&picker.clearLegacy)data.category=null;
    if(emotion.changed&&lifeModel.invalid){status.hidden=false;status.textContent='Stored arc data is invalid. No changes were saved.';return}
    saving=true;const locked=[...f.querySelectorAll('input,textarea,select,button')].filter(n=>!n.disabled);locked.forEach(n=>n.disabled=true);save.disabled=topSave.disabled=true;cancel.disabled=topCancel.disabled=true;if(imageButton)imageButton.disabled=true;status.hidden=false;status.textContent='Saving…';
    try{
      if(picker.loaded&&picker.changed){const currentTags=await listTags();if(!alive(view,user))return;const oldIds=new Set(characterTagIds(row));if([...picker.selected].some(id=>!oldIds.has(id)&&!currentTags.some(t=>t.$id===id&&!t.isArchived))){status.textContent='A selected tag was archived or removed. Reopen the editor before assigning it.';return}}
      if(row){const latest=await request(profilePath(row.$id));if(!alive(view,user))return;if(latest.$updatedAt!==row.$updatedAt){status.textContent='Your friend may have edited this profile. Copy your unsaved changes before reopening it to avoid overwriting their work.';return}if(emotion.changed){if(!Object.hasOwn(latest,'characterVersions'))throw Error('Missing characterVersions');lifeModel.arcs['1']??={enabled:true,normal:null,forms:[],showcase:'normal',lifeStatus:'alive'};lifeModel.arcs['1'].emotionSheetId=emotion.pending?await uploadPlotImage(emotion.pending.file,emotion.pending.id):emotion.id;if(!alive(view,user))return;const check=await request(profilePath(row.$id));if(!alive(view,user))return;if(check.$updatedAt!==row.$updatedAt){status.textContent='Profile changed during upload. Reopen before saving.';return}data.characterVersions=JSON.stringify(lifeModel)}if(Object.keys(data).length)await request(profilePath(row.$id),'PATCH',{data});if(alive(view,user))void openCharacter(row.$id)}
      else{if(emotion.changed){lifeModel.arcs['1'].emotionSheetId=emotion.pending?await uploadPlotImage(emotion.pending.file,emotion.pending.id):emotion.id;if(!alive(view,user))return;data.characterVersions=JSON.stringify(lifeModel)}const created=await request(characterPath,'POST',{rowId:createId,data,permissions:[]});if(alive(view,user))void openCharacter(created.$id)}
    }catch(e){if(alive(view,user)){if(!row&&e.status===409){try{const existing=await request(profilePath(createId));if(alive(view,user)&&existing?.$id){void openCharacter(createId);return}}catch{}}status.textContent=e.status===400&&Object.hasOwn(data,'createdBy')?'Appwrite rejected the character data. Make sure the createdBy Varchar (150) and createdById Varchar (36) columns are available and the other fields are valid.':charsError(e)}}
    finally{saving=false;locked.forEach(n=>n.disabled=false);save.disabled=topSave.disabled=false;cancel.disabled=topCancel.disabled=false;if(imageButton)imageButton.disabled=false}
  });
}
async function renderRecent(view){
  const user=authorized.$id;
  try{const rows=await listCharacters(3);if(!alive(view,user))return;if(!rows.length)return;
    const left=main.querySelector('.left');if(!left)return;
    const recent=left.querySelectorAll('.panel-inner')[1];if(!recent)return;recent.replaceChildren();
    const bar=el('div',undefined,'portraits');
    for(const row of rows){const link=el('a',undefined,'portrait');link.href='#characters/profile/'+encodeURIComponent(row.$id);link.setAttribute('aria-label','Open '+(row.name||'Unnamed')+' profile');link.style.cssText='color:white;overflow-wrap:anywhere';const icon=el('span',String(row.name||'?').slice(0,1).toUpperCase());icon.style.cssText='display:grid;place-items:center;background:#90C1CE;color:#173d49;border-radius:50%;aspect-ratio:1;font:36px var(--heading);max-width:100px;margin:0 auto 8px';const versions=readCharacterVersions(row),display=resolveCharacterVariant(row,versions,versions.defaultArc,versions.arcs[versions.defaultArc].showcase);link.append(display.portraitId?portraitImage(display,'home'):icon,el('span',row.name));bar.append(link)}
    recent.append(bar)
  }catch{}
}

const artworkPath='/storage/buckets/6b0d4807002ca14de681/files';
const imageTypes=new Set(['image/jpeg','image/png','image/webp','image/gif']);
const portraitNodes=new Map();
async function artworkRequest(path,method='GET',body){
  const headers={'X-Appwrite-Project':project,'Accept':method==='GET'?'image/*':'application/json'};
  if(fallback)headers['X-Fallback-Cookies']=fallback;
  const res=await fetch(endpoint+path,{method,headers,credentials:'include',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(60000),...(body?{body}:{})});
  const cookie=res.headers.get('X-Fallback-Cookies');if(cookie!==null&&res.ok)fallback=cookie==='{}'?'':cookie;
  if(!res.ok){const e=new Error('Artwork request failed');e.status=res.status;throw e}
  return res
}
function filePath(id){return artworkPath+'/'+encodeURIComponent(id)}
const portraitObserver=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){portraitObserver.unobserve(entry.target);void loadPortrait(entry.target)}
},{rootMargin:'100px'});
const removalObserver=new MutationObserver(()=>{
  for(const [node,state] of portraitNodes)if(!node.isConnected){portraitObserver.unobserve(node);if(state.url)URL.revokeObjectURL(state.url);portraitNodes.delete(node)}
});
removalObserver.observe(main,{childList:true,subtree:true});
function portraitImage(row,mode){
  const frame=el('div');frame.style.cssText='display:grid;place-items:center;overflow:hidden;background:#90C1CE;color:#173d49;aspect-ratio:1;position:relative;'+(mode==='home'?'border-radius:50%;max-width:100px;margin:0 auto 8px;':mode==='profile'?'width:min(240px,100%);':'width:100%;max-width:220px;margin:0 auto;');
  const initial=el('span',String(row.name||'?').slice(0,1).toUpperCase());initial.style.cssText='font:36px var(--heading)';frame.append(initial);
  if(row.portraitId&&authorized){portraitNodes.set(frame,{id:row.portraitId,user:authorized.$id,url:''});portraitObserver.observe(frame)}
  return frame
}
async function loadPortrait(node){
  const state=portraitNodes.get(node);if(!state||!node.isConnected||authorized?.$id!==state.user)return;
  try{const res=await artworkRequest(filePath(state.id)+'/view');const blob=await res.blob();
    if(!imageTypes.has(blob.type.split(';')[0]))throw Error('Unexpected image type');
    if(!node.isConnected||portraitNodes.get(node)!==state||authorized?.$id!==state.user)return;
    const url=URL.createObjectURL(blob);state.url=url;const img=el('img');img.alt=node.classList.contains('creator-header-avatar')||node.classList.contains('creator-avatar-preview')?'':node.classList.contains('showcase-figure')?'Full-body character artwork':node.classList.contains('plot-decoration')||node.classList.contains('plot-wallpaper')||node.classList.contains('plot-preview-image')?'':'Character portrait';img.style.cssText='width:100%;height:100%;object-fit:'+(node.classList.contains('showcase-figure')?'contain':'cover')+';position:absolute;inset:0';
    img.addEventListener('error',()=>{img.remove();URL.revokeObjectURL(url);state.url='';node.title='Portrait could not be decoded.'},{once:true});img.addEventListener('load',()=>{if(node.classList.contains('showcase-figure'))node.classList.add('has-art')},{once:true});if(node.classList.contains('profile-gallery-image')){img.alt=state.artTitle||'Artwork';img.style.cssText='display:block;width:100%;height:auto;object-fit:contain';img.addEventListener('load',()=>node.querySelector('.profile-gallery-loading')?.remove(),{once:true});img.addEventListener('error',()=>{const label=node.querySelector('.profile-gallery-loading');if(label)label.textContent='Artwork unavailable'},{once:true})}img.src=url;node.append(img)
  }catch{if(node.isConnected){node.title='Portrait unavailable. Check artwork permissions and try refreshing.';const label=node.querySelector('.profile-gallery-loading');if(label)label.textContent='Artwork unavailable'}}
}
const plotDefaults=[
 {id:'mainstory',name:'Story',description:'The central storyline',icon:'book',motif:'city'},
 {id:'subplots',name:'Subplots',description:'Individual storylines',icon:'branch',motif:''},
 {id:'worldbuilding',name:'World',description:'Game world, lore and mechanics',icon:'globe',motif:'cosmos'},
 {id:'ideas',name:'Ideas',description:'Unconfirmed concepts',icon:'bulb',motif:'screens'},
 {id:'timeline',name:'Timeline',description:'Chronological story events',icon:'clock',motif:'stars'},
 {id:'archive',name:'Archive',description:'Scrapped and alternative ideas',icon:'archive',motif:''}
];
const plotIcons={
 book:'<path d="M12 5v15M12 5C9 3 5 3 2 5v14c3-2 7-2 10 0 3-2 7-2 10 0V5c-3-2-7-2-10 0Z"/>',
 branch:'<circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><path d="M6 7v10m12-10v2a5 5 0 0 1-5 5H6"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/>',
 bulb:'<path d="M8 16c0-3-4-3-4-8a8 8 0 0 1 16 0c0 5-4 5-4 8M8 17h8m-7 4h6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l-4 3"/>',
 archive:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M9 13h6"/>'
};
function plotIcon(key){const span=el('span');span.className='plot-icon';span.setAttribute('aria-hidden','true');span.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(Object.hasOwn(plotIcons,key)?plotIcons[key]:plotIcons.book)+'</svg>';return span}
function plotDecoration(kind){
 const d=el('div',undefined,'plot-decoration '+kind);d.setAttribute('aria-hidden','true');
 if(kind==='city'){
   for(let i=0;i<9;i++){const b=el('i');b.style.cssText='left:'+(i*11)+'%;height:'+([33,61,47,83,65,98,55,75,40][i])+'%;width:10%;bottom:0';d.append(b)}
 }else if(kind==='screens'){
   for(let i=0;i<8;i++){const s=el('i');s.style.cssText='left:'+((i%3)*34)+'%;top:'+(Math.floor(i/3)*33)+'%;transform:rotate('+([-7,4,9][i%3])+'deg)';d.append(s)}
 }else if(kind==='cosmos'){
   const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
   svg.setAttribute('viewBox','0 0 160 76');svg.setAttribute('preserveAspectRatio','xMidYMid slice');svg.setAttribute('shape-rendering','crispEdges');
   const rect=(x,y,w,h,fill,opacity=1)=>{const r=document.createElementNS(ns,'rect');for(const [k,v] of Object.entries({x,y,width:w,height:h,fill,opacity}))r.setAttribute(k,String(v));svg.append(r)};
   const primary='var(--motif-primary,var(--cyan))',secondary='var(--motif-secondary,var(--pink))',base='var(--motif-base,#25263b)';
   const tone=(color,n)=>'color-mix(in srgb,'+color+' '+n+'%,'+base+')';
   // Deterministic pixel stars and a stepped nebula, no uploaded artwork.
   for(let y=0;y<76;y+=4)for(let x=8;x<160;x+=4){
     const n=Math.sin(x*.17+y*.11)+Math.cos(x*.09-y*.19)+Math.sin((x+y)*.25)*.35;
     if(n>1.12)rect(x,y,4,4,tone(secondary,n>1.65?23:12),.65);
   }
   for(let i=0;i<48;i++){const x=(i*47+17)%157,y=(i*29+11)%75;rect(x,y,i%7===0?2:1,1,tone(i%3===0?secondary:primary,65),.3+(i%5)*.12)}
   for(const [x,y,k] of [[92,12,2],[127,29,2],[150,13,1],[72,45,1],[112,6,1],[149,49,1],[55,19,1],[85,65,1]]){
     rect(x-k*2,y,1+k*4,1,primary,.6);rect(x,y-k*2,1,1+k*4,primary,.6);rect(x,y,1,1,'#e3f5ff',.85)
   }
   function planet(cx,cy,r,main,accent){
     for(let yy=-r;yy<=r;yy+=1)for(let xx=-r;xx<=r;xx+=1){
       if(xx*xx+yy*yy>r*r)continue;
       const z=Math.sqrt(Math.max(0,1-(xx*xx+yy*yy)/(r*r)));
       const light=Math.max(0,Math.min(1,(-xx*.4-yy*.65)/r+z*.65));
       const bands=Math.sin(yy*.65+xx*.36+Math.sin(xx*.5)*1.6)+Math.cos(xx*.73-yy*.2)*.55;
       rect(cx+xx,cy+yy,1,1,tone(bands>.25?accent:main,Math.round((.25+light*.64)*100)))
     }
   }
   // Ring behind the large planet, then the foreground half.
   function ring(front){
     for(let x=84;x<162;x++)for(let y=22;y<76;y++){
       const dx=x-132,dy=y-63,u=dx*.79+dy*.61,v=-dx*.61+dy*.79;
       const q=u*u/(43*43)+v*v/(9*9);
       if(q>.65&&q<1.12&&(front?v>=0:v<0))rect(x,y,1,1,tone(q>.89?primary:secondary,q>.89?67:48),.82)
     }
   }
   ring(false);planet(132,63,29,primary,secondary);ring(true);
   planet(124,13,9,secondary,primary);planet(77,71,7,primary,secondary);
   d.append(svg);
 }else if(kind==='stars'){
   for(let i=0;i<13;i++){const s=el('span',i%3===0?'✦':'·');s.style.cssText='left:'+((i*37)%94)+'%;top:'+((i*23)%85)+'%;font-size:'+(i%3===0?20:13)+'px';d.append(s)}
 }return d
}
function plotMessage(title,message){
 document.querySelector('#dialog-title').textContent=title;document.querySelector('#dialog-text').textContent=message;if(!dialog.open)dialog.showModal()
}

const plotPath='/tablesdb/6b0d445d000f2de8cecf/tables/6b0d4ee00037d8491381/rows';
const plotSettingsId='plotsettings';
const plotIconNames={book:'Book',branch:'Branches',globe:'Globe',bulb:'Lightbulb',clock:'Clock',archive:'Archive'};
function plotRow(id){return plotPath+'/'+encodeURIComponent(id)}
function plotError(e){return e.status===401||e.status===403?'Access denied. Check your creator label, table and artwork permissions.':e.status===404?'Plot Categories table or row not found. Check the Appwrite setup.':e.status===400?'Appwrite rejected the data. Check the six column keys and types.':e.status===413?'Image exceeds the bucket limit.':e.status===409?'A conflicting change occurred. Refresh and try again.':'Could not complete the request. Check the connection and try again.'}
async function listPlotRows(){
 const rows=[];let cursor='';
 for(;;){
   const p=new URLSearchParams();p.append('queries[]',query('limit',[100]));if(cursor)p.append('queries[]',query('cursorAfter',[cursor]));
   const result=await request(plotPath+'?'+p);
   if(!Array.isArray(result?.rows))throw Error('Invalid Plot response');
   rows.push(...result.rows);if(result.rows.length<100)return rows;
   const next=result.rows.at(-1)?.$id;if(!next||next===cursor)throw Error('Pagination failed');cursor=next;
 }
}
async function loadPlotRows(view,user){
 let rows=await listPlotRows();
 for(const [i,c] of plotDefaults.entries()){
   if(!alive(view,user))return null;
   if(rows.some(r=>r.$id===c.id))continue;
   try{const row=await request(plotPath,'POST',{rowId:c.id,data:{name:c.name,description:c.description,icon:c.icon,position:(i+1)*10,isArchived:false},permissions:[]});rows.push(row)}
   catch(e){if(e.status!==409)throw e;rows.push(await request(plotRow(c.id)))}
 }
 return rows
}
function plotSort(a,b){return (a.position??9999)-(b.position??9999)||String(a.name).localeCompare(String(b.name))||a.$id.localeCompare(b.$id)}
function plotButton(label,fn){return action(label,fn)}
function plotPrivateImage(id,cls){
 const node=el('div',undefined,cls);node.setAttribute('aria-hidden','true');
 if(id&&authorized){portraitNodes.set(node,{id,user:authorized.$id,url:''});portraitObserver.observe(node)}
 return node
}
function plotField(form,label,tag='input'){
 const l=el('label',label);l.className='plot-field';const input=el(tag);l.append(input);form.append(l);return input
}
function plotStatus(text=''){const p=el('p',text,'notice plot-status');p.setAttribute('role','status');return p}
function plotHeader(wrap,back){
 const head=el('header',undefined,'plot-heading');head.append(el('h1','Plot'));
 if(back)head.append(plotButton('← All categories',()=>{if(location.hash==='#plot')show('plot');else location.hash='plot'}));
 wrap.append(head);return head
}
function plotWrap(){return el('section',undefined,'plot-workspace')}
function plotBackground(wrap,settings){
 if(settings?.coverImageId){wrap.classList.add('plot-custom-background');wrap.prepend(plotPrivateImage(settings.coverImageId,'plot-wallpaper'))}
}
function plotCover(card,c){
 if(c.coverImageId)card.append(plotPrivateImage(c.coverImageId,'plot-decoration custom-cover'));
 else{const motif=plotDefaults.find(d=>d.id===c.$id)?.motif;if(motif)card.append(plotDecoration(motif))}
}
function plotImageInput(form,label){
 const input=plotField(form,label);input.type='file';input.accept='.jpg,.jpeg,.png,.webp,.gif';return input
}
function validPlotImage(file){return file&&imageTypes.has(file.type)&&/\.(jpe?g|png|webp|gif)$/i.test(file.name)&&file.size>0&&file.size<=5000000}
async function uploadPlotImage(file,id){
 const data=new FormData();data.append('fileId',id);data.append('file',file,file.name);
 try{await artworkRequest(artworkPath,'POST',data)}catch(e){if(e.status!==409)throw e;const existing=await request(filePath(id));if(existing.sizeOriginal!==file.size||existing.name!==file.name||existing.chunksUploaded!==existing.chunksTotal)throw e}
 return id
}
async function checkPlotRow(row){
 const fresh=await request(plotRow(row.$id));if(fresh.$updatedAt!==row.$updatedAt){const e=Error('Changed');e.status=409;throw e}return fresh
}
function plotEditor(row,rows,settings){
 if(!authorized)return;
 const user=authorized.$id,view=++viewVersion,wrap=plotWrap();plotBackground(wrap,settings);plotHeader(wrap,true);
 const panel=el('section',undefined,'panel plot-category-view');panel.append(el('h2',row?'Edit category':'New category'));
 const body=el('div',undefined,'panel-inner'),form=el('form',undefined,'plot-form');body.append(form);panel.append(body);wrap.append(panel);main.replaceChildren(wrap);
 const name=plotField(form,'Name *');name.required=true;name.maxLength=150;name.value=row?.name??'';
 const description=plotField(form,'Description','textarea');description.rows=3;description.maxLength=10000;description.value=row?.description??'';
 const icon=plotField(form,'Icon','select');for(const [key,label] of Object.entries(plotIconNames)){const opt=el('option',label);opt.value=key;icon.append(opt)}icon.value=Object.hasOwn(plotIcons,row?.icon)?row.icon:'book';
 const position=plotField(form,'Display order (smaller numbers appear first)');position.type='number';position.step='1';position.min='0';position.max='1000000';position.required=true;position.value=String(row?.position??Math.min(1000000,Math.max(0,...rows.filter(r=>r.$id!==plotSettingsId).map(r=>r.position??0))+10));
 if(row){const preview=el('div',undefined,'plot-cover-preview');if(row.coverImageId){preview.append(plotPrivateImage(row.coverImageId,'plot-preview-image'));form.append(preview)}}
 const file=plotImageInput(form,'Optional cover image (up to 5 MB)');
 let remove=null;if(row?.coverImageId){const l=el('label',' Remove current custom image','plot-check');remove=el('input');remove.type='checkbox';l.prepend(remove);form.append(l)}
 const hint=el('p','Images are stored privately. Removing or replacing an image keeps the previous file in storage. Default categories return to their original decoration when a custom image is removed.','plot-note');form.append(hint);
 const status=plotStatus();status.hidden=true;form.append(status);
 const bar=flexBar(),save=el('button','Save category','action');save.type='submit';const cancel=plotButton('Cancel',()=>show('plot'));bar.append(save,cancel);form.append(bar);
 const id=row?.$id??crypto.randomUUID();let pending=null,saving=false;
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(saving||!alive(view,user))return;
  const chosen=file.files?.[0],pos=Number(position.value);
  status.hidden=false;if(!name.value.trim()||!Number.isInteger(pos)||pos<0||pos>1000000){status.textContent='Enter a name and a valid display order.';return}
  if(chosen&&!validPlotImage(chosen)){status.textContent='Choose a JPG, PNG, WebP or GIF of at most 5 MB.';return}
  if(chosen&&remove?.checked){status.textContent='Choose either a replacement image or removal, not both.';return}
  saving=true;save.disabled=true;cancel.disabled=true;status.textContent='Saving…';
  const data={name:name.value.trim(),description:description.value.trim()||null,icon:icon.value,position:pos,isArchived:row?.isArchived===true};
  try{
   if(row)await checkPlotRow(row);if(!alive(view,user))return;
   if(chosen){if(!pending||pending.file!==chosen)pending={file:chosen,id:crypto.randomUUID()};data.coverImageId=await uploadPlotImage(chosen,pending.id)}
   else if(remove?.checked)data.coverImageId=null;
   if(!alive(view,user))return;
   if(row){await checkPlotRow(row);if(!alive(view,user))return;await request(plotRow(id),'PATCH',{data})}
   else{try{await request(plotPath,'POST',{rowId:id,data,permissions:[]})}catch(e){if(e.status!==409)throw e;const prior=await request(plotRow(id));if(!Object.entries(data).every(([k,v])=>(prior[k]??null)===(v??null)))throw e}}
   if(alive(view,user))show('plot')
  }catch(e){if(alive(view,user))status.textContent=plotError(e)+(e.status===409?' Your unsaved input is still here.':'')}
  finally{saving=false;save.disabled=false;cancel.disabled=false}
 })
}
function plotBackgroundEditor(settings){
 if(!authorized)return;
 const user=authorized.$id,view=++viewVersion,wrap=plotWrap();plotBackground(wrap,settings);plotHeader(wrap,true);
 const panel=el('section',undefined,'panel plot-category-view');panel.append(el('h2','Plot background'));
 const body=el('div',undefined,'panel-inner'),form=el('form',undefined,'plot-form');panel.append(body);body.append(form);wrap.append(panel);main.replaceChildren(wrap);
 if(settings?.coverImageId){const preview=el('div',undefined,'plot-cover-preview');preview.append(plotPrivateImage(settings.coverImageId,'plot-preview-image'));form.append(preview)}
 const file=plotImageInput(form,'Background image (up to 5 MB)');
 const status=plotStatus();status.hidden=true;const bar=flexBar();let pending=null,saving=false;
 const save=el('button','Save background','action');save.type='submit';const reset=plotButton('Restore default background',()=>void change(true));reset.disabled=!settings?.coverImageId;bar.append(save,reset,plotButton('Cancel',()=>show('plot')));form.append(el('p','The background is shared with your friend. The original uploaded image is kept in private storage.'),status,bar);
 async function change(clear){
  if(saving||!alive(view,user))return;
  const chosen=file.files?.[0];status.hidden=false;
  if(!clear&&!validPlotImage(chosen)){status.textContent='Choose a valid image up to 5 MB.';return}
  saving=true;save.disabled=true;reset.disabled=true;status.textContent='Saving…';
  try{
   if(settings)await checkPlotRow(settings);if(!alive(view,user))return;
   let id=null;if(!clear){if(!pending||pending.file!==chosen)pending={file:chosen,id:crypto.randomUUID()};id=await uploadPlotImage(chosen,pending.id)}
   if(!alive(view,user))return;
   if(settings){await checkPlotRow(settings);if(!alive(view,user))return;await request(plotRow(plotSettingsId),'PATCH',{data:{coverImageId:id}})}
   else{await request(plotPath,'POST',{rowId:plotSettingsId,data:{name:'Plot appearance settings',coverImageId:id,position:0,isArchived:true},permissions:[]})}
   if(alive(view,user))show('plot')
  }catch(e){if(alive(view,user))status.textContent=plotError(e)}
  finally{saving=false;save.disabled=false;reset.disabled=!settings?.coverImageId}
 }
 form.addEventListener('submit',e=>{e.preventDefault();void change(false)})
}
async function togglePlotArchive(row,view,user,status,button){
 if(!alive(view,user)||button.disabled)return;
 button.disabled=true;status.textContent='Saving…';status.hidden=false;
 try{await checkPlotRow(row);if(!alive(view,user))return;await request(plotRow(row.$id),'PATCH',{data:{isArchived:row.isArchived!==true}});if(alive(view,user))show('plot')}
 catch(e){if(alive(view,user))status.textContent=plotError(e)}
 finally{button.disabled=false}
}
async function renderPlotHub(route){
 if(!authorized)return;const view=viewVersion,user=authorized.$id,wrap=plotWrap(),heading=plotHeader(wrap,route.startsWith('plot/')),status=plotStatus('Loading shared categories…');wrap.append(status);main.replaceChildren(wrap);
 try{
  const rows=await loadPlotRows(view,user);if(!rows||!alive(view,user))return;
  const settings=rows.find(r=>r.$id===plotSettingsId);const categories=rows.filter(r=>r.$id!==plotSettingsId).map(r=>({...r,name:r.$id==='mainstory'&&r.name==='Main Story'?'Story':r.$id==='worldbuilding'&&r.name==='Worldbuilding'?'World':r.name})).sort(plotSort);plotBackground(wrap,settings);status.remove();
  const cat=route.startsWith('plot/')?categories.find(c=>c.$id===route.slice(5)):null;
  if(route==='plot/mainstory'){renderStoryLanding(wrap,categories,view,user);return}
  if(route==='plot/mainstory/main'||route==='plot/subplots'){await renderStoryBoard(wrap,route==='plot/subplots'?'subplots':'mainstory',view,user);return}
  if(cat){
   const panel=el('section',undefined,'panel plot-category-view'),title=el('h2');title.append(plotIcon(cat.icon),el('span',cat.name));panel.append(title);
   const body=el('div',undefined,'panel-inner'),bar=flexBar(),state=plotStatus();state.hidden=true;
   bar.append(plotButton('Edit category',()=>plotEditor(cat,categories,settings)));
   const archive=plotButton(cat.isArchived?'Restore category':'Archive category',()=>void togglePlotArchive(cat,view,user,state,archive));bar.append(archive);body.append(bar,state,el('p',cat.description??''),el('p','Plot entries are not connected yet.','notice'));if(cat.$id==='mainstory'){const subplot=categories.find(c=>c.$id==='subplots');if(subplot){const link=el('a',subplot.name,'action');link.href='#plot/subplots';body.append(link)}}panel.append(body);wrap.append(panel);return
  }
  const controls=flexBar();controls.className='plot-toolbar';controls.append(plotButton('Customize background',()=>plotBackgroundEditor(settings)));wrap.append(controls);
  const grid=el('div',undefined,'plot-grid');
  const order=['mainstory','worldbuilding','timeline','ideas','archive'];const overview=categories.filter(r=>!r.isArchived&&r.$id!=='subplots').sort((a,b)=>(order.includes(a.$id)?order.indexOf(a.$id):4)-(order.includes(b.$id)?order.indexOf(b.$id):4)||Number(a.$id==='archive')-Number(b.$id==='archive')||plotSort(a,b));
  for(const c of overview){
   const item=el('div',undefined,'plot-card-wrap'),card=el('a',undefined,'plot-card');card.href='#plot/'+encodeURIComponent(c.$id);item.dataset.plotCategory=c.$id;
   const top=el('div',undefined,'plot-card-title');top.append(plotIcon(c.icon),el('span',c.name));
   const desc=el('div',undefined,'plot-card-body');if(c.$id!=='archive')desc.append(el('strong',c.description??''));const count=el('small',c.$id==='mainstory'?'— entries':'0 entries');desc.append(count);
   if(c.$id==='mainstory')void listStoryEntries().then(rows=>{if(alive(view,user))count.textContent=storyCount(rows.filter(r=>storyGroups.includes(r.categoryId)).length)}).catch(()=>{});
   plotCover(card,c);card.append(top,desc);const edit=plotButton('Edit',()=>plotEditor(c,categories,settings));edit.className='plot-edit';edit.setAttribute('aria-label','Edit '+c.name);item.append(card,edit);grid.append(item)
  }
  wrap.append(grid);
  
  const archived=categories.filter(r=>r.isArchived);
  if(archived.length){const details=el('details',undefined,'plot-archived');details.append(el('summary','Archived categories ('+archived.length+')'));for(const c of archived){const line=el('div',undefined,'plot-archived-row'),link=el('a',c.name);link.href='#plot/'+encodeURIComponent(c.$id);line.append(link,plotButton('Edit',()=>plotEditor(c,categories,settings)));const restore=plotButton('Restore',()=>void togglePlotArchive(c,view,user,status,restore));line.append(restore);details.append(line)}status.hidden=true;wrap.append(details,status)}
  wrap.append(el('p','Categories and appearance are shared. Story plotlines have their own workspace; other categories and discussions are pending.','plot-note'));
 }catch(e){if(alive(view,user))status.textContent=plotError(e)}
}
const plotStyles=document.createElement('style');
plotStyles.textContent=
'.plot-workspace{max-width:1240px;margin:40px auto;padding:18px;display:grid;gap:14px;background:radial-gradient(ellipse at 88% 12%,#08799a 0,transparent 58%),repeating-linear-gradient(132deg,transparent 0 54px,#73e9f12b 55px 57px,transparent 58px 86px),linear-gradient(125deg,#0a657e,#1789a1 45%,#164a72);border:1px solid #8bdbea;box-shadow:0 5px 0 #286c8629}.plot-heading{background:var(--panel);border:1px solid #6fc8da;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:15px 20px}.plot-heading h1{color:white;font:clamp(32px,4vw,48px) var(--heading);margin:0}.plot-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.plot-card{min-height:155px;background:var(--panel);border:1px solid #8cd4df;display:flex;flex-direction:column;position:relative;overflow:hidden;isolation:isolate;transition:transform .15s,border-color .15s}.plot-card:hover{border-color:white;transform:translateY(-2px)}.plot-card-title{background:#90c1ceeb;color:var(--ink);display:flex;align-items:center;gap:10px;padding:12px 16px;font:clamp(25px,2.5vw,34px) var(--heading);position:relative;z-index:2}.plot-icon{width:25px;height:25px;flex:none;display:inline-flex;align-items:center;vertical-align:middle;margin-right:3px}.plot-icon svg{width:100%;height:100%}.plot-card-body{padding:18px 16px;display:grid;gap:5px;position:relative;z-index:2;color:white;max-width:72%;line-height:1.4;text-shadow:0 1px 3px #18465a}.plot-card-body strong{font-weight:500;font-size:17px}.plot-card-body small{color:var(--light);font-size:14px}.plot-decoration{position:absolute;z-index:1;right:0;top:0;bottom:0;width:57%;overflow:hidden;pointer-events:none;mask-image:linear-gradient(to right,transparent,#000 55%);background:linear-gradient(135deg,#53b5df,#123958)}.plot-decoration.city i{position:absolute;background:repeating-linear-gradient(0deg,#70c8ed77 0 2px,transparent 2px 7px),repeating-linear-gradient(90deg,#184b72 0 5px,#32658f 5px 9px);border:1px solid #c4eaff33}.plot-decoration.screens{background:linear-gradient(135deg,#225a80,#04182c)}.plot-decoration.screens i{position:absolute;width:29%;height:28%;background:repeating-linear-gradient(0deg,#1ca1ee77 0 2px,transparent 3px 7px),#063e87;border:3px solid #102943;box-shadow:0 0 8px #50bfff88}.plot-decoration.stars{background:repeating-linear-gradient(145deg,#051a38 0 23px,#12668e 24px 35px,#123453 36px 54px)}.plot-decoration.stars span{position:absolute;color:#b7efff}.plot-card:has(.plot-decoration) .plot-card-title{background:linear-gradient(90deg,#90c1ce 0%,#90c1ce 47%,#90c1ce00 96%)}.plot-add{width:100%;border:1px solid #8cd4df;background:var(--panel);color:white;font:26px var(--heading);padding:15px}.plot-add:hover{background:#347c90}.plot-note{color:#effbff;margin:0;font-size:13px;text-shadow:0 1px 3px #133445}.plot-category-view h2{display:flex;align-items:center;gap:8px}.plot-category-view p,.plot-category-view h3{color:white}.plot-heading .action{font-size:20px}@media(max-width:650px){.plot-workspace{margin:20px 10px;padding:10px}.plot-grid{grid-template-columns:1fr}.plot-card{min-height:140px}.plot-heading{padding:12px}.plot-card-title{font-size:28px}.plot-heading .action{font-size:18px}}@media(prefers-reduced-motion:reduce){.plot-card{transition:none}.plot-card:hover{transform:none}}';
plotStyles.textContent += '.plot-workspace{position:relative;isolation:isolate}.plot-workspace>*:not(.plot-wallpaper){position:relative;z-index:1;min-width:0}.plot-wallpaper{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;opacity:.65}.plot-toolbar{display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end}.plot-toolbar .action,.plot-edit{font-size:20px}.plot-card-wrap{position:relative;min-width:0}.plot-card{height:100%}.plot-card-title{padding-right:66px;overflow-wrap:anywhere}.plot-card-body{overflow-wrap:anywhere}.plot-edit{position:absolute;top:9px;right:9px;z-index:3;background:#b9f1ff;color:#173d49;border:1px solid #4397ac;padding:5px 10px;font-family:var(--heading)}.plot-decoration.custom-cover{background:none}.plot-form{display:grid;gap:14px;max-width:850px}.plot-field{display:grid;gap:6px;color:white;font:24px var(--heading)}.plot-field input,.plot-field textarea,.plot-field select{font:16px var(--body);padding:10px;width:100%;min-width:0;border:2px solid #90c1ce;background:white;color:#173d49}.plot-field textarea{resize:vertical}.plot-field input[type=file]{background:transparent;color:white}.plot-check{color:white;display:flex;align-items:center;gap:8px}.plot-cover-preview{width:min(380px,100%);aspect-ratio:2;position:relative;overflow:hidden;background:#90c1ce}.plot-preview-image{position:absolute;inset:0}.plot-archived{background:var(--panel);color:white;padding:14px}.plot-archived summary{cursor:pointer;font:24px var(--heading)}.plot-archived-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 0;border-top:1px solid #90c1ce}.plot-archived-row a{flex:1;overflow-wrap:anywhere}.plot-archived-row .action{font-size:20px}.plot-heading{flex-wrap:wrap}.plot-custom-background .plot-card{background:#4397aceb}';document.head.append(plotStyles);
const showcaseStyles=document.createElement('style');
showcaseStyles.textContent='.character-showcase{max-width:1700px;margin:0 auto;padding:16px clamp(20px,5vw,90px) 32px;display:grid;gap:14px}.showcase-tools{display:flex;justify-content:flex-end;align-items:center;gap:14px;flex-wrap:wrap}.showcase-tools input,.showcase-tools select{font:20px var(--heading);background:var(--light);color:var(--ink);border:1px solid var(--head);padding:7px 10px;max-width:100%}.showcase-tools input{width:min(260px,100%)}.showcase-tools label{font:22px var(--heading);display:flex;align-items:center;gap:8px}.showcase-status{font-size:13px;margin:0;color:var(--ink);text-align:left}.showcase-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(20px,4.2vw,82px);align-items:start;padding:4px 0 0;min-height:0}.showcase-card{position:relative;background:var(--panel);border:6px solid var(--panel);outline:2px solid var(--light);outline-offset:-9px;display:flex;flex-direction:column;width:100%;aspect-ratio:0.65;max-width:340px;min-width:0;padding:10px 12px 15px;color:var(--light);text-align:center;transition:transform .15s,box-shadow .15s;justify-self:center;overflow:hidden}.showcase-card:hover{transform:translateY(-3px);box-shadow:0 5px 0 #173d4933}.showcase-card:focus-visible{outline:3px solid white;outline-offset:3px}.showcase-name{font:clamp(22px,2.7vw,43px) var(--heading);text-transform:uppercase;letter-spacing:.07em;display:block;overflow-wrap:anywhere;line-height:1.08;max-height:3.3em;overflow:hidden;flex:none;padding:3px 0 7px}.showcase-figure{display:grid;place-items:center;position:relative;overflow:hidden;min-height:0;min-width:0;color:var(--light);flex:1;width:100%}.showcase-figure svg{width:100%;height:100%;max-height:100%;max-width:83%;opacity:.9}.showcase-figure.has-art svg{visibility:hidden}.showcase-bottom{display:grid;grid-template-columns:1fr auto 1fr;align-items:start;gap:12px}.showcase-paging{grid-column:2;display:grid;grid-template-columns:repeat(2,auto);gap:10px;justify-items:center;align-items:center}.showcase-arrow{border:0;border-radius:50%;background:white;color:var(--panel);font:700 40px/1 var(--heading);width:60px;height:60px;display:grid;place-items:center}.showcase-arrow:disabled{color:#7f9ca5;cursor:default;opacity:.85}.showcase-page{grid-column:1/-1;font-size:13px;color:var(--ink)}.showcase-actions{grid-column:3;display:flex;justify-content:flex-end;flex-wrap:wrap;gap:10px}.showcase-actions .action{border:1px solid #6da3b0}.profile-image-grid{display:grid;grid-template-columns:1fr 1fr;align-items:start;gap:24px}.profile-image-controls{min-width:0}.profile-image-controls .showcase-figure{width:min(240px,100%);aspect-ratio:.65;background:#387f92}.profile-image-controls h3{margin:0;font-size:26px}.profile-image-controls input{width:100%}.profile-image-controls .action{font-size:20px}@media(max-width:950px){.showcase-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}.showcase-name{font-size:clamp(22px,4vw,38px)}.showcase-bottom{grid-template-columns:1fr;justify-items:center}.showcase-paging,.showcase-actions{grid-column:1;justify-content:center}}@media(max-width:570px){.character-showcase{padding:15px;gap:12px}.showcase-grid{gap:12px}.showcase-card{padding:8px;aspect-ratio:.60}.showcase-name{font-size:23px}.showcase-tools{justify-content:flex-start}.showcase-tools input{width:100%}.profile-image-grid{grid-template-columns:1fr}.showcase-arrow{width:48px;height:48px;font-size:32px}}@media(prefers-reduced-motion:reduce){.showcase-card{transition:none}.showcase-card:hover{transform:none}}';
showcaseStyles.textContent += '.profile-view{display:grid;gap:24px}.profile-toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.profile-actions{display:flex;gap:10px;flex-wrap:wrap}.profile-toolbar .action{font-size:21px}.profile-identity{display:flex;align-items:center;gap:22px;border-bottom:1px solid var(--head);padding:0 0 22px}.profile-identity .profile-face{width:112px!important;flex:none;border:2px solid var(--light)}.profile-name-block{min-width:0}.profile-name-block h1{font:clamp(34px,5vw,58px)/1.05 var(--heading);color:var(--light);margin:0;overflow-wrap:anywhere}.profile-name-block .profile-nickname{margin:5px 0;color:white;font-size:20px}.profile-category{display:inline-block;margin-top:9px;padding:4px 10px;background:var(--head);color:var(--ink);overflow-wrap:anywhere;max-width:100%}.profile-reading-layout{display:grid;grid-template-columns:minmax(0,1fr);gap:24px;align-items:start}.profile-reading-layout.with-art{grid-template-columns:minmax(0, .9fr) minmax(0,1.5fr)}.profile-reading-layout.art-only{grid-template-columns:minmax(0,420px);justify-content:center}.profile-illustration{padding:10px;background:#347c90;border:1px solid var(--head)}.profile-illustration .showcase-figure{aspect-ratio:.65;max-height:650px}.profile-details{display:grid;gap:15px;min-width:0}.profile-facts{display:flex;flex-wrap:wrap;gap:12px}.profile-fact{flex:1;min-width:100px;background:#347c90;padding:12px 15px;display:grid;gap:4px;overflow-wrap:anywhere}.profile-fact span{font:21px var(--heading);color:var(--light)}.profile-fact strong{font-weight:400;color:white}.section .profile-info-card{background:#347c90;border:1px solid #90c1ce55;min-width:0}.section .profile-info-card h2{font:26px var(--heading);padding:9px 14px;background:var(--head)}.section .profile-info-card p{margin:0;padding:15px;white-space:pre-wrap;overflow-wrap:anywhere;max-width:none}.profile-danger{border-top:1px solid var(--head);margin-top:24px;padding-top:16px}.profile-delete{background:#d8b0b0;color:#49262a}.profile-image-grid .profile-image-controls{padding:16px;background:#347c90;border:1px solid var(--head);margin:0!important}.profile-image-grid{margin:18px 0}.profile-image-grid .profile-image-controls p{margin:0}.profile-image-grid .profile-image-controls .notice{font-size:14px}@media(max-width:700px){.profile-reading-layout.with-art{grid-template-columns:1fr}.profile-illustration{width:min(360px,100%);justify-self:center}.profile-identity{gap:12px}.profile-identity .profile-face{width:82px!important}.profile-toolbar .action{font-size:19px;padding:8px 12px}}';showcaseStyles.textContent += '.profile-toolbar .action{font-size:17px;padding:6px 14px}.profile-identity{gap:22px;padding-bottom:18px;align-items:center}.profile-identity .profile-face{width:170px!important}.profile-name-block h1{font-size:clamp(45px,6vw,74px)}.profile-name-block .profile-nickname{font-size:21px;margin:8px 0}.profile-category{font-size:16px;padding:5px 10px}.profile-turnaround{min-width:0;display:grid;gap:5px;align-content:start}.profile-turnaround .profile-illustration{width:100%;padding:6px}.turnaround-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;padding:0 6%;align-items:center}.turnaround-button{border:1px solid var(--head);background:var(--light);color:var(--ink);padding:5px 4px;font:21px var(--heading);min-width:0}.turnaround-button:not(:disabled):hover{background:white}.turnaround-button:disabled{background:#71a3ad;color:#375862;cursor:default;opacity:.65}.turnaround-button.selected:disabled{background:#90c1ce;color:#375862;opacity:1;border-color:#b9f1ff}.profile-image-grid .profile-image-controls{align-self:start}.profile-image-grid .profile-image-controls .showcase-figure{max-height:350px}@media(max-width:700px){.profile-identity .profile-face{width:112px!important}.profile-name-block h1{font-size:clamp(36px,8vw,52px)}.profile-toolbar .action{font-size:16px;padding:6px 10px}.profile-turnaround{width:min(360px,100%);justify-self:center}.turnaround-button{font-size:19px}}';document.head.append(showcaseStyles);
const neonTheme=document.createElement('style');
neonTheme.textContent="\n/* PARADOX — neon creative workspace, based on creator's dark mock-up */\n:root{\n color-scheme:dark;--bg:#181719;--panel:#25292b;--head:#55595b;--sub:#403562;\n --light:#43e9f2;--white:#f6f4fa;--dark:#46575e;--ink:#e7edf2;\n --cyan:#29e8f1;--pink:#ff45d9;--violet:#463566;--muted:#b7c5d0;\n --line:#56828c;--surface:#242a30;--surface-deep:#1d2127;\n --gradient:linear-gradient(180deg,#b5f7ff 5%,#8ecddd 36%,#d5a4ec 66%,#f44acb 100%);\n}\nhtml{background:#181719}\nbody{position:relative;isolation:isolate;min-height:100vh;color:var(--ink);background:linear-gradient(180deg,#181818 0%,#191819 42%,#261825 69%,#4a1b40 100%);background-attachment:fixed}\nbody::before{content:\"\";position:fixed;inset:0;z-index:-2;pointer-events:none;background:radial-gradient(ellipse at 48% 108%,#a72b8750,transparent 53%)}\nbody::after{content:\"\";position:fixed;z-index:-1;pointer-events:none;left:-45%;right:-45%;height:70vh;bottom:-19vh;transform:perspective(520px) rotateX(56deg);transform-origin:center bottom;background:repeating-linear-gradient(90deg,transparent 0 145px,#41cbdf25 146px 148px,transparent 149px 150px),repeating-linear-gradient(0deg,transparent 0 84px,#eeb1eb30 85px 87px,transparent 88px 90px);mask-image:linear-gradient(to top,#000 8%,#000a 55%,transparent 100%);opacity:.8}\nbutton:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:2px solid var(--cyan);outline-offset:3px}\n.top{background:#25292b;border-bottom:1px solid #49626955;box-shadow:0 5px 20px #0002}\n.logo{color:#29e8f1;background:linear-gradient(180deg,#42f3ff 0%,#29cfe7 32%,#9165d7 63%,#ff36cf 92%);background-clip:text;-webkit-background-clip:text;-webkit-text-fill-color:transparent;-webkit-text-stroke:.65px #53e7f3;filter:drop-shadow(0 0 5px #29e8f135)}\n.nav a{color:var(--cyan);text-shadow:0 0 7px #29e8f155}\n.nav a:nth-child(odd){color:var(--pink);text-shadow:0 0 7px #ff45d955}\n.nav a:hover,.nav a[aria-current=page]{color:#fff;border-color:currentColor;text-shadow:0 0 8px var(--cyan)}\n.nav a:nth-child(odd):hover,.nav a:nth-child(odd)[aria-current=page]{color:#ffc4f4;text-shadow:0 0 8px var(--pink)}\n.iconbtn{color:var(--cyan);filter:drop-shadow(0 0 4px #29e8f140)}\n.avatar{background:#fff;color:#e916c9;filter:none}\n.avatar svg{width:58%;height:58%;fill:currentColor;stroke-width:1.3}\n.menu{background:#26252f;border-color:#665780;box-shadow:0 10px 30px #0008}\n.menu button{color:#e9e9f5}.menu button:hover{background:#403562;color:var(--cyan)}.menu hr{border-color:#68577d}\n.panel{background:#25292be6;border:1px solid #80969a16;box-shadow:0 8px 24px #0002}\n.panel h2,dialog h2{background:#55595b;color:#dceef6;text-shadow:0 0 8px #b5e8ff22}\n.layout>.panel h2 a{display:inline-block;background:var(--gradient);background-clip:text;-webkit-background-clip:text;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(0 0 5px #d88ee340)}\n.layout .left .panel{background:#294955d9}\n.layout .left .panel h2{background:#403562;color:var(--cyan);text-shadow:0 0 8px #29e8f14d}\n.layout .left .panel:nth-child(2) h2,.layout .left .panel:nth-child(2) h2 a{color:var(--pink);text-shadow:0 0 8px #ff45d94d}\n.empty{color:#e5e8ef}.empty small{color:#b2d1df}\n.skeleton span{background:#21838b}.skeleton i{background:#50636b}\n.portrait{color:#f57ddf!important}.portrait:nth-child(even){color:#54e5eb!important}\n.portrait svg{background:#90c1ce}.portrait i{background:#485960}\n.tile{background:#fff}\n.gallery-icon{color:#647e87;opacity:.6}\n.status{color:#bfc3d2;text-shadow:0 1px 3px #000}\n.section h3{color:var(--cyan);text-shadow:0 0 7px #29e8f129}\n.section p{color:#eef0f6}\n.section .panel h2{background:linear-gradient(110deg,#433661,#333840);color:#c7f8ff;text-shadow:0 0 9px #36dce73d}\n.action,.plot-edit,.plot-add,.turnaround-button{background:#243c46;color:var(--cyan);border:1px solid #4b8d97;box-shadow:0 0 6px #29e8f10c}\n.action:hover,.plot-edit:hover,.plot-add:hover,.turnaround-button:not(:disabled):hover{background:#354f60;color:#fff;border-color:var(--cyan);box-shadow:0 0 10px #29e8f12a}\nbutton:disabled{cursor:default}\n.notice{background:#3e345966;border-left-color:#be82de;color:#f0eaf7}\ndialog{background:#26252f;border-color:#746190;box-shadow:0 15px 50px #000a}\ndialog::backdrop{background:#0d0a15b5}\ndialog h2{background:#403562;color:#f1c6fa}\n.auth-gate .connection-status{color:#b8d5de}\n.auth-gate input,.section input:not([type=file]):not([type=checkbox]),.section textarea,.section select,.plot-field input:not([type=file]),.plot-field textarea,.plot-field select,.showcase-tools input,.showcase-tools select{\n background:#1b2128!important;color:#f4f1f8!important;border:1px solid #596f80!important;\n}\ninput::placeholder,textarea::placeholder{color:#aab7c5;opacity:1}\ninput[type=file]{color:#dceaf2!important;accent-color:var(--cyan)}\ninput[type=file]::file-selector-button{background:#263f4a;color:var(--cyan);border:1px solid #5b929e;padding:7px 10px;cursor:pointer;font:inherit}\ninput[type=checkbox]{accent-color:var(--cyan)}\n.plot-workspace{background:radial-gradient(ellipse at 90% 0%,#254b603d,transparent 60%),linear-gradient(135deg,#21252ded,#2f233be8);border:1px solid #6b648754;box-shadow:0 8px 30px #0003}\n.plot-heading{background:#403562e8;border-color:#7b679777}\n.plot-heading h1{color:var(--pink);text-shadow:0 0 10px #ff45d93d}\n.plot-card,.plot-custom-background .plot-card{background:#27343de8;border-color:#5f81916b}\n.plot-card:hover{border-color:var(--cyan);box-shadow:0 0 13px #29e8f124}\n.plot-card-title{background:#403562ed;color:var(--cyan);text-shadow:0 0 6px #29e8f12b}\n.plot-card-wrap:nth-child(even) .plot-card-title{color:#ff8ee8}\n.plot-card:has(.plot-decoration) .plot-card-title{background:linear-gradient(90deg,#403562 0%,#403562ef 47%,#40356200 100%)}\n.plot-card-body{color:#f1f3f8;text-shadow:0 1px 3px #000;max-width:78%}\n.plot-card-body small{color:#b5e7f1}\n.plot-wallpaper{opacity:.55}\n.plot-edit{background:#263741e8;color:var(--cyan);border-color:#69929e;font-size:19px}\n.plot-add{background:#34304be8;color:#f2b1e9;border-color:#77608a}\n.plot-note{color:#d1cbe0}\n.plot-cover-preview{background:#27343d}\n.plot-archived{background:#292935e8}\n.plot-archived-row{border-color:#665780}\n.plot-category-view{background:#242a30ed}\n.plot-category-view h2{background:#403562;color:var(--cyan);text-shadow:0 0 7px #29e8f12b}\n.showcase-tools label,.showcase-status,.showcase-page{color:#c4d9e4}\n.showcase-card{background:linear-gradient(155deg,#30334a,#243640 55%,#30253b);border-color:#2c3440;outline-color:#62c4d3}\n.showcase-card:nth-child(even){outline-color:#c57cb7}\n.showcase-card:hover{box-shadow:0 0 18px #29e8f133}\n.showcase-name{color:var(--cyan);text-shadow:0 0 9px #29e8f14d}\n.showcase-card:nth-child(even) .showcase-name{color:#ff8ee8;text-shadow:0 0 9px #ff45d940}\n.showcase-figure{color:#75c9d4}\n.showcase-arrow{background:#2e3c49;color:var(--cyan);border:1px solid #6d9fae}\n.showcase-arrow:disabled{color:#8d97a7;background:#282a31;border-color:#555b68;opacity:.8}\n.showcase-actions .action{border-color:#5b8594}\n.profile-identity{border-color:#77678d}\n.profile-identity .profile-face{border-color:#75e4ef;box-shadow:0 0 10px #29e8f129}\n.profile-name-block h1{color:var(--cyan);text-shadow:0 0 12px #29e8f14d}\n.profile-name-block .profile-nickname{color:#f4c7e9}\n.profile-category{background:#403562;color:#e9c4f7;border:1px solid #74618b}\n.profile-illustration,.profile-image-grid .profile-image-controls,.profile-image-controls .showcase-figure{background:#24343de6;border-color:#658391}\n.profile-fact,.section .profile-info-card{background:#28323c;border-color:#566a7d}\n.profile-fact span{color:#92e7ef}\n.section .profile-info-card h2{background:#403562;color:#d6d7ff;text-shadow:none}\n.profile-delete{background:#542e42;color:#ffb9cf;border-color:#9b536d}\n.profile-delete:hover{background:#72364e;color:white;border-color:#ff9dbb}\n.turnaround-button:disabled{background:#282d35;color:#8a9aab;border-color:#56606c;opacity:.65}\n.turnaround-button.selected:disabled{background:#575267;color:#e1d7ef;border-color:#8a7b9d;opacity:1}\n.profile-danger{border-color:#665780}\n@media(max-width:570px){body::after{height:55vh;bottom:-12vh}.nav a{font-size:22px}.logo{-webkit-text-stroke:.4px #53e7f3}}\n@media(forced-colors:active){.logo,.layout>.panel h2 a{background:none;-webkit-text-fill-color:currentColor;-webkit-text-stroke:0;filter:none}.logo{color:LinkText}body::before,body::after{display:none}}\n";
neonTheme.textContent += ".profile-turnaround .profile-illustration{background:transparent;border:0;box-shadow:none}.profile-turnaround .profile-illustration .showcase-figure{background:transparent;border:0;box-shadow:none}";
neonTheme.textContent += "\n.profile-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;align-items:center}.profile-tags:empty{display:none}\n.tag-chip{--tag-color:#29e8f1;display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:100%;padding:5px 10px;border:1px solid var(--tag-color);color:#f4f3fa;background:#262d37;border-radius:4px;font:17px var(--heading);overflow-wrap:anywhere;text-align:left;line-height:1.2}\n.tag-chip::before{content:\"\";width:8px;height:8px;border-radius:50%;background:var(--tag-color);flex:none;box-shadow:0 0 5px var(--tag-color)}\n.tag-chip small{font:11px var(--body);color:#c8c5d3}.tag-chip.tag-archived{border-style:dashed}.tag-chip.tag-archived::before{opacity:.6}\nbutton.tag-chip{opacity:.85}button.tag-chip:hover:not(:disabled){opacity:1;background:#414354}\nbutton.tag-chip.tag-selected{opacity:1;background:color-mix(in srgb,var(--tag-color) 20%,#252a32);box-shadow:inset 0 0 0 1px var(--tag-color)}\nbutton.tag-chip.tag-selected::before{content:\"✓\";width:auto;height:auto;background:none;color:var(--tag-color);box-shadow:none;font-weight:bold}\nbutton.tag-chip:disabled{opacity:.5;cursor:default}.tag-legacy{color:#d6c2e3;font-size:13px;border:1px dashed #837193;padding:5px 8px;border-radius:3px}\n.tag-picker{border:1px solid #665780;padding:14px;margin:0;min-width:0}.tag-picker legend{padding:0 8px;color:var(--cyan);font:24px var(--heading)}.tag-options{display:flex;flex-wrap:wrap;gap:8px;align-items:center}\n.tag-helper,.section p.tag-helper{font-size:13px;color:#c3c7d5;margin:6px 0 10px}.tag-legacy-box{margin-top:14px;border-top:1px solid #665780;padding-top:10px}.tag-legacy-box p{margin:0 0 7px}.tag-legacy-box label{font-size:14px;color:#d8d2e5}\n.showcase-tag-filters{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:flex-end}.showcase-tag-filters:empty{display:none}.tag-filter-label{font:19px var(--heading);color:#c5d9e3}.showcase-tag-filters select{font:17px var(--heading);padding:6px;background:#242a30;border:1px solid #596f80;color:#f1edf9}\n.tag-manager-group{margin-top:22px;display:grid;gap:8px}.tag-manager-group h3{margin:0 0 5px}.tag-manager-row{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:#28323c;border:1px solid #566a7d;padding:12px}.tag-manager-row .tag-helper{flex:1;margin:0;min-width:100px}.tag-manager-actions{display:flex;gap:8px;flex-wrap:wrap}.tag-manager .action{font-size:19px;padding:7px 13px}.tag-editor{display:grid;gap:15px;max-width:650px}.tag-editor input[type=color]{max-width:90px;height:45px;padding:3px!important;cursor:pointer}.tag-editor .plot-field{min-width:0}\n@media(max-width:570px){.showcase-tag-filters{justify-content:flex-start}.tag-manager-row{gap:8px}.tag-chip{font-size:16px}}\n";
neonTheme.textContent += "\n/* Translucent content panels; keep heading bars and artwork opaque. */\n.layout>.panel{background:rgba(48,49,56,.48)}\n.layout .left>.panel{background:rgba(52,104,121,.46)}\n.layout .panel-inner,.layout .media{background:transparent}\n.plot-workspace{background:linear-gradient(135deg,rgba(36,45,58,.28),rgba(67,44,79,.24));box-shadow:none}\n.plot-card,.plot-custom-background .plot-card{background:rgba(43,60,72,.48)}\n.plot-category-view,.plot-archived{background:rgba(43,49,61,.54)}\n#main[data-section=\"gallery\"] .section>.panel,#main[data-section=\"comic\"] .section>.panel{background:rgba(48,49,56,.48)}\n#main[data-section=\"gallery\"] .panel-inner,#main[data-section=\"comic\"] .panel-inner{background:transparent}\n";
document.head.append(neonTheme);
document.querySelector('meta[name="color-scheme"]').content='dark';

const customThemeDefaults={primary:'#FFD18A',secondary:'#C8A8FF',background:'#432D65',panel:'#414255'};
let appearanceSaving=false;
function themeHex(value,fallback){return typeof value==='string'&&/^#[a-f0-9]{6}$/i.test(value)?value:fallback}
function readAppearance(value){
 const v=value&&typeof value==='object'?value:{};
 return {mode:v.mode==='custom'?'custom':'default',...Object.fromEntries(Object.entries(customThemeDefaults).map(([k,d])=>[k,themeHex(v[k],d)]))}
}
function applyPersonalTheme(value){
 const theme=readAppearance(value),root=document.documentElement;
 root.dataset.paradoxTheme=theme.mode;
 for(const k of Object.keys(customThemeDefaults))root.style.setProperty('--personal-'+k,theme[k])
}
function renderSettings(){
 if(!authorized)return;const user=authorized.$id,view=viewVersion,body=characterShell('Settings');
 body.classList.add('settings-page');
 const current=readAppearance(authorized.prefs?.paradoxAppearance);
 const accountCard=el('section',undefined,'settings-card');accountCard.append(el('h3','Profile settings'),action('Change profile picture',()=>{location.hash='settings/profile'}));body.append(accountCard);
 const personal=el('section',undefined,'settings-card');personal.append(el('h3','Personal appearance'),el('p','Choose your own color scheme. This preference belongs to your account, not the shared project.'));
 const form=el('form',undefined,'settings-form'),choices=el('div',undefined,'settings-theme-choices');
 let mode=current.mode;const radios=[];
 for(const [key,title,description,colors] of [
 ['default','Paradox Neon','Original cyan and magenta theme.',['#29e8f1','#ff45d9','#4a1b40','#25292b']],
 ['custom','Personal palette','Make the dark theme your own.',[current.primary,current.secondary,current.background,current.panel]]
 ]){
  const label=el('label',undefined,'settings-theme-option'),radio=el('input');radio.type='radio';radio.name='appearance';radio.value=key;radio.checked=mode===key;
  const textBox=el('div');textBox.append(el('strong',title),el('small',description));
  const swatches=el('div',undefined,'settings-swatches');
  for(const color of colors){const sw=el('span');sw.style.backgroundColor=color;swatches.append(sw)}
  label.append(radio,textBox,swatches);choices.append(label);radios.push(radio);
  radio.addEventListener('change',()=>{mode=radio.value;drawPreview()})
 }
 form.append(choices);
 const palette=el('div',undefined,'settings-palette'),inputs={};
 for(const [key,labelText] of [['primary','Primary accent'],['secondary','Secondary accent'],['background','Background glow'],['panel','Panel tint']]){
  const label=el('label',labelText),input=el('input');input.type='color';input.value=current[key];label.append(input);palette.append(label);inputs[key]=input;
  input.addEventListener('input',()=>{mode='custom';radios.forEach(r=>r.checked=r.value===mode);drawPreview()})
 }
 form.append(palette);
 const preview=el('div',undefined,'settings-preview'),navPreview=el('div',undefined,'settings-preview-nav'),title=el('strong','Paradox'),links=el('span','Plot  ·  Characters  ·  Gallery');
 navPreview.append(title,links);const previewPanel=el('div',undefined,'settings-preview-panel'),previewHead=el('strong','Your creative workspace'),previewBody=el('p','A little preview of your personal theme.');previewPanel.append(previewHead,previewBody);preview.append(navPreview,previewPanel);form.append(preview);
 function selected(){return {mode,...Object.fromEntries(Object.entries(inputs).map(([k,input])=>[k,input.value]))}}
 function drawPreview(){
  const p=mode==='default'?{primary:'#29e8f1',secondary:'#ff45d9',background:'#4a1b40',panel:'#25292b'}:selected();
  preview.style.setProperty('--preview-primary',p.primary);preview.style.setProperty('--preview-secondary',p.secondary);preview.style.setProperty('--preview-bg',p.background);preview.style.setProperty('--preview-panel',p.panel);
  choices.lastElementChild.querySelectorAll('.settings-swatches span').forEach((sw,i)=>sw.style.backgroundColor=Object.values(selected()).slice(1)[i]);
 }
 drawPreview();
 const note=el('p','Both themes keep the same layout, artwork and shared content. Custom accent colors are softened toward white for readability.','tag-helper');form.append(note);
 const status=el('p','','notice');status.hidden=true;status.setAttribute('role','status');
 const bar=flexBar(),save=el('button','Save appearance','action');save.type='submit';const reset=action('Restore default colors',()=>{mode='default';radios.forEach(r=>r.checked=r.value===mode);for(const [k,d] of Object.entries(customThemeDefaults))inputs[k].value=d;drawPreview()});bar.append(save,reset);form.append(status,bar);
 personal.append(form);body.append(personal);
 const shared=el('section',undefined,'settings-card');shared.append(el('h3','Shared project settings'),el('p','These options affect both creators.'),action('Manage character tags',()=>{location.hash='settings/tags'}),el('p','Create, rename, recolor, reorder, archive and restore the tags used by your characters.','tag-helper'));body.append(shared);
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(appearanceSaving||!alive(view,user))return;
  appearanceSaving=true;save.disabled=reset.disabled=true;status.hidden=false;status.textContent='Saving your personal appearance…';const next=readAppearance(selected());
  try{
   const prefs=await request('/account/prefs');if(!alive(view,user))return;
   if(!prefs||typeof prefs!=='object'||Array.isArray(prefs))throw Error('Invalid preferences');
   const saved=await request('/account/prefs','PATCH',{prefs:{...prefs,paradoxAppearance:next}});
   if(authorized?.$id!==user)return;
   authorized.prefs=saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{...prefs,paradoxAppearance:next};
   applyPersonalTheme(next);if(alive(view,user))status.textContent='Appearance saved to your account.'
  }catch(e){if(alive(view,user))status.textContent='Could not save your appearance. Your previous theme is unchanged. Please try again.'}
  finally{appearanceSaving=false;save.disabled=reset.disabled=false}
 })
}

neonTheme.textContent += "\n.settings-page{display:grid;gap:22px}\n.settings-card{border:1px solid #79758d66;background:#262b3590;padding:20px;min-width:0}\n.settings-card h3{margin:0 0 8px}\n.settings-card p{margin:8px 0 16px}\n.settings-form{display:grid;gap:14px}\n.settings-theme-choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}\n.settings-theme-option{display:grid;grid-template-columns:auto 1fr;align-items:start;gap:10px;border:1px solid #666d80;padding:14px;cursor:pointer;background:#1a1d2680}\n.settings-theme-option:has(input:checked){border-color:var(--cyan);box-shadow:inset 0 0 0 1px var(--cyan)}\n.settings-theme-option strong{display:block;color:var(--ink);font:24px var(--heading)}\n.settings-theme-option small{display:block;color:#c1c5d1;font:14px var(--body);margin-top:5px}\n.settings-swatches{display:flex;gap:6px;grid-column:2}\n.settings-swatches span{width:24px;height:24px;border:1px solid #ffffff44}\n.settings-palette{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}\n.settings-palette label{display:grid;gap:6px;font-size:15px;color:var(--ink)}\n.settings-palette input[type=color]{height:42px;width:100%;padding:3px!important;cursor:pointer}\n.settings-preview{border:1px solid #7d7a8b;background:linear-gradient(#181818,color-mix(in srgb,var(--preview-bg) 85%,#181818));padding:14px;display:grid;gap:16px}\n.settings-preview-nav{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;background:#25292b;padding:12px;color:color-mix(in srgb,var(--preview-primary) 75%,white)}\n.settings-preview-nav strong{font:36px var(--heading);background:linear-gradient(var(--preview-primary),var(--preview-secondary));background-clip:text;-webkit-background-clip:text;-webkit-text-fill-color:transparent}\n.settings-preview-panel{background:color-mix(in srgb,var(--preview-panel) 65%,transparent);padding:16px;border:1px solid #ffffff22}\n.settings-preview-panel strong{color:color-mix(in srgb,var(--preview-secondary) 70%,white);font:26px var(--heading)}\n.settings-preview-panel p{margin-bottom:0}\nhtml[data-paradox-theme=custom]{--cyan:color-mix(in srgb,var(--personal-primary) 66%,white);--pink:color-mix(in srgb,var(--personal-secondary) 66%,white);--light:var(--cyan);--panel:color-mix(in srgb,var(--personal-panel) 70%,#1b1b20);--head:color-mix(in srgb,var(--personal-panel) 72%,#696976);--sub:color-mix(in srgb,var(--personal-secondary) 26%,#24232d);--gradient:linear-gradient(180deg,var(--cyan),var(--pink))}\nhtml[data-paradox-theme=custom] body{background:linear-gradient(180deg,#181818 0%,#191819 40%,color-mix(in srgb,var(--personal-background) 35%,#181818) 70%,color-mix(in srgb,var(--personal-background) 85%,#181818) 100%);background-attachment:fixed}\nhtml[data-paradox-theme=custom] body::before{background:radial-gradient(ellipse at 48% 108%,color-mix(in srgb,var(--personal-background) 45%,transparent),transparent 53%)}\nhtml[data-paradox-theme=custom] body::after{background:repeating-linear-gradient(90deg,transparent 0 145px,color-mix(in srgb,var(--cyan) 15%,transparent) 146px 148px,transparent 149px 150px),repeating-linear-gradient(0deg,transparent 0 84px,color-mix(in srgb,var(--pink) 18%,transparent) 85px 87px,transparent 88px 90px)}\nhtml[data-paradox-theme=custom] .logo{background:linear-gradient(var(--cyan),var(--personal-primary) 35%,var(--personal-secondary) 95%);background-clip:text;-webkit-background-clip:text;-webkit-text-stroke:.65px var(--cyan);filter:drop-shadow(0 0 5px var(--personal-primary))}\nhtml[data-paradox-theme=custom] :is(.nav a,.iconbtn,.showcase-name,.profile-name-block h1,.section h3,.plot-heading h1,.plot-card-title){text-shadow:0 0 8px color-mix(in srgb,currentColor 32%,transparent)}\nhtml[data-paradox-theme=custom] .nav a:nth-child(odd):hover,html[data-paradox-theme=custom] .nav a:nth-child(odd)[aria-current=page]{color:var(--pink)}\nhtml[data-paradox-theme=custom] .avatar{color:var(--personal-secondary);text-shadow:none}\nhtml[data-paradox-theme=custom] :is(.top,.menu,dialog){background:var(--panel)}\nhtml[data-paradox-theme=custom] .panel{background:color-mix(in srgb,var(--panel) 90%,transparent)}\nhtml[data-paradox-theme=custom] :is(.layout>.panel,#main[data-section=\"gallery\"] .section>.panel,#main[data-section=\"comic\"] .section>.panel){background:color-mix(in srgb,var(--panel) 55%,transparent)}\nhtml[data-paradox-theme=custom] .layout .left>.panel{background:color-mix(in srgb,color-mix(in srgb,var(--personal-primary) 18%,var(--panel)) 56%,transparent)}\nhtml[data-paradox-theme=custom] :is(.panel h2,dialog h2){background:var(--head)}\nhtml[data-paradox-theme=custom] :is(.layout .left .panel h2,.section .panel h2,.plot-heading,.plot-card-title,.plot-category-view h2,dialog h2){background:var(--sub);color:var(--cyan)}\nhtml[data-paradox-theme=custom] .layout .left .panel:nth-child(2) h2,html[data-paradox-theme=custom] .layout .left .panel:nth-child(2) h2 a,html[data-paradox-theme=custom] .plot-card-wrap:nth-child(even) .plot-card-title,html[data-paradox-theme=custom] .showcase-card:nth-child(even) .showcase-name{color:var(--pink);text-shadow:0 0 8px color-mix(in srgb,var(--pink) 30%,transparent)}\nhtml[data-paradox-theme=custom] .plot-card:has(.plot-decoration) .plot-card-title{background:linear-gradient(90deg,var(--sub) 45%,transparent)}\nhtml[data-paradox-theme=custom] :is(.action,.plot-edit,.plot-add,.turnaround-button){background:color-mix(in srgb,var(--personal-primary) 16%,var(--panel));color:var(--cyan);border-color:color-mix(in srgb,var(--cyan) 42%,var(--panel));box-shadow:none}\nhtml[data-paradox-theme=custom] :is(.action,.plot-edit,.plot-add,.turnaround-button):hover:not(:disabled){background:color-mix(in srgb,var(--personal-primary) 27%,var(--panel));color:white}\nhtml[data-paradox-theme=custom] .profile-delete{background:#542e42;color:#ffb9cf;border-color:#9b536d}\nhtml[data-paradox-theme=custom] .plot-workspace{background:color-mix(in srgb,var(--panel) 38%,transparent)}\nhtml[data-paradox-theme=custom] :is(.plot-card,.plot-custom-background .plot-card,.plot-category-view,.plot-archived){background:color-mix(in srgb,var(--panel) 56%,transparent);border-color:color-mix(in srgb,var(--cyan) 25%,transparent)}\nhtml[data-paradox-theme=custom] .showcase-card{background:linear-gradient(155deg,var(--sub),var(--panel));border-color:var(--panel);outline-color:var(--cyan)}\nhtml[data-paradox-theme=custom] .showcase-card:nth-child(even){outline-color:var(--pink)}\nhtml[data-paradox-theme=custom] :is(.profile-fact,.section .profile-info-card,.profile-image-grid .profile-image-controls,.tag-manager-row,.settings-card){background:color-mix(in srgb,var(--panel) 85%,transparent);border-color:color-mix(in srgb,var(--cyan) 22%,transparent)}\nhtml[data-paradox-theme=custom] :is(.profile-fact span,.showcase-figure){color:var(--cyan)}\nhtml[data-paradox-theme=custom] .profile-name-block .profile-nickname{color:var(--pink)}\nhtml[data-paradox-theme=custom] .profile-identity .profile-face{border-color:var(--cyan);box-shadow:0 0 10px color-mix(in srgb,var(--cyan) 20%,transparent)}\nhtml[data-paradox-theme=custom] .turnaround-button:disabled{background:#282d35;color:#8a9aab;border-color:#56606c}\nhtml[data-paradox-theme=custom] .turnaround-button.selected:disabled{background:var(--sub);color:#e1d7ef;border-color:var(--head)}\nhtml[data-paradox-theme=custom] .portrait{color:var(--pink)!important}\nhtml[data-paradox-theme=custom] .portrait:nth-child(even){color:var(--cyan)!important}\n@media(max-width:650px){.settings-theme-choices{grid-template-columns:1fr}.settings-palette{grid-template-columns:repeat(2,minmax(0,1fr))}.settings-card{padding:14px}}\n@media(forced-colors:active){html[data-paradox-theme=custom] .logo{background:none;-webkit-text-fill-color:currentColor;-webkit-text-stroke:0;filter:none;color:LinkText}}\n";
neonTheme.textContent += "\n/* Compact character showcase controls based on the creator's revised mock-up. */\n.character-showcase{max-width:none;width:100%;padding:16px clamp(15px,1.3vw,30px) 32px;gap:12px}\n.showcase-grid,.showcase-status{width:82%;max-width:1520px;margin-inline:auto}\n.showcase-tools{gap:10px}\n.showcase-tools input{width:min(310px,100%)}\n.showcase-tools label{gap:8px}\n.showcase-tag-filters{gap:10px;justify-content:flex-end;min-width:0}\n.showcase-filter-options{justify-content:flex-end;gap:10px;max-width:100%}\n.showcase-tag-filters button.showcase-filter-tag{opacity:1}\n.showcase-tag-filters button.showcase-filter-tag::before{content:\"\";display:block;width:8px;height:8px;border-radius:50%;background:var(--tag-color);box-shadow:0 0 5px var(--tag-color)}\n.showcase-tag-filters button.showcase-filter-tag.tag-selected{border-color:var(--tag-color);background:color-mix(in srgb,var(--tag-color) 20%,#252a32);box-shadow:inset 0 0 0 1px var(--tag-color),0 0 7px color-mix(in srgb,var(--tag-color) 35%,transparent)}\n.showcase-tag-filters button.showcase-filter-tag:hover:not(.tag-selected){background:#414354}\n.showcase-arrow svg{width:67%;height:67%;display:block}\n.showcase-arrow.showcase-next{color:var(--cyan)}\n.showcase-arrow.showcase-prev{color:var(--pink)}\n.showcase-arrow.showcase-next:disabled,.showcase-arrow.showcase-prev:disabled{background:#292c35;color:inherit;opacity:.85}\n.showcase-arrow.showcase-next:disabled{color:var(--cyan)}\n.showcase-arrow.showcase-prev:disabled{color:var(--pink)}\n.showcase-arrow:not(:disabled):hover{border-color:currentColor;box-shadow:0 0 10px color-mix(in srgb,currentColor 40%,transparent)}\n.showcase-actions{padding-right:clamp(0px,.6vw,12px)}\n@media(max-width:950px){.showcase-grid,.showcase-status{width:100%;max-width:720px}.showcase-actions{padding-right:0}}\n@media(max-width:570px){.showcase-tools{justify-content:flex-end}.showcase-tools input{width:100%}.showcase-tag-filters,.showcase-filter-options{justify-content:flex-end}}\n";
neonTheme.textContent += "\n/* Palette-aware Plot decorations */\n.plot-workspace{\n --motif-primary:var(--cyan);\n --motif-secondary:var(--pink);\n --motif-base:#25292b;\n --motif-header:#403562;\n}\nhtml[data-paradox-theme=custom] .plot-workspace{\n --motif-primary:var(--personal-primary);\n --motif-secondary:var(--personal-secondary);\n --motif-base:var(--panel);\n --motif-header:var(--sub);\n}\n.plot-decoration.city{\n background:linear-gradient(135deg,color-mix(in srgb,var(--motif-primary) 52%,var(--motif-base)),color-mix(in srgb,var(--motif-primary) 16%,var(--motif-base)));\n}\n.plot-decoration.city i{\n background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--motif-primary) 47%,transparent) 0 2px,transparent 2px 7px),repeating-linear-gradient(90deg,color-mix(in srgb,var(--motif-primary) 22%,var(--motif-base)) 0 5px,color-mix(in srgb,var(--motif-primary) 38%,var(--motif-base)) 5px 9px);\n border:1px solid color-mix(in srgb,var(--motif-primary) 34%,transparent);\n}\n.plot-decoration.screens{\n background:linear-gradient(135deg,color-mix(in srgb,var(--motif-secondary) 28%,var(--motif-base)),color-mix(in srgb,var(--motif-base) 58%,#08080a));\n}\n.plot-decoration.screens i{\n background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--motif-secondary) 58%,transparent) 0 2px,transparent 3px 7px),color-mix(in srgb,var(--motif-secondary) 24%,var(--motif-base));\n border:3px solid color-mix(in srgb,var(--motif-secondary) 9%,#17171b);\n box-shadow:0 0 8px color-mix(in srgb,var(--motif-secondary) 45%,transparent);\n}\n.plot-decoration.stars{\n background:repeating-linear-gradient(145deg,color-mix(in srgb,var(--motif-base) 60%,#0a0a0c) 0 23px,color-mix(in srgb,var(--motif-primary) 43%,var(--motif-base)) 24px 35px,color-mix(in srgb,var(--motif-secondary) 24%,var(--motif-base)) 36px 54px);\n}\n.plot-decoration.stars span{color:color-mix(in srgb,var(--motif-primary) 55%,white);text-shadow:0 0 5px color-mix(in srgb,var(--motif-primary) 42%,transparent)}\n.plot-card:has(.plot-decoration) .plot-card-title,\nhtml[data-paradox-theme=custom] .plot-workspace .plot-card:has(.plot-decoration) .plot-card-title{\n background:linear-gradient(90deg,var(--motif-header) 0%,var(--motif-header) 45%,color-mix(in srgb,var(--motif-header) 75%,transparent) 64%,transparent 100%);\n}\nhtml[data-paradox-theme=custom] .plot-workspace .plot-card-wrap:nth-child(even) .plot-card-title{color:var(--pink)}\nhtml[data-paradox-theme=custom] .plot-card-body small{color:var(--cyan)}\n";

neonTheme.textContent += "\n/* Compact nested header menu, with account notification indicator. */\n.menu{max-height:min(75vh,620px);overflow-y:auto;overscroll-behavior:contain}\n.menu #add-content-toggle{justify-content:space-between;align-items:center}\n.menu-chevron{width:15px;height:15px;flex:none;transition:transform .15s ease}\n#add-content-toggle[aria-expanded=true] .menu-chevron{transform:rotate(180deg)}\n.menu-content-options{margin:0 12px 7px 17px;border-left:1px solid color-mix(in srgb,var(--cyan) 40%,transparent)}\n.menu .menu-content-options button{position:relative;padding:6px 12px 6px 20px;font-size:21px;line-height:1.3}\n.menu-content-options button::before{content:\"\";position:absolute;left:0;top:50%;width:10px;height:1px;background:color-mix(in srgb,var(--cyan) 40%,transparent)}\n.menu .menu-content-options button:hover{color:var(--cyan)}\n#profile{position:relative}\n.profile-notification-dot{position:absolute;right:2px;top:2px;width:13px;height:13px;border-radius:50%;background:var(--pink);border:2px solid #fff;box-shadow:0 0 8px var(--pink);pointer-events:none;animation:paradox-notification-pulse 1.6s ease-in-out infinite}\n@keyframes paradox-notification-pulse{0%,100%{opacity:1;box-shadow:0 0 8px var(--pink)}50%{opacity:.55;box-shadow:0 0 2px var(--pink)}}\n@media(prefers-reduced-motion:reduce){.profile-notification-dot{animation:none}.menu-chevron{transition:none}}\n";
neonTheme.textContent += "\n/* Three-stop gender selector and compact profile symbol */\n.gender-picker{margin:0;padding:16px 18px 12px;border:1px solid #665780;min-width:0}\n.gender-picker legend{padding:0 8px;font:24px var(--heading);color:var(--cyan)}\n.gender-slider{position:relative;max-width:680px;margin:6px auto 0;--gender-node:clamp(34px,6vw,58px)}\n.gender-choices{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0}\n.gender-choice{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;min-height:145px;cursor:pointer;padding:0 2px 64px;text-align:center;color:#e7edf2;font:20px var(--heading);min-width:0}\n.gender-choice input{position:absolute;width:1px!important;height:1px;opacity:0;pointer-events:none}\n.gender-choice:has(input:focus-visible){outline:2px solid var(--cyan);outline-offset:3px;border-radius:4px}\n.gender-symbol{width:48px;height:48px;display:block;flex:none;filter:drop-shadow(0 0 5px color-mix(in srgb,currentColor 27%,transparent))}\n.gender-male{color:var(--cyan)}\n.gender-female{color:var(--pink)}\n.gender-nonbinary{color:var(--cyan)}\n.gender-choice .gender-symbol{width:60px;height:60px}\n.gender-choice-label{color:#e7edf2;font-size:clamp(14px,2.2vw,20px)}\n.gender-choice.chosen .gender-choice-label{color:white;text-shadow:0 0 8px currentColor}\n.gender-track{position:absolute;left:16.6667%;right:16.6667%;bottom:calc(var(--gender-node)/2 + 5px);height:0;pointer-events:none;z-index:2}\n.gender-rail{position:absolute;inset:auto 0;top:0;transform:translateY(-50%);height:30px;background:var(--cyan);border:4px solid white;box-shadow:0 0 8px color-mix(in srgb,var(--cyan) 28%,transparent);border-radius:8px;display:grid;align-items:center}\n.gender-stripe{height:9px;background:repeating-linear-gradient(135deg,var(--pink) 0 21px,#fff 22px 29px);border-block:2px solid white;z-index:3}\n.gender-stop,.gender-knob{position:absolute;left:calc(var(--stop)*50%);top:0;transform:translate(-50%,-50%);border-radius:50%;width:var(--gender-node);height:var(--gender-node);box-sizing:border-box}\n.gender-stop{background:white;border:4px solid white;box-shadow:inset 0 0 0 6px var(--cyan);z-index:1}\n.gender-rail{z-index:2;height:24px;border:0;border-block:4px solid white;border-radius:0}\n.gender-knob{width:calc(var(--gender-node) - 16px);height:calc(var(--gender-node) - 16px);background:var(--pink);box-shadow:0 3px 0 color-mix(in srgb,var(--pink) 55%,#111),0 0 10px color-mix(in srgb,var(--pink) 55%,transparent);z-index:4;transition:left .2s ease}\n.gender-footer{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px;color:#c3c7d5;font-size:13px}\n.gender-clear{background:none;border:0;color:var(--cyan);text-decoration:underline;font:14px var(--body);padding:4px}\n.gender-clear:disabled{opacity:.45}\n.profile-gender{display:grid;place-items:center;flex:0 0 62px;min-height:62px;background:#28323c;border:1px solid currentColor;box-shadow:0 0 6px color-mix(in srgb,currentColor 15%,transparent);align-self:stretch}\n.profile-gender .gender-symbol{width:39px;height:39px}\n.profile-gender.gender-nonbinary{border-image:linear-gradient(90deg,var(--cyan),var(--pink)) 1}\n.profile-facts{align-items:stretch}\n@media(max-width:570px){.gender-picker{padding:12px 8px}.gender-choice .gender-symbol{width:44px;height:44px}.gender-choice{min-height:125px;padding-bottom:50px}.gender-rail{height:19px}.gender-stripe{height:7px}.gender-stop{box-shadow:inset 0 0 0 4px var(--cyan);border-width:3px}.profile-gender{flex-basis:50px;min-height:52px}.profile-gender .gender-symbol{width:32px;height:32px}}\n@media(prefers-reduced-motion:reduce){.gender-knob{transition:none}}\n";
neonTheme.textContent += "\n/* Refined gender slider: joined circular stops, glossy knob, soft neon depth. */\n.gender-choice{min-height:168px;padding-bottom:86px}\n.gender-choice-label{line-height:1.2}\n.gender-track{bottom:calc(var(--gender-node)/2 + 5px);filter:drop-shadow(0 0 5px color-mix(in srgb,var(--cyan) 28%,transparent)) drop-shadow(0 4px 5px #0005)}\n.gender-rail{inset:auto;top:0;width:calc(50% - var(--gender-node) + 18px);height:24px;z-index:1;background:linear-gradient(180deg,color-mix(in srgb,var(--cyan) 65%,white),var(--cyan) 38%,color-mix(in srgb,var(--cyan) 84%,#17232f));border-block:4px solid white;box-shadow:none}\n.gender-rail-0{left:calc(var(--gender-node)/2 - 9px)}\n.gender-rail-1{left:calc(50% + var(--gender-node)/2 - 9px)}\n.gender-stop{z-index:2;box-shadow:inset 0 0 0 6px var(--cyan),0 0 9px color-mix(in srgb,var(--cyan) 22%,transparent)}\n.gender-stripe{position:absolute;left:calc(var(--gender-node)/2 - 7px);right:calc(var(--gender-node)/2 - 7px);top:0;transform:translateY(-50%);height:10px;box-sizing:border-box;border-block:2px solid white;z-index:3}\n.gender-knob{background:radial-gradient(ellipse at 29% 21%,#fff9 0%,#fff4 24%,transparent 55%),radial-gradient(circle at 43% 35%,color-mix(in srgb,var(--pink) 52%,white),var(--pink) 57%,color-mix(in srgb,var(--pink) 65%,#30122c) 100%);box-shadow:inset 0 2px 3px #fff7,inset 0 -3px 4px color-mix(in srgb,var(--pink) 60%,#19101d),0 3px 0 color-mix(in srgb,var(--pink) 55%,#111),0 0 11px color-mix(in srgb,var(--pink) 45%,transparent)}\n.gender-footer{justify-content:flex-end;margin-top:8px}\n@media(max-width:570px){.gender-choice{min-height:145px;padding-bottom:70px}.gender-rail{height:19px;border-block-width:3px}.gender-stripe{height:8px}.gender-stop{box-shadow:inset 0 0 0 4px var(--cyan),0 0 7px color-mix(in srgb,var(--cyan) 22%,transparent)}}\n";
neonTheme.textContent += "\n/* Character artwork editor: single-view modal within Edit profile. */\n.editor-image-toolbar{display:flex;justify-content:flex-end;margin:0 0 14px}\n.editor-image-toolbar .action{font-size:21px;padding:8px 18px}\ndialog.image-edit-dialog{box-sizing:border-box;width:min(960px,calc(100% - 32px));max-width:none;max-height:calc(100dvh - 32px);overflow:auto;padding:26px;background:color-mix(in srgb,var(--panel) 76%,var(--cyan) 9%,#18202a);border:1px solid color-mix(in srgb,var(--cyan) 46%,#596f80);color:var(--ink);box-shadow:0 12px 50px #0009}\ndialog.image-edit-dialog::backdrop{background:#07070ac9}\n.image-dialog-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-bottom:20px}\n.image-edit-dialog .image-dialog-tab{font:clamp(22px,3vw,38px)/1.15 var(--heading);padding:16px 5px;background:color-mix(in srgb,var(--cyan) 17%,#606978);border:2px solid var(--cyan);color:var(--cyan);min-width:0}\n.image-edit-dialog .image-dialog-tab.selected{background:color-mix(in srgb,var(--cyan) 34%,var(--panel));box-shadow:0 0 12px color-mix(in srgb,var(--cyan) 38%,transparent),inset 0 0 12px color-mix(in srgb,var(--cyan) 14%,transparent);text-shadow:0 0 6px color-mix(in srgb,var(--cyan) 45%,transparent)}\n.image-edit-dialog .image-dialog-tab:not(:disabled):hover{background:color-mix(in srgb,var(--cyan) 38%,var(--panel))}\n.image-edit-dialog .image-dialog-heading{font:clamp(26px,3vw,39px)/1.15 var(--heading);margin:0 0 22px;color:#f5f7fa;text-shadow:none}\n.image-dialog-grid{display:grid;grid-template-columns:minmax(0,39%) minmax(0,1fr);gap:26px;align-items:start}\n.image-dialog-preview{width:100%;min-width:0}\n.image-dialog-portrait>div{width:100%!important;max-width:none;border:2px solid var(--cyan);box-sizing:border-box}\n.image-dialog-full .showcase-figure{width:100%;aspect-ratio:.65;max-height:420px;color:var(--cyan);background:transparent}\n.image-dialog-inputs{min-width:0;display:grid;gap:12px;padding-top:3px}\n.image-dialog-inputs input{max-width:100%;width:100%;font:16px var(--body)}\n.image-edit-dialog .image-dialog-help,.image-edit-dialog .image-dialog-status{font:15px/1.6 var(--body);margin:0;color:#e5e9f1;overflow-wrap:anywhere}\n.image-edit-dialog .image-dialog-status{color:var(--cyan)}\n.image-dialog-footer{display:flex;gap:14px;margin-top:20px;align-items:center;flex-wrap:wrap}\n.image-edit-dialog .image-dialog-footer .action{font:clamp(22px,2.4vw,32px)/1.2 var(--heading);padding:10px 24px;min-width:130px;flex:0 1 24%}\n.image-edit-dialog .image-dialog-footer .image-dialog-cancel{margin-left:auto;background:#492b30;color:#ff9292;border:2px solid #ff8585;box-shadow:none}\n.image-edit-dialog .image-dialog-footer .image-dialog-cancel:not(:disabled):hover{background:#65383f;color:#ffd2d2}\n.image-edit-dialog button:disabled{opacity:.5;cursor:default}\n@media(max-width:600px){dialog.image-edit-dialog{padding:14px}.image-dialog-tabs{gap:6px;margin-bottom:16px}.image-edit-dialog .image-dialog-tab{font-size:20px;padding:10px 2px}.image-dialog-grid{grid-template-columns:1fr;gap:16px}.image-dialog-preview{max-width:220px;justify-self:center}.image-dialog-full .showcase-figure{max-height:270px}.image-dialog-footer{gap:8px}.image-edit-dialog .image-dialog-footer .action{min-width:0;flex:1;padding:9px 5px;font-size:21px}}\n";
neonTheme.textContent += ".editor-image-toolbar{justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.editor-top-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.editor-image-toolbar>.action{margin-left:auto}@media(max-width:570px){.editor-image-toolbar .action{font-size:17px;padding:7px 10px}.editor-top-actions{gap:7px}}";
neonTheme.textContent += "/* Opaque image modal: explicit solid fallback and personal palette tint. */\ndialog.image-edit-dialog{background:#22313a!important;opacity:1;backdrop-filter:none}\nhtml[data-paradox-theme=custom] dialog.image-edit-dialog{background:#30303e!important;background:color-mix(in srgb,var(--personal-panel) 80%,#18202a)!important}\n";

/* Account-specific creator picture; original files use the existing private artwork bucket. */
function creatorAvatarId(user=authorized){
 const id=user?.prefs?.paradoxAvatarId;
 return typeof id==='string'&&/^[a-zA-Z0-9._-]{1,36}$/.test(id)?id:null
}
function creatorAvatarFrame(user,header=false){
 const frame=el('div',undefined,header?'creator-header-avatar':'creator-avatar-preview');
 frame.setAttribute('aria-hidden','true');
 if(!header){frame.append(el('span',String(user?.name||'Creator').slice(0,1).toUpperCase()))}
 const id=creatorAvatarId(user);
 if(id&&user){portraitNodes.set(frame,{id,user:user.$id,url:''});portraitObserver.observe(frame)}
 return frame
}
function refreshCreatorAvatar(){
 const previous=profileButton.querySelector('.creator-header-avatar');
 if(previous){const state=portraitNodes.get(previous);portraitObserver.unobserve(previous);if(state?.url)URL.revokeObjectURL(state.url);portraitNodes.delete(previous);previous.remove()}
 if(creatorAvatarId())profileButton.insertBefore(creatorAvatarFrame(authorized,true),notificationDot)
}
function renderCreatorProfile(){
 if(!authorized)return;
 const body=characterShell('My profile');body.classList.add('creator-profile-page');
 const head=el('div',undefined,'creator-profile-head'),info=el('div',undefined,'creator-profile-info');
 info.append(el('h1',authorized.name||'Creator'),el('p','Paradox creator'));
 const pronouns=el('p','','creator-pronouns');pronouns.hidden=true;info.append(pronouns);
 const actions=el('div',undefined,'creator-profile-actions');actions.append(action('Profile settings',()=>{location.hash='settings/profile'}),action('Direct messages',()=>{location.hash='messages'}));
 head.append(creatorAvatarFrame(authorized),info,actions);body.append(head);
 const user=authorized.$id,view=viewVersion;void syncWorkspaceCreator().then(record=>{if(alive(view,user)&&record.pronouns){pronouns.textContent=record.pronouns;pronouns.hidden=false}}).catch(()=>{});
 const tasks=el('section',undefined,'settings-card creator-task-area');body.append(tasks);void mountTasks(tasks,view,user,'mine');

}
async function renderLinkedCreator(characterId,view){
 if(!authorized)return;const user=authorized.$id,body=characterShell('Creator profile');body.classList.add('creator-profile-page');
 const back=action('← Back to character',()=>{location.hash='characters/profile/'+encodeURIComponent(characterId)}),status=el('p','Loading creator…','notice');body.append(back,status);
 try{
  const source=await request(profilePath(characterId));if(!alive(view,user))return;
  const name=creatorCreditName(source),id=creatorCreditId(source);if(!name){status.textContent='The original creator is not recorded.';return}
  if(isOwnCreatorCredit(source)){location.hash='profile';return}
  status.remove();
  const head=el('div',undefined,'creator-profile-head'),info=el('div',undefined,'creator-profile-info');
  info.append(el('h1',name),el('p','Paradox creator'));
  head.append(creatorAvatarFrame({name}),info);body.append(head);
  void listWorkspaceCreators().then(creators=>{
   if(!alive(view,user))return;const matches=creators.filter(c=>id?c.$id===id:c.name===name);if(matches.length!==1)return;const c=matches[0];
   if(c.pronouns)info.append(el('p',c.pronouns,'creator-pronouns'));
   if(c.avatarId){const frame=creatorAvatarFrame({name:c.name,$id:user,prefs:{paradoxAvatarId:c.avatarId}});head.firstElementChild.replaceWith(frame)}
   if(c.$id!==user)head.append(action('Direct message',()=>{location.hash='messages'}));
  }).catch(()=>{});
  const section=el('section',undefined,'settings-card');section.append(el('h3','Created characters'));const loading=el('p','Loading characters…','tag-helper');section.append(loading);body.append(section);
  try{
   const rows=await listCharacters();if(!alive(view,user))return;
   const matches=rows.filter(row=>id?creatorCreditId(row)===id:!creatorCreditId(row)&&creatorCreditName(row)===name);
   loading.remove();const grid=el('div',undefined,'creator-character-list');
   for(const row of matches){const link=el('a',undefined,'creator-character-link');link.href='#characters/profile/'+encodeURIComponent(row.$id);link.append(portraitImage(row,'home'),el('span',row.name||'Unnamed'));grid.append(link)}
   if(matches.length)section.append(grid);else section.append(el('p','No other credited characters found.','tag-helper'));
  }catch(e){if(alive(view,user))loading.textContent=charsError(e)}
 }catch(e){if(alive(view,user))status.textContent=charsError(e)}
}
function renderCreatorProfileSettings(){
 if(!authorized)return;
 const user=authorized.$id,view=viewVersion,body=characterShell('Profile settings');
 body.classList.add('creator-profile-settings');
 const back=action('← My profile',()=>{location.hash='profile'});body.append(back);
 const personal=el('section',undefined,'settings-card');body.append(personal);void mountCreatorPronouns(personal,view,user);
 const card=el('section',undefined,'settings-card');card.append(el('h3','Change profile picture'));
 const grid=el('div',undefined,'creator-avatar-grid'),preview=el('div',undefined,'creator-avatar-preview-wrap'),controls=el('div',undefined,'creator-avatar-controls');
 const input=el('input');input.type='file';input.accept='.jpg,.jpeg,.png,.webp,.gif';input.setAttribute('aria-label','Choose profile picture');
 const note=el('p','JPG, PNG, WebP or GIF · Up to 5 MB. Original file is uploaded to your existing private project storage. The picture is cropped to a circle only for display.','tag-helper');
 const status=el('p','','notice');status.setAttribute('role','status');status.hidden=true;
 const bar=flexBar(),save=action('Save picture',()=>void change(false)),remove=action('Remove picture',()=>void change(true));bar.append(save,remove);
 controls.append(input,note,bar,status);grid.append(preview,controls);card.append(grid);body.append(card);
 let saving=false,pending=null;
 function sync(){preview.replaceChildren(creatorAvatarFrame(authorized));save.disabled=saving||!input.files?.length;remove.disabled=saving||!creatorAvatarId();input.disabled=saving;back.disabled=saving}
 input.addEventListener('change',()=>{pending=null;save.disabled=!input.files?.length;status.hidden=true});
 function message(text){status.hidden=false;status.textContent=text}
 async function change(removing){
  if(saving||appearanceSaving||!alive(view,user))return;
  const file=input.files?.[0];
  if(!removing&&!validPlotImage(file)){message('Choose a JPG, PNG, WebP or GIF image no larger than 5 MB.');return}
  if(removing&&!confirm('Remove your current profile picture? Its original file will remain in project storage.'))return;
  saving=true;appearanceSaving=true;sync();message(removing?'Removing picture…':'Uploading picture…');
  try{
   let id=null;
   if(!removing){if(!pending||pending.file!==file)pending={file,id:crypto.randomUUID()};id=await uploadPlotImage(file,pending.id)}
   if(authorized?.$id!==user)return;
   const prefs=await request('/account/prefs');if(authorized?.$id!==user)return;
   if(!prefs||typeof prefs!=='object'||Array.isArray(prefs))throw Error('Invalid preferences');
   const next={...prefs};if(id)next.paradoxAvatarId=id;else delete next.paradoxAvatarId;
   const saved=await request('/account/prefs','PATCH',{prefs:next});
   if(authorized?.$id!==user)return;
   authorized.prefs=saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:next;
   refreshCreatorAvatar();void syncWorkspaceCreator().catch(()=>{});
   pending=null;input.value='';
   if(alive(view,user))message(removing?'Profile picture removed.':'Profile picture saved.');
  }catch(e){if(alive(view,user))message(e.status===401||e.status===403?'Access denied. Check your account and artwork bucket permissions.':'Could not save your profile picture. Please try again.')}
  finally{appearanceSaving=false;saving=false;if(alive(view,user))sync()}
 }
 sync()
}
neonTheme.textContent += ".creator-header-avatar{position:absolute;inset:0;border-radius:50%;overflow:hidden;pointer-events:none}.profile-notification-dot{z-index:3}.creator-profile-page,.creator-profile-settings{display:grid;gap:20px}.creator-profile-head{display:flex;align-items:center;gap:24px;padding-bottom:20px;border-bottom:1px solid #77678d;flex-wrap:wrap}.creator-avatar-preview{position:relative;display:grid;place-items:center;width:140px;aspect-ratio:1;border:2px solid var(--cyan);border-radius:50%;background:#293640;color:var(--cyan);font:48px var(--heading);overflow:hidden;flex:none;box-shadow:0 0 10px #29e8f120}.creator-profile-info{flex:1;min-width:120px}.creator-profile-info h1{font:clamp(34px,5vw,58px) var(--heading);color:var(--cyan);margin:0;text-shadow:0 0 8px color-mix(in srgb,var(--cyan) 35%,transparent)}.creator-profile-info p{margin:5px 0;color:var(--pink)}.creator-avatar-grid{display:grid;grid-template-columns:160px minmax(0,1fr);gap:24px;align-items:start}.creator-avatar-controls{display:grid;gap:10px;min-width:0}.creator-avatar-controls input{max-width:100%;width:100%}.creator-shortcuts{display:flex;gap:12px;flex-wrap:wrap}.creator-shortcuts a{text-decoration:none}.creator-profile-settings>.action{justify-self:start}@media(max-width:600px){.creator-avatar-grid{grid-template-columns:1fr;gap:15px}.creator-avatar-preview{width:105px}.creator-profile-head{gap:14px}}";
neonTheme.textContent += ".character-creator-credit{margin:10px 0 0;text-align:center;font:14px/1.5 var(--body);color:#c1c5d1;overflow-wrap:anywhere}.character-creator-credit strong{color:var(--cyan);font-weight:500}.legacy-creator-box{display:flex;align-items:end;gap:12px;flex-wrap:wrap}.legacy-creator-field{display:grid;gap:6px;flex:1;min-width:180px;color:var(--ink);font:24px var(--heading)}.legacy-creator-field input{width:100%;padding:12px;font:16px var(--body)}.legacy-creator-box .action{font-size:17px;padding:8px 12px}";
neonTheme.textContent += ".character-creator-credit .creator-credit-link{color:var(--cyan);font-weight:500;text-decoration:none}.creator-credit-link:hover,.creator-credit-link:focus-visible{text-decoration:underline;text-shadow:0 0 6px var(--cyan)}.creator-character-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:16px}.creator-character-link{text-align:center;color:var(--cyan);text-decoration:none;padding:8px;overflow-wrap:anywhere}.creator-character-link:hover{text-decoration:underline}.creator-profile-page>.action{justify-self:start}";

/* Private two-creator collaboration workspace. Fixed table IDs; no server keys in browser. */
const workspaceTables={creators:'6b0d8c620015926a812f',tasks:'6b0d8cee000ff1ffa117',messages:'6b0d8d9600137a80df4a'};
const workspaceBase=characterPath.slice(0,characterPath.indexOf('/tables/',10))+'/tables/';
const workspacePath=key=>workspaceBase+workspaceTables[key]+'/rows';
const workspaceRow=(key,id)=>workspacePath(key)+'/'+encodeURIComponent(id);
const workspaceStates=['To do','In progress','Needs discussion','Completed'];
const workspaceValidId=id=>typeof id==='string'&&/^[a-zA-Z0-9._-]{1,36}$/.test(id);
function workspaceError(e){return e.status===404?'Workspace table not found. Finish the Appwrite table setup.':e.status===400?(e.appwriteDetail?'Appwrite: '+e.appwriteDetail+(e.appwriteType?' ('+e.appwriteType+')':''):'Appwrite rejected the data. Check table columns and indexes.'):e.status===401||e.status===403?'Access denied. Check creator permissions and sign in again.':'Unable to connect. Please try again.'}
async function workspaceRows(key,{limit=100,cursor='',recipient='',ascending=false}={}){
 const params=new URLSearchParams();
 params.append('queries[]',JSON.stringify({method:ascending?'orderAsc':'orderDesc',attribute:'$createdAt',values:[]}));
 params.append('queries[]',JSON.stringify({method:'limit',values:[limit]}));
 if(cursor)params.append('queries[]',JSON.stringify({method:'cursorAfter',values:[cursor]}));
 if(recipient)params.append('queries[]',JSON.stringify({method:'equal',attribute:'recipientId',values:[recipient]}));
 const result=await request(workspacePath(key)+'?'+params);if(!Array.isArray(result?.rows))throw Error('Invalid response');return result.rows
}
async function workspaceAll(key,max=1000){const out=[];let cursor='';while(out.length<max){const limit=Math.min(100,max-out.length),rows=await workspaceRows(key,{limit,cursor});out.push(...rows);if(rows.length<limit||!rows.at(-1)?.$id||rows.at(-1).$id===cursor)break;cursor=rows.at(-1).$id}return out}
let workspaceRegistration=null;
function syncWorkspaceCreator(){
 if(!authorized)return Promise.reject(Error('Not signed in'));
 const user=authorized.$id;
 if(workspaceRegistration?.user===user)return workspaceRegistration.promise;
 const promise=(async()=>{
  const account=authorized,data={name:String(account.name||'Creator').slice(0,150),avatarId:creatorAvatarId(account)};
  let row;
  try{row=await request(workspaceRow('creators',user))}catch(e){if(e.status!==404)throw e}
  if(authorized?.$id!==user)throw Error('Account changed');
  if(!row){
   try{return await request(workspacePath('creators'),'POST',{rowId:user,data,permissions:['update("user:'+user+'")']})}
   catch(e){if(e.status!==409)throw e;row=await request(workspaceRow('creators',user))}
  }
  if(authorized?.$id!==user)throw Error('Account changed');
  if(row.name!==data.name||(row.avatarId||null)!==data.avatarId)return await request(workspaceRow('creators',user),'PATCH',{data});
  return row
 })();
 workspaceRegistration={user,promise};promise.finally(()=>{if(workspaceRegistration?.promise===promise)workspaceRegistration=null}).catch(()=>{});return promise
}
async function listWorkspaceCreators(){await syncWorkspaceCreator();return (await workspaceAll('creators',100)).filter(c=>workspaceValidId(c.$id)&&typeof c.name==='string')}
function workspaceField(label,control){const wrap=el('label',label,'workspace-field');wrap.append(control);return wrap}
function mountCreatorPronouns(host,view,user){
 host.append(el('h3','Pronouns'));const input=el('input');input.maxLength=100;input.placeholder='e.g. she/her, he/him, they/them';input.disabled=true;
 const status=el('p','Loading…','tag-helper');status.setAttribute('role','status');
 const save=action('Save pronouns',async()=>{if(!alive(view,user))return;save.disabled=input.disabled=true;try{await request(workspaceRow('creators',user),'PATCH',{data:{pronouns:input.value.trim()||null}});if(alive(view,user))status.textContent='Pronouns saved.'}catch(e){if(alive(view,user))status.textContent=workspaceError(e)}finally{if(alive(view,user))save.disabled=input.disabled=false}});
 save.disabled=true;host.append(workspaceField('Optional',input),save,status);
 void syncWorkspaceCreator().then(row=>{if(alive(view,user)){input.value=row.pronouns||'';input.disabled=save.disabled=false;status.textContent=''}}).catch(e=>{if(alive(view,user))status.textContent=workspaceError(e)})
}
function renderTaskPage(view){const user=authorized.$id,body=characterShell('Tasks');body.append(action('← My profile',()=>{location.hash='profile'}));const host=el('section',undefined,'settings-card');body.append(host);return mountTasks(host,view,user,'all')}
async function mountTasks(host,view,user,initial='mine'){
 let mode=initial,rows=[],creators=[],characters=[],busy=false;
 const header=el('div',undefined,'workspace-toolbar'),title=el('h3','Tasks'),filters=el('div',undefined,'workspace-tabs');
 const tabs=[['mine','My tasks'],['all','All tasks'],['completed','Completed']].map(([key,label])=>{const b=action(label,()=>{mode=key;draw()});filters.append(b);return [key,b]});
 const add=action('+ Add task',()=>editTask(null)),refresh=action('Refresh',()=>void load());add.disabled=true;header.append(title,add,refresh);
 const summary=el('p','','tag-helper'),list=el('div',undefined,'workspace-task-list'),status=el('p','','notice');status.hidden=true;status.setAttribute('role','status');
 host.replaceChildren(header,filters,summary,list,status);
 const name=id=>creators.find(c=>c.$id===id)?.name||'Creator';
 function message(t){status.hidden=!t;status.textContent=t}
 function draw(){
  if(!alive(view,user))return;
  for(const [key,b] of tabs){b.classList.toggle('selected',key===mode);b.setAttribute('aria-pressed',String(key===mode))}
  const mine=rows.filter(t=>Array.isArray(t.assigneeIds)&&t.assigneeIds.includes(user));
  summary.textContent=mine.filter(t=>t.status==='Completed').length+' of '+mine.length+' assigned tasks completed';
  const visible=rows.filter(t=>mode==='completed'?t.status==='Completed':t.status!=='Completed'&&(mode==='all'||(t.assigneeIds||[]).includes(user)));
  list.replaceChildren();if(!visible.length)list.append(el('p',mode==='completed'?'No completed tasks yet.':'No tasks here yet.','tag-helper'));
  for(const task of visible){
   const item=el('article',undefined,'workspace-task'),top=el('div',undefined,'workspace-toolbar'),heading=el('h4',task.title),state=el('span',task.status||'To do','workspace-state');
   state.dataset.state=task.status||'To do';top.append(heading,state,action('Edit',()=>editTask(task)));item.append(top);
   if(task.description)item.append(el('p',task.description,'workspace-task-description'));
   item.append(el('p','Assigned to: '+((task.assigneeIds||[]).map(name).join(', ')||'Unassigned')+(task.dueDate?' · Due '+task.dueDate:''),'tag-helper'));
   if(task.characterId){const link=el('a',characters.find(c=>c.$id===task.characterId)?.name||'Linked character','creator-credit-link');link.href='#characters/profile/'+encodeURIComponent(task.characterId);item.append(link)}
   const done=action(task.status==='Completed'?'Reopen':'Mark completed',async()=>{done.disabled=true;try{const current=await request(workspaceRow('tasks',task.$id));if(!alive(view,user))return;if(current.$updatedAt!==task.$updatedAt){await load();message('Task changed elsewhere. Review it before updating.');return}await request(workspaceRow('tasks',task.$id),'PATCH',{data:{status:task.status==='Completed'?'To do':'Completed'}});if(alive(view,user))await load()}catch(e){if(alive(view,user))message(workspaceError(e))}finally{done.disabled=false}});item.append(done);list.append(item)
  }
 }
 async function load(){if(busy||!alive(view,user))return;busy=true;add.disabled=refresh.disabled=true;message('Loading tasks…');try{const result=await Promise.all([listWorkspaceCreators(),workspaceAll('tasks'),listCharacters().catch(()=>[])]);if(!alive(view,user))return;[creators,rows,characters]=result;message('');draw();add.disabled=false}catch(e){if(alive(view,user))message(workspaceError(e))}finally{busy=false;refresh.disabled=false}}
 function editTask(task){
  if(!alive(view,user)||host.querySelector('dialog'))return;
  const dialog=el('dialog',undefined,'workspace-dialog'),form=el('form',undefined,'workspace-form');dialog.setAttribute('aria-label',task?'Edit task':'New task');
  const title=el('input');title.required=true;title.maxLength=200;title.value=task?.title||'';
  const description=el('textarea');description.maxLength=10000;description.rows=4;description.value=task?.description||'';
  const state=el('select');for(const s of workspaceStates)state.append(new Option(s,s));state.value=task?.status||'To do';
  const date=el('input');date.type='date';date.value=task?.dueDate||'';
  const character=el('select');character.append(new Option('No linked character',''));for(const c of characters)character.append(new Option(c.name||'Unnamed',c.$id));if(task?.characterId&&!characters.some(c=>c.$id===task.characterId))character.append(new Option('Existing linked character',task.characterId));character.value=task?.characterId||'';
  const assigned=el('fieldset',undefined,'workspace-assignees');assigned.append(el('legend','Assign to'));const checks=[];
  const existing=new Set(task?.assigneeIds??[user]),options=[...creators];for(const id of existing)if(!options.some(c=>c.$id===id))options.push({$id:id,name:'Existing creator'});
  for(const c of options){const check=el('input');check.type='checkbox';check.checked=existing.has(c.$id);const label=el('label');label.append(check,document.createTextNode(c.name));assigned.append(label);checks.push([c.$id,check])}
  const msg=el('p','','notice');msg.hidden=true;msg.setAttribute('role','status');
  const footer=el('div',undefined,'workspace-toolbar'),save=el('button','Save task','action');save.type='submit';let saving=false,createId=crypto.randomUUID();
  const cancel=action('Cancel',()=>{if(!saving)dialog.close()});footer.append(save,cancel);
  if(task){const remove=action('Delete task',async()=>{if(saving||!confirm('Delete this task for both creators?'))return;saving=true;save.disabled=cancel.disabled=remove.disabled=true;try{const fresh=await request(workspaceRow('tasks',task.$id));if(!alive(view,user))return;if(fresh.$updatedAt!==task.$updatedAt)throw Error('Changed elsewhere');await request(workspaceRow('tasks',task.$id),'DELETE');if(alive(view,user)){dialog.close();await load()}}catch(e){msg.hidden=false;msg.textContent=e.status?workspaceError(e):'Task changed elsewhere. Reopen it before deleting.'}finally{saving=false;save.disabled=cancel.disabled=remove.disabled=false}});footer.append(remove)}
  form.append(el('h3',task?'Edit task':'New task'),workspaceField('Title',title),workspaceField('Description',description),assigned,workspaceField('Status',state),workspaceField('Due date (optional)',date),workspaceField('Linked character (optional)',character),msg,footer);dialog.append(form);host.append(dialog);dialog.addEventListener('cancel',e=>{if(saving)e.preventDefault()});dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  form.addEventListener('submit',async e=>{e.preventDefault();if(saving||!alive(view,user)||!title.value.trim())return;
   saving=true;save.disabled=cancel.disabled=true;msg.hidden=false;msg.textContent='Saving…';
   const data={title:title.value.trim(),description:description.value.trim()||null,status:state.value,assigneeIds:checks.filter(([,c])=>c.checked).map(([id])=>id),dueDate:date.value||null,characterId:character.value||null};
   try{if(task){const fresh=await request(workspaceRow('tasks',task.$id));if(!alive(view,user))return;if(fresh.$updatedAt!==task.$updatedAt){msg.textContent='Task changed elsewhere. Close and reopen it before saving.';return}await request(workspaceRow('tasks',task.$id),'PATCH',{data})}else{data.creatorId=user;await request(workspacePath('tasks'),'POST',{rowId:createId,data,permissions:[]})}if(alive(view,user)){dialog.close();await load()}}catch(e){if(alive(view,user))msg.textContent=workspaceError(e)}finally{saving=false;save.disabled=cancel.disabled=false}
  });dialog.showModal()
 }
 await load()
}
let workspacePoll=null,chatPoll=null,notificationBusy=false;
function stopWorkspacePolling(){clearInterval(workspacePoll);clearInterval(chatPoll);workspacePoll=chatPoll=null}
function workspaceReadKey(user){return 'paradox:lastReadMessage:'+user}
function lastMessageRead(user){try{return localStorage.getItem(workspaceReadKey(user))||''}catch{return ''}}
function markMessagesRead(user,stamp){try{if(stamp>lastMessageRead(user))localStorage.setItem(workspaceReadKey(user),stamp)}catch{}setUnreadNotificationCount(0)}
async function pollWorkspaceUnread(){if(!authorized||document.hidden||notificationBusy||main.dataset.section==='messages')return;const user=authorized.$id;notificationBusy=true;try{const rows=await workspaceRows('messages',{limit:1,recipient:user});if(authorized?.$id===user&&main.dataset.section!=='messages')setUnreadNotificationCount(rows.some(r=>r.$createdAt>lastMessageRead(user))?1:0)}catch{}finally{notificationBusy=false}}
function startWorkspacePolling(){stopWorkspacePolling();void syncWorkspaceCreator().catch(()=>{});void pollWorkspaceUnread();workspacePoll=setInterval(()=>void pollWorkspaceUnread(),60000)}
async function renderDirectMessages(view){
 const user=authorized.$id,body=characterShell('Direct messages'),header=el('div',undefined,'workspace-toolbar'),title=el('h3','Creator chat'),refresh=action('Refresh',()=>void load());header.append(title,refresh);
 const info=el('p','Connecting…','tag-helper'),history=el('div',undefined,'workspace-chat-history'),status=el('p','','notice');status.hidden=true;status.setAttribute('role','status');
 const older=action('Load older messages',()=>void load(true));older.hidden=true;
 const form=el('form',undefined,'workspace-chat-compose'),input=el('textarea');input.rows=3;input.maxLength=5000;input.required=true;input.placeholder='Write a message…';input.setAttribute('aria-label','Message');const send=el('button','Send','action');send.type='submit';send.disabled=input.disabled=true;form.append(input,send);body.append(header,info,older,history,status,form);
 let peer=null,creators=[],messages=new Map(),cursor='',loading=false,sending=false,pending=null;
 function message(t){status.hidden=!t;status.textContent=t}
 function draw(){
  if(!alive(view,user))return;
  const bottom=history.scrollHeight-history.scrollTop-history.clientHeight<80;
  const oldHeight=history.scrollHeight,oldTop=history.scrollTop;
  const rows=[...messages.values()].sort((a,b)=>a.$createdAt.localeCompare(b.$createdAt)||a.$id.localeCompare(b.$id));
  history.replaceChildren();if(!rows.length)history.append(el('p','No messages yet. Say hello!','tag-helper'));
  for(const r of rows){const bubble=el('article',undefined,'workspace-chat-bubble '+(r.senderId===user?'own':'other'));const name=r.senderId===user?'You':creators.find(c=>c.$id===r.senderId)?.name||'Creator';const date=new Date(r.$createdAt);bubble.append(el('small',name+' · '+(Number.isNaN(date.getTime())?'':date.toLocaleString()),'tag-helper'),el('p',r.body));history.append(bubble)}
  if(bottom||oldHeight===0)history.scrollTop=history.scrollHeight;else history.scrollTop=oldTop;
  const latest=rows.filter(r=>r.recipientId===user).at(-1)?.$createdAt;if(latest&&document.visibilityState==='visible')markMessagesRead(user,latest);
 }
 async function load(previous=false){
  if(loading||!alive(view,user)||document.hidden)return;loading=true;refresh.disabled=older.disabled=true;
  const savedHeight=history.scrollHeight,savedTop=history.scrollTop;
  try{
   creators=await listWorkspaceCreators();if(!alive(view,user))return;
   const others=creators.filter(c=>c.$id!==user);
   peer=others.length===1?others[0]:null;info.textContent=peer?'Conversation with '+peer.name:others.length===0?'Your friend must sign in once to join the workspace.':'More than two creator accounts are registered. Chat is disabled until a private conversation system is configured.';
   input.disabled=send.disabled=!peer||sending;
   if(!peer){message('');return}
   const rows=await workspaceRows('messages',{limit:50,cursor:previous?cursor:''});if(!alive(view,user))return;
   for(const r of rows)if((r.senderId===user&&r.recipientId===peer.$id)||(r.recipientId===user&&r.senderId===peer.$id))messages.set(r.$id,r);
   if(previous||!cursor){cursor=rows.at(-1)?.$id||cursor;older.hidden=rows.length<50}
   draw();if(previous)history.scrollTop=savedTop+history.scrollHeight-savedHeight;
   if(!sending)message('')
  }catch(e){if(alive(view,user))message(workspaceError(e))}
  finally{loading=false;refresh.disabled=older.disabled=false}
 }
 form.addEventListener('submit',async e=>{e.preventDefault();const body=input.value.trim();if(sending||!peer||!body||!alive(view,user))return;sending=true;input.disabled=send.disabled=true;message('Sending…');if(!pending||pending.body!==body||pending.peer!==peer.$id)pending={body,peer:peer.$id,id:crypto.randomUUID()};
  try{let row;try{row=await request(workspacePath('messages'),'POST',{rowId:pending.id,data:{senderId:user,recipientId:peer.$id,body},permissions:[]})}catch(e){if(e.status!==409)throw e;row=await request(workspaceRow('messages',pending.id));if(row.senderId!==user||row.recipientId!==peer.$id||row.body!==body)throw e}if(!alive(view,user))return;messages.set(row.$id,row);input.value='';pending=null;message('');draw();history.scrollTop=history.scrollHeight}
  catch(e){if(alive(view,user))message(workspaceError(e))}finally{sending=false;if(alive(view,user))input.disabled=send.disabled=!peer}
 });
 clearInterval(chatPoll);chatPoll=setInterval(()=>{if(!alive(view,user)){clearInterval(chatPoll);chatPoll=null;return}void load()},20000);
 await load()
}

neonTheme.textContent += "\n.creator-profile-actions{display:grid;gap:8px}.creator-pronouns{font-size:15px;color:var(--ink)!important}\n.workspace-toolbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.workspace-toolbar h3,.workspace-toolbar h4{margin:0 auto 0 0}.workspace-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.workspace-tabs .selected{border-color:var(--cyan);box-shadow:0 0 6px var(--cyan)}\n.workspace-task-list{display:grid;gap:10px;margin:12px 0}.workspace-task{padding:14px;background:color-mix(in srgb,var(--cyan) 7%,#25292b);border:1px solid #596477;display:grid;gap:9px}.workspace-task h4{font:24px var(--heading);color:var(--cyan);overflow-wrap:anywhere}.workspace-task p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.workspace-task>.action{justify-self:start;font-size:16px}.workspace-state{border:1px solid #79758a;padding:4px 8px;font-size:13px;color:var(--ink)}.workspace-state[data-state=\"Completed\"]{color:#8ce4a6}.workspace-state[data-state=\"Needs discussion\"]{color:var(--pink)}\n.workspace-field{display:grid;gap:6px;margin:8px 0;color:var(--ink);font:20px var(--heading)}.workspace-field input,.workspace-field textarea,.workspace-field select,.workspace-chat-compose textarea{box-sizing:border-box;width:100%;min-width:0;padding:10px;font:16px var(--body);background:#1b2128;color:#f5f3fa;border:1px solid #596f80}.workspace-form{display:grid;gap:8px}.workspace-assignees{display:flex;gap:14px;flex-wrap:wrap;border:1px solid #665780}.workspace-assignees label{display:flex;gap:6px;align-items:center}\ndialog.workspace-dialog{width:min(650px,calc(100% - 32px));max-height:calc(100dvh - 32px);overflow:auto;background:#25323b!important;color:#f5f3fa;border:1px solid var(--cyan);padding:22px;box-sizing:border-box}dialog.workspace-dialog::backdrop{background:#07070ac9}\n.workspace-chat-history{height:min(55vh,530px);min-height:220px;overflow:auto;display:flex;flex-direction:column;gap:12px;padding:14px;border:1px solid #596f80;background:#171b20aa;overscroll-behavior:contain}.workspace-chat-bubble{max-width:85%;align-self:flex-start;background:#303342;border:1px solid #596f80;padding:10px 14px;border-radius:4px 12px 12px 12px;overflow-wrap:anywhere}.workspace-chat-bubble.own{align-self:flex-end;background:color-mix(in srgb,var(--cyan) 15%,#202831);border-color:var(--cyan);border-radius:12px 4px 12px 12px}.workspace-chat-bubble p{margin:6px 0 0;white-space:pre-wrap;color:#f7f5fa}.workspace-chat-compose{display:flex;align-items:flex-end;gap:12px;margin:12px 0}.workspace-chat-compose textarea{flex:1;resize:vertical}.workspace-chat-compose button{flex:none}\n@media(max-width:600px){.workspace-toolbar .action{font-size:16px}.workspace-chat-compose{flex-wrap:wrap}.workspace-chat-compose textarea{flex-basis:100%}.workspace-chat-compose button{margin-left:auto}.workspace-chat-bubble{max-width:95%}}\n";
neonTheme.textContent += ".plot-grid .plot-card-wrap[data-plot-category=archive]{grid-column:1/-1}.plot-grid .plot-card-wrap[data-plot-category=archive] .plot-card{min-height:112px}.plot-grid .plot-card-wrap[data-plot-category=archive] .plot-card-body{padding-top:8px}.plot-grid .plot-card-wrap:is([data-plot-category=mainstory],[data-plot-category=worldbuilding],[data-plot-category=timeline]) .plot-card-title{color:var(--cyan)}.plot-grid .plot-card-wrap:is([data-plot-category=ideas],[data-plot-category=archive]) .plot-card-title{color:var(--pink)}";
neonTheme.textContent += ".plot-decoration.cosmos{background:linear-gradient(125deg,color-mix(in srgb,var(--motif-secondary,var(--pink)) 13%,var(--motif-base,#25263b)),color-mix(in srgb,var(--motif-base,#25263b) 55%,#090a13));}.plot-decoration.cosmos svg{width:100%;height:100%;display:block;image-rendering:pixelated}";

/* Story hub and shared, ordered plotlines. Existing category IDs are preserved. */
const storyEntryPath=plotPath.slice(0,plotPath.lastIndexOf('/tables/'))+'/tables/plotentries/rows';
const storyEntryRow=id=>storyEntryPath+'/'+encodeURIComponent(id);
const storyCount=n=>n+' '+(n===1?'entry':'entries');
const storyOrder=(a,b)=>(a.position??0)-(b.position??0)||String(a.$createdAt).localeCompare(String(b.$createdAt))||a.$id.localeCompare(b.$id);
const storyGroups=['mainstory','subplots'];
async function listStoryEntries(){
 const rows=[];let cursor='';
 for(;;){
  const p=new URLSearchParams();p.append('queries[]',query('limit',[100]));if(cursor)p.append('queries[]',query('cursorAfter',[cursor]));
  const result=await request(storyEntryPath+'?'+p);if(!Array.isArray(result?.rows))throw Error('Invalid plotline response');
  rows.push(...result.rows.filter(r=>storyGroups.includes(r.categoryId)||storyGroups.some(g=>r.categoryId===g+'-milestones')));
  if(result.rows.length<100)return rows.sort(storyOrder);
  const next=result.rows.at(-1)?.$id;if(!next||next===cursor)throw Error('Pagination failed');cursor=next;
 }
}
function storyError(e){return e.status===404?'Plot Entries table is not connected yet. Complete the Appwrite setup.':e.status===409?'This plotline changed elsewhere. Refresh before editing.':workspaceError(e)}
function storyDiagram(branch){
 const holder=el('div',undefined,'story-diagram');
 holder.innerHTML='<svg viewBox="0 0 360 70" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+
 (branch?'<path d="M12 36H180M108 36V12H278M180 36V60H278M248 12V28H340"/><circle cx="12" cy="36" r="3" fill="currentColor"/><circle cx="278" cy="12" r="3" fill="currentColor"/><circle cx="278" cy="60" r="3" fill="currentColor"/><circle cx="340" cy="28" r="3" fill="currentColor"/>':'<path d="M12 35H348"/><circle cx="12" cy="35" r="4" fill="currentColor"/><circle cx="348" cy="35" r="4" fill="currentColor"/>')+'</svg>';
 return holder
}
function renderStoryLanding(wrap,categories,view,user){
 const shell=el('section',undefined,'story-landing'),banner=el('div',undefined,'story-landing-banner plot-card'),top=el('div',undefined,'plot-card-title');
 const cat=categories.find(c=>c.$id==='mainstory');if(cat)plotCover(banner,cat);
 top.append(plotIcon('book'),el('span','Story'));banner.append(top);
 const grid=el('div',undefined,'story-landing-grid'),counts=[];
 for(const [id,title,desc,route] of [['mainstory','Main','Central storyline','plot/mainstory/main'],['subplots','Subplot','Side stories','plot/subplots']]){
  const a=el('a',undefined,'story-choice');a.dataset.group=id;a.href='#'+route;
  const count=el('small','— entries','story-choice-count');counts.push([id,count]);
  a.append(el('h3',title),el('p',desc),storyDiagram(id==='subplots'),count);grid.append(a);
 }
 shell.append(banner,grid);wrap.append(shell);
 void listStoryEntries().then(rows=>{if(alive(view,user))for(const [id,node] of counts)node.textContent=storyCount(rows.filter(r=>r.categoryId===id).length)}).catch(()=>{});
}
function storyTimeline(rows,open){
 const wrap=el('div',undefined,'story-timeline'),scroll=el('div',undefined,'story-timeline-scroll'),track=el('div',undefined,'story-timeline-track');
 const marks=rows;
 track.style.minWidth=Math.max(300,(marks.length+2)*112)+'px';
 track.append(el('div',undefined,'story-timeline-line'));
 const nodes=[{label:'Start'},...marks.map(r=>({label:r.title,row:r})),{label:'End'}];
 nodes.forEach((n,i)=>{
  const point=el('div',undefined,'story-timeline-point');point.style.left=(i/(nodes.length-1)*100)+'%';
  point.classList.toggle('endpoint',!n.row);point.classList.toggle('above',!!n.row&&i%2===0);
  const dot=n.row?action('●',()=>open(n.row)):el('span');dot.className='story-timeline-dot';if(n.row){dot.setAttribute('aria-label','Open '+n.row.title);dot.title=n.row.title}
  const label=el('span',n.label,'story-timeline-label');point.append(dot,label);track.append(point);
 });
 scroll.append(track);wrap.append(scroll);return wrap
}
async function renderStoryBoard(wrap,group,view,user){
 wrap.classList.add('story-board-wrap');const heading=wrap.querySelector('.plot-heading');if(heading)heading.append(action('← Story',()=>{location.hash='plot/mainstory'}));
 const board=el('section',undefined,'story-board'),bar=el('header',undefined,'story-board-header'),title=el('h2',group==='mainstory'?'Main':'Subplot'),edit=action('Edit',()=>{editing=!editing;draw()});edit.disabled=true;bar.append(title,edit);
 const content=el('div',undefined,'story-board-content'),notice=plotStatus('Loading plotlines…');board.append(bar,content,notice);wrap.append(board);
 let rows=[],milestones=[],editing=false,selectedMilestone=null;
 const open=(row,accent='neutral')=>storyEntryDialog(board,group,row,rows,view,user,async()=>{await load()},milestones,editing,accent);
 const openMilestone=row=>{if(editing)storyMilestoneDialog(board,group,row,milestones,view,user,load);else{selectedMilestone=selectedMilestone===row.$id?null:row.$id;draw()}};
 function draw(){
  if(!alive(view,user))return;edit.textContent=editing?'Done':'Edit';edit.setAttribute('aria-pressed',String(editing));content.replaceChildren(storyTimeline(milestones,openMilestone));
  if(editing||!rows.length){const actions=el('div',undefined,'story-board-actions');actions.append(action('+ Add plotline',()=>open(null)));if(editing)actions.append(action('+ Add milestone',()=>storyMilestoneDialog(board,group,null,milestones,view,user,load)));content.append(actions)}
  const region=el('div',undefined,'story-scroll-region'),scroller=el('div',undefined,'story-card-scroll'),grid=el('div',undefined,'story-card-grid');
  scroller.tabIndex=0;scroller.setAttribute('aria-label','Scrollable plotlines');
  if(selectedMilestone){const active=milestones.find(m=>m.$id===selectedMilestone);if(active){const filter=el('div',undefined,'story-board-actions');filter.append(el('span','Milestone: '+active.title),action('Show all plotlines',()=>{selectedMilestone=null;draw()}));content.append(filter)}else selectedMilestone=null}
  const visible=selectedMilestone?rows.filter(r=>r.milestone===selectedMilestone):rows;
  for(const [i,row] of visible.entries()){
   const card=el('article',undefined,'story-entry-card');card.dataset.accent=['neutral','pink','cyan','cyan','neutral','pink'][i%6];card.dataset.imageSide=['left','right','right','right','left','left'][i%6];card.dataset.titleSide=['right','left','left','left','right','right'][i%6];card.dataset.pattern=String(i%6);card.style.setProperty('--story-span',String([7,12,11,11,12,7][i%6]));
   const narrow=i%6===0||i%6===5;
   if(narrow&&row.coverId)card.append(applyStoryCrop(plotPrivateImage(row.coverId,'story-entry-cover story-card-portrait'),storyCrop(row.coverCrop)));
   else if(!narrow&&(row.backgroundId||row.coverId))card.append(applyStoryCrop(plotPrivateImage(row.backgroundId||row.coverId,'story-entry-cover story-card-landscape'),storyCrop(row.backgroundCrop)));
   const button=action('',()=>open(row,card.dataset.accent));button.className='story-entry-open';button.setAttribute('aria-label',(editing?'Edit ':'Read ')+row.title);
   button.append(el('h3',row.title),el('p',row.summary||'No summary yet.'));
   if(row.milestone){const m=milestones.find(m=>m.$id===row.milestone);button.append(el('small',m?.title||row.milestone,'story-entry-label'));}
   card.append(button);grid.append(card)
  }
  if(!visible.length)grid.append(el('p',selectedMilestone?'No plotlines linked to this milestone yet.':'No plotlines yet. Add your first story entry!','story-empty'));
  const arrows=el('div',undefined,'story-scroll-arrows'),up=action('↑',()=>scroller.scrollBy({top:-Math.max(180,scroller.clientHeight*.85),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})),down=action('↓',()=>scroller.scrollBy({top:Math.max(180,scroller.clientHeight*.85),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
  up.setAttribute('aria-label','Scroll plotlines up');down.setAttribute('aria-label','Scroll plotlines down');arrows.append(up,down);
  function updateArrows(){up.disabled=scroller.scrollTop<=1;down.disabled=scroller.scrollTop+scroller.clientHeight>=scroller.scrollHeight-2}
  scroller.append(grid);region.append(scroller,arrows);content.append(region);
  scroller.addEventListener('scroll',updateArrows,{passive:true});requestAnimationFrame(updateArrows);
  const observer=new ResizeObserver(updateArrows);observer.observe(scroller);observer.observe(grid);
  // Disconnect the observer when this rendering is replaced.
  const mutation=new MutationObserver(()=>{if(!scroller.isConnected){observer.disconnect();mutation.disconnect()}});
  mutation.observe(main,{subtree:true,childList:true});
 }
 async function load(){
  notice.hidden=false;notice.textContent='Loading plotlines…';edit.disabled=true;
  try{const all=await listStoryEntries();if(!alive(view,user))return;rows=all.filter(r=>r.categoryId===group);milestones=all.filter(r=>r.categoryId===group+'-milestones');notice.hidden=true;edit.disabled=false;draw()}
  catch(e){if(!alive(view,user))return;notice.textContent=storyError(e);if(!content.children.length)content.append(storyTimeline([],()=>{}));}
 }
 await load()
}

/* Non-destructive framing for the portrait-shaped plotline reader cover. */
function storyCrop(value){
 let v;try{v=JSON.parse(value||'null')}catch{}
 const clamp=(n,min,max,base)=>typeof n==='number'&&Number.isFinite(n)?Math.min(max,Math.max(min,n)):base;
 return {x:clamp(v?.x,0,100,50),y:clamp(v?.y,0,100,50),zoom:clamp(v?.zoom,1,3,1)}
}
function applyStoryCrop(node,crop){
 node.style.setProperty('--crop-x',crop.x+'%');node.style.setProperty('--crop-y',crop.y+'%');node.style.setProperty('--crop-zoom',String(crop.zoom));return node
}

function storyCropEditor(row,cover,background,accent){
 const panel=el('fieldset',undefined,'story-crop-editor');panel.append(el('legend','Image positioning'));panel.dataset.accent=accent;
 const tabs=el('div',undefined,'story-crop-tabs'),frame=el('div',undefined,'story-crop-frame'),controls=el('div',undefined,'story-crop-controls'),layout=el('div',undefined,'story-crop-layout');
 const slots={cover,background},crops={cover:storyCrop(row?.coverCrop),background:storyCrop(row?.backgroundCrop)},initial={cover:row?.coverCrop||null,background:row?.backgroundCrop||null};
 let active='cover',localUrl='',drag=null;const inputs={},buttons={};
 for(const [key,label] of [['cover','Cover'],['background','Background']]){
  const button=action(label,()=>{active=key;preview()});buttons[key]=button;tabs.append(button);
 }
 panel.append(tabs);
 const zoomText=el('small'),hint=el('small');
 function refresh(){
  const crop=crops[active];applyStoryCrop(frame,crop);
  for(const key of Object.keys(inputs))inputs[key].value=String(crop[key]);
  zoomText.textContent=Math.round(crop.zoom*100)+'%';
 }
 for(const [key,label,min,max,step] of [['x','Horizontal position',0,100,1],['y','Vertical position',0,100,1],['zoom','Zoom',1,3,.01]]){
  const input=el('input');input.type='range';input.min=String(min);input.max=String(max);input.step=String(step);inputs[key]=input;
  input.addEventListener('input',()=>{crops[active][key]=Number(input.value);refresh()});controls.append(workspaceField(label,input));
 }
 const reset=action('Reset framing',()=>{crops[active]=storyCrop(null);refresh()});
 controls.append(zoomText,reset,hint);layout.append(controls,frame);panel.append(layout);
 function disposePreview(){
  drag=null;if(localUrl){URL.revokeObjectURL(localUrl);localUrl=''}
  const old=frame.firstElementChild;if(old){const state=portraitNodes.get(old);portraitObserver.unobserve(old);if(state?.url)URL.revokeObjectURL(state.url);portraitNodes.delete(old)}frame.replaceChildren()
 }
 function source(key){
  const slot=slots[key];if(slot.remove.checked)return null;
  const file=slot.file.files?.[0];return file?{file}:slot.id?{id:slot.id}:null
 }
 function preview(){
  disposePreview();panel.dataset.mode=active;
  for(const [key,button] of Object.entries(buttons)){button.setAttribute('aria-pressed',String(key===active));button.classList.toggle('selected',key===active)}
  frame.setAttribute('aria-label','Drag to position '+active+' artwork');
  let chosen=source(active);const fallback=active==='background'&&!chosen;if(fallback)chosen=source('cover');
  const valid=!!chosen&&(!chosen.file||validPlotImage(chosen.file));
  for(const input of Object.values(inputs))input.disabled=!valid;reset.disabled=!valid;
  hint.textContent=fallback&&valid?'Using cover artwork as the background. Adjust its framing independently.':'Drag the image or use the sliders. The original file stays unchanged.';
  if(!valid){frame.append(el('span',chosen?'Choose a valid image up to 5 MB.':'No '+active+' image selected.','story-crop-empty'));refresh();return}
  if(chosen.file){localUrl=URL.createObjectURL(chosen.file);const node=el('div',undefined,'story-crop-art'),img=el('img');img.alt=active+' preview';img.draggable=false;img.src=localUrl;node.append(img);frame.append(node)}
  else frame.append(plotPrivateImage(chosen.id,'story-crop-art'));
  refresh()
 }
 for(const [key,slot] of Object.entries(slots)){
  slot.file.addEventListener('change',()=>{if(slot.file.files?.length){crops[key]=storyCrop(null);slot.remove.checked=false;active=key}else crops[key]=storyCrop(initial[key]);preview()});
  slot.remove.addEventListener('change',()=>{if(slot.remove.checked){slot.file.value='';crops[key]=storyCrop(null)}else crops[key]=storyCrop(initial[key]);preview()});
 }
 frame.addEventListener('pointerdown',e=>{if(e.button!==0)return;const img=frame.querySelector('img');if(!img?.naturalWidth)return;const crop=crops[active],w=frame.clientWidth,h=frame.clientHeight,scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*crop.zoom;drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:crop.x,py:crop.y,dx:Math.max(0,img.naturalWidth*scale-w),dy:Math.max(0,img.naturalHeight*scale-h)};frame.setPointerCapture(e.pointerId);e.preventDefault()});
 frame.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const crop=crops[active],clamp=n=>Math.min(100,Math.max(0,n));if(drag.dx>0)crop.x=clamp(drag.px-(e.clientX-drag.x)*100/drag.dx);if(drag.dy>0)crop.y=clamp(drag.py-(e.clientY-drag.y)*100/drag.dy);refresh()});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])frame.addEventListener(event,()=>{drag=null});
 frame.addEventListener('dragstart',e=>e.preventDefault());
 function value(key){const c=crops[key];return JSON.stringify({x:Math.round(c.x*100)/100,y:Math.round(c.y*100)/100,zoom:Math.round(c.zoom*100)/100})}
 function changed(key){return JSON.stringify(crops[key])!==JSON.stringify(storyCrop(initial[key]))||!!initial[key]&&(slots[key].remove.checked||!!slots[key].file.files?.length)}
 preview();return {panel,dispose:disposePreview,changed,value}
}

function storyEntryDialog(host,group,row,rows,view,user,reload,milestones=[],editing=false,accent='neutral'){
 if(!alive(view,user)||host.querySelector('dialog'))return;
 const d=el('dialog',undefined,'workspace-dialog story-entry-dialog');d.setAttribute('aria-label',row?'Plotline':'New plotline');host.append(d);d.addEventListener('close',()=>d.remove(),{once:true});
 let busy=false,disposeCrop=()=>{};d.addEventListener('close',()=>disposeCrop(),{once:true});d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 async function deleteEntry(msg){
  if(!row||busy||!alive(view,user)||!confirm('Permanently delete "'+row.title+'"? This removes the plotline for both creators and cannot be undone. Its milestone and original artwork will be kept.'))return;
  busy=true;const buttons=[...d.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);msg.hidden=false;msg.textContent='Deleting…';
  try{
   const fresh=await request(storyEntryRow(row.$id));
   if(!alive(view,user))return;
   if(fresh.categoryId!==group||fresh.$updatedAt!==row.$updatedAt){const err=Error('Conflict');err.status=409;throw err}
   await request(storyEntryRow(row.$id),'DELETE');
   if(alive(view,user)){d.close();await reload()}
  }catch(e){if(alive(view,user))msg.textContent=e.status===404?'This plotline is no longer available. Close and refresh the board.':storyError(e)}
  finally{busy=false;buttons.forEach(b=>b.disabled=false)}
 }
 function read(){
  disposeCrop();disposeCrop=()=>{};d.replaceChildren();d.classList.add('story-reading');d.dataset.accent=accent;
  if(row.backgroundId||row.coverId)d.append(applyStoryCrop(plotPrivateImage(row.backgroundId||row.coverId,'story-reading-wallpaper'),storyCrop(row.backgroundCrop)));
  const header=el('header',undefined,'story-reading-header'),h=el('h2',row.title),close=action('×',()=>{if(!busy)d.close()});
  close.classList.add('story-reading-close');close.setAttribute('aria-label','Close plotline');header.append(h,close);d.append(header);
  const layout=el('div',undefined,'story-reading-layout'),details=el('div',undefined,'story-reading-details');
  if(row.coverId)layout.classList.add('has-cover');
  const copy=el('div',undefined,'story-reading-copy');
  if(row.milestone)copy.append(el('p',milestones.find(m=>m.$id===row.milestone)?.title||row.milestone,'story-detail-milestone'));
  if(row.summary)copy.append(el('p',row.summary,'story-detail-summary'));
  copy.append(el('p',row.content||'No story text yet.','story-detail-text'));
  const msg=plotStatus();msg.hidden=true;
  const bar=el('div',undefined,'workspace-toolbar story-reading-actions'),del=action('Delete',()=>deleteEntry(msg));del.classList.add('story-delete');
  bar.append(action('Edit',form),del);details.append(copy,msg,bar);layout.append(details);
  if(row.coverId)layout.append(applyStoryCrop(plotPrivateImage(row.coverId,'story-reading-cover'),storyCrop(row.coverCrop)));
  d.append(layout)
 }
 function form(){
  d.classList.remove('story-reading');d.replaceChildren();d.append(el('h2',row?'Edit plotline':'New plotline'));
  const f=el('form',undefined,'workspace-form');d.append(f);
  const field=(label,key,max,tag='input')=>{const node=el(tag);node.maxLength=max;node.value=row?.[key]??'';f.append(workspaceField(label,node));return node};
  const title=field('Title *','title',150);title.required=true;
  const summary=field('Card summary','summary',500,'textarea');summary.rows=3;
  const content=field('Story text','content',60000,'textarea');content.rows=9;
  const position=el('input');position.type='number';position.min='0';position.max='1000000';position.step='1';position.required=true;position.value=String(row?.position??Math.min(1000000,Math.max(0,...rows.map(r=>r.position||0))+10));f.append(workspaceField('Story order',position));
  const milestone=el('select');const none=el('option','No milestone');none.value='';milestone.append(none);for(const m of milestones){const o=el('option',m.title);o.value=m.$id;milestone.append(o)}if(row?.milestone&&!milestones.some(m=>m.$id===row.milestone)){const o=el('option',row.milestone+' (previous label)');o.value=row.milestone;milestone.append(o)}milestone.value=row?.milestone||'';f.append(workspaceField('Linked milestone (optional)',milestone));
  const imageFields=el('div',undefined,'story-image-fields');
  function imageSlot(key,label){
   const wrap=el('div'),file=el('input');file.type='file';file.accept='.jpg,.jpeg,.png,.webp,.gif';
   const id=row?.[key+'Id']||null,remove=el('input');remove.type='checkbox';
   wrap.append(workspaceField('Optional '+label+' image (up to 5 MB)',file));
   if(id){const l=el('label',' Remove current '+label,'plot-check');l.prepend(remove);wrap.append(l)}
   if(key==='background')wrap.append(el('small','Uses cover artwork when no separate background is selected.','tag-helper'));
   imageFields.append(wrap);return {file,remove,id}
  }
  const cover=imageSlot('cover','cover'),background=imageSlot('background','background');f.append(imageFields);
  const cropEditor=storyCropEditor(row,cover,background,accent);f.append(cropEditor.panel);disposeCrop=cropEditor.dispose;
  const msg=plotStatus();msg.hidden=true;f.append(msg);
  const bar=el('div',undefined,'workspace-toolbar'),save=el('button','Save','action');save.type='submit';const cancel=action('Cancel',()=>{if(!busy){if(row)read();else d.close()}});bar.append(save,cancel);f.append(bar);
  const id=row?.$id??crypto.randomUUID();const pending={};let deleteButton=null;
  if(row){
   deleteButton=action('Delete plotline',()=>deleteEntry(msg));
   deleteButton.classList.add('story-delete');
   const danger=el('div',undefined,'story-delete-row');danger.append(deleteButton);f.append(danger);
  }
  f.addEventListener('submit',async e=>{
   e.preventDefault();if(busy||!alive(view,user))return;msg.hidden=false;
   const pos=Number(position.value),images={cover,background};
   if(!title.value.trim()||!Number.isInteger(pos)||pos<0||pos>1000000){msg.textContent='Enter a title and valid story order.';return}
   const snapshot={};
   for(const [key,slot] of Object.entries(images)){
    const chosen=slot.file.files?.[0];if(chosen&&(!validPlotImage(chosen)||slot.remove.checked)){msg.textContent='Choose a valid '+key+' image up to 5 MB, or remove the current image.';return}
    snapshot[key]={chosen,remove:slot.remove.checked,id:slot.id,cropChanged:cropEditor.changed(key),crop:cropEditor.value(key)}
   }
   const data={categoryId:group,title:title.value.trim(),summary:summary.value.trim()||null,content:content.value.trim()||null,position:pos,milestone:milestone.value.trim()||null};
   busy=true;const enabled=[...f.querySelectorAll('button,input,textarea,select')].filter(n=>!n.disabled);enabled.forEach(n=>n.disabled=true);msg.textContent='Saving…';
   try{
    if(row){const fresh=await request(storyEntryRow(id));if(fresh.$updatedAt!==row.$updatedAt){const err=Error('Conflict');err.status=409;throw err}}
    if(!alive(view,user))return;
    for(const [key,v] of Object.entries(snapshot)){
     let imageId=v.remove?null:v.id;
     if(v.chosen){if(!pending[key]||pending[key].file!==v.chosen)pending[key]={file:v.chosen,id:crypto.randomUUID()};imageId=await uploadPlotImage(v.chosen,pending[key].id)}
     if(!alive(view,user))return;
     if(key==='cover'||v.chosen||v.remove)data[key+'Id']=imageId;
     if(v.cropChanged)data[key+'Crop']=(imageId||key==='background')?v.crop:null;
    }
    if(row)await request(storyEntryRow(id),'PATCH',{data});else await request(storyEntryPath,'POST',{rowId:id,data,permissions:[]});
    if(alive(view,user)){d.close();await reload()}
   }catch(e){if(alive(view,user))msg.textContent=e.status===400&&/coverCrop|backgroundCrop|backgroundId/.test(String(e.appwriteDetail||e.message||''))?'Check the optional coverCrop, backgroundId and backgroundCrop columns in Plot Entries. Your previous plotline is unchanged.':storyError(e)}
   finally{busy=false;enabled.forEach(n=>n.disabled=false)}
  });
 }
 if(row&&!editing)read();else form();d.showModal()
}

neonTheme.textContent += "\n.story-landing{position:relative;isolation:isolate;background:var(--panel);border:1px solid color-mix(in srgb,var(--cyan) 20%,transparent);padding-bottom:22px;overflow:hidden}\n.story-landing-banner.plot-card{min-height:295px;height:auto;border:0;background:var(--panel);pointer-events:none}\n.story-landing-banner.plot-card .plot-card-title{font:clamp(36px,4vw,60px) var(--heading);padding:26px 30px;color:var(--cyan);min-height:100px}\n.story-landing-banner .plot-icon{width:42px;height:42px}\n.story-landing-grid{position:relative;z-index:4;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;padding:0 18px;margin-top:-113px}\n.story-choice{--story-color:var(--cyan);display:flex;flex-direction:column;min-width:0;background:color-mix(in srgb,var(--story-color) 20%,var(--surface-deep));border:1px solid color-mix(in srgb,var(--story-color) 35%,transparent);color:var(--ink);text-decoration:none;transition:border-color .15s,box-shadow .15s}\n.story-choice[data-group=subplots]{--story-color:var(--pink)}\n.story-choice:hover,.story-choice:focus-visible{border-color:var(--story-color);box-shadow:0 0 14px color-mix(in srgb,var(--story-color) 30%,transparent)}\n.story-choice h3{margin:0;padding:16px;text-align:center;background:color-mix(in srgb,var(--panel) 83%,transparent);color:var(--white);font:clamp(38px,5vw,68px) var(--heading)}\n.story-choice p{margin:18px 22px 4px;font:clamp(22px,3vw,34px) var(--heading)}\n.story-diagram{padding:10px 24px;color:var(--white);min-height:60px}.story-diagram svg{display:block;width:100%;height:auto;max-height:80px}\n.story-choice-count{padding:12px 22px 18px;font:24px var(--heading)}\n.story-board-wrap{max-width:1450px}\n.story-board{padding:clamp(12px,3vw,45px);background:color-mix(in srgb,var(--surface-deep) 44%,transparent);min-width:0}\n.story-board-header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 25px;background:var(--panel)}\n.story-board-header h2{margin:0;font:clamp(36px,5vw,64px) var(--heading);color:var(--white)}\n.story-board-header .action{font-size:26px}\n.story-timeline{background:color-mix(in srgb,var(--cyan) 22%,var(--panel));padding:10px 22px}\n.story-timeline-scroll{overflow-x:auto;padding:0 40px}\n.story-timeline-track{height:150px;position:relative;margin:0 15px}\n.story-timeline-line{position:absolute;height:5px;border-radius:4px;top:50%;left:0;right:0;background:color-mix(in srgb,var(--ink) 70%,var(--panel));transform:translateY(-50%)}\n.story-timeline-point{position:absolute;top:50%;width:0;height:0;color:var(--ink)}\n.story-timeline-dot{display:block;position:absolute;left:0;top:0;width:18px;height:18px;transform:translate(-50%,-50%);border:1px solid var(--panel);border-radius:50%;background:var(--muted);padding:0!important;color:transparent!important;cursor:pointer}\n.story-timeline-point.endpoint .story-timeline-dot{width:29px;height:29px;cursor:default}\n.story-timeline-label{position:absolute;top:20px;left:0;transform:translateX(-50%);width:105px;text-align:center;overflow-wrap:anywhere;font:18px var(--heading);line-height:1.05}\n.story-timeline-point:not(.endpoint) .story-timeline-label:before{content:'';position:absolute;bottom:100%;left:50%;height:13px;border-left:1px solid var(--muted)}\n.story-timeline-point.above .story-timeline-label{top:auto;bottom:20px}\n.story-timeline-point.above .story-timeline-label:before{top:100%;bottom:auto}\n.story-timeline-point.endpoint .story-timeline-label{top:44px;font-size:23px}\n.story-board-actions{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:15px 0}\n.story-scroll-region{display:grid;grid-template-columns:minmax(0,1fr) 35px;gap:10px;margin-top:24px}\n.story-card-scroll{max-height:420px;overflow-y:auto;overscroll-behavior:contain;padding:2px;scrollbar-width:thin;scrollbar-color:var(--muted) transparent}\n.story-card-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}\n.story-entry-card{--entry-accent:var(--ink);position:relative;isolation:isolate;min-width:0;min-height:190px;background:color-mix(in srgb,var(--cyan) 13%,var(--panel));border:2px solid var(--entry-accent);overflow:hidden}\n.story-entry-card[data-accent=pink]{--entry-accent:var(--pink)}.story-entry-card[data-accent=cyan]{--entry-accent:var(--cyan)}\n.story-entry-cover{position:absolute;inset:0;z-index:-1;opacity:.55;mask-image:linear-gradient(to left,#000,transparent 90%)}\n.story-entry-card[data-image-side=left] .story-entry-cover{mask-image:linear-gradient(to right,#000,transparent 90%)}\n.story-entry-cover img,.story-detail-cover img{width:100%;height:100%;object-fit:cover;display:block}\n.story-entry-open{display:flex;flex-direction:column;align-items:flex-start;text-align:left;width:100%;height:100%;min-height:190px;padding:14px;border:0;background:transparent;color:var(--ink);cursor:pointer}\n.story-entry-open:hover,.story-entry-open:focus-visible{background:color-mix(in srgb,var(--entry-accent) 9%,transparent)}\n.story-entry-open h3{font:clamp(25px,3vw,36px) var(--heading);margin:0 0 10px;color:var(--entry-accent);overflow-wrap:anywhere}\n.story-entry-open p{font:14px/1.5 var(--body);margin:0 0 12px;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;white-space:pre-wrap;text-shadow:0 1px 3px #000}\n.story-entry-label{margin-top:auto;background:var(--panel);padding:4px 8px;border:1px solid var(--entry-accent);max-width:100%;overflow-wrap:anywhere}\n.story-entry-card[data-image-side=left]:has(.story-entry-cover) .story-entry-open{padding-left:34%}\n.story-scroll-arrows{display:flex;flex-direction:column;justify-content:space-between}.story-scroll-arrows .action{font-size:32px;line-height:1;padding:4px;border:0;background:transparent;color:var(--cyan)}.story-scroll-arrows .action:disabled{opacity:.3}\n.story-empty{grid-column:1/-1;color:var(--muted);padding:20px;text-align:center}\ndialog.story-entry-dialog{width:min(850px,calc(100% - 32px));background:var(--panel)!important}.story-entry-dialog h2{font:34px var(--heading);color:var(--cyan);margin:0 0 15px}.story-detail-cover{height:260px;overflow:hidden;margin-bottom:16px}.story-detail-summary,.story-detail-text{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.65}.story-detail-milestone{color:var(--pink)}\n@media(max-width:850px){.story-card-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.story-landing-grid{gap:12px}.story-board{padding:12px}}\n@media(max-width:560px){.story-landing-grid,.story-card-grid{grid-template-columns:1fr}.story-landing-grid{margin-top:-55px}.story-landing-banner.plot-card{min-height:200px}.story-landing-banner.plot-card .plot-card-title{min-height:75px;padding:15px}.story-timeline-scroll{padding:0 20px}.story-timeline{padding:10px}.story-entry-card[data-image-side=left]:has(.story-entry-cover) .story-entry-open{padding-left:14px}.story-scroll-region{gap:5px;grid-template-columns:minmax(0,1fr) 26px}}\n@media(prefers-reduced-motion:reduce){.story-choice{transition:none}}\n";

function storyMilestoneDialog(host,group,row,milestones,view,user,reload){
 if(!alive(view,user)||host.querySelector('dialog'))return;
 const d=el('dialog',undefined,'workspace-dialog story-entry-dialog');host.append(d);d.addEventListener('close',()=>d.remove(),{once:true});
 d.append(el('h2',row?'Edit milestone':'New milestone'));
 const f=el('form',undefined,'workspace-form'),name=el('input'),pos=el('input');name.required=true;name.maxLength=60;name.value=row?.title||'';pos.type='number';pos.min='0';pos.max='1000000';pos.step='1';pos.required=true;pos.value=String(row?.position??Math.min(1000000,Math.max(0,...milestones.map(m=>m.position||0))+10));
 f.append(workspaceField('Milestone name',name),workspaceField('Timeline order',pos));
 const msg=plotStatus();msg.hidden=true;const bar=el('div',undefined,'workspace-toolbar'),save=el('button','Save milestone','action');save.type='submit';let busy=false;const cancel=action('Cancel',()=>{if(!busy)d.close()});bar.append(save,cancel);f.append(msg,bar);d.append(f);d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 const id=row?.$id||crypto.randomUUID();
 f.addEventListener('submit',async e=>{e.preventDefault();if(busy||!alive(view,user))return;const title=name.value.trim(),position=Number(pos.value);if(!title||!Number.isInteger(position)||position<0||position>1000000)return;busy=true;save.disabled=cancel.disabled=true;msg.hidden=false;msg.textContent='Saving…';try{if(row){const fresh=await request(storyEntryRow(id));if(fresh.$updatedAt!==row.$updatedAt){const err=Error('Conflict');err.status=409;throw err}}if(!alive(view,user))return;const data={categoryId:group+'-milestones',title,position};if(row)await request(storyEntryRow(id),'PATCH',{data});else await request(storyEntryPath,'POST',{rowId:id,data,permissions:[]});if(alive(view,user)){d.close();await reload()}}catch(e){if(alive(view,user))msg.textContent=storyError(e)}finally{busy=false;save.disabled=cancel.disabled=false}});
 d.showModal()
}

neonTheme.textContent += ".story-card-grid{grid-template-columns:repeat(12,minmax(0,1fr));gap:16px}.story-entry-card{grid-column:span 4;min-height:180px}.story-entry-card[data-pattern=\"0\"],.story-entry-card[data-pattern=\"2\"],.story-entry-card[data-pattern=\"5\"]{grid-column:span 3}.story-entry-card[data-pattern=\"1\"]{grid-column:span 6}.story-entry-card[data-pattern=\"3\"]{grid-column:span 5}.story-entry-card[data-pattern=\"4\"]{grid-column:span 4}.story-entry-cover,.story-entry-cover img{pointer-events:none!important}.story-entry-cover{width:100%;height:100%;position:absolute!important;inset:0;opacity:.65;mask-image:linear-gradient(to left,#000 15%,transparent 87%)}.story-entry-card[data-image-side=left] .story-entry-cover{mask-image:linear-gradient(to right,#000 15%,transparent 87%)}.story-entry-open{position:relative;z-index:2;min-height:180px}.story-entry-card[data-image-side=left]:has(.story-entry-cover) .story-entry-open{padding-left:45%;align-items:flex-start}.story-entry-card[data-image-side=right]:has(.story-entry-cover) .story-entry-open{padding-right:36%}.story-entry-open h3{font-size:clamp(23px,2.4vw,34px)}.story-entry-label{align-self:flex-end;background:var(--panel);color:var(--ink);font:13px var(--body);border:1px solid var(--entry-accent)}.story-entry-card[data-image-side=left] .story-entry-label{align-self:flex-start}.story-detail-cover{position:relative!important;height:240px;max-height:32vh;overflow:hidden}.story-detail-cover img{object-fit:contain!important;position:absolute;inset:0;width:100%;height:100%}.story-entry-dialog{max-height:85dvh;overflow:auto}.story-board-wrap .plot-heading h1{margin-right:auto}.story-board-wrap .plot-heading{justify-content:flex-end}.story-timeline-label{font-size:16px}.story-timeline-track{height:170px}@media(max-width:850px){.story-card-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.story-card-grid .story-entry-card{grid-column:span 1}}@media(max-width:560px){.story-card-grid{grid-template-columns:1fr}.story-card-grid .story-entry-card{grid-column:span 1}}";
neonTheme.textContent += "\n/* Alternating storyboard widths and opposite-corner milestone labels. */\n.story-card-grid{grid-template-columns:repeat(30,minmax(0,1fr));column-gap:0;row-gap:16px;margin-inline:-8px}\n.story-card-grid .story-entry-card[data-pattern]{grid-column:span var(--story-span,10);margin-inline:8px;min-width:0}\n.story-entry-card .story-entry-open{position:relative;box-sizing:border-box;min-height:180px;padding:12px 14px 40px;align-items:flex-start;text-align:left}\n.story-entry-card[data-title-side=right] .story-entry-open{align-items:flex-end;text-align:right}\n.story-entry-card[data-image-side=left]:has(.story-entry-cover) .story-entry-open{padding-left:45%;padding-right:14px;align-items:flex-end;text-align:right}\n.story-entry-card[data-image-side=right]:has(.story-entry-cover) .story-entry-open{padding-right:36%;padding-left:14px;align-items:flex-start;text-align:left}\n.story-entry-open h3,.story-entry-open p{max-width:100%;overflow-wrap:anywhere}\n.story-entry-card .story-entry-label{position:absolute;bottom:8px;right:9px;top:auto;left:auto;margin:0;padding:3px 7px;max-width:calc(100% - 18px);box-sizing:border-box;overflow-wrap:anywhere;text-align:left;line-height:1.2}\n.story-entry-card[data-title-side=right] .story-entry-label{left:9px;right:auto}\n.story-entry-card:is([data-pattern=\"1\"],[data-pattern=\"4\"]) .story-entry-label{top:9px;bottom:auto;max-width:32%}\n.story-entry-card:is([data-pattern=\"1\"],[data-pattern=\"4\"]) .story-entry-open{padding-bottom:14px}\n.story-entry-card:is([data-pattern=\"1\"],[data-pattern=\"4\"]):not(:has(.story-entry-cover)):has(.story-entry-label) .story-entry-open h3{max-width:58%}\n.story-entry-card:is([data-pattern=\"1\"],[data-pattern=\"4\"]):not(:has(.story-entry-cover)):has(.story-entry-label) .story-entry-open p{max-width:58%}\n.story-delete-row{border-top:1px solid color-mix(in srgb,var(--ink) 20%,transparent);padding-top:14px;margin-top:8px}\n.story-delete-row .story-delete{color:#ffabb7;border-color:#bc6576;background:color-mix(in srgb,#a33b55 26%,var(--panel))}\n.story-delete-row .story-delete:hover:not(:disabled){background:color-mix(in srgb,#a33b55 48%,var(--panel))}\n@media(max-width:850px){.story-card-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-inline:0}.story-card-grid .story-entry-card[data-pattern]{grid-column:span 1;margin-inline:0}}\n@media(max-width:560px){.story-card-grid{grid-template-columns:1fr}}\n";
neonTheme.textContent += "\n/* Clean storyboard scrolling and illustrated plotline reader. */\n.story-scroll-region{min-width:0;grid-template-columns:minmax(0,1fr) 35px}\n.story-card-scroll{min-width:0;width:100%;box-sizing:border-box;overflow-x:hidden;overflow-y:auto;scrollbar-width:none;-ms-overflow-style:none;max-height:396px;padding:2px}\n.story-card-scroll::-webkit-scrollbar{display:none;width:0;height:0}\n.story-card-grid{width:100%;min-width:0;box-sizing:border-box;margin-inline:0;padding:0;column-gap:0}\n.story-card-grid .story-entry-card[data-pattern]{min-width:0;margin-inline:7px;box-sizing:border-box}\n.story-card-grid .story-entry-card[data-pattern=\"0\"],.story-card-grid .story-entry-card[data-pattern=\"3\"]{margin-left:0}\n.story-card-grid .story-entry-card[data-pattern=\"2\"],.story-card-grid .story-entry-card[data-pattern=\"5\"]{margin-right:0}\n.story-entry-card .story-entry-open{width:100%;min-width:0;max-width:100%}\ndialog.story-entry-dialog.story-reading{isolation:isolate;position:fixed;width:min(920px,calc(100% - 32px));padding:22px;background:color-mix(in srgb,var(--panel) 90%,#17191d)!important;overflow-x:hidden}\n.story-reading-wallpaper{position:absolute;inset:0;z-index:0;opacity:.13;pointer-events:none;overflow:hidden}\n.story-reading-wallpaper img{object-fit:cover!important;object-position:center}\n.story-reading-header{display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--head);position:relative;z-index:1;margin:0 0 16px}\n.story-reading-header h2{flex:1;min-width:0;margin:0;background:transparent;padding:16px 20px;overflow-wrap:anywhere}\n.story-reading-header .story-reading-close{flex:none;padding:4px 16px;margin-right:6px;border:0;background:transparent;color:var(--cyan);font:44px/1 var(--heading)}\n.story-reading-header .story-reading-close:hover{background:color-mix(in srgb,var(--cyan) 12%,transparent)}\n.story-reading-layout{display:grid;position:relative;z-index:1;grid-template-columns:minmax(0,1fr);gap:22px;align-items:stretch}\n.story-reading-layout.has-cover{grid-template-columns:minmax(0,1fr) minmax(0,41%)}\n.story-reading-details{display:flex;flex-direction:column;justify-content:flex-end;min-width:0;min-height:320px}\n.story-reading-copy{min-width:0;overflow-wrap:anywhere}\n.story-reading-copy p{margin:0 0 14px;white-space:pre-wrap;line-height:1.6}\n.story-reading-cover{position:relative;align-self:start;min-width:0;width:100%;height:clamp(240px,38vh,410px);box-sizing:border-box;border:2px solid var(--pink);background:var(--surface-deep);overflow:hidden;pointer-events:none}\n.story-reading-cover img{object-fit:contain!important}\n.story-reading-actions{margin-top:4px}\n.story-reading-actions .action{font:24px var(--heading);padding:10px 20px}\n.story-reading-actions .story-delete{color:#ff9292;border:1px solid #bc6576;background:color-mix(in srgb,#a33b55 26%,var(--panel))}\n.story-reading-actions .story-delete:hover:not(:disabled){background:color-mix(in srgb,#a33b55 48%,var(--panel))}\n@media(max-width:850px){.story-card-grid{gap:16px}.story-card-grid .story-entry-card[data-pattern]{margin-inline:0}}\n@media(max-width:560px){.story-scroll-region{grid-template-columns:minmax(0,1fr) 26px}.story-reading-layout.has-cover{grid-template-columns:1fr}.story-reading-cover{grid-row:1;height:240px}.story-reading-details{min-height:0}dialog.story-entry-dialog.story-reading{padding:14px}}\n";
neonTheme.textContent += "\n/* Match the reader accent to the actual clicked card, including filtered boards. */\ndialog.story-entry-dialog.story-reading{--story-reader-title:var(--ink);--story-reader-frame:var(--pink)}\ndialog.story-entry-dialog.story-reading[data-accent=pink]{--story-reader-title:var(--pink);--story-reader-frame:var(--cyan)}\ndialog.story-entry-dialog.story-reading[data-accent=cyan]{--story-reader-title:var(--cyan);--story-reader-frame:var(--ink)}\ndialog.story-entry-dialog.story-reading .story-reading-header h2{color:var(--story-reader-title)}\ndialog.story-entry-dialog.story-reading .story-reading-cover{border-color:var(--story-reader-frame)}\n";
neonTheme.textContent += "\n/* Translucent gray title strip and adjustable reader cover. */\ndialog.story-entry-dialog.story-reading .story-reading-header{background:rgba(105,111,118,.35)}\nhtml[data-paradox-theme] dialog.story-entry-dialog.story-reading .story-reading-header h2,dialog.story-entry-dialog.story-reading .story-reading-header h2{background:transparent!important;color:var(--story-reader-title);text-shadow:0 1px 5px #0009}\ndialog.story-entry-dialog.story-reading .story-reading-cover{height:auto;aspect-ratio:4/5}\n.story-crop-editor{min-width:0;border:1px solid var(--muted);padding:12px;margin:12px 0}\n.story-crop-editor[hidden]{display:none}\n.story-crop-editor legend{font:24px var(--heading);color:var(--cyan);padding:0 8px}\n.story-crop-layout{display:grid;grid-template-columns:minmax(0,220px) minmax(0,1fr);gap:18px;align-items:start}\n.story-crop-frame{position:relative;min-width:0;width:100%;aspect-ratio:4/5;overflow:hidden;background:var(--surface-deep);border:2px solid var(--pink);cursor:grab;touch-action:none;box-sizing:border-box}\n.story-crop-editor[data-accent=pink] .story-crop-frame{border-color:var(--cyan)}\n.story-crop-editor[data-accent=cyan] .story-crop-frame{border-color:var(--ink)}\n.story-crop-frame:active{cursor:grabbing}\n.story-crop-art{position:absolute;inset:0;pointer-events:none}\n.story-crop-art img,dialog.story-entry-dialog.story-reading .story-reading-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover!important;object-position:var(--crop-x,50%) var(--crop-y,50%);transform:scale(var(--crop-zoom,1));transform-origin:var(--crop-x,50%) var(--crop-y,50%);pointer-events:none}\n.story-crop-controls{display:grid;gap:8px;min-width:0}\n.story-crop-controls input[type=range]{width:100%;padding:0;accent-color:var(--cyan)}\n@media(max-width:560px){.story-crop-layout{grid-template-columns:1fr}.story-crop-frame{max-width:220px}dialog.story-entry-dialog.story-reading .story-reading-cover{max-width:280px;justify-self:center}}\n";
neonTheme.textContent += "\n/* Independent plotline cover and background framing. */\n.story-image-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}\n.story-image-fields>div{min-width:0}\n.story-image-fields input[type=file]{width:100%;min-width:0;box-sizing:border-box}\n.story-crop-tabs{display:flex;gap:8px;margin:0 0 16px}\n.story-crop-tabs .action{flex:1}\n.story-crop-tabs .action.selected{border-color:var(--cyan);box-shadow:0 0 8px color-mix(in srgb,var(--cyan) 40%,transparent);background:color-mix(in srgb,var(--cyan) 19%,var(--panel))}\n.story-crop-layout{grid-template-columns:minmax(0,1fr) minmax(0,220px);align-items:start}\n.story-crop-editor[data-mode=background] .story-crop-layout{grid-template-columns:minmax(0,1fr) minmax(0,1.3fr)}\n.story-crop-editor[data-mode=background] .story-crop-frame{aspect-ratio:16/10;border-color:var(--muted)}\n.story-crop-frame{display:grid;place-items:center}\n.story-crop-empty{padding:10px;text-align:center;color:var(--muted);font:13px var(--body)}\n.story-crop-controls input[type=range]{appearance:auto!important;height:24px;min-height:0;border:0;background:transparent;accent-color:var(--cyan)}\n.story-entry-cover img,.story-reading-wallpaper img{object-fit:cover!important;object-position:var(--crop-x,50%) var(--crop-y,50%);transform:scale(var(--crop-zoom,1));transform-origin:var(--crop-x,50%) var(--crop-y,50%)}\n.story-entry-cover,.story-reading-wallpaper{overflow:hidden}\n@media(max-width:560px){.story-image-fields,.story-crop-layout,.story-crop-editor[data-mode=background] .story-crop-layout{grid-template-columns:1fr}.story-crop-editor[data-mode=background] .story-crop-frame{max-width:none}.story-crop-frame{justify-self:center}}\n";
neonTheme.textContent += "\n/* Reuse the reader's actual 4:5 portrait viewport on the showcase.\n   A landscape object-fit viewport would recompute the crop and lose the face. */\n.story-entry-card .story-entry-cover.story-card-portrait{\n top:0;bottom:0;left:auto;right:0;width:auto;height:100%;aspect-ratio:4/5;max-width:100%;\n box-sizing:border-box;overflow:hidden;\n mask-image:linear-gradient(to left,#000 58%,transparent 100%);\n}\n.story-entry-card[data-image-side=left] .story-entry-cover.story-card-portrait{\n left:0;right:auto;mask-image:linear-gradient(to right,#000 58%,transparent 100%);\n}\n.story-entry-card .story-card-portrait img{\n width:100%;height:100%;object-fit:cover!important;\n object-position:var(--crop-x,50%) var(--crop-y,50%);\n transform:scale(var(--crop-zoom,1));\n transform-origin:var(--crop-x,50%) var(--crop-y,50%);\n}\n";
neonTheme.textContent += "\n/* Narrow cards show the saved portrait; wider cards use the illustrated background. */\n.story-entry-card .story-entry-cover.story-card-landscape{\n position:absolute;inset:0;width:100%;height:100%;max-width:none;aspect-ratio:auto;\n opacity:.65;mask-image:linear-gradient(to left,#000 22%,rgba(0,0,0,.8) 48%,transparent 94%);\n}\n.story-entry-card[data-image-side=left] .story-entry-cover.story-card-landscape{\n mask-image:linear-gradient(to right,#000 22%,rgba(0,0,0,.8) 48%,transparent 94%);\n}\n";
neonTheme.textContent += "\n.showcase-arc-filters{margin-right:auto;min-width:0}\n.character-arc-buttons{display:flex;align-items:center;gap:12px;flex-wrap:wrap}\n.character-arc-buttons .character-arc-button{font:16px var(--heading);padding:5px 8px;line-height:1.2;border:1px solid color-mix(in srgb,var(--arc-color) 65%,transparent);border-radius:4px;background:color-mix(in srgb,var(--arc-color) 10%,#202126);color:color-mix(in srgb,var(--arc-color) 60%,#777);box-shadow:none;cursor:pointer}\n.character-arc-buttons .character-arc-button.arc-selected{background:color-mix(in srgb,var(--arc-color) 28%,#171a22);border-color:var(--arc-color);color:#fff;box-shadow:0 0 7px color-mix(in srgb,var(--arc-color) 38%,transparent)}\n.character-arc-buttons .character-arc-button:disabled{background:#292929;color:#6b6b6b;border-color:#545454;box-shadow:none;opacity:.65;cursor:default}\n.profile-arc-toolbar{display:grid;grid-template-columns:1fr auto 1fr;align-items:center}\n.profile-arc-toolbar>button{justify-self:start}\n.profile-arc-toolbar .profile-actions{justify-self:end}\n.profile-illustration{position:relative}\n.character-form-buttons{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:start;pointer-events:none;z-index:3}\n.character-form-choice{position:relative;pointer-events:auto}\n.character-form-buttons .character-form-button{pointer-events:auto;color:#a78bfa;border:1px solid #6b50b0;background:#31283e;padding:3px 8px;min-width:40px;height:44px;font:26px/1 var(--body);box-shadow:none}\n.character-form-buttons .character-form-button.form-selected{color:#c8b0ff;border-color:#a17aff;background:#493474;box-shadow:0 0 9px #8f5cff66}\n.character-form-button small{font-size:11px}\n.character-form-menu{position:absolute;right:0;top:calc(100% + 6px);width:max-content;max-width:230px;padding:5px;background:#282333;border:1px solid #8764cb;box-shadow:0 5px 15px #0008;z-index:5}\n.character-form-menu[hidden]{display:none}\n.character-form-menu button{display:block;width:100%;text-align:left;color:#cbbaff;background:transparent;border:0;padding:8px;font:14px var(--body);white-space:normal}\n.version-editor-content{display:grid;gap:16px;margin:16px 0}\n.version-form-bar{display:flex;gap:12px;flex-wrap:wrap}\n.version-editor-section{display:grid;gap:14px;border:1px solid var(--head);padding:16px;min-width:0}\n.version-editor-section>.action{justify-self:start}\n.version-editor-section .workspace-field{min-width:0}\n.version-editor-section textarea{resize:vertical}\n.version-image-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}\n.version-image-slot{display:grid;gap:8px;min-width:0;border:1px solid var(--head);padding:10px;justify-items:start}\n.version-image-slot>img,.version-image-slot>.showcase-figure{height:180px;width:100%;object-fit:contain;max-width:180px}\n.version-image-slot input[type=file]{width:100%;min-width:0;box-sizing:border-box}\n@media(max-width:720px){.profile-arc-toolbar{display:flex;flex-wrap:wrap}.profile-arc-toolbar .character-arc-buttons{order:3;flex-basis:100%;justify-content:center}.showcase-arc-filters{flex-basis:100%}.version-image-grid{grid-template-columns:1fr}}\n";
neonTheme.textContent += "\n.version-copy-form{display:flex;align-items:end;gap:12px;flex-wrap:wrap}\n.version-copy-form>label,.version-copy-form>.workspace-field{flex:1;min-width:0;margin:0}\n.version-copy-form select{width:100%;min-width:0}\n@media(max-width:560px){.version-copy-form{align-items:stretch;flex-direction:column}}\n";
neonTheme.textContent += "\n.profile-name-line{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}\n.profile-name-block .profile-header-description{font:16px/1.5 var(--body);margin:10px 0 14px;white-space:pre-wrap;overflow-wrap:anywhere;max-width:none}\n.profile-name-line .profile-nickname{margin:0;font:20px var(--body)}\n.profile-point-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:stretch}\n.profile-point-grid>section:only-child{grid-column:1/-1}\n.profile-point-card dl{padding:12px 14px;margin:0;font:15px/1.5 var(--body)}\n.profile-point-card dl>div{display:flex;flex-wrap:wrap;gap:4px 8px;margin:0 0 6px;overflow-wrap:anywhere}\n.profile-point-card dt{font-weight:600;color:var(--light)}\n.profile-point-card dd{margin:0;white-space:pre-wrap;min-width:0}\n.profile-points-editor{display:grid;gap:14px;min-width:0}\n.profile-points-fieldset{display:grid;gap:10px;min-width:0;border:1px solid var(--head);padding:14px}\n.profile-points-fieldset legend{color:var(--cyan);font:20px var(--heading)}\n.profile-point-choices{display:flex;flex-wrap:wrap;gap:8px}\n.profile-point-choices .action{font-size:14px;padding:6px 10px}\n.profile-points-fieldset>.action{justify-self:start}\n.profile-point-input{display:flex;align-items:end;gap:8px}\n.profile-point-input>label,.profile-point-input>.workspace-field{flex:1;min-width:0;margin:0}\n.profile-point-input input{width:100%;min-width:0;box-sizing:border-box}\n@media(max-width:700px){.profile-point-grid{grid-template-columns:1fr}}\n";
neonTheme.textContent += "\n.profile-facts>.life-status-badge{flex:0 0 50px;min-height:52px;align-self:stretch}\n.life-status-badge{display:grid;place-items:center;box-sizing:border-box;color:var(--life-color);border:1px solid currentColor;background:color-mix(in srgb,var(--life-color) 12%,#242729);box-shadow:0 0 6px color-mix(in srgb,var(--life-color) 16%,transparent);width:50px;min-height:52px}\n.life-status-badge svg{width:37px;height:37px;display:block}\n.life-status-picker{border:1px solid var(--head);padding:12px;min-width:0}\n.life-status-picker legend{color:var(--cyan);font:20px var(--heading)}\n.life-status-options{display:flex;flex-wrap:wrap;gap:14px}\n.life-status-options .life-status-choice{display:grid;justify-items:center;gap:6px;padding:6px 9px;background:transparent;border:1px solid transparent;color:#bbc4d0;box-shadow:none;font:14px var(--body)}\n.life-status-choice.selected{border-color:var(--cyan);background:#26343d;color:white}\n.life-status-choice.selected .life-status-badge{box-shadow:0 0 10px color-mix(in srgb,var(--life-color) 35%,transparent)}\n@media(max-width:600px){.profile-facts>.life-status-badge{flex-basis:42px;width:42px}.profile-facts>.life-status-badge svg{width:30px;height:30px}}\n";
neonTheme.textContent += "\n/* Symmetric identity facts: match the two-column information panels below. */\n.profile-details{container-type:inline-size}\n.profile-facts{--fact-square:64px;--fact-gap:12px;display:grid;grid-template-columns:var(--fact-square) minmax(0,1fr) minmax(0,1fr) var(--fact-square);grid-template-areas:\"gender pronouns age life\";gap:var(--fact-gap);align-items:center;width:100%;min-width:0}\n.profile-facts>.profile-gender,.profile-facts>.life-status-badge{box-sizing:border-box;width:var(--fact-square);height:var(--fact-square);min-width:0;min-height:0;max-width:none;aspect-ratio:1/1;align-self:center;justify-self:center;display:grid;place-items:center}\n.profile-facts>.profile-gender .gender-symbol,.profile-facts>.life-status-badge svg{width:36px;height:36px;display:block}\n.profile-facts>.profile-fact{box-sizing:border-box;min-width:0;min-height:var(--fact-square);height:100%;padding:8px 14px;align-content:center;gap:4px}\n.profile-details>.profile-point-grid{gap:12px}\n.profile-facts.no-gender{grid-template-columns:var(--fact-square) minmax(0,1fr) minmax(0,1fr) var(--fact-square)}\n@container (max-width:380px){.profile-facts{--fact-square:48px;--fact-gap:8px}.profile-facts>.profile-fact{padding:6px 8px}.profile-facts>.profile-gender .gender-symbol,.profile-facts>.life-status-badge svg{width:29px;height:29px}.profile-details>.profile-point-grid{gap:8px}}\n@container (max-width:270px){.profile-facts{grid-template-columns:var(--fact-square) minmax(0,1fr) var(--fact-square);grid-template-areas:\"gender pronouns life\" \". age .\";align-items:stretch}.profile-facts.no-gender{grid-template-columns:var(--fact-square) minmax(0,1fr) var(--fact-square)}}\n";
neonTheme.textContent += "\n/* Native, keyboard-accessible accordion sections. Artwork and adaptive layout can build on these. */\n.section .profile-expandable{min-width:0;overflow-wrap:anywhere}\n.section .profile-expandable:not([open]){background:transparent}\n.section .profile-section-summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:14px;cursor:pointer;min-width:0;padding:9px 14px;font:26px var(--heading);background:#403562;color:#d6d7ff;text-shadow:none}\n.section .profile-section-summary::-webkit-details-marker{display:none}\n.section .profile-section-summary::marker{content:''}\n.section .profile-section-summary:focus-visible{outline:2px solid var(--cyan);outline-offset:-3px}\n.section .profile-section-summary:hover{filter:brightness(1.13)}\n.profile-section-toggle{display:block;position:relative;width:18px;height:18px;flex:0 0 18px}\n.profile-section-toggle::before,.profile-section-toggle::after{content:'';position:absolute;left:2px;right:2px;top:8px;height:2px;background:currentColor;border-radius:1px}\n.profile-section-toggle::after{transform:rotate(90deg)}\n.profile-expandable[open]>.profile-section-summary>.profile-section-toggle::after{transform:rotate(0)}\n.profile-section-content{min-width:0}\nhtml[data-paradox-theme=custom] .section .profile-section-summary{background:var(--head);color:var(--cyan)}\n";
neonTheme.textContent += "\n/* Additional artwork: natural aspect ratios and a reusable private image viewer. */\n.section .profile-artwork-gallery{margin-top:24px;min-width:0}\n.section .profile-artwork-gallery>h2{font:26px var(--heading);color:#d6d7ff;text-align:left;background:none;border:0;border-bottom:1px solid #6b617e;padding:0 0 10px;margin:0 0 18px}\n.profile-artwork-grid{columns:3;column-gap:18px}\n.profile-artwork-tile{display:block;width:100%;min-width:0;break-inside:avoid;padding:0;border:0;background:transparent;color:inherit;cursor:zoom-in;text-align:center;margin:0 0 18px}\n.profile-artwork-tile:focus-visible{outline:2px solid var(--cyan);outline-offset:3px}\n.profile-gallery-image{min-width:0;width:100%;position:relative}\n.profile-gallery-image img{max-width:100%;height:auto}\n.profile-gallery-loading{display:block;padding:18px 4px;color:var(--ink);font:14px var(--body)}\n.profile-art-caption{display:block;font:14px/1.5 var(--body);padding:6px;overflow-wrap:anywhere;white-space:pre-wrap;text-align:center}\ndialog.profile-art-lightbox{width:max-content;max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);box-sizing:border-box;padding:40px 14px 14px;background:#232729;color:#fff;border:1px solid var(--cyan);overflow:auto}\ndialog.profile-art-lightbox::backdrop{background:#08080be0}\n.profile-art-lightbox .profile-gallery-image img{width:auto!important;height:auto!important;max-width:calc(100vw - 64px);max-height:calc(100dvh - 130px);object-fit:contain;margin:auto}\n.profile-art-close{position:absolute;top:3px;right:9px;border:0;background:transparent;color:var(--cyan);font:30px/1 var(--body);cursor:pointer;padding:3px 8px}\n.profile-art-upload-label{display:grid;gap:8px;margin:16px 0;color:var(--cyan)}\n.profile-art-edit-list{display:grid;gap:16px;margin:20px 0}\n.profile-art-edit-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);align-items:start;gap:18px;border:1px solid #566a7d;background:#26313b;padding:14px}\n.profile-art-edit-preview img{max-width:100%;max-height:260px;object-fit:contain}\n.profile-art-edit-controls{display:grid;gap:10px;min-width:0}\n.profile-art-edit-controls input{min-width:0;width:100%}\nhtml[data-paradox-theme=custom] .profile-art-edit-card{background:var(--panel)}\n@media(max-width:700px){.profile-artwork-grid{columns:2}.profile-art-edit-card{grid-template-columns:1fr}}\n@media(max-width:400px){.profile-artwork-grid{columns:1}}\n";
neonTheme.textContent += "\n/* Organic profile: information first, art beside available content or below. */\n.profile-adaptive-flow{display:grid;gap:15px;min-width:0}\n.profile-adaptive-left{display:grid;align-content:start;min-width:0;gap:0}\n.profile-adaptive-wide{min-width:0;display:grid;gap:15px}\n.profile-adaptive-flow [hidden]{display:none!important}\n.profile-adaptive-flow .profile-artwork-side{margin-top:24px}\n.profile-artwork-side-grid{display:grid;gap:18px;min-width:0}\n.profile-adaptive-flow .profile-artwork-tile{margin:0;min-width:0;align-self:start}\n.profile-adaptive-flow .profile-artwork-grid{columns:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:4px;grid-auto-flow:row dense;column-gap:18px;row-gap:0;align-items:start;min-width:0}\n.profile-adaptive-flow .profile-artwork-gallery{min-width:0}\n.profile-adaptive-flow .profile-artwork-gallery>h2{overflow-wrap:anywhere}\n@media(max-width:700px){.profile-adaptive-flow .profile-artwork-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.profile-adaptive-left .profile-turnaround{justify-self:center}}\n@media(max-width:400px){.profile-adaptive-flow .profile-artwork-grid{grid-template-columns:1fr}}\n";
neonTheme.textContent += "\n.profile-personality-points{margin:0;padding:14px 14px 0;font:15px/1.6 var(--body)}\n.profile-personality-points>div{display:flex;flex-wrap:wrap;gap:3px 8px;margin-bottom:7px;overflow-wrap:anywhere}\n.profile-personality-points dt{color:var(--light);font-weight:600}\n.profile-personality-points dd{margin:0;white-space:pre-wrap;min-width:0}\n.profile-emotions-heading{display:flex;align-items:center;gap:14px;color:#d6d7ff;font:22px var(--heading);margin:18px 14px 12px}\n.profile-emotions-heading::before,.profile-emotions-heading::after{content:'';flex:1;height:1px;background:currentColor;opacity:.5}\n.profile-personality-content>.profile-emotion-sheet{width:calc(100% - 28px);margin:0 14px 14px}\n.profile-emotion-sheet .profile-gallery-image img{object-fit:contain;max-width:100%;height:auto}\n.profile-emotion-preview{max-width:100%;min-width:0}\n.profile-emotion-preview img{max-width:100%;max-height:360px;object-fit:contain;margin:auto}\n.profile-point-input textarea{width:100%;min-width:0;box-sizing:border-box;resize:vertical}\n";
neonTheme.textContent += "\n.profile-backstory-content{min-width:0}\n.backstory-chapter{position:relative;isolation:isolate;overflow:hidden;padding:18px 15px 20px;min-width:0}\n.backstory-chapter+.backstory-chapter{margin-top:5px}\n.backstory-chapter-content{position:relative;z-index:1;min-width:0}\n.backstory-chapter-title{display:flex;align-items:center;gap:12px;color:#d6d7ff;font:24px/1.35 var(--heading);margin:0 0 18px;overflow-wrap:anywhere}\n.backstory-chapter-title span{min-width:0;text-align:center}\n.backstory-chapter-title::before,.backstory-chapter-title::after{content:'';flex:1;min-width:10px;height:1px;background:currentColor;opacity:.5}\n.backstory-chapter-title[data-align=left]::before,.backstory-chapter-title[data-align=right]::after{display:none}\n.backstory-chapter-layout{display:grid;align-items:start;gap:16px;min-width:0}\n.backstory-chapter-layout.story-layout-left{grid-template-columns:minmax(0,var(--story-image-width)) minmax(0,1fr)}\n.backstory-chapter-layout.story-layout-right{grid-template-columns:minmax(0,1fr) minmax(0,var(--story-image-width))}\n.story-layout-left>.backstory-inline-art,.story-layout-above>.backstory-inline-art{grid-row:1;grid-column:1}\n.story-layout-left>.backstory-chapter-text{grid-column:2;grid-row:1}\n.story-layout-above>.backstory-chapter-text{grid-row:2}\n.story-layout-above,.story-layout-below,.backstory-chapter-layout.story-no-text,.backstory-chapter-layout.story-no-image{grid-template-columns:minmax(0,1fr)}\n.story-no-image>.backstory-chapter-text{grid-column:1;grid-row:1}\n.section .profile-info-card .backstory-chapter-text{padding:0;line-height:1.75;font-family:var(--body);min-width:0;white-space:pre-wrap;overflow-wrap:anywhere}\n.backstory-inline-art{margin:0!important;min-width:0}\n.backstory-inline-art img{height:auto;max-width:100%;object-fit:contain}\n.backstory-chapter .backstory-background-art{position:absolute;inset:0;width:100%;height:100%;margin:0!important;opacity:var(--story-bg-opacity);z-index:0;pointer-events:none;overflow:hidden}\n.backstory-background-art .profile-gallery-image{height:100%;width:100%;position:relative}\n.backstory-background-art .profile-gallery-image img{position:absolute;inset:0;width:100%!important;height:100%!important;object-fit:var(--story-bg-fit)!important;object-position:var(--story-bg-x) var(--story-bg-y)!important}\n.backstory-background-art .profile-gallery-loading{display:none}\n.backstory-view-background{margin-top:12px;border:0;background:#202630b0;color:var(--cyan);font:12px var(--body);padding:4px 8px;cursor:pointer}\n.backstory-editor-list{display:grid;gap:18px;margin:18px 0}\n.backstory-editor-card{display:grid;gap:12px;padding:16px;background:#26313b;border:1px solid #566a7d;min-width:0}\n.backstory-editor-card h3{margin:0;color:var(--cyan)}\n.backstory-editor-card :is(input,textarea,select){min-width:0;max-width:100%;box-sizing:border-box}\n.backstory-editor-card textarea{width:100%;resize:vertical;font:16px/1.6 var(--body)}\n.backstory-editor-images{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;min-width:0}\n.backstory-image-editor{display:grid;align-content:start;gap:10px;min-width:0}\n.backstory-editor-thumb img{max-height:230px;object-fit:contain}\n.backstory-slider{display:grid;gap:6px;min-width:0}\n.backstory-slider input{width:100%}\n.backstory-editor-preview{margin:18px 0;max-width:100%}\n.backstory-editor-preview[hidden]{display:none!important}\nhtml[data-paradox-theme=custom] .backstory-editor-card{background:var(--panel)}\n@media(max-width:700px){.backstory-editor-images{grid-template-columns:1fr}}\n@media(max-width:480px){.backstory-chapter-layout.story-layout-left,.backstory-chapter-layout.story-layout-right{grid-template-columns:1fr}.story-layout-left>.backstory-chapter-text{grid-column:1;grid-row:2}}\n";
neonTheme.textContent += "\n/* Phase 7.1: simple ability editor and readable temporary profile entries. */\n.ability-editor-list{display:grid;gap:14px;margin:14px 0}\n.ability-editor-card{display:grid;gap:12px;padding:16px;background:#26313b;border:1px solid #566a7d;min-width:0}\n.ability-editor-card h3{margin:0;color:var(--cyan)}\n.ability-editor-card :is(input,textarea,select){max-width:100%;min-width:0;box-sizing:border-box}\n.ability-editor-card textarea{width:100%;resize:vertical;font:16px/1.6 var(--body)}\n.ability-editor-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}\n.profile-abilities-content{min-width:0}\n.profile-ability-basic{margin:12px;padding:12px;border:1px solid #566a7d;min-width:0;overflow-wrap:anywhere}\n.profile-ability-basic h3{margin:0 0 6px;color:var(--cyan);font-family:var(--heading)}\n.section .profile-info-card .profile-ability-basic p{padding:0;margin:8px 0;white-space:pre-wrap;line-height:1.55}\n.profile-ability-basic strong,.ability-basic-meta{color:var(--light)}\n@media(max-width:480px){.ability-editor-options{grid-template-columns:1fr}}\n";
neonTheme.textContent += "\n/* Phase 7.2 – neon ability cards, matching the original profile sketch. */\n.profile-abilities-content{display:grid;gap:12px;padding:12px;min-width:0}\n.section .profile-info-card .profile-ability-notes{padding:0;margin:0 0 3px}\n.profile-ability-card{--ability-accent:#25dde8;container-type:inline-size;margin:0;padding:14px;border:2px solid #aeb8bf;box-sizing:border-box;min-width:0;background:#26313b}\n.ability-card-header{display:grid;grid-template-columns:58px minmax(0,1fr) 52px;align-items:center;gap:14px;color:var(--ability-accent);min-width:0}\n.ability-card-icon{display:grid;place-items:center;box-sizing:border-box;width:58px;aspect-ratio:1;border:2px solid currentColor;background:color-mix(in srgb,var(--ability-accent) 15%,#202831);box-shadow:0 0 8px color-mix(in srgb,var(--ability-accent) 35%,transparent),inset 0 0 10px color-mix(in srgb,var(--ability-accent) 12%,transparent)}\n.ability-symbol{display:block;width:100%;height:auto;line-height:0}\n.ability-symbol svg{display:block;width:100%;height:auto}\n.ability-card-icon .ability-symbol{width:72%}\n.ability-card-identity{min-width:0;display:grid;gap:6px;align-content:center}\n.section .profile-ability-card .ability-card-identity h3{margin:0;color:var(--ability-accent);font:clamp(20px,5.6cqi,30px)/1.15 var(--heading);overflow-wrap:anywhere;letter-spacing:.025em}\n.ability-power-meter{display:block;width:142px;max-width:100%;color:var(--ability-accent);line-height:0}\n.ability-power-meter svg{width:100%;height:auto;display:block;overflow:visible}\n.ability-category-badge{display:grid;place-items:center;width:52px;aspect-ratio:1;box-sizing:border-box;border:1.5px solid currentColor;border-radius:50%;color:var(--ability-accent)}\n.ability-category-badge .ability-symbol{width:75%}\n.ability-card-copy{border-top:2px solid #aeb8bf;margin-top:14px;padding-top:10px;display:grid;gap:14px}\n.section .profile-info-card .profile-ability-card .ability-card-copy p{margin:0;padding:0;white-space:pre-wrap;overflow-wrap:anywhere;font:15px/1.6 var(--body);color:var(--ink)}\n.section .profile-ability-card .ability-card-copy strong{color:var(--ability-accent);font-weight:600}\n.ability-editor-indicators{display:flex;align-items:center;gap:14px;color:var(--ability-accent)}\n.ability-editor-indicators .ability-category-badge{width:38px}\n@container(max-width:350px){.ability-card-header{grid-template-columns:42px minmax(0,1fr) 36px;gap:9px}.ability-card-icon{width:42px}.ability-category-badge{width:36px}.section .profile-ability-card .ability-card-identity h3{font-size:20px}.ability-power-meter{width:118px}}\n@container(max-width:220px){.ability-card-header{grid-template-columns:32px minmax(0,1fr) 28px;gap:6px}.ability-card-icon{width:32px}.ability-category-badge{width:28px}.section .profile-ability-card .ability-card-identity h3{font-size:16px}}\n";
neonTheme.textContent += "\n/* Phase 7.3: custom ability artwork and independent visual identity. */\n.ability-card-icon{overflow:hidden}\n.ability-card-icon>.profile-gallery-image{width:85%;height:85%;display:grid;place-items:center;min-height:0}\n.ability-card-icon>.profile-gallery-image img{width:100%;height:100%;max-height:100%;object-fit:contain}\n.ability-card-icon .profile-gallery-loading{font-size:0;padding:0}\n.ability-card-body{border-top:2px solid #aeb8bf;margin-top:14px;padding-top:12px;display:grid;gap:14px;min-width:0}\n.ability-card-body .ability-card-copy{border:0;margin:0;padding:0;align-content:start;min-width:0}\n.ability-card-body.with-illustration{grid-template-columns:minmax(0,1fr) minmax(0,38%);align-items:start}\n.ability-card-body.with-illustration:has(.ability-card-copy:empty){grid-template-columns:1fr}\n.ability-card-body .ability-card-copy:empty{display:none}\n.ability-card-body .ability-move-art{border:2px solid #aeb8bf;margin:0;min-width:0}\n.ability-move-art .profile-gallery-image img{display:block;width:100%;height:auto;object-fit:contain}\n.ability-icon-picker{display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:8px;min-width:0}\n.ability-icon-picker .ability-icon-choice{display:grid;place-items:center;aspect-ratio:1;width:100%;min-width:0;padding:8px;background:#202831;border:1px solid #566a7d;color:var(--ability-accent);box-sizing:border-box}\n.ability-icon-picker .ability-icon-choice.selected{border:2px solid currentColor;box-shadow:0 0 8px currentColor;background:#31414a}\n.ability-icon-choice .ability-symbol{width:100%;max-width:38px}\n.ability-color-picker{display:flex;align-items:end;gap:9px;flex-wrap:wrap}\n.ability-color-picker input[type=color]{width:64px;height:38px;cursor:pointer;padding:3px}\n.ability-color-value{align-self:center;font:14px var(--body)}\n.ability-color-picker .ability-color-swatch{display:block;width:28px;height:28px;min-width:28px;padding:0;border:1px solid #aeb8bf;align-self:end}\n.ability-image-editor{min-width:0;display:grid;gap:10px}\n.ability-upload-preview{max-width:220px;max-height:180px;overflow:hidden}\n.ability-upload-preview img{width:auto;max-width:100%;max-height:180px;object-fit:contain}\n.ability-editor-indicators{padding:10px;border:1px solid #566a7d;flex-wrap:wrap}\n@container(max-width:290px){.ability-card-body.with-illustration{grid-template-columns:1fr}.ability-move-art{max-width:100%}}\n";
neonTheme.textContent += "\n/* Phase 8.1: compact inventory summary and basic editor; no slot grid. */\n.inventory-basic,.inventory-basic-list{display:grid;gap:12px;min-width:0}\n.inventory-basic>.action{justify-self:start}\n.inventory-basic-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;min-width:0}\n.inventory-basic-heading h3,.inventory-basic-item p,.inventory-basic>p{margin:0;overflow-wrap:anywhere}\n.inventory-count{font-family:var(--heading);color:var(--cyan);font-size:20px;overflow-wrap:anywhere}\n.inventory-over{color:#ffb166!important}\n.inventory-stored{color:var(--cyan)}\n.inventory-unpacked{color:#ff83e3}\n.inventory-bag-art,.inventory-editor-images{display:flex;gap:12px;flex-wrap:wrap;min-width:0}\n.inventory-editor-images>fieldset{flex:1 1 190px}\n.inventory-art-preview{display:grid;gap:4px;justify-items:center;max-width:140px}\n.inventory-art-tile{width:100%;max-width:140px;min-width:0;align-self:start;padding:0}\n.inventory-art-tile .profile-gallery-image img{display:block;width:100%;height:auto;max-height:140px;object-fit:contain}\n.inventory-basic-item{display:flex;gap:12px;align-items:flex-start;padding:12px;background:#26313b;border:1px solid #566a7d;min-width:0;overflow-wrap:anywhere}\n.inventory-basic-item>.inventory-art-tile{flex:0 1 80px}\n.inventory-basic-item>div{flex:1;min-width:0;display:grid;gap:8px}\n.inventory-basic-item small{font-size:14px}\n.inventory-editor-bag{margin:16px 0}\n.inventory-editor-item label:has(input[type=checkbox]){display:flex;align-items:center;gap:8px}\n.inventory-editor-item .workspace-field,.inventory-editor-bag .workspace-field{min-width:0}\n";
neonTheme.textContent += "\n/* Phase 8.2: the inventory is a transparent, ungridded object canvas. */\n.inventory-showcase-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.inventory-showcase-toolbar .action{margin:0}\n.inventory-showcase-hint{font-size:13px;opacity:.86;line-height:1.45}\n.inventory-stage{position:relative;min-width:0;width:100%;isolation:isolate;overflow:hidden;touch-action:pan-y}\n.inventory-stage .inventory-object{position:absolute;display:grid;place-items:center;transform:translate(-50%,-50%);padding:4px;margin:0;border:0!important;border-radius:0;background:transparent!important;box-shadow:none!important;color:var(--cyan);cursor:pointer;min-width:0;min-height:0;transition:filter .18s ease;user-select:none;-webkit-user-select:none;appearance:none}\n.inventory-stage .inventory-object:hover,.inventory-stage .inventory-object:focus-visible,.inventory-stage .inventory-object.inventory-selected{filter:drop-shadow(0 0 5px #25dde8) drop-shadow(0 0 9px #25dde855)}\n.inventory-stage .inventory-object:focus-visible{outline:2px solid var(--cyan);outline-offset:3px}\n.inventory-stage .inventory-object .profile-gallery-image{width:100%;height:100%;min-height:0;display:grid;place-items:center;overflow:visible;background:transparent!important;border:0;pointer-events:none}\n.inventory-stage .inventory-object .profile-gallery-image img{display:block;width:100%!important;height:100%!important;max-width:100%;max-height:100%;object-fit:contain;pointer-events:none;-webkit-user-drag:none;user-select:none}\n.inventory-stage .profile-gallery-loading{font-size:10px;overflow-wrap:anywhere;line-height:1.15;padding:2px}\n.inventory-stage .inventory-bag-object{left:24%;top:112px;width:43%;max-width:205px;height:176px;z-index:3;touch-action:manipulation}\n.inventory-bag-layer{position:absolute;inset:4px;display:grid;place-items:center;transition:opacity .13s ease;pointer-events:none}\n.inventory-bag-open{opacity:0}\n.inventory-is-open .inventory-bag-closed:not(.inventory-bag-shared){opacity:0}\n.inventory-is-open .inventory-bag-open{opacity:1}\n.inventory-bag-caption{position:absolute;left:24%;top:205px;transform:translateX(-50%);font-size:11px;white-space:nowrap;pointer-events:none;color:var(--cyan);opacity:.85}\n.inventory-stage .inventory-item-object{width:24%;max-width:115px;height:88px;z-index:2;touch-action:pan-y}\n.inventory-stage.inventory-is-open .inventory-item-object{cursor:grab;touch-action:none}\n.inventory-stage .inventory-hidden{opacity:0;pointer-events:none}\n.inventory-stage .inventory-packing{pointer-events:none}\n.inventory-stage .inventory-item-object.inventory-dragging{z-index:8;cursor:grabbing;filter:drop-shadow(0 0 7px #25dde8);transition:none}\n.inventory-stage .inventory-bag-object.inventory-drop-ready{filter:drop-shadow(0 0 7px #ff35d5) drop-shadow(0 0 12px #25dde8)}\n.inventory-object-fallback{display:grid;justify-items:center;gap:4px;width:100%;max-height:100%;min-height:0;color:var(--cyan);overflow:hidden}\n.inventory-object-fallback svg{width:75%;max-width:65px;max-height:55px}\n.inventory-object-fallback small{font-size:11px;line-height:1.15;overflow-wrap:anywhere;text-align:center;max-width:100%}\n.inventory-inspector{display:grid;gap:8px;min-width:0;background:#1a222bd9;border:1px solid #63919a;padding:12px;box-shadow:0 0 10px #25dde814}\n.inventory-inspector[hidden]{display:none!important}\n.inventory-inspector p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}\n.inventory-inspector .action:not(.inventory-info-close){justify-self:start}\n.inventory-inspector .inventory-info-close{padding:3px 8px;min-width:24px;margin:0}\n.inventory-sr-only{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\n@media(prefers-reduced-motion:reduce){.inventory-stage .inventory-object,.inventory-bag-layer{transition:none}}\n";
neonTheme.textContent += "\n/* Phase 8.2 refinement: independent bag actions, anchored item info and size controls. */\n.inventory-showcase{padding:10px 12px 14px;box-sizing:border-box}\n.inventory-stage{overflow:hidden}\n.inventory-stage .inventory-bag-group{position:absolute;left:24%;top:120px;transform:translate(-50%,-50%);width:43%;max-width:205px;height:176px;z-index:3}\n.inventory-stage .inventory-bag-group .inventory-bag-object{position:absolute;inset:0;transform:none;width:100%;height:100%;max-width:none}\n.inventory-bag-actions{position:absolute;top:-7px;left:50%;transform:translate(-50%,-50%);z-index:5;display:flex;gap:12px;align-items:center;justify-content:center;white-space:nowrap;opacity:0;visibility:hidden;transition:opacity .15s ease;pointer-events:none}\n.inventory-bag-group:hover .inventory-bag-actions,.inventory-bag-group:focus-within .inventory-bag-actions{opacity:1;visibility:visible;pointer-events:auto}\n.inventory-bag-actions .action{background:transparent!important;box-shadow:none!important;border:0!important;color:var(--cyan);font-size:15px;padding:4px 2px;margin:0;text-shadow:0 1px 5px #000;min-width:0}\n.inventory-bag-actions .action:hover,.inventory-bag-actions .action:focus-visible{color:#fff;text-decoration:underline}\n.inventory-bag-actions .action:disabled{opacity:.35;cursor:default}\n.inventory-bag-actions::after{content:'';position:absolute;left:0;right:0;top:100%;height:12px;pointer-events:auto}\n@media(hover:none){.inventory-bag-actions{opacity:1;visibility:visible;pointer-events:auto}}\n.inventory-stage .inventory-item-object{width:calc(24% * var(--item-size,1));max-width:calc(115px * var(--item-size,1));height:calc(88px * var(--item-size,1));display:block}\n.inventory-stage .inventory-object .profile-gallery-image{position:absolute;inset:4px;width:auto;height:auto;min-width:0;min-height:0;display:block;overflow:hidden}\n.inventory-stage .inventory-object .profile-gallery-image img{position:absolute!important;inset:0;display:block;width:100%!important;height:100%!important;max-width:100%;max-height:100%;object-fit:contain!important}\n.inventory-stage .inventory-object-fallback{height:100%;position:relative;align-content:center}\n.inventory-stage .inventory-inspector{position:absolute;z-index:12;box-sizing:border-box;width:min(230px,calc(100% - 16px));max-height:calc(100% - 16px);overflow:auto;padding:10px;gap:6px;background:#1a222bf5;box-shadow:0 4px 16px #0009;border:1px solid #63919a}\n.inventory-stage .inventory-inspector h3{font-size:17px}\n.inventory-stage .inventory-inspector p{font-size:13px;line-height:1.45}\n.inventory-stage .inventory-inspector .action{font-size:12px}\n.inventory-bag-description{padding-top:10px;border-top:1px solid #566a7d;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5}\n.inventory-editor-item output{display:block;color:var(--cyan);font-size:14px}\n";
neonTheme.textContent += "\n/* Phase 8.3: grid-free layout authoring and proportional profile canvas. */\n.inventory-layout-workspace{display:grid;grid-template-columns:minmax(0,1fr) minmax(210px,29%);gap:16px;align-items:start;margin:12px 0}\n.inventory-layout-workspace[hidden],.inventory-layout-preview[hidden],.inventory-layout-canvas [hidden]{display:none!important}\n.inventory-layout-canvas-wrap{min-width:0}\n.inventory-layout-canvas-wrap>p{font-size:13px;color:var(--cyan);margin:0 0 8px}\n.inventory-stage.inventory-layout-canvas{border:1px solid #69818b;background:#242e37;box-sizing:border-box;touch-action:none}\n.inventory-authored-stage .inventory-authored-bag,.inventory-authored-stage .inventory-authored-item{transform:translate(-50%,-50%);box-sizing:border-box}\n.inventory-authored-stage .inventory-authored-item{rotate:none;transform:translate(-50%,-50%) rotate(var(--object-angle,0deg))}\n.inventory-authored-stage .inventory-bag-group.inventory-authored-bag .inventory-bag-object{transform:rotate(var(--object-angle,0deg))}\n.inventory-authored-stage .inventory-bag-group.inventory-authored-bag:hover,.inventory-authored-stage .inventory-bag-group.inventory-authored-bag:focus-within{z-index:10001!important}\n.inventory-authored-stage .inventory-item-object.inventory-dragging{z-index:10002!important}\n.inventory-authored-stage .inventory-inspector{z-index:10003!important}\n.inventory-layout-canvas .inventory-layout-object{cursor:grab;touch-action:none;transform:translate(-50%,-50%) rotate(var(--object-angle,0deg));display:block}\n.inventory-layout-canvas .inventory-layout-object:active{cursor:grabbing}\n.inventory-layout-canvas .inventory-layout-object.inventory-layout-selected{outline:1px dashed #25dde8;outline-offset:3px;filter:drop-shadow(0 0 4px #25dde8)}\n.inventory-layout-art{position:absolute;inset:0}\n.inventory-layout-placeholder{display:grid;height:100%;place-items:center;overflow:hidden;font-size:12px;overflow-wrap:anywhere}\n.inventory-layout-drop,.inventory-layout-info-marker{position:absolute;transform:translate(-50%,-50%);box-sizing:border-box;touch-action:none;cursor:move;z-index:10004;user-select:none}\n.inventory-layout-drop{border:2px dashed #ff35d5;background:#ff35d525;color:#ffc1f0;font-size:12px;display:grid;place-items:center;text-align:center;padding:4px}\n.inventory-layout-info-marker{width:min(230px,calc(100% - 16px));max-height:80%;overflow:hidden;border:1px dashed #25dde8;padding:10px;background:#1a222bf5;color:#e3e5e9;font-size:13px}\n.inventory-layout-info-marker p{margin:5px 0;white-space:pre-wrap;overflow-wrap:anywhere}\n.inventory-layout-controls{display:grid;gap:12px;min-width:0;background:#26313b;border:1px solid #566a7d;padding:12px}\n.inventory-layout-controls h3,.inventory-layout-controls p{margin:0}\n.inventory-layout-controls h3{color:var(--cyan);font-size:18px}\n.inventory-layout-controls :is(input,select){max-width:100%;min-width:0}\n.inventory-layout-slider{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:6px}\n.inventory-layout-slider output{color:var(--cyan);font-size:14px;padding-bottom:5px}\n.inventory-layout-mode-buttons{display:flex;flex-wrap:wrap;gap:6px}\n.inventory-layout-controls .action{font-size:13px;padding:7px;min-width:0;margin:0}\n.inventory-layout-preview{max-width:560px;margin:12px auto;width:100%;background:#242e37}\n@media(max-width:760px){.inventory-layout-workspace{grid-template-columns:minmax(0,1fr)}}\n";
neonTheme.textContent += "\n/* Inventory profile polish: presentation only, editing links live in profile editor. */\n.inventory-showcase .inventory-bag-description{border:0;padding:0;margin:0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5}\n.inventory-showcase-footer{display:flex;justify-content:flex-end;align-items:center;margin:0}\n.inventory-showcase-footer .inventory-reset{font-size:12px!important;line-height:1.2;padding:4px 8px!important;min-height:0;min-width:0;margin:0}\n.inventory-stage .inventory-inspector h3{margin:0;color:var(--cyan)}\n.inventory-stage .inventory-inspector{gap:7px}\n.inventory-editor-links{display:grid;gap:8px;min-width:0;padding:12px;border:1px solid #566a7d}\n.inventory-editor-links h3{margin:0;color:var(--cyan)}\n.inventory-editor-links>div{margin:0!important}\n";
neonTheme.textContent += "\n/* Phase 8.4: per-version inventory management. */\n.inventory-copy-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:end;min-width:0}\n.inventory-copy-bar .workspace-field{flex:1 1 240px;min-width:0}\n.inventory-copy-bar select{width:100%;min-width:0;max-width:100%}\n.inventory-copy-bar .action{margin:0}\n.inventory-editor-links p,.inventory-editor-links small{margin:0;overflow-wrap:anywhere}\n.inventory-copy-notice{border-left:2px solid var(--cyan);padding:8px 12px;color:var(--cyan)}\n";
neonTheme.textContent += "\n/* Side turnaround: two subordinate choices and two independent uploads. */\n.turnaround-side-tabs{display:flex;justify-content:center;gap:6px;padding:0 6%;align-items:center}\n.turnaround-side-tabs[hidden]{display:none!important}\n.profile-turnaround .turnaround-side-tabs .turnaround-button{font-size:15px;padding:3px 12px;min-width:0;width:auto}\n.image-dialog-side-grid,.version-side-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start}\n.image-dialog-side-column{display:grid;gap:9px;min-width:0}\n.image-dialog-side-column h3{margin:0;color:var(--cyan);font-size:21px;text-align:center}\n.image-dialog-side-column .image-dialog-preview{width:100%;max-width:none;min-width:0;justify-self:stretch}\n.image-dialog-side-column .showcase-figure,.image-dialog-side-column .image-dialog-preview>img{width:100%;height:clamp(180px,36vh,340px);aspect-ratio:auto;object-fit:contain;display:block}\n.image-dialog-side-column input{width:100%;min-width:0;max-width:100%;font-size:13px}\n.image-dialog-side-actions{display:flex;gap:8px;flex-wrap:wrap}\n.image-dialog-side-actions .action{min-width:0;font-size:15px;padding:6px 9px;margin:0}\n.image-dialog-side-column small{overflow-wrap:anywhere}\n.version-side-group{grid-column:1/-1;min-width:0}\n.version-side-group h3{margin:0 0 8px;color:var(--cyan)}\n@media(max-width:520px){.image-dialog-side-grid,.version-side-grid{grid-template-columns:1fr}}\n";
neonTheme.textContent += "\n/* Turnaround navigation: active artwork view glows, idle views are subdued. */\n.profile-turnaround .turnaround-button:not(:disabled){background:color-mix(in srgb,var(--panel,#282d35) 90%,var(--cyan) 10%);color:#b6c1cc;border-color:#56606c;box-shadow:none;opacity:1}\n.profile-turnaround .turnaround-button:not(:disabled):hover{background:color-mix(in srgb,var(--panel,#282d35) 78%,var(--cyan) 22%);color:var(--cyan);border-color:var(--cyan);box-shadow:none}\n.profile-turnaround .turnaround-button.selected:not(:disabled),.profile-turnaround .turnaround-button.selected:not(:disabled):hover{background:color-mix(in srgb,var(--panel,#282d35) 72%,var(--cyan) 28%);color:var(--cyan);border-color:var(--cyan);box-shadow:0 0 8px color-mix(in srgb,var(--cyan) 48%,transparent),inset 0 0 6px color-mix(in srgb,var(--cyan) 13%,transparent);opacity:1}\n.profile-turnaround .turnaround-button:disabled{background:#282d35;color:#84909e;border-color:#48525e;box-shadow:none;opacity:.5;cursor:default}\n.profile-turnaround .turnaround-button:focus-visible{outline:2px solid var(--cyan);outline-offset:3px}\n";
neonTheme.textContent += "\n/* Inventory glow customization: per-object color with theme default fallback. */\n.inventory-stage .inventory-object{--object-glow:var(--inventory-glow,var(--cyan,#25dde8))}\n.inventory-stage .inventory-object:hover,.inventory-stage .inventory-object:focus-visible,.inventory-stage .inventory-object.inventory-selected{filter:drop-shadow(0 0 5px var(--object-glow)) drop-shadow(0 0 9px color-mix(in srgb,var(--object-glow) 42%,transparent))}\n.inventory-stage .inventory-item-object.inventory-dragging{filter:drop-shadow(0 0 7px var(--object-glow))}\n.inventory-stage .inventory-bag-object.inventory-drop-ready{filter:drop-shadow(0 0 7px #ff35d5) drop-shadow(0 0 12px var(--object-glow))}\n.inventory-layout-canvas .inventory-layout-object.inventory-layout-selected{outline-color:var(--object-glow);filter:drop-shadow(0 0 5px var(--object-glow)) drop-shadow(0 0 9px color-mix(in srgb,var(--object-glow) 42%,transparent))}\n.inventory-glow-controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px}\n.inventory-glow-controls .workspace-field{flex:1 1 80px;min-width:0}\n.inventory-glow-controls input[type=color]{width:100%;height:34px;padding:2px;cursor:pointer}\n.inventory-glow-controls small{overflow-wrap:anywhere}\n";
neonTheme.textContent += "\n/* Phase 9.2: visual-novel relationship overview, based on the creator's mockup. */\n.relationship-overview-dialog{width:min(1100px,94vw);max-width:94vw;height:min(800px,90vh);max-height:90vh;padding:0;box-sizing:border-box;overflow:hidden;border:1px solid #c1bbc8;background:#242628;color:#f1eef4}\n.relationship-overview-dialog::backdrop{background:#09080ddd}\n.relationship-overview-shell{height:100%;display:grid;grid-template-columns:46% minmax(0,1fr);position:relative;overflow:hidden;isolation:isolate}\n.relationship-reaction-stage{position:relative;min-width:0;min-height:0;z-index:2;pointer-events:none}\n.relationship-reaction-backdrop{position:absolute;inset:2.5% 5% 3% 5%;border:1px solid #ddd1e6;overflow:hidden}\n.relationship-reaction-backdrop .profile-gallery-image,.relationship-reaction-backdrop img{position:absolute!important;inset:0;width:100%!important;height:100%!important;object-fit:cover!important;max-height:none!important}\n.relationship-reaction-art{position:absolute;inset:2% -13% 0 -3%;display:flex;align-items:flex-end;justify-content:center;overflow:visible}\n.relationship-reaction-art .relationship-reaction-image{position:absolute!important;inset:0;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;background:transparent!important;overflow:visible!important;border:0!important;aspect-ratio:auto!important}\n.relationship-reaction-art .relationship-reaction-image[hidden]{display:none!important}\n.relationship-reaction-art .relationship-reaction-image img{position:absolute!important;inset:0;width:100%!important;height:100%!important;max-height:none!important;object-fit:contain!important;object-position:center bottom;filter:drop-shadow(1px 0 0 #fff) drop-shadow(-1px 0 0 #fff) drop-shadow(0 1px 0 #fff) drop-shadow(0 -1px 0 #fff)}\n.relationship-speech{position:absolute;top:3%;left:65%;width:clamp(150px,22vw,260px);box-sizing:border-box;min-height:54px;padding:13px 15px;border:2px solid #17171b;border-radius:12px;background:white;color:#1b1720;font:18px/1.35 var(--body);white-space:pre-wrap;overflow-wrap:anywhere;box-shadow:2px 3px 0 #0005;z-index:3;max-height:40%;overflow:visible}\n.relationship-speech::after{content:'';position:absolute;top:100%;left:18px;width:24px;height:24px;background:white;clip-path:polygon(0 0,100% 0,0 100%);filter:drop-shadow(0 1px 0 #17171b)}\n.relationship-speech[hidden]{display:none}\n.relationship-overview-right{position:relative;min-width:0;min-height:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:10px;padding:15px 15px 12px 23px;box-sizing:border-box}\n.relationship-overview-right>h2{font:clamp(25px,3vw,40px) var(--heading);color:#ede6f5;margin:0;padding:0 0 9px;border-bottom:1px solid #48434f;text-align:center}\n.relationship-overview-list{overflow-y:auto;overflow-x:hidden;min-height:0;display:flex;flex-direction:column;gap:10px;padding:0 5px 0 2px;scrollbar-color:#8194a1 #171b20;scrollbar-width:thin}\n.relationship-list-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:91px;flex-shrink:0;text-align:left;width:100%;box-sizing:border-box;padding:12px 14px 12px 25px;background:#24282c;border:1px dashed #714062;color:#ede9f0;cursor:pointer}\n.relationship-list-row.selected,.relationship-list-row:hover,.relationship-list-row:focus-visible{border-color:var(--relationship-color);background:#302934;outline:0}\n.relationship-list-copy{display:grid;gap:4px;min-width:0}\n.relationship-list-copy strong{font:clamp(18px,2vw,25px) var(--heading);color:var(--relationship-color);overflow-wrap:anywhere}\n.relationship-list-copy span{font:16px/1.3 var(--body);overflow-wrap:anywhere}\n.relationship-list-portrait{width:64px!important;max-width:64px!important;min-width:64px;flex:0 0 64px;margin:0!important;border-radius:50%!important;background:color-mix(in srgb,var(--relationship-color,#25dde8) 45%,#20242b)!important;border:1px solid var(--relationship-color,#25dde8)}\n.relationship-overview-footer{display:flex;justify-content:flex-end;gap:10px;align-items:center;border-top:1px solid #48434f;padding-top:10px;min-width:0}\n.relationship-overview-footer input{min-width:0;width:min(65%,270px);background:#20343c;color:var(--cyan);border:1px solid #15191e;border-radius:9px;padding:7px 10px}\n.relationship-overview-footer .action{margin:0;padding:6px 13px;font-size:19px}\n.relationship-overview-footer [hidden]{display:none!important}\n.relationship-overview-status{margin:12px;color:#b9c5ce}\n.relationship-overview-detail{display:grid;gap:12px;align-content:start;padding:12px 18px;min-width:0}\n.relationship-overview-detail .action{justify-self:start;margin:0}\n.relationship-detail-portrait{border-radius:50%;max-width:120px!important;width:120px!important}\n.relationship-overview-detail h3,.relationship-overview-detail p{margin:0;overflow-wrap:anywhere;white-space:pre-wrap}\n.relationship-detail-quote{border-left:2px solid #ba71c4;padding-left:10px}\n.relationship-launch-icon{color:#d9c7ec}\n.relationship-editor-images,.relationship-editor-colors{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}\n.relationship-image-field{display:grid;gap:8px;min-width:0}\n.relationship-image-field img{max-height:240px;width:100%;object-fit:contain}\n.relationship-image-field input{width:100%;min-width:0;font-size:13px}\n.relationship-settings input[type=color],.relationship-entry-editor input[type=color]{height:38px;min-width:65px;max-width:100%;padding:2px}\n.relationship-add-bar{display:flex;gap:10px;align-items:end;flex-wrap:wrap}\n.relationship-add-bar .workspace-field{flex:1 1 200px;min-width:0}\n.relationship-add-bar select{width:100%;max-width:100%}\n.relationship-entry-head{display:flex;align-items:center;gap:12px}\n.relationship-entry-head h3{margin:0}\n@media(max-width:680px){\n .relationship-overview-dialog{height:92vh;max-height:92vh;width:96vw;max-width:96vw}\n .relationship-overview-shell{grid-template-columns:minmax(0,1fr);grid-template-rows:40% minmax(0,1fr)}\n .relationship-reaction-stage{overflow:hidden}\n .relationship-reaction-backdrop{inset:4% 10% 0 10%}\n .relationship-reaction-art{inset:3% 25% 0 0}\n .relationship-speech{left:50%;top:8%;width:46%;font-size:14px;max-height:78%;overflow:auto}\n .relationship-overview-right{padding:10px;gap:6px}\n .relationship-overview-right>h2{font-size:24px}\n .relationship-list-row{min-height:68px;padding:7px 10px}\n .relationship-list-portrait{width:48px!important;max-width:48px!important;min-width:48px;flex-basis:48px}\n .relationship-editor-images,.relationship-editor-colors{grid-template-columns:1fr}\n}\n";
neonTheme.textContent += "\n/* 9.3: compact relationship detail window, animated directional portraits. */\n.relationship-overview-shell[hidden]{display:none!important}\n.relationship-overview-dialog.relationship-detail-mode{width:min(720px,94vw);height:min(820px,91vh);max-height:91vh}\n.relationship-detail-shell{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto;min-height:0;box-sizing:border-box;padding:4px;background:#242628}\n.relationship-detail-shell>h2{font:clamp(25px,3vw,37px) var(--heading);text-align:center;background:#403456;color:#e8e0ef;margin:0;padding:9px}\n.relationship-detail-scroll{min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px 14px 20px;scrollbar-width:thin}\n.relationship-detail-header{display:grid;grid-template-columns:26% minmax(0,1fr) 26%;align-items:center;gap:8px;margin-bottom:20px;min-height:150px}\n.relationship-detail-person{text-align:center;min-width:0;--person-color:#ed52e4}\n.relationship-detail-person h3{margin:0 0 12px;color:var(--person-color);font:clamp(18px,2.4vw,27px) var(--heading);overflow-wrap:anywhere}\n.relationship-portrait-button{display:block;position:relative;width:min(90px,75%);aspect-ratio:1;margin:0 auto;padding:0;border:0;background:transparent;overflow:visible;cursor:pointer;transition:transform .2s ease;isolation:isolate}\n.relationship-portrait-button:hover:not(:disabled),.relationship-portrait-button:focus-visible{transform:scale(1.16);z-index:5;outline:none}\n.relationship-portrait-button:focus-visible .relationship-detail-face,.relationship-portrait-button:hover:not(:disabled) .relationship-detail-face{box-shadow:0 0 12px var(--person-color)}\n.relationship-portrait-button:disabled{cursor:default}\n.relationship-portrait-sway{position:relative;display:block;width:100%;height:100%;animation:relationship-sway 3s ease-in-out infinite}\n.relationship-detail-person:last-child .relationship-portrait-sway{animation-delay:-1.5s}\n.relationship-detail-face{width:100%!important;max-width:none!important;margin:0!important;border-radius:50%!important;border:3px solid var(--person-color);box-sizing:border-box}\n.relationship-profile-tooltip{position:absolute;z-index:4;top:110%;left:50%;transform:translate(-50%,4px);opacity:0;pointer-events:none;white-space:nowrap;background:#18232c;color:var(--cyan);border:1px solid #6f8796;padding:4px 8px;font:12px var(--body);transition:.18s}\n.relationship-portrait-button:hover:not(:disabled) .relationship-profile-tooltip,.relationship-portrait-button:focus-visible .relationship-profile-tooltip{opacity:1;transform:translate(-50%,0)}\n.relationship-mood-symbol{position:absolute;font:bold 22px var(--body);pointer-events:none;text-shadow:0 0 5px currentColor;animation:relationship-bob 2s ease-in-out infinite}\n.relationship-mood-symbol.mood-0{left:-20%;top:-15%;--angle:-20deg}\n.relationship-mood-symbol.mood-1{right:-20%;top:-3%;--angle:18deg;animation-delay:-.7s}\n.relationship-mood-symbol.mood-2{left:-17%;bottom:-10%;font-size:15px;--angle:12deg;animation-delay:-1.1s}\n.relationship-mood-symbol.mood-3{right:-16%;bottom:-11%;font-size:16px;--angle:-15deg;animation-delay:-1.5s}\n.relationship-portrait-sway.still,.relationship-portrait-sway.still .relationship-mood-symbol{animation:none}\n@keyframes relationship-sway{0%,100%{transform:rotate(-3deg) translateX(-1px)}50%{transform:rotate(3deg) translateX(1px)}}\n@keyframes relationship-bob{0%,100%{transform:translateY(-3px) rotate(var(--angle))}50%{transform:translateY(4px) rotate(calc(var(--angle) + 10deg))}}\n.relationship-detail-arrows{display:grid;gap:12px;text-align:center;min-width:0}\n.relationship-direction{display:grid;gap:7px;min-width:0;font:15px var(--heading);overflow-wrap:anywhere}\n.relationship-direction i{height:1px;background:currentColor;position:relative;margin:0 4px;display:block}\n.relationship-direction i:after{content:'';position:absolute;top:-4px;width:8px;height:8px;border-top:1px solid;border-right:1px solid}\n.relationship-direction.forward i:after{right:0;transform:rotate(45deg)}\n.relationship-direction.backward i:after{left:0;transform:rotate(-135deg)}\n.relationship-detail-perspectives{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;padding:4px 0 15px;border-bottom:1px solid #4a4b4d}\n.relationship-meter-column{display:grid;align-content:start;gap:8px;min-width:0}\n.relationship-meter-column h3{font:17px var(--heading);margin:0 0 4px;overflow-wrap:anywhere}\n.relationship-meter{display:grid;gap:4px}\n.relationship-meter-label{display:flex;justify-content:space-between;gap:6px;font-size:12px;color:#e0e0e4;overflow-wrap:anywhere}\n.relationship-meter-label span:last-child{flex-shrink:0}\n.relationship-meter-track{height:6px;background:#151b21;border-radius:9px;overflow:hidden}\n.relationship-meter-track>div{height:100%;border-radius:9px}\n.relationship-detail-muted{font-size:12px;color:#adb4bc;margin:0}\n.relationship-detail-dynamic{padding:14px 0 12px}\n.relationship-detail-dynamic h3{font:17px var(--heading);color:var(--cyan);margin:0 0 8px}\n.relationship-detail-dynamic p,.relationship-hidden-content p{font-size:14px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;margin:0}\n.relationship-hidden-details{border:1px solid #79517d;background:#302737;border-radius:4px;padding:11px 12px;color:#e5dbe7}\n.relationship-hidden-details summary{cursor:pointer;color:#e575dc;font:16px var(--heading)}\n.relationship-hidden-hint{margin:7px 0 0;font-size:12px}\n.relationship-hidden-details[open] .relationship-hidden-hint{display:none}\n.relationship-hidden-content{display:grid;gap:7px;padding-top:10px}\n.relationship-hidden-content h4{margin:6px 0 0;font:16px var(--heading)}\n.relationship-shared-artwork{display:flex;align-items:flex-start;flex-wrap:wrap;gap:10px;padding:15px 0;border-bottom:1px solid #4a4b4d}\n.relationship-shared-artwork-tile{flex:1 1 27%;min-width:0;max-width:100%;padding:0;border:0;background:transparent;color:#e0e0e4;cursor:zoom-in;text-align:center}\n.relationship-shared-artwork-tile .profile-gallery-image img{width:100%;height:auto;max-height:250px;object-fit:contain}\n.relationship-shared-artwork-tile span{font-size:12px;overflow-wrap:anywhere}\n.relationship-detail-footer{display:flex;justify-content:space-between;gap:10px;padding:7px 8px 3px;border-top:1px solid #55575a}\n.relationship-detail-footer .action{padding:5px 10px;margin:0;font-size:15px}\n.relationship-perspective-editor{display:grid;gap:10px;border-top:1px solid #566a7d;padding-top:12px;min-width:0}\n.relationship-perspective-editor h3,.relationship-perspective-editor h4{margin:0;color:var(--cyan)}\n.relationship-meter-editor-list{display:grid;gap:8px}\n.relationship-meter-editor-row{display:flex;align-items:end;flex-wrap:wrap;gap:8px;border:1px solid #465762;padding:8px}\n.relationship-meter-editor-row .workspace-field{flex:1 1 110px;min-width:0}\n.relationship-meter-editor-row input{width:100%;min-width:0}\n.relationship-meter-editor-row output{color:var(--cyan);padding-bottom:8px}\n.relationship-shared-editor-preview{display:block;max-width:300px;max-height:250px;object-fit:contain}\n.relationship-shared-editor-preview img{max-height:250px;object-fit:contain}\n@media(prefers-reduced-motion:reduce){.relationship-portrait-sway,.relationship-mood-symbol{animation:none}.relationship-portrait-button,.relationship-profile-tooltip{transition:none}}\n@media(max-width:480px){.relationship-detail-scroll{padding:10px 8px 16px}.relationship-detail-header{gap:4px;min-height:125px}.relationship-mood-symbol{font-size:17px}.relationship-direction{font-size:12px}.relationship-detail-person h3{font-size:16px}.relationship-detail-perspectives{gap:8px}.relationship-meter-column h3{font-size:14px}}\n";
neonTheme.textContent += "\n/* Keep each portrait's idle motion independent of its emotional decoration. */\n.relationship-portrait-sway:not(.still){animation:relationship-sway 3s ease-in-out infinite;animation-play-state:running;transform-origin:50% 50%}\n.relationship-detail-person:last-child .relationship-portrait-sway:not(.still){animation-delay:-1.5s}\n.relationship-portrait-sway:not(.still) .relationship-mood-symbol{animation-play-state:running}\n.relationship-portrait-sway.still,.relationship-portrait-sway.still .relationship-mood-symbol{animation:none}\n.relationship-animation-preview{display:grid;justify-items:center;gap:14px;padding:14px 12px 22px;background:#242628;border:1px solid #465762;min-height:145px}\n.relationship-animation-preview .relationship-detail-person{width:100%;max-width:180px}\n.relationship-animation-preview .relationship-portrait-preview{cursor:default}\n.relationship-animation-preview .relationship-portrait-preview:hover{transform:none}\n.relationship-animation-preview small{color:#b6c1cc;text-align:center}\n@media(prefers-reduced-motion:reduce){.relationship-portrait-sway:not(.still),.relationship-portrait-sway:not(.still) .relationship-mood-symbol{animation:none}}\n";
neonTheme.textContent += "\n/* Relationship meter presets: fixed palette, flexible custom metrics. */\n.relationship-meter-add-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:end;min-width:0}\n.relationship-meter-add-bar .workspace-field{flex:1 1 155px;min-width:0}\n.relationship-meter-add-bar select{width:100%;max-width:100%}\n.relationship-meter-add-bar .action{margin:0}\n.relationship-meter-fixed{display:flex;align-items:center;gap:8px;flex:1 1 180px;min-width:0;flex-wrap:wrap;padding:6px 0}\n.relationship-meter-fixed strong{color:#e3e5e9;font-size:14px}\n.relationship-meter-fixed small{color:#9aa8b4;font-size:11px}\n.relationship-meter-swatch{width:15px;height:15px;border-radius:3px;flex-shrink:0;border:1px solid #ffffff44}\n";
neonTheme.textContent += "\n/* Phase 9.4: reusable expressions and transparent custom decoration artwork. */\n.relationship-library-editor{display:grid;gap:12px;min-width:0}\n.relationship-library-editor h3,.relationship-library-editor h4,.relationship-library-editor p{margin:0}\n.relationship-library-editor h4{color:var(--cyan)}\n.relationship-library-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:end}\n.relationship-library-actions .workspace-field{flex:1 1 200px;min-width:0}\n.relationship-library-actions .action{margin:0}\n.relationship-library-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px}\n.relationship-library-card{display:grid;align-content:start;gap:8px;padding:10px;border:1px solid #465762;min-width:0;background:#242e37}\n.relationship-library-card .relationship-image-field img{max-height:160px;width:100%;object-fit:contain}\n.relationship-library-picker{display:grid;gap:6px;min-width:0}\n.relationship-library-picker select,.relationship-library-actions select{width:100%;max-width:100%}\n.relationship-library-sample{max-width:150px;min-width:0}\n.relationship-library-sample img{max-height:100px;object-fit:contain}\n.relationship-library-sample[hidden]{display:none}\n.relationship-detail-face.relationship-library-face{position:relative;display:grid;place-items:center;aspect-ratio:1;overflow:hidden;background:#27232f;width:100%;height:100%}\n.relationship-library-face img{position:absolute!important;inset:0;width:100%!important;height:100%!important;object-fit:contain!important}\n.relationship-library-face .profile-gallery-loading,.relationship-custom-symbol .profile-gallery-loading{font-size:0}\n.relationship-custom-symbol{display:block;width:26px;height:26px;text-shadow:none}\n.relationship-custom-symbol.mood-2,.relationship-custom-symbol.mood-3{width:18px;height:18px}\n.relationship-custom-symbol>.profile-gallery-image{position:absolute;inset:0;width:100%;height:100%;background:transparent!important;overflow:visible}\n.relationship-custom-symbol img{position:absolute;inset:0;width:100%!important;height:100%!important;object-fit:contain!important;filter:none}\n";
neonTheme.textContent += "\n/* 9.5.1: arc-specific relationship editing, shared artwork library. */\n.relationship-arc-editor{display:grid;gap:10px;min-width:0}\n.relationship-arc-editor h3,.relationship-arc-editor p{margin:0}\n.relationship-arc-copy{display:flex;flex-wrap:wrap;gap:8px;align-items:end;min-width:0}\n.relationship-arc-copy:empty{display:none}\n.relationship-arc-copy .workspace-field{flex:1 1 190px;min-width:0}\n.relationship-arc-copy select{width:100%;max-width:100%}\n.relationship-arc-copy .action{margin:0}\n";
neonTheme.textContent += "\n/* 9.5.2: relationship pages and explicit spoiler transitions. */\n.relationship-detail-shell>h2{display:grid;justify-items:center;gap:3px;outline:none}\n.relationship-detail-arc-label{font:14px var(--heading);color:var(--relationship-arc-color,#39b9ff)}\n.relationship-page-navigation{margin-top:20px;padding:12px 0 4px;border-top:1px solid #4a4b4d}\n.relationship-page-controls{display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:8px;min-height:44px}\n.relationship-page-controls[hidden],.relationship-page-warning[hidden]{display:none!important}\n.relationship-page-side{display:flex;flex-direction:column;align-items:flex-start;gap:5px;min-width:0}\n.relationship-page-side.next{align-items:flex-end}\n.relationship-page-current{align-self:end;color:#aeb8c2;font:13px var(--heading);padding-bottom:7px;white-space:nowrap}\n.relationship-page-navigation .relationship-page-button{margin:0;padding:6px 12px;color:var(--relationship-arc-color);border:1px solid var(--relationship-arc-color);background:color-mix(in srgb,var(--relationship-arc-color) 10%,#242628);font:16px var(--heading);white-space:nowrap}\n.relationship-page-navigation .relationship-page-button:hover,.relationship-page-navigation .relationship-page-button:focus-visible{background:color-mix(in srgb,var(--relationship-arc-color) 20%,#242628);box-shadow:0 0 7px color-mix(in srgb,var(--relationship-arc-color) 45%,transparent)}\n.relationship-page-spoiler{color:#ddb77e;font:13px var(--heading)}\n.relationship-page-warning{border:1px solid #b68b53;background:#302a28;padding:13px;display:grid;gap:10px}\n.relationship-page-warning h3{margin:0;font:18px var(--heading);color:#ddb77e}\n.relationship-page-warning p{margin:0;font-size:14px;line-height:1.5;color:#e3ddd7}\n.relationship-page-warning-actions{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px}\n.relationship-page-warning-actions .action{margin:0;padding:6px 10px;font-size:15px}\n.relationship-page-warning-actions .relationship-spoiler-continue{color:#f0c992;border-color:#b68b53;background:#493829}\n@media(max-width:480px){.relationship-page-navigation .relationship-page-button{font-size:13px;padding:6px 7px}.relationship-page-current,.relationship-page-spoiler{font-size:11px}}\n";
neonTheme.textContent += "\n/* Relationship timelines: compact version of the existing illustrated Backstory. */\n.relationship-timeline-section{margin-top:16px;padding-top:12px;border-top:1px solid #4a4b4d;min-width:0}\n.relationship-timeline-section>h3{font:20px var(--heading);margin:0 0 10px}\n.relationship-timeline-section .profile-backstory-content{display:grid;gap:8px;min-width:0}\n.relationship-timeline-section .backstory-chapter{background:#242d36;border:1px solid #465762;padding:12px 10px;min-width:0}\n.relationship-timeline-section .backstory-chapter+.backstory-chapter{margin-top:0}\n.relationship-timeline-section .backstory-chapter-title{font-size:19px;margin:0 0 10px}\n.relationship-timeline-section .backstory-chapter-layout{gap:10px}\n.relationship-timeline-section .backstory-chapter-text{font:14px/1.6 var(--body);margin:0;min-width:0;white-space:pre-wrap;overflow-wrap:anywhere}\n.relationship-timeline-section .backstory-inline-art{width:100%;padding:0;border:0;background:transparent;cursor:zoom-in}\n.relationship-timeline-section .backstory-inline-art img{width:100%;max-height:300px;object-fit:contain}\n.relationship-timeline-section .backstory-background-art{border:0;padding:0;background:transparent}\n.relationship-timeline-editor-link{display:grid;gap:8px;margin:16px 0}\n.relationship-timeline-editor-link h3,.relationship-timeline-editor-link p{margin:0}\n.relationship-timeline-editor-link .action{justify-self:start;margin:0}\n";
neonTheme.textContent += "\n/* 9.5.4: explicit arc context in the relationship overview. */\n.relationship-overview-right>h2{display:grid;justify-items:center;gap:3px}\n.relationship-overview-arc-label{font:14px var(--heading);color:var(--relationship-arc-color,#39b9ff)}\n@media(max-width:680px){.relationship-overview-arc-label{font-size:12px}}\n";
neonTheme.textContent += "\n/* 9.6 reader switches and speech bubble styling */\n.relationship-reaction-art{transform:scale(var(--reaction-scale,1));transform-origin:center bottom}\n.relationship-speech{top:var(--bubble-y,3%);left:var(--bubble-x,65%);background:transparent;background-repeat:no-repeat;background-size:100% 100%;border:0;border-radius:0;box-shadow:none;filter:drop-shadow(2px 3px 1px #0005);padding:19px 24px 29px;pointer-events:auto;display:flex;flex-direction:column;max-height:min(65%,calc(100% - var(--bubble-y,3%) - 3px));min-height:74px;overflow:visible}\n.relationship-speech::after{display:none}\n.relationship-speech[hidden]{display:none!important}\n.relationship-speech-text{min-height:0;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;scrollbar-width:thin}\n.relationship-speech-dismiss{position:absolute;top:8px;right:13px;width:21px;height:21px;display:grid;place-items:center;padding:0;line-height:1;font-size:19px;color:#403747;background:transparent;border:0;cursor:pointer;opacity:.65}\n.relationship-speech-dismiss:hover,.relationship-speech-dismiss:focus-visible{opacity:1;color:#a52d55}\n.relationship-speech[data-bubble-style=\"neutral\"][data-bubble-direction=\"bottom-left\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L54%2014%20L146%2014%20L168%2014%20Q193%2014%20193%2035%20L193%2077%20Q193%2098%20168%2098%20L146%2098%20L54%2098%20L18%20110%20L32%2098%20Q7%2098%207%2077%20L7%2035%20Q7%2014%2032%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"neutral\"][data-bubble-direction=\"bottom-right\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L54%2014%20L146%2014%20L168%2014%20Q193%2014%20193%2035%20L193%2077%20Q193%2098%20168%2098%20L182%20110%20L146%2098%20L54%2098%20L32%2098%20Q7%2098%207%2077%20L7%2035%20Q7%2014%2032%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"neutral\"][data-bubble-direction=\"top-left\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L18%202%20L54%2014%20L146%2014%20L168%2014%20Q193%2014%20193%2035%20L193%2077%20Q193%2098%20168%2098%20L146%2098%20L54%2098%20L32%2098%20Q7%2098%207%2077%20L7%2035%20Q7%2014%2032%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"neutral\"][data-bubble-direction=\"top-right\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L54%2014%20L146%2014%20L182%202%20L168%2014%20Q193%2014%20193%2035%20L193%2077%20Q193%2098%20168%2098%20L146%2098%20L54%2098%20L32%2098%20Q7%2098%207%2077%20L7%2035%20Q7%2014%2032%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"happy\"][data-bubble-direction=\"bottom-left\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L54%2014%20Q69%203%2082%2014%20Q100%204%20118%2014%20Q132%203%20146%2014%20L168%2014%20Q184%208%20187%2026%20Q201%2032%20191%2043%20Q203%2056%20191%2069%20Q199%2083%20185%2090%20Q182%20104%20168%2098%20L146%2098%20Q133%20109%20118%2098%20Q100%20108%2082%2098%20Q68%20109%2054%2098%20L18%20110%20L32%2098%20Q18%20104%2015%2090%20Q1%2083%209%2069%20Q-3%2056%209%2043%20Q-1%2032%2013%2026%20Q16%208%2032%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"happy\"][data-bubble-direction=\"bottom-right\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L54%2014%20Q69%203%2082%2014%20Q100%204%20118%2014%20Q132%203%20146%2014%20L168%2014%20Q184%208%20187%2026%20Q201%2032%20191%2043%20Q203%2056%20191%2069%20Q199%2083%20185%2090%20Q182%20104%20168%2098%20L182%20110%20L146%2098%20Q133%20109%20118%2098%20Q100%20108%2082%2098%20Q68%20109%2054%2098%20L32%2098%20Q18%20104%2015%2090%20Q1%2083%209%2069%20Q-3%2056%209%2043%20Q-1%2032%2013%2026%20Q16%208%2032%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"happy\"][data-bubble-direction=\"top-left\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L18%202%20L54%2014%20Q69%203%2082%2014%20Q100%204%20118%2014%20Q132%203%20146%2014%20L168%2014%20Q184%208%20187%2026%20Q201%2032%20191%2043%20Q203%2056%20191%2069%20Q199%2083%20185%2090%20Q182%20104%20168%2098%20L146%2098%20Q133%20109%20118%2098%20Q100%20108%2082%2098%20Q68%20109%2054%2098%20L32%2098%20Q18%20104%2015%2090%20Q1%2083%209%2069%20Q-3%2056%209%2043%20Q-1%2032%2013%2026%20Q16%208%2032%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"happy\"][data-bubble-direction=\"top-right\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L54%2014%20Q69%203%2082%2014%20Q100%204%20118%2014%20Q132%203%20146%2014%20L182%202%20L168%2014%20Q184%208%20187%2026%20Q201%2032%20191%2043%20Q203%2056%20191%2069%20Q199%2083%20185%2090%20Q182%20104%20168%2098%20L146%2098%20Q133%20109%20118%2098%20Q100%20108%2082%2098%20Q68%20109%2054%2098%20L32%2098%20Q18%20104%2015%2090%20Q1%2083%209%2069%20Q-3%2056%209%2043%20Q-1%2032%2013%2026%20Q16%208%2032%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"angry\"][data-bubble-direction=\"bottom-left\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L54%2014%20L74%2010%20L82%2014%20L120%2014%20L136%2010%20L146%2014%20L168%2014%20L182%209%20L180%2022%20L198%2030%20L188%2041%20L195%2048%20L187%2068%20L198%2081%20L183%2085%20L187%20104%20L168%2098%20L146%2098%20L132%20103%20L124%2098%20L82%2098%20L66%20103%20L54%2098%20L18%20110%20L32%2098%20L13%20104%20L17%2085%20L2%2081%20L13%2068%20L5%2048%20L12%2041%20L2%2030%20L20%2022%20L18%209%20L32%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"angry\"][data-bubble-direction=\"bottom-right\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L54%2014%20L74%2010%20L82%2014%20L120%2014%20L136%2010%20L146%2014%20L168%2014%20L182%209%20L180%2022%20L198%2030%20L188%2041%20L195%2048%20L187%2068%20L198%2081%20L183%2085%20L187%20104%20L168%2098%20L182%20110%20L146%2098%20L132%20103%20L124%2098%20L82%2098%20L66%20103%20L54%2098%20L32%2098%20L13%20104%20L17%2085%20L2%2081%20L13%2068%20L5%2048%20L12%2041%20L2%2030%20L20%2022%20L18%209%20L32%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"angry\"][data-bubble-direction=\"top-left\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L18%202%20L54%2014%20L74%2010%20L82%2014%20L120%2014%20L136%2010%20L146%2014%20L168%2014%20L182%209%20L180%2022%20L198%2030%20L188%2041%20L195%2048%20L187%2068%20L198%2081%20L183%2085%20L187%20104%20L168%2098%20L146%2098%20L132%20103%20L124%2098%20L82%2098%20L66%20103%20L54%2098%20L32%2098%20L13%20104%20L17%2085%20L2%2081%20L13%2068%20L5%2048%20L12%2041%20L2%2030%20L20%2022%20L18%209%20L32%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"angry\"][data-bubble-direction=\"top-right\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L54%2014%20L74%2010%20L82%2014%20L120%2014%20L136%2010%20L146%2014%20L182%202%20L168%2014%20L182%209%20L180%2022%20L198%2030%20L188%2041%20L195%2048%20L187%2068%20L198%2081%20L183%2085%20L187%20104%20L168%2098%20L146%2098%20L132%20103%20L124%2098%20L82%2098%20L66%20103%20L54%2098%20L32%2098%20L13%20104%20L17%2085%20L2%2081%20L13%2068%20L5%2048%20L12%2041%20L2%2030%20L20%2022%20L18%209%20L32%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"sad\"][data-bubble-direction=\"bottom-left\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L54%2014%20L146%2014%20L168%2014%20Q193%2014%20193%2035%20L193%2077%20Q193%2098%20168%2098%20L146%2098%20Q137%2095%20130%20102%20Q123%20111%20117%20100%20Q111%2094%20104%20100%20Q92%20112%2085%20101%20Q78%2095%2070%2099%20Q62%20104%2054%2098%20L18%20110%20L32%2098%20Q7%2098%207%2077%20L7%2035%20Q7%2014%2032%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"sad\"][data-bubble-direction=\"bottom-right\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L54%2014%20L146%2014%20L168%2014%20Q193%2014%20193%2035%20L193%2077%20Q193%2098%20168%2098%20L182%20110%20L146%2098%20Q137%2095%20130%20102%20Q123%20111%20117%20100%20Q111%2094%20104%20100%20Q92%20112%2085%20101%20Q78%2095%2070%2099%20Q62%20104%2054%2098%20L32%2098%20Q7%2098%207%2077%20L7%2035%20Q7%2014%2032%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"sad\"][data-bubble-direction=\"top-left\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L18%202%20L54%2014%20L146%2014%20L168%2014%20Q193%2014%20193%2035%20L193%2077%20Q193%2098%20168%2098%20L146%2098%20Q137%2095%20130%20102%20Q123%20111%20117%20100%20Q111%2094%20104%20100%20Q92%20112%2085%20101%20Q78%2095%2070%2099%20Q62%20104%2054%2098%20L32%2098%20Q7%2098%207%2077%20L7%2035%20Q7%2014%2032%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-speech[data-bubble-style=\"sad\"][data-bubble-direction=\"top-right\"]{--bubble-shape-image:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20112%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M32%2014%20L54%2014%20L146%2014%20L182%202%20L168%2014%20Q193%2014%20193%2035%20L193%2077%20Q193%2098%20168%2098%20L146%2098%20Q137%2095%20130%20102%20Q123%20111%20117%20100%20Q111%2094%20104%20100%20Q92%20112%2085%20101%20Q78%2095%2070%2099%20Q62%20104%2054%2098%20L32%2098%20Q7%2098%207%2077%20L7%2035%20Q7%2014%2032%2014%20Z%22%20fill%3D%22white%22%20stroke%3D%22%2317171b%22%20stroke-width%3D%222.5%22%20stroke-linejoin%3D%22round%22%20vector-effect%3D%22non-scaling-stroke%22%2F%3E%3C%2Fsvg%3E\")}\n.relationship-reader-switch{position:relative;display:inline-flex;align-items:center;width:36px;height:19px;min-width:36px;padding:2px;box-sizing:border-box;border:1px solid #6b7981;border-radius:20px;background:#30343b;cursor:pointer;align-self:center;transition:background .18s,border-color .18s}\n.relationship-switch-knob{display:block;width:13px;height:13px;border-radius:50%;background:#a5afb8;transform:translateX(0);transition:transform .18s,background .18s}\n.relationship-reader-switch.is-on{border-color:var(--cyan);background:#23525a}\n.relationship-reader-switch.is-on .relationship-switch-knob{transform:translateX(16px);background:#28e4ef;box-shadow:0 0 5px #25dde888}\n.relationship-reader-switch:focus-visible{outline:2px solid #e1f9ff;outline-offset:3px}\n.relationship-switch-tooltip{position:absolute;bottom:calc(100% + 7px);left:50%;transform:translateX(-50%);white-space:nowrap;pointer-events:none;opacity:0;background:#19232c;border:1px solid #536c79;color:var(--cyan);padding:4px 7px;font:12px var(--body);z-index:10}\n.relationship-reader-switch:hover .relationship-switch-tooltip,.relationship-reader-switch:focus-visible .relationship-switch-tooltip{opacity:1}\n.relationship-detail-shell.reader-motion-off .relationship-portrait-sway,.relationship-detail-shell.reader-motion-off .relationship-mood-symbol{animation:none!important}\n.relationship-layout-editor{display:grid;gap:10px;border:1px solid #465762;padding:12px;min-width:0}\n.relationship-layout-editor h4{margin:0;color:var(--cyan)}\n.relationship-layout-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,165px),1fr));gap:10px;align-items:end}\n.relationship-layout-range{display:flex;gap:8px;align-items:end;min-width:0}\n.relationship-layout-range .workspace-field{flex:1;min-width:0}\n.relationship-layout-range input{width:100%;min-width:0}\n.relationship-layout-range output{color:var(--cyan);padding-bottom:6px;min-width:40px}\n.relationship-layout-preview{position:relative;display:grid;grid-template-columns:46% minmax(0,1fr);height:clamp(170px,35vw,340px);overflow:hidden;background:#242628;border:1px solid #55626e;isolation:isolate}\n.relationship-layout-preview .relationship-reaction-stage{overflow:visible}\n.relationship-layout-preview .relationship-speech{width:clamp(82px,20vw,180px);font-size:clamp(9px,1.4vw,14px);padding:12px 14px 20px;min-height:48px}\n.relationship-layout-preview-list{padding:10px 8px;display:flex;flex-direction:column;gap:5px;text-align:center;color:#e3d8f1;min-width:0}\n.relationship-layout-preview-list span{font-size:11px;color:#aab8c5}\n@media(max-width:680px){.relationship-overview-shell .relationship-speech{width:46%;left:min(var(--bubble-x,65%),54%);top:var(--bubble-y,3%);font-size:13px;padding:15px 19px 24px;min-height:64px}.relationship-overview-footer{gap:6px}.relationship-overview-footer input{flex:1;min-width:0}.relationship-speech-dismiss{right:10px;top:5px}}\n@media(prefers-reduced-motion:reduce){.relationship-reader-switch,.relationship-switch-knob{transition:none}}\n";
neonTheme.textContent += "\n/* Direct-manipulation relationship composition editor. Uses the viewer shell at its native dimensions. */\n.relationship-reaction-art{translate:var(--reaction-x,0%) var(--reaction-y,0%)}\n.relationship-layout-editor>small{color:#b7c5d0}\n.relationship-layout-editor>.action{justify-self:start;margin:0}\n.relationship-layout-dialog .relationship-reaction-art{pointer-events:auto;cursor:grab;touch-action:none}\n.relationship-layout-dialog .relationship-reaction-art img{user-select:none;-webkit-user-drag:none;pointer-events:none}\n.relationship-layout-dialog .relationship-speech{cursor:grab;touch-action:none;user-select:none}\n.relationship-layout-dialog .relationship-reaction-art:focus-visible,.relationship-layout-dialog .relationship-speech:focus-visible{outline:2px dashed var(--cyan);outline-offset:2px}\n.relationship-layout-dialog.is-layout-dragging .relationship-reaction-art,.relationship-layout-dialog.is-layout-dragging .relationship-speech{cursor:grabbing}\n.relationship-layout-dialog .relationship-art-resize{position:absolute;z-index:5;transform:translate(-50%,-50%);pointer-events:auto;touch-action:none;width:30px;height:30px;display:grid;place-items:center;border:1px solid var(--cyan);background:#19363e;color:var(--cyan);cursor:nesw-resize;padding:0;font:22px var(--heading);box-shadow:0 0 5px #0008}\n.relationship-layout-tools{position:absolute;left:12px;bottom:12px;z-index:10;max-width:calc(100% - 24px);width:max-content;display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px;background:#1a222bf5;border:1px solid #5b7782;box-shadow:0 2px 8px #0008}\n.relationship-layout-tools small{color:#d5e0e7;font-size:12px;flex-basis:100%}\n.relationship-layout-tools select{max-width:100%;background:#22313a;color:var(--ink);border:1px solid #56747f;padding:5px;font:16px var(--heading)}\n.relationship-layout-tool-buttons{display:flex;flex-wrap:wrap;gap:6px}\n.relationship-layout-tools .action{margin:0;padding:5px 8px;font-size:15px;white-space:nowrap}\n.relationship-layout-dialog.clean-layout-preview .relationship-layout-tools{background:transparent;border:0;box-shadow:none;padding:0}\n.relationship-layout-dialog.clean-layout-preview .relationship-layout-tools> :not(:last-child),.relationship-layout-dialog.clean-layout-preview .relationship-art-resize{display:none!important}\n.relationship-layout-dialog.clean-layout-preview .relationship-reaction-art{pointer-events:none;cursor:default}\n.relationship-layout-dialog.clean-layout-preview .relationship-speech{cursor:default;touch-action:auto;user-select:text}\n.relationship-layout-dialog .relationship-list-row[aria-disabled=true]{cursor:default}\n@media(max-width:680px){.relationship-layout-tools{bottom:auto;top:6px;left:6px;max-width:calc(100% - 12px);padding:4px;gap:4px}.relationship-layout-tools .action{font-size:12px;padding:4px 5px}.relationship-layout-tools small{font-size:10px}.relationship-layout-tools select{font-size:13px}}\n";
neonTheme.textContent += "\n/* Unified visual dialogue and composition editor. */\n.relationship-layout-dialog .relationship-reaction-art{pointer-events:none}\n.relationship-art-drag-surface{position:absolute;inset:0;pointer-events:auto;touch-action:none;cursor:grab;outline-offset:-3px}\n.relationship-layout-dialog.is-layout-dragging .relationship-art-drag-surface{cursor:grabbing}\n.relationship-layout-dialog.clean-layout-preview .relationship-art-drag-surface{pointer-events:none}\n.relationship-layout-dialog .relationship-list-row{cursor:pointer}\n.relationship-layout-dialog .relationship-bubble-writer{box-sizing:border-box;width:100%;min-height:24px;min-width:0;max-height:100%;padding:0;margin:0;border:0;border-radius:0;background:transparent;color:#1b1720;resize:none;font:inherit;line-height:inherit;outline:none;overflow:auto;user-select:text;touch-action:auto}\n.relationship-bubble-writer::placeholder{color:#736b78;opacity:1}\n.relationship-bubble-writer[hidden],.relationship-speech-text[hidden]{display:none!important}\n.relationship-layout-dialog.is-writing-dialogue .relationship-speech{cursor:text;user-select:text}\n.relationship-layout-dialog.is-writing-dialogue .relationship-speech:focus-within{filter:drop-shadow(0 0 3px #25dde8)}\n.relationship-layout-tools .action[aria-pressed=true],.relationship-layout-tools .action.selected{border-color:var(--cyan);background:#23525a;color:var(--cyan)}\n.relationship-layout-tools .relationship-layout-context{color:#25dde8;font-size:13px;font-weight:600;flex-basis:100%}\n.relationship-layout-dialog .relationship-art-drag-surface:focus-visible{outline:2px dashed var(--cyan)}\n";
neonTheme.textContent += "\n/* Four fixed speech bubble tails: a centered body, upright dialogue and consistent dimensions. */\n.relationship-speech{transform:none;font-size:calc(18px * var(--bubble-text-scale,1));isolation:isolate;background-image:none;filter:none;padding:20px 24px;justify-content:center;text-align:center}\n.relationship-speech::before{content:'';position:absolute;left:0;right:0;top:-16.667%;bottom:-16.667%;z-index:-1;background-image:var(--bubble-shape-image);background-repeat:no-repeat;background-size:100% 100%;filter:drop-shadow(2px 3px 1px #0005);pointer-events:none}\n.relationship-speech-text,.relationship-layout-dialog .relationship-bubble-writer{text-align:center;width:100%;margin-inline:auto}\n.relationship-bubble-font-tools,.relationship-bubble-direction-tools{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}\n.relationship-bubble-font-value{font:13px var(--heading);color:var(--cyan);min-width:40px;text-align:center}\n.relationship-layout-tools .relationship-bubble-font-tools .action,.relationship-layout-tools .relationship-bubble-direction-tools .action{padding:5px 6px}\n.relationship-layout-tools .relationship-bubble-direction-tools .action{font:17px/1 system-ui,sans-serif;min-width:28px}\n.relationship-layout-tools .relationship-bubble-direction-tools .action[aria-pressed=true]{border-color:var(--cyan);background:#23525a;color:var(--cyan);box-shadow:0 0 5px #25dde844}\n@media(max-width:680px){.relationship-overview-shell .relationship-speech{font-size:calc(13px * var(--bubble-text-scale,1));padding:16px 19px;overflow:visible}.relationship-bubble-font-value{font-size:11px;min-width:32px}.relationship-layout-tools .relationship-bubble-direction-tools .action{font-size:14px;min-width:24px;padding:4px}}\n";
void initialize();



