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





























const workspaceBase=characterPath.slice(0,characterPath.indexOf('/tables/',10))+'/tables/';

















































void initialize();



