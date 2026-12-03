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












































void initialize();



