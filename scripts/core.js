'use strict';let authorized=null,viewVersion=0;const main=document.querySelector('#main'),menu=document.querySelector('#menu'),hamb=document.querySelector('#hamb'),dialog=document.querySelector('#dialog');
const endpoint='https://fra.cloud.appwrite.io/v1';
const project='6b0d3fff002d8ebe875e';
let fallback='';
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

const characterPath='/tablesdb/6b0d445d000f2de8cecf/tables/6b0d44aa00311c9c5996/rows';
const shortFields=[['name','Name',150],['nickname','Nickname',150],['pronouns','Pronouns',100],['age','Age',100]];
const longFields=[['description','Description',10000],['personality','Personality',10000],['abilities','Abilities',10000],['appearance','Appearance',10000],['backstory','Backstory',100000],['notes','Notes',10000]];
const fields=[...shortFields,...longFields];
function el(tag,value,cls){const e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls;return e}
function action(label,fn){const b=el('button',label,'action');b.type='button';b.addEventListener('click',fn);return b}
function alive(view,user){return view===viewVersion&&authorized&&authorized.$id===user}
function characterShell(title,mount=true){const wrap=el('div',undefined,'section'),panel=el('section',undefined,'panel'),body=el('div',undefined,'panel-inner');panel.append(el('h2',title),body);wrap.append(panel);if(mount)main.replaceChildren(wrap);return body}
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
/* Loading is not a missing-image state. Keep placeholders out of sight until
   the final chosen file has failed, and only reveal a decoded image. */
function artworkPending(node){node.classList.add('artwork-pending')}
function artworkSettled(node,ok){node.classList.remove('artwork-pending');node.classList.toggle('artwork-ready',ok)}
function portraitImage(row,mode){
  const frame=el('div');frame.style.cssText='display:grid;place-items:center;overflow:hidden;background:#90C1CE;color:#173d49;aspect-ratio:1;position:relative;'+(mode==='home'?'border-radius:50%;max-width:100px;margin:0 auto 8px;':mode==='profile'?'width:min(240px,100%);':'width:100%;max-width:220px;margin:0 auto;');
  const initial=el('span',String(row.name||'?').slice(0,1).toUpperCase());initial.classList.add('artwork-placeholder');initial.style.cssText='font:36px var(--heading)';frame.append(initial);
  if(row.portraitId&&authorized){artworkPending(frame);portraitNodes.set(frame,{id:row.portraitId,user:authorized.$id,url:'',privateBinding:row.privateArtwork?.portraitId,fallback:row.portraitFallback});portraitObserver.observe(frame)}
  return frame
}
async function loadPortrait(node){
  const state=portraitNodes.get(node);if(!state||!node.isConnected||authorized?.$id!==state.user)return;
  function tryFallback(){const f=state.fallback;if(!f?.id||f.id===state.id||!node.isConnected||portraitNodes.get(node)!==state||authorized?.$id!==state.user)return false;portraitNodes.set(node,{id:f.id,privateBinding:f.binding,user:state.user,url:''});void loadPortrait(node);return true}
  try{let blob;
    if(state.privateBinding){
      try{blob=await state.privateBinding.source.read(state.privateBinding.asset);if(!imageTypes.has(blob.type.split(';')[0]))throw Error('Unexpected image type')}
      catch(error){
        if(!node.isConnected||portraitNodes.get(node)!==state||authorized?.$id!==state.user)return;
        console.warn('Private character artwork could not be read:',error?.message||'Unknown error');
        const legacy=state.privateBinding.legacyId;
        if(!legacy||legacy===state.id)throw error;
        node.title='Private library image unavailable; showing saved profile artwork.';
        blob=await (await artworkRequest(filePath(legacy)+'/view')).blob();
      }
    }else blob=await (await artworkRequest(filePath(state.id)+'/view')).blob();
    if(!imageTypes.has(blob.type.split(';')[0]))throw Error('Unexpected image type');
    if(!node.isConnected||portraitNodes.get(node)!==state||authorized?.$id!==state.user)return;
    const url=URL.createObjectURL(blob);state.url=url;const img=el('img');img.alt=node.classList.contains('creator-header-avatar')||node.classList.contains('creator-avatar-preview')?'':node.classList.contains('showcase-figure')?'Full-body character artwork':node.classList.contains('plot-decoration')||node.classList.contains('plot-wallpaper')||node.classList.contains('plot-preview-image')?'':'Character portrait';img.style.cssText='width:100%;height:100%;object-fit:'+(node.classList.contains('showcase-figure')?'contain':'cover')+';position:absolute;inset:0';
    img.style.visibility='hidden';const current=()=>node.isConnected&&portraitNodes.get(node)===state&&authorized?.$id===state.user;
    img.addEventListener('error',()=>{img.remove();URL.revokeObjectURL(url);state.url='';if(current()&&!tryFallback()){artworkSettled(node,false);node.title='Portrait could not be decoded.'}},{once:true});img.addEventListener('load',()=>{if(!current()){img.remove();URL.revokeObjectURL(url);state.url='';return}if(node.classList.contains('showcase-figure'))node.classList.add('has-art');artworkSettled(node,true);img.style.visibility=''},{once:true});if(node.classList.contains('profile-gallery-image')){img.alt=state.artTitle||'Artwork';img.style.cssText='display:block;width:100%;height:auto;object-fit:contain';img.addEventListener('load',()=>node.querySelector('.profile-gallery-loading')?.remove(),{once:true});img.addEventListener('error',()=>{const label=node.querySelector('.profile-gallery-loading');if(label)label.textContent='Artwork unavailable'},{once:true})}img.src=url;node.append(img)
  }catch{if(node.isConnected&&portraitNodes.get(node)===state&&authorized?.$id===state.user&&!tryFallback()){artworkSettled(node,false);node.title='Portrait unavailable. Check artwork permissions and try refreshing.';const label=node.querySelector('.profile-gallery-loading');if(label)label.textContent='Artwork unavailable'}}
}
const workspaceBase=characterPath.slice(0,characterPath.indexOf('/tables/',10))+'/tables/';

/* Mount a complete view, showing only a neutral status if loading is slow. */
function beginPageLoad(view,user,message){
 main.replaceChildren();
 const pending=el('p',message,'notice');pending.setAttribute('role','status');
 const timer=setTimeout(()=>{if(alive(view,user))main.replaceChildren(pending)},200);
 return {finish(wrap){clearTimeout(timer);if(alive(view,user))main.replaceChildren(wrap)},cancel(){clearTimeout(timer)}}
}
