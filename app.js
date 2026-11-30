'use strict';let authorized=null,viewVersion=0;const main=document.querySelector('#main'),menu=document.querySelector('#menu'),hamb=document.querySelector('#hamb'),dialog=document.querySelector('#dialog');const portrait='<div class="portrait" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="43" r="18" fill="#6C8C94"/><path d="M15 100a35 39 0 0 1 70 0" fill="#6C8C94"/></svg><i></i></div>';const art='<div class="tile" aria-hidden="true"><svg class="gallery-icon" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="34" height="34"/><circle cx="27" cy="12" r="4"/><path d="M3 30l12-12 9 9 6-6 7 7"/></svg></div>';const panels=['<rect x="6" y="8" width="21" height="25"/><rect x="32" y="8" width="32" height="52"/><rect x="6" y="38" width="21" height="22"/><rect x="6" y="67" width="58" height="25"/>','<rect x="6" y="7" width="17" height="26"/><rect x="27" y="7" width="17" height="26"/><rect x="48" y="7" width="16" height="26"/><rect x="6" y="40" width="26" height="52"/><rect x="36" y="40" width="28" height="52"/>','<rect x="6" y="7" width="30" height="53"/><rect x="40" y="7" width="24" height="53"/><rect x="6" y="67" width="16" height="25"/><rect x="27" y="67" width="17" height="25"/><rect x="49" y="67" width="15" height="25"/>','<rect x="6" y="7" width="58" height="31"/><rect x="6" y="45" width="29" height="47"/><rect x="42" y="45" width="22" height="20"/><rect x="42" y="72" width="22" height="20"/>'];const comic=panels.map(p=>'<div class="tile" aria-hidden="true"><svg viewBox="0 0 70 100" fill="#d8d8d8">'+p+'</svg></div>').join('');
function home(){return `<div class="layout"><div class="left"><section class="panel"><h2>Newly added</h2><div class="panel-inner"><p class="empty">Nothing added yet.<small>Your latest project activity will appear here.</small></p><div class="activity" aria-hidden="true">${'<div class="skeleton"><span></span><i></i></div>'.repeat(3)}</div></div></section><section class="panel"><h2><a href="#characters">Updated Characters</a></h2><div class="panel-inner"><p class="empty">No characters yet.</p><div class="portraits">${portrait.repeat(3)}</div></div></section></div><section class="panel"><h2><a href="#gallery">Gallery</a></h2><div class="panel-inner" style="flex:0;padding-bottom:0"><p class="empty" style="margin-bottom:0">No artwork yet.</p></div><div class="media">${art.repeat(4)}</div></section><section class="panel"><h2><a href="#comic">Comic</a></h2><div class="panel-inner" style="flex:0;padding-bottom:0"><p class="empty" style="margin-bottom:0">No comic pages yet.</p></div><div class="media">${comic}</div></section></div>`}
const sections={plot:['Plot','Your story starts here.','Story arcs, chapters, scenes, worldbuilding and ideas will live here.','Add plot entry'],characters:['Characters','An empty cast awaits.','Create your own profiles, categories, character art and relationships.','Add character'],gallery:['Gallery','Your shared art collection.','Organize original artwork and references in albums, with credits and links to characters.','Upload artwork'],comic:['Comic','Your first chapter awaits.','Manage chapters and comic pages, then read them in a clean reader.','Add chapter']};function show(route){if(!authorized){main.hidden=true;return}const view=++viewVersion; if(route==='plot'||route.startsWith('plot/')){document.querySelectorAll('.nav a').forEach(a=>{if(a.hash==='#plot')a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});document.title='Plot — Paradox';closeMenu();renderPlotHub(route);return} if(route==='characters'){document.querySelectorAll('.nav a').forEach(a=>{if(a.hash==='#characters')a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});document.title='Characters — Paradox';closeMenu();void renderCharacters(view);return}const s=Object.hasOwn(sections,route)?sections[route]:undefined;main.innerHTML=s?`<div class="section"><section class="panel"><h2>${s[0]}</h2><div class="panel-inner"><h3>${s[1]}</h3><p>${s[2]}</p><p class="notice">You are signed in. Editing and private storage will be enabled in the next stage.</p><button class="action" data-tool="${s[3]}">${s[3]}</button></div></section></div>`:home();document.querySelectorAll('.nav a').forEach(a=>{if(a.hash==='#'+route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});document.title=(s?s[0]+' — ':'')+'Paradox';closeMenu();if(!s)void renderRecent(view)}
function closeMenu(){menu.hidden=true;hamb.setAttribute('aria-expanded','false');hamb.setAttribute('aria-label','Open menu')}hamb.addEventListener('click',()=>{if(!menu.hidden){closeMenu();return}menu.hidden=false;hamb.setAttribute('aria-expanded','true');hamb.setAttribute('aria-label','Close menu')});document.addEventListener('click',e=>{const btn=e.target.closest('[data-tool]');if(btn){openTool(btn.dataset.tool);return}if(!e.target.closest('#menu,#hamb'))closeMenu()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();hamb.focus()}});document.querySelector('#profile').addEventListener('click',()=>openTool('My profile'));function openTool(name){closeMenu();if(!authorized)return;if(name==='Log out'){void logout();return}if(name==='Idea board'){location.hash='plot/ideas';return}if(name==='Add character'||name==='Add new content'){if(location.hash!=='#characters')location.hash='characters';else show('characters');return}if(name==='My profile'){document.querySelector('#dialog-title').textContent='My profile';document.querySelector('#dialog-text').textContent=authorized.name||authorized.email||'Creator';dialog.showModal();return}document.querySelector('#dialog-title').textContent=name;document.querySelector('#dialog-text').textContent='This feature is planned for a later development stage. Shared content storage and messaging are not configured yet.';dialog.showModal()}document.querySelector('#close').addEventListener('click',()=>dialog.close());window.addEventListener('hashchange',()=>show(location.hash.slice(1)));show(location.hash.slice(1));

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
  if(!res.ok){const error=new Error('Appwrite request failed');error.status=res.status;throw error}
  if(res.status===204)return null;
  const raw=await res.text();if(!raw)return null;
  try{return JSON.parse(raw)}catch{return raw}
}
function lock(message=''){
  authorized=null;++viewVersion;main.replaceChildren();main.hidden=true;nav.hidden=true;tools.hidden=true;closeMenu();
  if(dialog.open)dialog.close();
  gate.hidden=false;notice.textContent=message;footer.textContent='PARADOX / Private workspace · Sign-in required · Content storage not configured.';
}
function unlock(user){
  authorized=user;gate.hidden=true;nav.hidden=false;tools.hidden=false;main.hidden=false;notice.textContent='';
  footer.textContent='PARADOX / Signed in · Characters database connected · Portrait uploads available · Other sections pending.';show(location.hash.slice(1)||'home');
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
  if(busy)return;setBusy(true);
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
const shortFields=[['name','Name',150],['nickname','Nickname',150],['category','Category',100],['pronouns','Pronouns',100],['age','Age',100]];
const longFields=[['description','Description',10000],['personality','Personality',10000],['abilities','Abilities & limitations',10000],['appearance','Appearance',10000],['backstory','Backstory',100000],['notes','Notes',10000]];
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
async function renderCharacters(view){
  const user=authorized.$id,body=characterShell('Characters');
  const bar=flexBar(),add=action('+ Add character',()=>editor(null)),refresh=action('Refresh',()=>show('characters'));
  const search=el('input');search.type='search';search.placeholder='Search characters';search.setAttribute('aria-label','Search characters');search.style.cssText='padding:12px;min-width:180px;flex:1;border:0;font:inherit';
  bar.append(add,refresh,search);body.append(bar);
  const status=el('p','Loading characters…','notice');status.setAttribute('role','status');body.append(status);
  const grid=el('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr));gap:16px';body.append(grid);
  try{
    const rows=await listCharacters();
    if(!alive(view,user))return;
    function filter(){
      const term=search.value.toLowerCase().trim();
      const items=rows.filter(r=>[r.name,r.nickname,r.category,r.pronouns].some(v=>String(v??'').toLowerCase().includes(term)));
      grid.replaceChildren();status.textContent=rows.length===0?'No characters yet. Add your first character!':items.length+' of '+rows.length+' characters'+(rows.length===1000?' (first 1,000 loaded)':'');
      for(const row of items){
        const card=el('button');card.type='button';card.style.cssText='background:#90C1CE;color:#173d49;border:0;text-align:left;padding:18px;min-width:0;overflow-wrap:anywhere;display:grid;gap:8px';
        if(row.portraitId)card.append(portraitImage(row,'card'));const name=el('strong',row.name||'Unnamed');name.style.cssText='font:32px var(--heading)';card.append(name);
        if(row.nickname)card.append(el('span',row.nickname));if(row.category)card.append(el('span',row.category));
        if(row.description)card.append(el('span',String(row.description).slice(0,160)));
        card.addEventListener('click',()=>void openCharacter(row.$id));grid.append(card);
      }
    }search.addEventListener('input',filter);filter()
  }catch(e){if(alive(view,user))status.textContent=charsError(e)}
}
async function openCharacter(id){
  if(!authorized)return;const user=authorized.$id,view=++viewVersion,body=characterShell('Character profile');
  body.append(action('Back to characters',()=>show('characters')));const status=el('p','Loading profile…','notice');body.append(status);
  try{const row=await request(profilePath(id));if(!alive(view,user))return;status.remove();
    const name=el('h3',row.name);name.style.marginTop='24px';body.append(name);body.append(portraitControls(row,view,user));
    const bar=flexBar();bar.append(action('Edit profile',()=>editor(row)));let deleting=false;
    const del=action('Delete',async()=>{if(deleting||!alive(view,user)||!confirm('Permanently delete this character?'))return;deleting=true;del.disabled=true;
      try{const latest=await request(profilePath(id));if(!alive(view,user))return;if(latest.$updatedAt!==row.$updatedAt){alert('This profile changed. Reload it before deleting.');void openCharacter(id);return}await request(profilePath(id),'DELETE');if(alive(view,user))show('characters')}catch(e){if(alive(view,user))alert(charsError(e))}finally{deleting=false;del.disabled=false}});
    bar.append(del);body.append(bar);
    for(const [key,label] of fields){if(key==='name'||!row[key])continue;const title=el('h3',label);title.style.cssText='margin:24px 0 6px;font:26px var(--heading)';const text=el('p',row[key]);text.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 12px';body.append(title,text)}
  }catch(e){if(alive(view,user))status.textContent=charsError(e)}
}
function editor(row){
  if(!authorized)return;const user=authorized.$id,view=++viewVersion,body=characterShell(row?'Edit character':'New character');
  const f=el('form');f.style.cssText='display:grid;gap:14px;max-width:900px';f.append(el('p','Save your character first, then upload or change their portrait from the character profile.'));const controls={};
  for(const [key,label,limit] of fields){
    const long=longFields.some(x=>x[0]===key),l=el('label',label+(key==='name'?' *':'')),input=el(long?'textarea':'input');l.style.cssText='display:grid;gap:6px;color:white;font:24px var(--heading)';
    input.name=key;input.maxLength=limit;input.required=key==='name';input.value=row?.[key]??'';input.style.cssText='padding:12px;border:2px solid #90C1CE;width:100%;background:white;color:#173d49;font:16px var(--body);border-radius:0';
    if(long){input.rows=key==='backstory'?7:4;input.style.resize='vertical'}l.append(input);f.append(l);controls[key]=input;
  }
  const status=el('p', '', 'notice');status.setAttribute('role','status');status.hidden=true;
  const bar=flexBar(),save=el('button','Save character','action');save.type='submit';const cancel=action('Cancel',()=>row?void openCharacter(row.$id):show('characters'));bar.append(save,cancel);f.append(status,bar);body.append(f);
  let saving=false;let createId=crypto.randomUUID();
  f.addEventListener('submit',async e=>{
    e.preventDefault();if(saving||!alive(view,user))return;const data={};for(const [key] of fields){const value=controls[key].value.trim();if(key==='name'&&!value){status.hidden=false;status.textContent='Please enter a name.';controls[key].focus();return}if(!row||value!==String(row[key]??''))data[key]=value||null}
    saving=true;save.disabled=true;cancel.disabled=true;status.hidden=false;status.textContent='Saving…';
    try{
      if(row){const latest=await request(profilePath(row.$id));if(!alive(view,user))return;if(latest.$updatedAt!==row.$updatedAt){status.textContent='Your friend may have edited this profile. Copy your unsaved changes before reopening it to avoid overwriting their work.';return}if(Object.keys(data).length)await request(profilePath(row.$id),'PATCH',{data});if(alive(view,user))void openCharacter(row.$id)}
      else{const created=await request(characterPath,'POST',{rowId:createId,data,permissions:[]});if(alive(view,user))void openCharacter(created.$id)}
    }catch(e){if(alive(view,user)){if(!row&&e.status===409){try{const existing=await request(profilePath(createId));if(alive(view,user)&&existing?.$id){void openCharacter(createId);return}}catch{}}status.textContent=charsError(e)}}
    finally{saving=false;save.disabled=false;cancel.disabled=false}
  });
}
async function renderRecent(view){
  const user=authorized.$id;
  try{const rows=await listCharacters(3);if(!alive(view,user))return;if(!rows.length)return;
    const left=main.querySelector('.left');if(!left)return;
    const recent=left.querySelectorAll('.panel-inner')[1];if(!recent)return;recent.replaceChildren();
    const bar=el('div',undefined,'portraits');
    for(const row of rows){const link=el('a',undefined,'portrait');link.href='#characters';link.style.cssText='color:white;overflow-wrap:anywhere';const icon=el('span',String(row.name||'?').slice(0,1).toUpperCase());icon.style.cssText='display:grid;place-items:center;background:#90C1CE;color:#173d49;border-radius:50%;aspect-ratio:1;font:36px var(--heading);max-width:100px;margin:0 auto 8px';link.append(row.portraitId?portraitImage(row,'home'):icon,el('span',row.name));link.addEventListener('click',e=>{e.preventDefault();location.hash='characters';});bar.append(link)}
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
    const url=URL.createObjectURL(blob);state.url=url;const img=el('img');img.alt='Character portrait';img.style.cssText='width:100%;height:100%;object-fit:cover;position:absolute;inset:0';
    img.addEventListener('error',()=>{img.remove();URL.revokeObjectURL(url);state.url='';node.title='Portrait could not be decoded.'},{once:true});img.src=url;node.append(img)
  }catch{if(node.isConnected)node.title='Portrait unavailable. Check artwork permissions and try refreshing.'}
}
function portraitControls(row,view,user){
  const box=el('div');box.style.cssText='display:grid;gap:12px;margin:0 0 24px;max-width:700px';
  box.append(portraitImage(row,'profile'));
  const label=el('label',row.portraitId?'Replace portrait':'Upload portrait');label.style.cssText='display:grid;gap:8px;color:white;font:24px var(--heading)';
  const file=el('input');file.type='file';file.accept='.jpg,.jpeg,.png,.webp,.gif';file.style.cssText='font:16px var(--body);max-width:100%;color:white';label.append(file);box.append(label);
  const help=el('p','JPG, PNG, WebP or GIF · Up to 5 MB · Original file is uploaded without AI or compression.');help.style.margin='0';box.append(help);
  const status=el('p','','notice');status.hidden=true;status.setAttribute('role','status');
  const bar=flexBar();let saving=false;let pending=null;
  function setStatus(message){status.hidden=false;status.textContent=message}
  async function change(remove){
    if(saving||!alive(view,user))return;
    const selected=file.files?.[0];
    if(!remove&&(!selected||!imageTypes.has(selected.type)||!/\.(jpe?g|png|webp|gif)$/i.test(selected.name)||selected.size===0||selected.size>5000000)){setStatus('Choose a JPG, PNG, WebP or GIF image no larger than 5 MB.');return}
    if(remove&&!confirm('Remove this portrait from the character profile? The original file will remain in private storage.'))return;
    saving=true;upload.disabled=true;file.disabled=true;if(clear)clear.disabled=true;setStatus(remove?'Removing portrait…':'Uploading portrait…');
    try{
      const latest=await request(profilePath(row.$id));if(!alive(view,user))return;
      if(latest.$updatedAt!==row.$updatedAt){setStatus('This profile changed. Reopen it before changing the portrait.');return}
      let id=null;
      if(!remove){
        if(!pending||pending.file!==selected)pending={file:selected,id:crypto.randomUUID()};
        id=pending.id;const data=new FormData();data.append('fileId',id);data.append('file',selected,selected.name);
        try{await artworkRequest(artworkPath,'POST',data)}catch(e){if(e.status!==409)throw e;const existing=await request(filePath(id));if(existing.sizeOriginal!==selected.size||existing.name!==selected.name||existing.chunksUploaded!==existing.chunksTotal)throw e}
      }
      if(!alive(view,user))return;
      const fresh=await request(profilePath(row.$id));if(!alive(view,user))return;
      if(fresh.$updatedAt!==row.$updatedAt){setStatus('Profile changed during upload. Your uploaded file remains private; reopen the profile and try again.');return}
      await request(profilePath(row.$id),'PATCH',{data:{portraitId:id}});
      if(alive(view,user))void openCharacter(row.$id)
    }catch(e){if(alive(view,user))setStatus(e.status===413?'The file exceeds the server upload limit. Choose a smaller image.':e.status===401||e.status===403?'Artwork access denied. Check the bucket creator permissions or sign in again.':e.status===400?'Upload rejected. Check the file type, size and bucket settings.':'Portrait could not be saved. Please try again.')}
    finally{saving=false;upload.disabled=false;file.disabled=false;if(clear)clear.disabled=false}
  }
  const upload=action('Save portrait',()=>void change(false));const clear=row.portraitId?action('Remove portrait',()=>void change(true)):null;bar.append(upload);if(clear)bar.append(clear);box.append(bar,status);
  if(row.portraitId){const hint=el('p','Replacing or removing a portrait does not delete the previous file from storage.');hint.style.cssText='font-size:13px;margin:0';box.append(hint)}
  return box
}

const plotDefaults=[
 {id:'mainstory',name:'Main Story',description:'The central storyline',icon:'book',motif:'city'},
 {id:'subplots',name:'Subplots',description:'Individual storylines',icon:'branch',motif:''},
 {id:'worldbuilding',name:'Worldbuilding',description:'Game world, lore and mechanics',icon:'globe',motif:''},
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
function plotIcon(key){const span=el('span');span.className='plot-icon';span.setAttribute('aria-hidden','true');span.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(plotIcons[key]||plotIcons.book)+'</svg>';return span}
function plotDecoration(kind){
 const d=el('div',undefined,'plot-decoration '+kind);d.setAttribute('aria-hidden','true');
 if(kind==='city'){
   for(let i=0;i<9;i++){const b=el('i');b.style.cssText='left:'+(i*11)+'%;height:'+([33,61,47,83,65,98,55,75,40][i])+'%;width:10%;bottom:0';d.append(b)}
 }else if(kind==='screens'){
   for(let i=0;i<8;i++){const s=el('i');s.style.cssText='left:'+((i%3)*34)+'%;top:'+(Math.floor(i/3)*33)+'%;transform:rotate('+([-7,4,9][i%3])+'deg)';d.append(s)}
 }else if(kind==='stars'){
   for(let i=0;i<13;i++){const s=el('span',i%3===0?'✦':'·');s.style.cssText='left:'+((i*37)%94)+'%;top:'+((i*23)%85)+'%;font-size:'+(i%3===0?20:13)+'px';d.append(s)}
 }return d
}
function plotMessage(title,message){
 document.querySelector('#dialog-title').textContent=title;document.querySelector('#dialog-text').textContent=message;if(!dialog.open)dialog.showModal()
}
function renderPlotHub(route){
 if(!authorized)return;
 const wrap=el('section',undefined,'plot-workspace');const heading=el('header',undefined,'plot-heading');heading.append(el('h1','Plot'));wrap.append(heading);
 if(route.startsWith('plot/')){
   const cat=plotDefaults.find(c=>c.id===route.slice(5));
   if(cat){const back=el('a','← All plot categories','action');back.href='#plot';heading.append(back);
     const box=el('section',undefined,'plot-category-view panel');const title=el('h2');title.append(plotIcon(cat.icon),el('span',cat.name));box.append(title);
     const body=el('div',undefined,'panel-inner');body.append(el('h3',cat.description),el('p','No entries yet.','notice'),el('p','Category and entry storage will be connected after the Plot database is configured.'));box.append(body);wrap.append(box);main.replaceChildren(wrap);return}
 }
 const grid=el('div',undefined,'plot-grid');
 for(const c of plotDefaults){
   const card=el('a',undefined,'plot-card');card.href='#plot/'+c.id;
   const top=el('div',undefined,'plot-card-title');top.append(plotIcon(c.icon),el('span',c.name));
   const desc=el('div',undefined,'plot-card-body');desc.append(el('strong',c.description),el('small','0 entries'));
   if(c.motif)card.append(plotDecoration(c.motif));
   card.append(top,desc);grid.append(card)
 }
 wrap.append(grid);
 const add=action('+ Add custom category',()=>plotMessage('Add custom category','Shared category editing will be enabled after the Plot Categories table is connected. No temporary changes are saved.'));add.className='plot-add';wrap.append(add);
 const note=el('p','Layout preview · Category editing, custom images, background uploads and entry storage are not connected yet.','plot-note');wrap.append(note);
 main.replaceChildren(wrap)
}
const plotStyles=document.createElement('style');
plotStyles.textContent=
'.plot-workspace{max-width:1240px;margin:40px auto;padding:18px;display:grid;gap:14px;background:radial-gradient(ellipse at 88% 12%,#08799a 0,transparent 58%),repeating-linear-gradient(132deg,transparent 0 54px,#73e9f12b 55px 57px,transparent 58px 86px),linear-gradient(125deg,#0a657e,#1789a1 45%,#164a72);border:1px solid #8bdbea;box-shadow:0 5px 0 #286c8629}.plot-heading{background:var(--panel);border:1px solid #6fc8da;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:15px 20px}.plot-heading h1{color:white;font:clamp(32px,4vw,48px) var(--heading);margin:0}.plot-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.plot-card{min-height:155px;background:var(--panel);border:1px solid #8cd4df;display:flex;flex-direction:column;position:relative;overflow:hidden;isolation:isolate;transition:transform .15s,border-color .15s}.plot-card:hover{border-color:white;transform:translateY(-2px)}.plot-card-title{background:#90c1ceeb;color:var(--ink);display:flex;align-items:center;gap:10px;padding:12px 16px;font:clamp(25px,2.5vw,34px) var(--heading);position:relative;z-index:2}.plot-icon{width:25px;height:25px;flex:none;display:inline-flex;align-items:center;vertical-align:middle;margin-right:3px}.plot-icon svg{width:100%;height:100%}.plot-card-body{padding:18px 16px;display:grid;gap:5px;position:relative;z-index:2;color:white;max-width:72%;line-height:1.4;text-shadow:0 1px 3px #18465a}.plot-card-body strong{font-weight:500;font-size:17px}.plot-card-body small{color:var(--light);font-size:14px}.plot-decoration{position:absolute;z-index:1;right:0;top:0;bottom:0;width:57%;overflow:hidden;pointer-events:none;mask-image:linear-gradient(to right,transparent,#000 55%);background:linear-gradient(135deg,#53b5df,#123958)}.plot-decoration.city i{position:absolute;background:repeating-linear-gradient(0deg,#70c8ed77 0 2px,transparent 2px 7px),repeating-linear-gradient(90deg,#184b72 0 5px,#32658f 5px 9px);border:1px solid #c4eaff33}.plot-decoration.screens{background:linear-gradient(135deg,#225a80,#04182c)}.plot-decoration.screens i{position:absolute;width:29%;height:28%;background:repeating-linear-gradient(0deg,#1ca1ee77 0 2px,transparent 3px 7px),#063e87;border:3px solid #102943;box-shadow:0 0 8px #50bfff88}.plot-decoration.stars{background:repeating-linear-gradient(145deg,#051a38 0 23px,#12668e 24px 35px,#123453 36px 54px)}.plot-decoration.stars span{position:absolute;color:#b7efff}.plot-card:has(.plot-decoration) .plot-card-title{background:linear-gradient(90deg,#90c1ce 0%,#90c1ce 47%,#90c1ce00 96%)}.plot-add{width:100%;border:1px solid #8cd4df;background:var(--panel);color:white;font:26px var(--heading);padding:15px}.plot-add:hover{background:#347c90}.plot-note{color:#effbff;margin:0;font-size:13px;text-shadow:0 1px 3px #133445}.plot-category-view h2{display:flex;align-items:center;gap:8px}.plot-category-view p,.plot-category-view h3{color:white}.plot-heading .action{font-size:20px}@media(max-width:650px){.plot-workspace{margin:20px 10px;padding:10px}.plot-grid{grid-template-columns:1fr}.plot-card{min-height:140px}.plot-heading{padding:12px}.plot-card-title{font-size:28px}.plot-heading .action{font-size:18px}}@media(prefers-reduced-motion:reduce){.plot-card{transition:none}.plot-card:hover{transform:none}}';
document.head.append(plotStyles);
void initialize();



