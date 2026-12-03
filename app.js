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

















































void initialize();



