'use strict';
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
function relationshipReactionEntry(entry){return entry?.useDefaultReaction?null:entry}
function relationshipReactionArt(cfg,entry){
 entry=relationshipReactionEntry(entry);
 return relationshipLibraryAsset(cfg,entry?.reactionLibraryId,'art')?.fileId||entry?.reactionId||relationshipLibraryAsset(cfg,cfg?.defaultReactionLibraryId,'art')?.fileId||cfg?.artId||null
}
/* 12.4d — expression is independent of dialogue, layout and detail mood.
   The signed-in creator may resolve only their own private library art.
   Profile ownership metadata is not a storage permission. No private IDs are serialized. */
const relationshipSpriteChoices=[['default','Default'],...relationshipMoods.filter(m=>m[0]!=='none').map(m=>[m[0],m[1]])];
function relationshipSpriteValue(value){return value==='legacy'||value==='inherit'||relationshipSpriteChoices.some(x=>x[0]===value)?value:null}
function relationshipSpriteExpression(cfg,entry){
 const own=relationshipReactionEntry(entry);
 const selected=relationshipSpriteValue(own?.spriteExpression),base=relationshipSpriteValue(cfg?.spriteExpression);return selected==='inherit'?(base&&base!=='inherit'?base:'default'):selected||(own?.reactionId||own?.reactionLibraryId?'legacy':null)||(base&&base!=='inherit'?base:'default')
}
function relationshipSpriteEligible(row,user){return !!user&&!!validEmotionSheetId(row?.$id)}
/* 12.4e3g/g1: render-only library projection. Never serialize private IDs.
   A known connected character must not resurrect old portrait/sprite references. */
function relationshipArtworkLinked(row,source){return !!row?.$id&&!!source?.folders.some(f=>f.category==='Character'&&f.characterId===row.$id)}
function relationshipArtworkSlot(row,arc,purpose,slot,source){
 if(!relationshipArtworkLinked(row,source))return {status:'unlinked',asset:null};
 const roots=source.folders.filter(f=>f.category==='Character'&&f.characterId===row.$id);
 if(roots.length!==1)return {status:'conflict',asset:null};
 const version=source.folders.find(f=>f.versionArc===arc&&f.versionForm==='normal'&&assetFolderContext(source.folders,f.id).characterFolderId===roots[0].id);
 if(!version||!assetFolderArtResolve(source.folders,version.id).source)return {status:'empty',asset:null};
 return assetSlotResolve(source.entries,source.folders,{characterId:row.$id,arc,form:'normal',purpose,slot})
}
function relationshipArtworkExpression(cfg,entry,linked){
 const value=relationshipSpriteExpression(cfg,entry);return linked&&value==='legacy'?'default':value
}
function relationshipBodyRow(row,model,arc,form,source){
 return characterArtworkDisplay(resolveCharacterVariant(row,model,arc,form),arc,form,source)
}
function relationshipPortraitDisplay(row,arc,source,cfg=null,entry=null){
 const resolved=relationshipPortraitRow(row,arc,source);
 if(!row||!resolved.$id)return resolved;
 if(relationshipArtworkLinked(row,source)){
  const found=relationshipArtworkSlot(row,arc,'Relationship portraits','portrait',source);
  if(found.status==='bound')return {...resolved,portraitId:found.asset.file.remoteId,privateArtwork:{...resolved.privateArtwork,portraitId:{source,asset:found.asset}}};
  return resolved
 }
 // Compatibility only for profiles with no private root. Respect deliberately assigned portraits.
 const settings=cfg?.portraitSettings,asset=relationshipLibraryAsset(cfg,entry?.portraitLibraryId,'art');
 const dedicated=settings?.custom?settings.imageId:!settings?asset?.fileId:null;
 return dedicated?{...resolved,portraitId:dedicated,privateArtwork:undefined}:resolved
}
function relationshipSpriteSession(row,user,load=()=>assetPickerReadOnlySource(user),arc='1'){
 let sourcePromise=null;const reads=new Map();
 const allowed=()=>relationshipSpriteEligible(row,user)&&typeof authorized!=='undefined'&&authorized?.$id===user&&authorized?.labels?.includes('paradoxcreator')&&typeof assetSlotRead==='function'&&typeof assetPickerReadOnlySource==='function';
 function source(){if(!sourcePromise)sourcePromise=Promise.resolve().then(load);return sourcePromise}
 const context=slot=>({characterId:row.$id,arc,form:'normal',purpose:'Relationship sprites',slot});
 const resolve=(src,slot)=>relationshipArtworkSlot(row,arc,'Relationship sprites',slot,src);
 return {allowed,async inspect(slot){if(slot==='legacy'||!allowed())return {status:'legacy'};try{const src=await source();if(!allowed())return {status:'cancelled'};return resolve(src,slot)}catch{return {status:'unavailable'}}},
 async read(slot,isCurrent){if(slot==='legacy'||!allowed())return {status:'legacy'};if(!isCurrent())return {status:'cancelled'};
  try{const src=await source();if(!allowed()||!isCurrent())return {status:'cancelled'};
   const binding=resolve(src,slot);if(binding.status!=='bound')return binding;
    if(!reads.has(slot))reads.set(slot,assetSlotRead(src,context(slot),()=>true).catch(e=>{reads.delete(slot);throw e}));
   const value=await reads.get(slot);return allowed()&&isCurrent()?value:{status:'cancelled'}
  }catch{return {status:'unavailable'}}
 }}
}
function relationshipSpriteStatus(binding){
 return binding.status==='bound'?'Library slot assigned: '+binding.asset.name:binding.status==='conflict'?'Multiple matching slots. Resolve the duplicate in your library. Front / Showcase fallback is used.':binding.status==='empty'?'No assigned sprite. Front / Showcase fallback is used.':binding.status==='unavailable'?'Private image unavailable. Front / Showcase fallback is used.':'No linked sprite; saved artwork is available only for unlinked characters.'
}
function relationshipSpritePaint(session,host,fallback,expression,isCurrent,onResult=()=>{}){
 let disposed=false,node=null,url=null;
 const active=()=>!disposed&&session.allowed()&&isCurrent()&&host.isConnected;
 function release(){if(url){URL.revokeObjectURL(url);url=null}}
 // A fallback is not a loading indicator. Keep it hidden until the selected
 // expression is confirmed missing, conflicting, or unreadable.
 function dispose(){disposed=true;release();node?.remove();fallback.hidden=true}
 if(expression==='legacy'||!session.allowed()){fallback.hidden=false;return dispose}
 fallback.hidden=true;
 function useFallback(result){if(!active())return;fallback.hidden=false;onResult(result)}
 void (async()=>{await Promise.resolve();if(!active())return;let result;
  try{result=await session.read(expression,active)}catch{useFallback({status:'unavailable'});return}
  if(!active()||result.status==='cancelled')return;if(result.status!=='bound'){useFallback(result);return}
  node=el('div',undefined,'profile-gallery-image relationship-reaction-image');const img=el('img');img.alt=result.asset.name;
  try{url=URL.createObjectURL(result.blob);img.addEventListener('load',()=>{if(!active()){release();return}node.append(img);host.append(node);onResult(result)},{once:true});img.addEventListener('error',()=>{release();useFallback({status:'unavailable'})},{once:true});img.src=url}catch{release();useFallback({status:'unavailable'})}
 })();
 return dispose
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
 return {bubbleStyle:relationshipBubbleStyles.includes(value?.bubbleStyle)?value.bubbleStyle:'neutral',bubbleX:number(value?.bubbleX,65,0,95),bubbleY:number(value?.bubbleY,3,0,85),artScale:number(value?.artScale,100,50,175),artX:number(value?.artX,0,-40,40),artY:number(value?.artY,0,-100,100),artMirrored:value?.artMirrored===true,bubbleDirection:relationshipBubbleDirection(value),bubbleTextScale:number(value?.bubbleTextScale,100,60,180),bubbleWidth:number(value?.bubbleWidth,0,0,90),bubbleHeight:number(value?.bubbleHeight,0,0,65)}
}
const relationshipImageGeometry=['artX','artY','artScale','artMirrored'],relationshipBubbleGeometry=['bubbleX','bubbleY','bubbleWidth','bubbleHeight','bubbleTextScale','bubbleDirection'];
function relationshipLocks(value,fallback={image:true,bubble:true}){return {image:typeof value?.image==='boolean'?value.image:fallback.image,bubble:typeof value?.bubble==='boolean'?value.bubble:fallback.bubble}}
function relationshipEffectiveLocks(cfg,entry){return entry?entry.useDefaultReaction?relationshipLocks():relationshipLocks(entry.positionLocks):{image:false,bubble:false}}
function relationshipEffectiveLayout(cfg,entry){
 const base=relationshipLayout(cfg.overviewLayout),own=relationshipReactionEntry(entry);
 if(!own)return base;
 const local=relationshipLayout(own.overviewLayout||base),locks=relationshipEffectiveLocks(cfg,own);
 for(const key of [...(locks.image?relationshipImageGeometry:[]),...(locks.bubble?relationshipBubbleGeometry:[])])local[key]=base[key];
 return local
}
function relationshipInitialLayout(cfg){return relationshipLayout(cfg.overviewLayout)}
function relationshipStoreLayout(cfg,entry,next){
 const value=relationshipLayout(next);if(!entry){cfg.overviewLayout=value;return}
 const prior=relationshipLayout(entry.overviewLayout||cfg.overviewLayout),locks=relationshipEffectiveLocks(cfg,entry);
 for(const key of [...(locks.image?relationshipImageGeometry:[]),...(locks.bubble?relationshipBubbleGeometry:[])])value[key]=prior[key];
 entry.overviewLayout=value
}
function relationshipTogglePositionLock(cfg,entry,kind){
 if(!entry||entry.useDefaultReaction||!['image','bubble'].includes(kind))return;
 const locks=relationshipEffectiveLocks(cfg,entry),target=entry;
 if(entry&&!entry.overviewLayout)entry.overviewLayout=relationshipLayout(cfg.overviewLayout);
 target.positionLocks={...locks,[kind]:!locks[kind]}
}
function relationshipLockIcon(locked){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','16');svg.setAttribute('height','16');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','2');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');
 const rect=document.createElementNS(ns,'rect');for(const [k,v] of Object.entries({x:5,y:11,width:14,height:10,rx:2}))rect.setAttribute(k,v);
 const path=document.createElementNS(ns,'path');path.setAttribute('d',locked?'M8 11V7a4 4 0 0 1 8 0v4':'M8 11V7a4 4 0 0 1 7.8-1.2');svg.append(rect,path);return svg
}
/* Clip only artwork, not dialogue, to the left-hand scene column. */
function relationshipArtViewport(art){const clip=el('div',undefined,'relationship-art-viewport');clip.append(art);return clip}
function relationshipMirrorIcon(){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','16');svg.setAttribute('height','16');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');const path=document.createElementNS(ns,'path');path.setAttribute('d','M12 3v18 M9 5L3 19h6Z M15 5l6 14h-6Z');svg.append(path);return svg}
const relationshipTailDirections=[['top-left','↖','Top left'],['top-right','↗','Top right'],['bottom-left','↙','Bottom left'],['bottom-right','↘','Bottom right']];
/* 12.4d6 — one click advances a corner clockwise, never rotates the text. */
function relationshipNextTail(direction){
 const order=['top-left','top-right','bottom-right','bottom-left'];
 const i=order.indexOf(direction);return order[(i+1)%order.length]
}
function relationshipTailIcon(){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','16');svg.setAttribute('height','16');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');const p=document.createElementNS(ns,'path');p.setAttribute('d','M19 11a7 7 0 1 0-3 6 M19 5v6h-6 M8 10h5v4H9l-2 2v-6Z');svg.append(p);return svg}
/* 12.4d5 — fit complete dialogue at a readable size, without mutating saved geometry. */
const relationshipBubbleMinFont=12;
function relationshipFitFont(preferred,fits,min=relationshipBubbleMinFont){
 const floor=Math.max(1,min),cap=Math.max(floor,Math.floor(preferred));
 if(!fits(floor))return null;if(fits(cap))return cap;
 let lo=floor,hi=cap;while(hi-lo>1){const mid=Math.floor((lo+hi)/2);if(fits(mid))lo=mid;else hi=mid}return lo
}
function relationshipFitBubble(stage,bubble,text,more){
 if(bubble.hidden||!stage.clientWidth||!stage.clientHeight)return true;
 const scene=stage.parentElement||stage,sw=scene.clientWidth||stage.clientWidth,sh=stage.clientHeight;
 const css=getComputedStyle(bubble),px=v=>parseFloat(v)||0,pw=px(css.paddingLeft)+px(css.paddingRight),ph=px(css.paddingTop)+px(css.paddingBottom);
 const preferred=Math.max(relationshipBubbleMinFont,px(css.fontSize)),maxW=Math.max(1,sw-12),maxH=Math.max(1,Math.floor(sh*.72));
 const initialW=Math.min(maxW,Math.max(120,bubble.offsetWidth)),initialH=Math.min(maxH,Math.max(64,bubble.offsetHeight));
 const probe=el('div',undefined,'relationship-bubble-measure');probe.textContent=String(text||'');bubble.append(probe);
 let width=initialW,height=initialH,font=null;
 function measure(w,h){probe.style.width=Math.max(1,w-pw)+'px';return relationshipFitFont(preferred,size=>{probe.style.fontSize=size+'px';return probe.scrollHeight<=Math.max(0,h-ph-2)&&probe.scrollWidth<=probe.clientWidth})}
 try{
  // Auto-height bubbles size naturally for the complete quote before fitting.
  if(!bubble.style.height){probe.style.width=Math.max(1,width-pw)+'px';probe.style.fontSize=preferred+'px';height=Math.min(maxH,Math.max(height,Math.ceil(probe.scrollHeight+ph+2)))}
  font=measure(width,height);
  // Safety override: expand the rendered bubble rather than shrink below 12px.
  if(font===null){let lo=Math.ceil(height),hi=maxH;if(measure(width,hi)!==null){while(hi-lo>1){const mid=Math.floor((lo+hi)/2);if(measure(width,mid)===null)lo=mid;else hi=mid}height=hi;font=measure(width,height)}else height=maxH}
  if(font===null){let lo=Math.ceil(width),hi=Math.floor(maxW);if(measure(hi,height)!==null){while(hi-lo>1){const mid=Math.floor((lo+hi)/2);if(measure(mid,height)===null)lo=mid;else hi=mid}width=hi;font=measure(width,height)}else{width=Math.min(maxW,Math.max(initialW,160));height=Math.min(maxH,Math.max(initialH,100));font=null}}
 }finally{probe.remove()}
 // Keep the body and its decorative tail in the scene when safety enlargement is needed.
 const left=Math.max(0,Math.min(bubble.offsetLeft,sw-width-4)),top=Math.max(0,Math.min(bubble.offsetTop,sh-height-Math.ceil(height/6)-3));
 bubble.style.width=width+'px';bubble.style.height=height+'px';bubble.style.left=left+'px';bubble.style.top=top+'px';bubble.style.maxHeight='none';bubble.style.minHeight='0';bubble.style.fontSize=(font??relationshipBubbleMinFont)+'px';
 bubble.dataset.fitOverflow=String(font===null);if(more)more.hidden=font!==null;return font!==null
}
function relationshipDialogueDialog(anchor,text,save=null){
 const d=el('dialog',undefined,'relationship-full-dialogue');d.setAttribute('aria-label',save?'Edit full dialogue':'Full dialogue');const heading=el('h3',save?'Edit dialogue':'Full dialogue'),body=save?el('textarea'):el('p',String(text||''),'relationship-full-dialogue-text');
 if(save){body.value=String(text||'');body.maxLength=500;body.rows=8;body.setAttribute('aria-label','Dialogue')}
 const footer=el('div',undefined,'asset-folder-toolbar');footer.append(action(save?'Cancel':'Close',()=>d.close()));if(save)footer.append(action('Apply dialogue',()=>{save(body.value.slice(0,500));d.close()}));d.append(heading,body,footer);d.addEventListener('close',()=>{d.remove();if(anchor?.isConnected&&!anchor.hidden)anchor.focus({preventScroll:true})},{once:true});document.body.append(d);try{d.showModal()}catch{d.remove()}
}
function relationshipApplyLayout(stage,bubble,layout){
 const v=relationshipLayout(layout);
 // Reset previous render-only fitting before measuring the saved layout again.
 for(const prop of ['left','top','fontSize','maxHeight','minHeight'])bubble.style[prop]='';
 stage.style.setProperty('--reaction-scale',String(v.artScale/100));
 stage.style.setProperty('--reaction-mirror',v.artMirrored?'-1':'1');
 stage.style.setProperty('--reaction-x',v.artX+'%');stage.style.setProperty('--reaction-y',v.artY+'%');
 stage.style.setProperty('--bubble-x',v.bubbleX+'%');stage.style.setProperty('--bubble-y',v.bubbleY+'%');
 bubble.style.setProperty('--bubble-text-scale',String(v.bubbleTextScale/100));bubble.style.width=v.bubbleWidth?v.bubbleWidth+'%':'';bubble.style.height=v.bubbleHeight?v.bubbleHeight+'%':'';if(v.bubbleWidth||v.bubbleHeight)bubble.style.setProperty('--bubble-text-scale',String(Math.max(.6,Math.min(1.8,(v.bubbleWidth||48)/48*(v.bubbleHeight?Math.sqrt(v.bubbleHeight/22):1)))));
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
  const layout=relationshipEffectiveLayout({...cfg,overviewLayout:defaults.layout||cfg.overviewLayout},entry?{...entry,overviewLayout:change.layout||entry.overviewLayout}:null);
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
   if(!entry){const source=byId.get(id);if(!source)continue;const {incoming,...own}=source;entry={...own,overviewLayout:relationshipInitialLayout(cfg),positionLocks:relationshipLocks(own.positionLocks)};cfg.entries.push(entry)}
   if(Object.hasOwn(c,'quote'))entry.quote=c.quote;
   if(c.layout)relationshipStoreLayout(cfg,entry,c.layout)
  }
  return changes.size>0
 }
 return {state,edit,apply}
}
function relationshipProfileAccent(row){return relationshipColor(row?.profileAccent,'#25dde8')}
function relationshipTypeColor(type){const key=String(type||'').trim().toLowerCase();const names={'friends':'Friendship','best friends':'Friendship','friend':'Friendship','rivals':'Rivalry','rival':'Rivalry','enemies':'Hatred','enemy':'Hatred','interested':'Interest','crush':'Attraction','lovers':'Affection','love':'Affection','family':'Loyalty','complicated':'Suspicion','acquaintances':'Respect'};return relationshipMeterPreset(names[key]||key)?.[1]||'#a9a9ba'}
const relationshipStatusPresets=['Friends','Best friends','Rivals','Enemies','Interested','Crush','Lovers','Complicated','Family','Acquaintances'];
function relationshipStatusState(value={}){
 const previous=relationshipText(value.status,120),mode=value.statusMode==='custom'||(value.statusMode!=='preset'&&previous&&!relationshipStatusPresets.includes(previous))?'custom':'preset';
 const customStatus=typeof value.customStatus==='string'?relationshipText(value.customStatus,120):mode==='custom'?previous:'';
 return {statusMode:mode,customStatus,customStatusColor:relationshipColor(value.customStatusColor,'#a9a9ba'),status:mode==='custom'?customStatus.trim():previous}
}
function relationshipStatusColor(entry){return entry?.status&&entry.statusMode==='custom'?relationshipColor(entry.customStatusColor,'#a9a9ba'):relationshipTypeColor(entry?.status)}
function relationshipReactionBackground(cfg,entry,ctx=null){
 entry=relationshipReactionEntry(entry);
 const own=!!(entry?.reactionBackgroundTop||entry?.reactionBackgroundBottom||(ctx?.linked?entry?.reactionBackgroundIdAsset:entry?.reactionBackgroundId));
 const r=moduleArtworkResolve(ctx,own?entry:cfg,own?'reactionBackgroundId':'backgroundId','Relationship backgrounds');
 return {top:entry?.reactionBackgroundTop||cfg.backgroundTop,bottom:entry?.reactionBackgroundBottom||cfg.backgroundBottom,id:r.id,binding:r.binding,own}
}
function relationshipBackgroundPaint(host,background){
 host.style.background='linear-gradient(180deg,'+background.top+','+background.bottom+')';
 host.replaceChildren();if(background.id)host.append(profileArtworkImage(background.id,'Relationship background',background.binding))
}
function relationshipStudioScale(start,dx,dy,width,height){const x=Math.max(1,width)/2,y=Math.max(1,height);return relationshipLayout({...start,artScale:start.artScale*(1+(dx*x-dy*y)/(x*x+y*y))})}
function relationshipOverviewListRow(entry,resolved,tint=relationshipOverviewDefaultColors[0]){
 const b=el('button',undefined,'relationship-list-row');b.type='button';b.style.setProperty('--relationship-color',tint);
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
 positionLocks:value.positionLocks==null?null:relationshipLocks(value.positionLocks),spriteExpression:relationshipSpriteValue(value.spriteExpression),hidden:relationshipText(value.hidden,10000),useDefaultReaction:value.useDefaultReaction===true,portraitFrameColor:relationshipColor(value.portraitFrameColor,null),mood:mood[0],moodColor:relationshipColor(value.moodColor,mood[3]),motion:value.motion!==false,reactionLibraryId:validEmotionSheetId(value.reactionLibraryId),portraitLibraryId:validEmotionSheetId(value.portraitLibraryId),symbolLibraryId:validEmotionSheetId(value.symbolLibraryId),overviewLayout:value.overviewLayout?relationshipLayout(value.overviewLayout):null,reactionBackgroundTop:relationshipColor(value.reactionBackgroundTop,null),reactionBackgroundBottom:relationshipColor(value.reactionBackgroundBottom,null),reactionBackgroundId:validEmotionSheetId(value.reactionBackgroundId),reactionBackgroundIdAsset:validEmotionSheetId(value.reactionBackgroundIdAsset),decorationMode:value.decorationMode==='standard'?'standard':'folder'}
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
 cfg.library=readRelationshipLibrary(model.relationshipOverview?.library);cfg.portraitSettings=relationshipPortraitSettings(model.relationshipOverview?.portraitSettings);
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
 const root=arc==='1'?cfg:relationshipArcOverview(model,'1');root.portraitSettings=relationshipPortraitSettings(model.relationshipOverview?.portraitSettings);
 root.library=readRelationshipLibrary(cfg.library);
 model.relationshipOverview=root;
 model.relationshipArcOverviews=readRelationshipArcOverviews(model.relationshipArcOverviews);
 if(arc!=='1'){delete cfg.library;delete cfg.portraitSettings;model.relationshipArcOverviews[arc]=cfg}
}
function relationshipSaveArcPair(model,arc,value){
 const list=relationshipArcPairList(model,arc).filter(p=>p.targetId!==value.targetId);
 list.push(readRelationshipPairs([value],arc)[0]);
 if(arc==='1')model.relationshipPairs=list;
 else{model.relationshipArcPairs=readRelationshipArcPairs(model.relationshipArcPairs);model.relationshipArcPairs[arc]=list}
}
function relationshipDeleteArcPair(model,arc,targetId){
 const list=relationshipArcPairList(model,arc).filter(p=>p.targetId!==targetId);
 if(arc==='1')model.relationshipPairs=list;else{model.relationshipArcPairs=readRelationshipArcPairs(model.relationshipArcPairs);model.relationshipArcPairs[arc]=list}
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
  seen.add(p.targetId);return {targetId:p.targetId,dynamic:relationshipText(p.dynamic,10000),artwork:readProfileArtwork(p.artwork),sharedFolderId:validEmotionSheetId(p.sharedFolderId),spoiler:typeof p.spoiler==='boolean'?p.spoiler:arc!=='1',timeline:readBackstoryBlocks(p.timeline)}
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
function relationshipDetailPortrait(row,name,color,entry,arc,modal,preview=false,libraryConfig=null,pending=null,artSource=null){
 const p=relationshipPerspective(entry||{}),mood=relationshipMoods.find(m=>m[0]===p.mood)||relationshipMoods[0],wrap=el('div',undefined,'relationship-detail-person');
 wrap.style.setProperty('--person-color',color);
 const label=el('h3',name),button=el(preview?'div':'button',undefined,'relationship-portrait-button'),animated=el('span',undefined,'relationship-portrait-sway'),tooltip=el('span','To Profile','relationship-profile-tooltip');
 if(!preview){button.type='button';button.disabled=!row;button.setAttribute('aria-label','Go to '+name+' profile')}else button.classList.add('relationship-portrait-preview');


 const cfg=libraryConfig||(row?relationshipArcOverview(readCharacterVersions(row),arc):null),portrait=relationshipLibraryAsset(cfg,p.portraitLibraryId,'art'),customSymbol=relationshipLibraryAsset(cfg,p.symbolLibraryId,'symbol');
 const settings=cfg?.portraitSettings,custom=settings?.custom,frameColor=settings?settings.color:p.portraitFrameColor,animation=settings?.animation!==false;
 if(!animation)animated.classList.add('still');
 const assetFrame=(id,slot,alt)=>{const file=pending?.get(slot);if(file&&file.id===id){const wrap=el('div',undefined,'profile-gallery-image'),img=el('img');img.alt=alt;const url=URL.createObjectURL(file.file);img.onload=img.onerror=()=>URL.revokeObjectURL(url);img.src=url;wrap.append(img);return wrap}return id?profileArtworkImage(id,alt):null};
 const linked=relationshipArtworkLinked(row,artSource),profile=()=>portraitImage(row?relationshipPortraitDisplay(row,arc,artSource):{name:'?'},'profile');
 const legacy=!settings&&portrait&&(portrait.fileId||pending?.has('library/'+portrait.id));
 const face=linked?profile():custom?assetFrame(settings.imageId,'global-portrait','Relationship portrait')||profile():legacy?relationshipLibraryFrame(portrait,pending):profile();
 const fixed=el('span',undefined,'relationship-fixed-frame'),clip=el('span',undefined,'relationship-portrait-clip');if(frameColor)fixed.style.setProperty('--person-color',frameColor);
 face.classList.add('relationship-detail-face');if(!linked&&((custom&&settings.imageId)||legacy))face.classList.add('relationship-library-face');animated.append(face);clip.append(animated);fixed.append(clip);
 const ctx=moduleArtworkContext(row,arc,'normal',artSource),frameAsset=moduleArtworkResolve(ctx,settings,'frameId','Relationship frames','frame');
 if(settings?.customFrame){const overlay=linked?(frameAsset.id?profileArtworkImage(frameAsset.id,'Custom portrait frame',frameAsset.binding):null):assetFrame(settings.frameId,'global-frame','Custom portrait frame');if(overlay){overlay.classList.add('relationship-custom-frame');fixed.classList.add('has-custom-frame');fixed.append(overlay)}}
 const decoration=linked&&p.mood!=='none'&&p.decorationMode!=='standard'?moduleArtworkResolve(ctx,{},'symbolId','Relationship emotions',p.mood):null;
 const hasCustom=linked?!!decoration?.id:customSymbol&&(customSymbol.fileId||pending?.has('library/'+customSymbol.id));
 if(hasCustom||mood[2])for(let i=0;i<4;i++){
  const symbol=el('span',hasCustom?undefined:mood[2],'relationship-mood-symbol mood-'+i);
  if(hasCustom){symbol.classList.add('relationship-custom-symbol');symbol.append(linked?profileArtworkImage(decoration.id,'Emotional decoration',decoration.binding):relationshipLibraryFrame(customSymbol,pending))}else symbol.style.color=p.moodColor;
  symbol.setAttribute('aria-hidden','true');if(!animation)symbol.style.animation='none';fixed.append(symbol)
 }
 button.append(fixed);if(!preview){button.append(tooltip);button.addEventListener('click',()=>relationshipNavigate(row,arc,modal))}wrap.append(label,button);return wrap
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
function relationshipTimelineContent(shared,arc,makeImage=null){
 const content=backstoryVisualContent({backstoryBlocks:shared?.timeline,moduleArtworkBindings:shared?.moduleArtworkBindings},makeImage,'Relationship event');
 if(!content)return null;
 const section=el('section',undefined,'relationship-timeline-section'),title=el('h3','Timeline');
 title.style.color=characterArcs.find(([id])=>id===arc)?.[2]||'#25dde8';
 section.append(title,content);return section
}

function renderRelationshipDetail(row,target,entry,arc,modal,onBack,onPage,reader={animation:true}){
 const reverse=relationshipReverse(target,row.$id,arc),shared=relationshipShared(row,target,arc),leftColor=relationshipProfileAccent(relationshipPortraitRow(row,arc)),rightColor=relationshipProfileAccent(target?relationshipPortraitRow(target,arc):null);
 const leftName=relationshipPortraitRow(row,arc).name||'Unnamed character',rightName=target?relationshipPortraitRow(target,arc).name||'Unnamed character':'Unavailable character';
 const shell=el('div',undefined,'relationship-detail-shell'),title=el('h2','Details'),body=el('div',undefined,'relationship-detail-scroll'),header=el('div',undefined,'relationship-detail-header'),arrows=el('div',undefined,'relationship-detail-arrows');
 title.tabIndex=-1;title.append(el('span',relationshipArcLabel(arc),'relationship-detail-arc-label'));
 title.style.setProperty('--relationship-arc-color',characterArcs.find(([id])=>id===arc)?.[2]||'#25dde8');
 const forward=el('div',undefined,'relationship-direction forward'),backward=el('div',undefined,'relationship-direction backward');
 forward.style.color=relationshipStatusColor(entry);backward.style.color=relationshipStatusColor(reverse);
 forward.append(el('span',entry.status||'Not specified'),el('i'));backward.append(el('i'),el('span',reverse?.status||'Not specified'));if(entry.status&&entry.status===reverse?.status&&relationshipStatusColor(entry).toLowerCase()===relationshipStatusColor(reverse).toLowerCase()){forward.classList.add('mutual');arrows.append(forward)}else arrows.append(forward,backward);
 header.append(relationshipDetailPortrait(row,leftName,leftColor,entry,arc,modal,!!reader.editorPreview,reader.libraryConfig,reader.pending,reader.artSource),arrows,relationshipDetailPortrait(target,rightName,rightColor,reverse,arc,modal,!!reader.editorPreview,null,null,reader.artSource));
 const meters=el('div',undefined,'relationship-detail-perspectives');meters.append(relationshipDetailMeters(leftName,leftColor,entry),relationshipDetailMeters(rightName,rightColor,reverse));body.append(header,meters);
 const dynamic=el('section',undefined,'relationship-detail-dynamic');dynamic.append(el('h3','Relationship dynamic'),el('p',shared?.dynamic||'No shared description yet.'));body.append(dynamic);
 const hidden=el('details',undefined,'relationship-hidden-details'),summary=el('summary','Hidden thoughts & feelings'),secrets=el('div',undefined,'relationship-hidden-content');
 for(const [name,color,side] of [[leftName,leftColor,entry],[rightName,rightColor,reverse]]){const text=relationshipPerspective(side||{}).hidden;if(text.trim()){const h=el('h4',name);h.style.color=color;secrets.append(h,el('p',text))}}
 if(!secrets.childElementCount)secrets.append(el('p','No hidden thoughts recorded.'));
 hidden.append(summary,el('p','Click to reveal','relationship-hidden-hint'),secrets);body.append(hidden);
 const galleryItems=relationshipPairGallery(shared,relationshipPairArtContext(row,target,arc,reader.artSource,'Relationship shared artwork'));
 if(galleryItems.length){
  const gallery=el('div',undefined,'relationship-shared-artwork');gallery.setAttribute('aria-label','Relationship artwork');
  for(const item of galleryItems){const b=el('button',undefined,'relationship-shared-artwork-tile');b.type='button';b.setAttribute('aria-label','View '+(item.title||'relationship artwork'));b.append(profileArtworkImage(item.fileId,item.title||'Relationship artwork',item.privateBinding));if(item.title)b.append(el('span',item.title));b.addEventListener('click',()=>openProfileArtworkLightbox(item.fileId,item.title,b,item.privateBinding));gallery.append(b)}body.append(gallery)
 }
 const timeline=relationshipTimelineContent(relationshipPairTimelineProjection(shared,relationshipPairArtContext(row,target,arc,reader.artSource,'Relationship timeline artwork')),arc);if(timeline)body.append(timeline);
 const nav=reader.editorPreview?null:relationshipPageNavigation(row,target,arc,onPage);if(nav)body.append(nav);
 const footer=el('div',undefined,'relationship-detail-footer'),back=action('← Relationships',onBack),close=action('Close',()=>modal.close());const motion=relationshipReaderSwitch('Enable Animation',reader.animation,on=>{reader.animation=on;shell.classList.toggle('reader-motion-off',!on)});shell.classList.toggle('reader-motion-off',!reader.animation);footer.append(back,motion,close);shell.append(title,body,...(reader.editorPreview?[]:[footer]));return {shell,back,title}
}
async function editRelationshipShared(row,target,arc,form,embedded=null){
 if(!authorized||!target||row.$id===target.$id)return;
 const user=authorized.$id,view=embedded?embedded.view:++viewVersion,body=embedded?embedded.host:characterShell('Edit shared relationship'),ownerId=relationshipPairOwner(row.$id,target.$id),otherId=ownerId===row.$id?target.$id:row.$id;
 const back=async()=>{try{const fresh=await request(profilePath(row.$id));if(alive(view,user))void editRelationshipOverview(fresh,arc,form)}catch{if(alive(view,user))status.textContent='Unable to reload the profile. Please reopen it.'}},status=el('p','Loading shared relationship…','notice');status.setAttribute('role','status');body.append(status);
 let owner,model;
 try{owner=embedded&&ownerId===row.$id?row:await request(profilePath(ownerId));if(!alive(view,user)||embedded?.isCurrent?.()===false)return;model=readCharacterVersions(owner);if(model.invalid||!Object.hasOwn(owner,'characterVersions'))throw Error('Invalid owner data')}
 catch(e){if(alive(view,user)){status.textContent='Shared relationship data could not be loaded safely.';if(!embedded)body.append(action('Back',back))}return}
 let draft=relationshipArcPairList(model,arc).find(p=>p.targetId===otherId)||{targetId:otherId,dynamic:'',artwork:[],spoiler:arc!=='1',timeline:[]};const pending=new Map();
 let busy=false,dirty=false,pairArt={loading:true},pairToken=0;
 const top=flexBar(),bottom=flexBar(),list=el('div',undefined,'ability-editor-list'),text=el('textarea');text.rows=5;text.maxLength=10000;text.value=draft.dynamic;
 const report=t=>{status.hidden=false;status.textContent=t},mark=()=>{dirty=true;status.hidden=true};
 const leave=()=>{if(!busy&&(!dirty||confirm('Discard unsaved shared relationship changes?')))back()};
 if(!embedded)for(const bar of [top,bottom])bar.append(action('Save shared relationship',()=>void persist()),action('Cancel',leave));
 text.addEventListener('input',()=>{draft.dynamic=text.value;mark()});
 const upload=el('input');upload.type='file';upload.multiple=true;upload.accept='.jpg,.jpeg,.png,.webp,.gif';upload.setAttribute('aria-label','Add relationship artwork');
 upload.addEventListener('change',()=>{if(busy||pairArt.loading||pairArt.linked)return;const files=[...upload.files];if(files.some(f=>!validPlotImage(f))){report('Choose images up to 5 MB each.');upload.value='';return}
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
 
 const sharedHost=el('div',undefined,'unified-relationship-shared-content'),artControls=el('div');
 let timelineEntry=null,timelineHost=null;
 const timelineEditor=el('section',undefined,'ability-editor-card relationship-timeline-editor-link'),timelineCount=draft.timeline.length;
 if(!embedded)timelineEditor.append(el('h3','Relationship timeline'),el('p',timelineCount+' '+(timelineCount===1?'event':'events')+' · '+relationshipArcLabel(arc)+' · Shared by both characters'),action('Edit illustrated timeline',()=>{
  if(busy)return;
  if(dirty){report('Save or cancel your shared description and artwork changes before editing the timeline.');status.scrollIntoView({block:'nearest'});return}
  editIllustratedBackstory(owner,arc,'normal',{source:row,target,otherId,form})
 }));
 if(embedded){
  body.classList.add('studio-shared-editor');spoilerLabel.classList.add('studio-shared-spoiler');
  timelineHost=el('section',undefined,'unified-relationship-timeline studio-timeline-panel');
  const timelineColumn=el('section',undefined,'studio-timeline-column');timelineColumn.append(el('h3','Timeline','studio-shared-title'),timelineHost);
  const split=el('div',undefined,'studio-shared-columns');
  sharedHost.append(el('h3','Dynamic','studio-shared-title'),arcCopy,workspaceField('Shared relationship dynamic',text),el('h3','Shared artwork','studio-shared-title'),el('p','The same description and gallery appear on both profiles in this arc only.','studio-shared-note'),artControls,list,spoilerLabel);
  split.append(sharedHost,timelineColumn);body.append(split);
  editIllustratedBackstory(owner,arc,'normal',{source:row,target,otherId,form},{view,host:timelineHost,compactTimeline:true,register:entry=>{timelineEntry=entry}});
 }else{
  body.append(el('h3',(relationshipPortraitRow(row,arc).name||'Character')+' & '+(relationshipPortraitRow(target,arc).name||'Character')+' · '+relationshipArcLabel(arc)),top);
  sharedHost.append(arcCopy,spoilerLabel,workspaceField('Shared relationship dynamic',text),el('h3','Shared artwork'),el('p','The same description and gallery appear on both profiles in this arc only.'),artControls,list);
  body.append(sharedHost,timelineEditor,bottom)
 }
 status.hidden=true;
 function draw(){
  list.replaceChildren();
  artControls.replaceChildren();if(pairArt.loading){artControls.append(el('p','Loading shared artwork…'));return}
  if(pairArt.linked){const select=el('select'),none=el('option','No shared folder');none.value='';select.append(none);for(const folder of pairArt.folders){const option=el('option',assetPickerPath(pairArt.source.folders,folder.id));option.value=folder.id;select.append(option)}if(draft.sharedFolderId&&!pairArt.folders.some(f=>f.id===draft.sharedFolderId)){const option=el('option','Linked folder unavailable');option.value=draft.sharedFolderId;option.disabled=true;select.append(option)}select.value=draft.sharedFolderId||'';select.addEventListener('change',()=>{draft.sharedFolderId=select.value||null;mark();draw()});artControls.append(workspaceField('Shared relationship folder',select),el('p','Choose a folder for this pair only. Both profiles use the same linked folder; rename or arrange files in the Asset Library.','tag-helper'));for(const item of relationshipPairGallery(draft,pairArt)){const card=el('section',undefined,'ability-editor-card'),image=profileArtworkImage(item.fileId,item.title,item.privateBinding);image.classList.add('relationship-shared-editor-preview');card.append(image,el('p',item.title));list.append(card)}return}
  artControls.append(workspaceField('Add illustrations',upload));draft.artwork.forEach((item,index)=>{
   const card=el('section',undefined,'ability-editor-card'),file=pending.get(item.id);
   if(file){const img=el('img');img.className='relationship-shared-editor-preview';img.alt='New artwork';const url=URL.createObjectURL(file.file);img.addEventListener('load',()=>URL.revokeObjectURL(url),{once:true});img.addEventListener('error',()=>URL.revokeObjectURL(url),{once:true});img.src=url;card.append(img)}
   else{const frame=profileArtworkImage(item.fileId,item.title||'Artwork');frame.classList.add('relationship-shared-editor-preview');card.append(frame)}
   const name=el('input');name.maxLength=150;name.value=item.title;name.addEventListener('input',()=>{item.title=name.value;mark()});
   const bar=flexBar(),up=action('Move up',()=>{if(!busy&&relationshipMove(draft.artwork,index,-1)){mark();draw()}}),down=action('Move down',()=>{if(!busy&&relationshipMove(draft.artwork,index,1)){mark();draw()}});
   up.disabled=index===0;down.disabled=index===draft.artwork.length-1;
   bar.append(up,down,action('Remove artwork',()=>{if(!busy&&confirm('Remove this artwork from the shared gallery? The uploaded file is retained.')){pending.delete(item.id);draft.artwork.splice(index,1);mark();draw()}}));card.append(workspaceField('Caption (optional)',name),bar);list.append(card)
  })
 }
 function collectShared(destination,uploads){
  if(dirty){relationshipSaveArcPair(destination,arc,draft);for(const file of pending.values())uploads.set(file.id,file)}
  if(timelineEntry?.changed())timelineEntry.collect(destination,uploads);
 }
 const changed=()=>dirty||!!timelineEntry?.changed();
 if(embedded){
  const discard=()=>{if(busy)return;pending.clear();embedded.reload()};
  if(ownerId===row.$id)embedded.register({refreshArtwork,changed,collect:collectShared,discard,isBusy:()=>busy});
  else{
   const externalSave=action('Save shared record',()=>void persist());
   const saveRow=el('div',undefined,'studio-shared-external-save');saveRow.append(el('p','Shared record stored on the other profile. Save separately here.','studio-shared-note'),externalSave);body.append(saveRow);
   embedded.register({refreshArtwork,changed:()=>false,externalDirty:()=>busy||changed(),discard,isBusy:()=>busy});
  }
 }
 async function persist(){
  if(busy||!alive(view,user)||embedded?.isSaving?.())return;
  if(embedded&&!changed())return;
  busy=true;const enabled=[...body.querySelectorAll('button,input,textarea')].filter(n=>!n.disabled);enabled.forEach(n=>n.disabled=true);report('Saving shared relationship…');
  try{
   const fresh=await request(profilePath(ownerId));if(!alive(view,user))return;
   if(fresh.$updatedAt!==owner.$updatedAt){report('The shared record’s profile changed elsewhere. Reopen before saving. Your draft is retained.');return}
   const uploads=new Map();if(embedded)collectShared(model,uploads);else{relationshipSaveArcPair(model,arc,draft);for(const file of pending.values())uploads.set(file.id,file)}
   const json=JSON.stringify(model);if(new TextEncoder().encode(json).length>1000000){report('Character version data exceeds the 1 MB editor limit.');return}
   for(const file of uploads.values()){await uploadPlotImage(file.file,file.id);if(!alive(view,user))return}
   const latest=await request(profilePath(ownerId));if(!alive(view,user))return;
   if(latest.$updatedAt!==owner.$updatedAt){report('Shared record changed during upload. Your draft is retained.');return}
   await request(profilePath(ownerId),'PATCH',{data:{characterVersions:json}});
   if(alive(view,user)){dirty=false;if(embedded){pending.clear();embedded.reload();return}const refreshed=await request(profilePath(row.$id));if(alive(view,user))void editRelationshipOverview(refreshed,arc,form)}
  }catch(e){if(alive(view,user))report(charsError(e))}
  finally{busy=false;enabled.forEach(n=>n.disabled=false)}
 }
 draw();void refreshArtwork();
 async function refreshArtwork(){const token=++pairToken,source=await characterArtworkSource(user);if(token!==pairToken||!alive(view,user)||embedded?.isCurrent?.()===false)return;pairArt=relationshipPairArtContext(row,target,arc,source,'Relationship shared artwork');draw();void timelineEntry?.refreshArtwork?.()}
}

function relationshipPortraitSettings(value){return value&&typeof value==='object'?{custom:value.custom===true,imageId:validEmotionSheetId(value.imageId),frameId:validEmotionSheetId(value.frameId),customFrame:typeof value.customFrame==='boolean'?value.customFrame:!!(value.custom&&validEmotionSheetId(value.frameId)),color:relationshipColor(value.color,null),animation:value.animation!==false}:null}
const relationshipOverviewDefaultColors=['#e9bd65','#e77bcf','#25dde8'];
function relationshipOverviewColors(value){const colors=Array.isArray(value)?value.map(v=>relationshipColor(v,null)?.toLowerCase()):[];return colors.length===3&&colors.every(Boolean)&&new Set(colors).size===3?colors:[...relationshipOverviewDefaultColors]}
function relationshipOverviewSlotColor(cfg,index){return relationshipOverviewColors(cfg?.overviewColors)[Math.max(0,index)%3]}
function readRelationshipOverview(value){
 if(value==null)return null;
 if(typeof value!=='object'||Array.isArray(value)||!Array.isArray(value.entries))throw Error('Invalid relationship overview');
 const str=(v,max)=>typeof v==='string'?v.slice(0,max):'',color=(v,f)=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)?v:f;
 const seen=new Set(),entries=value.entries.map(e=>{
  if(!e||typeof e.targetId!=='string'||!/^[a-zA-Z0-9._-]{1,36}$/.test(e.targetId)||seen.has(e.targetId))throw Error('Invalid relationship target');
  seen.add(e.targetId);
  return {targetId:e.targetId,...relationshipStatusState(e),quote:str(e.quote,500),color:color(e.color,'#ff83ef'),reactionId:validEmotionSheetId(e.reactionId),...relationshipPerspective(e),overviewLayout:relationshipLayout(e.overviewLayout||value.overviewLayout),positionLocks:relationshipLocks(e.positionLocks)}
 });
 return {spriteExpression:relationshipSpriteValue(value.spriteExpression)==='inherit'?'default':relationshipSpriteValue(value.spriteExpression)||'default',overviewColors:relationshipOverviewColors(value.overviewColors),portraitSettings:relationshipPortraitSettings(value.portraitSettings),artId:validEmotionSheetId(value.artId),backgroundId:validEmotionSheetId(value.backgroundId),backgroundIdAsset:validEmotionSheetId(value.backgroundIdAsset),backgroundTop:color(value.backgroundTop,'#360d46'),backgroundBottom:color(value.backgroundBottom,'#b52da9'),neutralQuote:str(value.neutralQuote,500),typing:value.typing!==false,overviewLayout:relationshipLayout(value.overviewLayout),library:readRelationshipLibrary(value.library),defaultReactionLibraryId:validEmotionSheetId(value.defaultReactionLibraryId),entries}
}
function newRelationshipOverview(){return readRelationshipOverview({entries:[]})}
function relationshipMove(entries,index,delta){
 const next=index+delta;if(index<0||next<0||index>=entries.length||next>=entries.length)return false;
 [entries[index],entries[next]]=[entries[next],entries[index]];return true
}
function relationshipPortraitRow(row,arc,source=null){
 const model=readCharacterVersions(row);
 return row&&model.arcs[arc]?.enabled&&!model.invalid?characterArtworkDisplay(resolveCharacterVariant(row,model,arc,'normal'),arc,'normal',source):{name:'Unavailable character'}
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
async function openRelationshipOverview(row,arc,form,host,view,user,trigger){
 if(!alive(view,user)||host.querySelector('.relationship-overview-dialog')||trigger.disabled)return;
 const model=readCharacterVersions(row),cfg=relationshipArcOverview(model,arc);let artSource=null;trigger.disabled=true;try{artSource=await characterArtworkSource(user)}finally{trigger.disabled=false}if(!alive(view,user)||!host.isConnected||host.querySelector('.relationship-overview-dialog'))return;
 const linked=relationshipArtworkLinked(row,artSource),owner=relationshipBodyRow(row,model,arc,form,artSource);
 const overviewLabel=(owner.name||'Character')+' relationships — '+relationshipArcLabel(arc);
 const modal=el('dialog',undefined,'relationship-overview-dialog');modal.setAttribute('aria-label',overviewLabel);
 const shell=el('div',undefined,'relationship-overview-shell'),stage=el('div',undefined,'relationship-reaction-stage'),backdrop=el('div',undefined,'relationship-reaction-backdrop'),art=el('div',undefined,'relationship-reaction-art'),bubble=el('div',undefined,'relationship-speech'),right=el('div',undefined,'relationship-overview-right'),title=el('h2','Relationships:'),list=el('div',undefined,'relationship-overview-list'),footer=el('div',undefined,'relationship-overview-footer'),search=el('input'),status=el('p','Loading connections…','relationship-overview-status');
 title.append(el('span',relationshipArcLabel(arc),'relationship-overview-arc-label'));
 title.style.setProperty('--relationship-arc-color',characterArcs.find(([id])=>id===arc)?.[2]||'#25dde8');
 search.type='search';search.placeholder='Search…';search.setAttribute('aria-label','Search relationships in '+relationshipArcLabel(arc));status.setAttribute('role','status');
 backdrop.style.background='linear-gradient(180deg,'+cfg.backgroundTop+','+cfg.backgroundBottom+')';
 const artContext=moduleArtworkContext(row,arc,'normal',artSource);
 const bubbleText=el('div',undefined,'relationship-speech-text'),dismiss=action('×',()=>{dismissed=true;stopTyping();bubble.hidden=true;spoken.textContent=''});dismiss.className='relationship-speech-dismiss';dismiss.setAttribute('aria-label','Dismiss speech bubble');const more=action('Read full dialogue',()=>relationshipDialogueDialog(more,currentQuote));more.className='relationship-bubble-more';more.hidden=true;bubble.append(bubbleText,more,dismiss);
 bubble.setAttribute('aria-live','off');const spoken=el('span','','sr');spoken.setAttribute('aria-live','polite');
 stage.append(backdrop,relationshipArtViewport(art),bubble,spoken);right.append(title,list,footer);list.append(status);
 const reader={bubbles:true,animation:true,artSource};
 const bubbleSwitch=relationshipReaderSwitch('Enable Bubbles',true,on=>{reader.bubbles=on;dismissed=false;lastQuote=null;typeQuote(currentQuote)});
 const close=action('Close',()=>modal.close());footer.append(bubbleSwitch,search,close);shell.append(stage,right);modal.append(shell);host.append(modal);
 let timer=null,active=null,lastQuote=null,lastArt=undefined,rows=new Map(),mode='list',closed=false,detailShell=null,dismissed=false,currentQuote='',readerLayout=relationshipEffectiveLayout(cfg,null),fitObserver=null;
 const frames=new Map(),buttons=new Map(),spriteSession=relationshipSpriteSession(row,user,()=>artSource,arc);let spriteCleanup=null;
 function stopTyping(){if(timer!==null){clearTimeout(timer);timer=null}}
 function dispose(){if(closed)return;closed=true;stopTyping();fitObserver?.disconnect();spriteCleanup?.();modal.remove();if(alive(view,user)&&trigger.isConnected)trigger.focus({preventScroll:true})}
 modal.addEventListener('close',dispose,{once:true});
 const removal=new MutationObserver(()=>{if(!modal.isConnected){stopTyping();fitObserver?.disconnect();spriteCleanup?.();closed=true;removal.disconnect()}});
 removal.observe(main,{childList:true,subtree:true});modal.addEventListener('close',()=>removal.disconnect(),{once:true});
 function showArt(id,entry){
  if(linked)id=null;const key=id||'fallback',expression=relationshipArtworkExpression(cfg,entry,linked),signature=key+'|'+expression;if(lastArt===signature)return;lastArt=signature;spriteCleanup?.();
  if(!frames.has(key)){
   const frame=id?profileArtworkImage(id,(owner.name||'Character')+' reaction'):fullBodyFrame(owner);
   frame.classList.add('relationship-reaction-image');art.append(frame);frames.set(key,frame)
  }
  for(const [k,frame] of frames)frame.hidden=k!==key;
  spriteCleanup=relationshipSpritePaint(spriteSession,art,frames.get(key),expression,()=>!closed&&alive(view,user)&&lastArt===signature)
 }
 function fitReader(){if(bubble.hidden||!modal.open||shell.hidden)return true;relationshipApplyLayout(stage,bubble,readerLayout);const fit=relationshipFitBubble(stage,bubble,currentQuote,more);bubbleText.hidden=!fit;if(!fit)stopTyping();return fit}
 function typeQuote(quote){
  currentQuote=quote;if(quote===lastQuote){const wasHidden=bubbleText.hidden;if(fitReader()&&wasHidden)bubbleText.textContent=quote;return}lastQuote=quote;stopTyping();bubble.hidden=!quote||!reader.bubbles||dismissed;spoken.textContent=bubble.hidden?'':quote;
  if(bubble.hidden){bubbleText.textContent='';return}
  if(!fitReader()){bubbleText.textContent=quote;return}
  if(!cfg.typing||matchMedia('(prefers-reduced-motion: reduce)').matches){bubbleText.textContent=quote;return}
  const chars=Array.from(quote);let n=0;bubbleText.textContent='';
  const tick=()=>{if(closed||!modal.isConnected||bubble.hidden)return;n=Math.min(chars.length,n+(chars.length>160?3:1));bubbleText.textContent=chars.slice(0,n).join('');if(n<chars.length)timer=setTimeout(tick,18);else timer=null};
  tick()
 }
 function react(entry){
  const next=entry?.targetId||null;if(active!==next){dismissed=false;lastQuote=null}active=next;
  readerLayout=relationshipEffectiveLayout(cfg,entry);relationshipApplyLayout(stage,bubble,readerLayout);
  const background=relationshipReactionBackground(cfg,entry,artContext);backdrop.style.background='linear-gradient(180deg,'+background.top+','+background.bottom+')';if(backdrop.dataset.asset!==(background.id||'')){relationshipBackgroundPaint(backdrop,background);backdrop.dataset.asset=background.id||''}
  showArt(relationshipReactionArt(cfg,entry),entry);typeQuote(relationshipReactionEntry(entry)?.quote||cfg.neutralQuote);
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
   const target=rows.get(entry.targetId),resolved=target?relationshipPortraitDisplay(target,arc,artSource,relationshipArcOverview(readCharacterVersions(target),arc),relationshipReverse(target,row.$id,arc)):null;
   const b=relationshipOverviewListRow(entry,resolved,relationshipOverviewSlotColor(cfg,connections.indexOf(entry)));b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')react(entry)});b.addEventListener('focus',()=>react(entry));b.addEventListener('click',()=>detail(entry));list.append(b);buttons.set(entry.targetId,b)
  }
  if(!matches.length)list.append(el('p',connections.length?'No matching characters.':'No relationships configured for '+relationshipArcLabel(arc)+'.','relationship-overview-status'));
  react(matches.find(e=>e.targetId===active)||matches[0]||null)
 }
 search.disabled=true;bubble.hidden=true;search.addEventListener('input',draw);
 modal.showModal();fitReader();fitObserver=new ResizeObserver(()=>{if(!closed&&!bubble.hidden){const wasHidden=bubbleText.hidden;if(fitReader()&&wasHidden)bubbleText.textContent=currentQuote}});fitObserver.observe(stage);close.focus();
 void listCharacters().then(data=>{if(closed||!alive(view,user))return;rows=new Map(data.map(r=>[r.$id,r]));search.disabled=false;draw()}).catch(e=>{if(!closed&&alive(view,user)){status.textContent=charsError(e);list.replaceChildren(status);react(null)}})
}
function relationshipEditorLink(row,arc,form,canLeave){
 const group=el('section',undefined,'inventory-editor-links'),cfg=relationshipArcOverview(readCharacterVersions(row),arc);
 group.append(el('h3','Relationships'),el('p',cfg?.entries.length?cfg.entries.length+' connection'+(cfg.entries.length===1?'':'s'):'No connections configured yet.'),action('Edit relationships',()=>{if(canLeave())void editRelationshipOverview(row,arc,form)}));return group
}
async function editRelationshipOverview(row,arc='1',form='normal',embedded=null){
 if(!authorized)return;const user=authorized.$id,view=embedded?embedded.view:++viewVersion,body=embedded?embedded.host:characterShell('Edit relationships'),model=readCharacterVersions(row),back=()=>void openCharacter(row.$id,arc,form);
 if(model.invalid){body.append(el('p','Stored character version data could not be read safely.'),action('Back',back));return}
 let draft=relationshipArcOverview(model,arc);let artSource=null,artworkInitialized=false,spriteSession=relationshipSpriteSession(row,user,()=>artSource,arc),artRefreshToken=0;const linked=()=>relationshipArtworkLinked(row,artSource),artContext=()=>moduleArtworkContext(row,arc,'normal',artSource),bodyRow=()=>relationshipBodyRow(row,model,arc,form,artSource),listPortrait=target=>target?relationshipPortraitDisplay(target,arc,artSource,relationshipArcOverview(readCharacterVersions(target),arc),relationshipReverse(target,row.$id,arc)):null;const pending=new Map(),deletedConnections=new Map();const globalPortrait=embedded?.portraitState||{value:draft.portraitSettings,files:new Map(),dirty:false,refreshers:new Set()};globalPortrait.refreshers.add(()=>{if(body.isConnected)detailRefresh?.()});
 let dirty=false,busy=false,characters=[],selectedConnection='',relationshipMode='overview',inlineCleanup=null,detailRefresh=null;
 const status=el('p','','notice'),top=flexBar(),bottom=flexBar(),settings=el('section',undefined,'ability-editor-card relationship-settings'),entries=el('div',undefined,'ability-editor-list'),library=el('section',undefined,'ability-editor-card relationship-library-editor'),addBar=el('div',undefined,'relationship-add-bar'),choose=el('select');
 status.hidden=true;status.setAttribute('role','status');choose.setAttribute('aria-label','Character to connect');
 const report=t=>{status.hidden=false;status.textContent=t};
 const mark=()=>{dirty=true;status.hidden=true;detailRefresh?.()};
 const leave=()=>{if(!busy&&(!dirty||confirm('Discard unsaved relationship changes?')))back()};
 if(!embedded)for(const bar of [top,bottom])bar.append(action('Save relationships',()=>void persist()),action('Cancel',leave));
 
 const arcPanel=el('section',undefined,'ability-editor-card relationship-arc-editor'),copyPanel=el('div',undefined,'relationship-arc-copy');
 const arcTabs=characterArcButtons(arc,id=>!!model.arcs[id]?.enabled,id=>{
  if(busy||id===arc||dirty&&!confirm('Discard unsaved relationship changes before changing arcs?'))return;
  void editRelationshipOverview(row,id,'normal')
 });
 arcPanel.append(el('h3','Relationship story arc'),...(embedded?[]:[arcTabs]),el('p',relationshipArcLabel(arc)+' · '+(relationshipArcConfigured(model,arc)?'Saved state':'No saved state yet')),copyPanel);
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
 const connectionSelect=el('select');connectionSelect.setAttribute('aria-label','Select relationship');const modeBar=el('div',undefined,'editor-relationship-modes'),global=el('details',undefined,'editor-relationship-global');global.append(el('summary','Overview settings & expression library'),arcPanel,settings,library);
 if(embedded){body.classList.add('relationship-studio');body.append(status,entries);entries.addEventListener('click',ev=>{if(ev.target===entries&&relationshipMode==='overview'&&selectedConnection&&!busy){selectedConnection='';drawEntries()}})}else body.append(el('h3',relationshipPortraitRow(row,arc).name||'Character'),top,status,arcPanel,el('p','Relationships belong to the selected story arc, not an individual transformation. The reusable expression library is shared across all arcs.'),settings,library,el('h3','Connections'),addBar,entries,bottom);
 function chooseRelationshipMode(mode){relationshipMode=mode;drawEntries()}
 function field(obj,key,label,limit,multiline=false){
  const input=el(multiline?'textarea':'input');input.maxLength=limit;input.value=obj[key];if(multiline)input.rows=3;
  input.addEventListener('input',()=>{obj[key]=input.value;mark()});return workspaceField(label,input)
 }
 function legacyStatusField(entry,label){const wrap=field(entry,'status',label,120);wrap.querySelector('input').addEventListener('input',()=>{const value=entry.status.trim(),isCustom=!!value&&!relationshipStatusPresets.includes(value);entry.statusMode=isCustom?'custom':'preset';if(isCustom)entry.customStatus=value;mark()});return wrap}
 function color(obj,key,label){
  const input=el('input');input.type='color';input.value=obj[key];input.addEventListener('input',()=>{obj[key]=input.value;mark()});return workspaceField(label,input)
 }
 function imageField(obj,key,slot,label,redraw){
  const fieldset=el('fieldset',undefined,'profile-points-fieldset relationship-image-field');fieldset.append(el('legend',label));
  if(linked()&&key==='backgroundId'){const r=moduleArtworkResolve(artContext(),obj,key,'Relationship backgrounds');if(r.id)fieldset.append(profileArtworkImage(r.id,label,r.binding));fieldset.append(workspaceField('Library image',moduleArtworkSelect(artContext(),obj,key,'Relationship backgrounds',()=>{pending.delete(slot);mark();redraw()})));return fieldset}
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
 function spriteField(entry,change){const wrap=el('div',undefined,'relationship-sprite-field'),select=el('select'),note=el('p','','tag-helper');select.setAttribute('aria-label','Sprite expression');const rawValue=entry?(relationshipSpriteValue(entry.spriteExpression)||(entry.reactionId||entry.reactionLibraryId?'legacy':'inherit')):relationshipSpriteExpression(draft,null),value=linked()&&rawValue==='legacy'?'default':rawValue,options=[...(entry?[['inherit','Inherit default expression']]:[]),...relationshipSpriteChoices];if(value==='legacy'){const old=el('option','Previously saved artwork');old.value='legacy';old.disabled=true;select.append(old)}for(const [id,label] of options){const o=el('option',label);o.value=id;select.append(o)}select.value=value;select.disabled=!spriteSession.allowed();
  if(!spriteSession.allowed())note.textContent='Automatic sprites require a signed-in creator and a connected private library.';else{note.textContent='Reading linked sprite slot…';void spriteSession.inspect(relationshipArtworkExpression(draft,entry,linked())).then(binding=>{if(wrap.isConnected&&alive(view,user))note.textContent=relationshipSpriteStatus(binding)})}
  select.addEventListener('change',()=>{if(busy||!alive(view,user)||!spriteSession.allowed()||!options.some(([id])=>id===select.value))return;change(select.value)});wrap.append(workspaceField('Expression',select),note,el('small','Manage the eight sprite slots in My Asset Library.','tag-helper'));return wrap}
 function refreshLibraryConsumers(){drawSettings();drawEntries()}
 function drawLibrary(){
  library.replaceChildren(el('h3','Reusable expression library'),el('p','Reusable detail portraits and decorations. Overview sprites are assigned through My Asset Library.'));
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
  for(const [kind,label] of [['art','Detail illustrations & chibi portraits'],['symbol','Custom emotional decorations']]){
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
   use.addEventListener('change',()=>{if(busy)return;entry.overviewLayout=use.checked?relationshipEffectiveLayout(draft,entry):relationshipInitialLayout(draft);mark();refresh()});
   open.addEventListener('layoutapplied',()=>{use.checked=!!entry.overviewLayout;refresh()})
  }
  wrap.append(summary,open);refresh();if(embedded&&entry===null)wrap.openInline=host=>show(host);return wrap;
  function show(inlineHost=null){
   const inline=!!inlineHost;if(busy||!alive(view,user)||!inline&&document.querySelector('dialog.relationship-layout-dialog'))return;
   const connections=relationshipListEntries(row,draft,new Map(characters.map(c=>[c.$id,c])),arc,true).filter(e=>e.targetId!==row.$id&&relationshipPresent(characters.find(c=>c.$id===e.targetId),arc));
   const session=relationshipCompositionSession(draft,connections);
   let selectedId=entry&&connections.some(e=>e.targetId===entry.targetId)?entry.targetId:null,layout=session.state(selectedId).layout,clean=false,writing=false,showBubbles=true,drag=null,observer=null,applied=false;
   const modal=el(inline?'div':'dialog',undefined,'relationship-overview-dialog relationship-layout-dialog'+(inline?' editor-inline-composition':'')),scene=el('div',undefined,'relationship-overview-shell'),stage=el('div',undefined,'relationship-reaction-stage'),bg=el('div',undefined,'relationship-reaction-backdrop'),art=el('div',undefined,'relationship-reaction-art'),bubble=el('div',undefined,'relationship-speech'),copy=el('div',undefined,'relationship-speech-text'),right=el('div',undefined,'relationship-overview-right'),title=el('h2','Relationships:'),list=el('div',undefined,'relationship-overview-list'),footer=el('div',undefined,'relationship-overview-footer'),search=el('input');
   modal.setAttribute('aria-label','Visual relationship layout editor — '+relationshipArcLabel(arc));
   title.append(el('span',relationshipArcLabel(arc),'relationship-overview-arc-label'));title.style.setProperty('--relationship-arc-color',characterArcs.find(([id])=>id===arc)?.[2]||'#25dde8');
  bg.style.background='linear-gradient(180deg,'+draft.backgroundTop+','+draft.backgroundBottom+')';
  function pendingFrame(file,alt){const frame=el('div',undefined,'profile-gallery-image'),img=el('img');img.alt=alt;const url=URL.createObjectURL(file.file);const release=()=>URL.revokeObjectURL(url);img.addEventListener('load',release,{once:true});img.addEventListener('error',release,{once:true});img.src=url;frame.append(img);return frame}
  const background=pending.get('background');if(linked())relationshipBackgroundPaint(bg,relationshipReactionBackground(draft,null,artContext()));else if(background)bg.append(pendingFrame(background,'Background preview'));else if(draft.backgroundId)bg.append(profileArtworkImage(draft.backgroundId,'Background preview'));
  const frames=new Map();let compositionSpriteCleanup=null;
  function showArt(){
  const entry=connections.find(e=>e.targetId===selectedId)||null;
  if(linked())relationshipBackgroundPaint(bg,relationshipReactionBackground(draft,entry,artContext()));
  compositionSpriteCleanup?.();if(frames.has(selectedId)){for(const [id,frame] of frames)frame.hidden=id!==selectedId;const key=selectedId;compositionSpriteCleanup=relationshipSpritePaint(spriteSession,art,frames.get(key),relationshipArtworkExpression(draft,entry,linked()),()=>alive(view,user)&&!clean&&stage.isConnected&&selectedId===key);return}
  const selected=relationshipLibraryAsset(draft,entry?.reactionLibraryId,'art'),defaultSelected=relationshipLibraryAsset(draft,draft.defaultReactionLibraryId,'art');
  const selectedPending=selected&&pending.get('library/'+selected.id),defaultPending=defaultSelected&&pending.get('library/'+defaultSelected.id);
  let frame;
  if(linked())frame=fullBodyFrame(bodyRow());
  else if(selected&&(selected.fileId||selectedPending))frame=relationshipLibraryFrame(selected,pending);
  else if(entry&&(pending.has('entry/'+entry.targetId)||entry.reactionId))frame=pending.has('entry/'+entry.targetId)?pendingFrame(pending.get('entry/'+entry.targetId),'Reaction preview'):profileArtworkImage(entry.reactionId,'Reaction preview');
  else if(defaultSelected&&(defaultSelected.fileId||defaultPending))frame=relationshipLibraryFrame(defaultSelected,pending);
  else if(pending.has('neutral'))frame=pendingFrame(pending.get('neutral'),'Default reaction preview');
  else if(draft.artId)frame=profileArtworkImage(draft.artId,'Default reaction preview');
  else frame=fullBodyFrame(bodyRow());
  frame.classList.add('relationship-reaction-image');art.append(frame);frames.set(selectedId,frame);
  for(const [id,node] of frames)node.hidden=id!==selectedId;const key=selectedId;compositionSpriteCleanup=relationshipSpritePaint(spriteSession,art,frame,relationshipArtworkExpression(draft,entry,linked()),()=>alive(view,user)&&!clean&&stage.isConnected&&selectedId===key)
  }
   showArt();
   const writer=el('textarea',undefined,'relationship-bubble-writer');writer.maxLength=500;writer.rows=1;writer.hidden=true;writer.setAttribute('aria-label','Write speech bubble dialogue');
   const dismiss=action('×',()=>{showBubbles=false;paint()});dismiss.className='relationship-speech-dismiss';dismiss.setAttribute('aria-label','Dismiss preview speech bubble');
   const more=action('Read full dialogue',()=>relationshipDialogueDialog(more,session.state(selectedId).quote||session.state(selectedId).display,clean?null:value=>{if(busy||!alive(view,user)||!stage.isConnected)return;session.edit(selectedId,{quote:value});if(inline&&session.apply())mark();loadWriter();paint()}));more.className='relationship-bubble-more';more.hidden=true;bubble.append(copy,writer,more,dismiss);const dragSurface=el('div',undefined,'relationship-art-drag-surface');dragSurface.tabIndex=0;dragSurface.setAttribute('aria-label','Drag artwork or move with arrow keys');stage.append(bg,relationshipArtViewport(art),dragSurface,bubble);
   const handle=action('↗',()=>{});handle.className='relationship-art-resize';handle.title='Drag up or down to resize artwork';handle.setAttribute('aria-label','Resize artwork, use up and down arrow keys');stage.append(handle);
   bubble.tabIndex=0;bubble.setAttribute('aria-label','Move speech bubble with arrow keys');
   search.type='search';search.placeholder='Search…';search.setAttribute('aria-label','Search preview relationships');
   function drawList(){
    list.replaceChildren();const matches=connections.filter(e=>relationshipMatches(e,relationshipPortraitRow(characters.find(c=>c.$id===e.targetId),arc),search.value));
    for(const e of matches){
     const b=relationshipOverviewListRow(e,listPortrait(characters.find(c=>c.$id===e.targetId)),relationshipOverviewSlotColor(draft,connections.indexOf(e)));b.classList.toggle('selected',e.targetId===selectedId);b.setAttribute('aria-current',String(e.targetId===selectedId));b.addEventListener('click',()=>selectReaction(e.targetId));list.append(b)
    }
    if(!matches.length)list.append(el('p',connections.length?'No matching characters.':'No relationships configured for '+relationshipArcLabel(arc)+'.','relationship-overview-status'))
   }
   search.addEventListener('input',drawList);drawList();
   const toggle=relationshipReaderSwitch('Enable Bubbles',true,on=>{showBubbles=on;paint()});
   footer.append(toggle,search,...(inline?[]:[action('Close',()=>modal.close())]));right.append(title,list,footer);scene.append(stage,right);
   const tools=el('div',undefined,'relationship-layout-tools'),styleSelect=el('select'),help=el('small','Drag artwork or bubble · ↗ resize artwork · choose a tail corner'),buttons=el('div',undefined,'relationship-layout-tool-buttons'),context=el('small',undefined,'relationship-layout-context');
   const neutral=action('Default reaction',()=>selectReaction(null)),write=action('Write',()=>setWriting(!writing)),mirrorArt=action('Mirror image',()=>changeLayout({...layout,artMirrored:!layout.artMirrored}));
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
    if(on&&!more.hidden){more.click();return}writing=on;modal.classList.toggle('is-writing-dialogue',on);write.setAttribute('aria-pressed',String(on));write.textContent=on?'Done writing':'Write';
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
   function changeLayout(value){const entry=connections.find(e=>e.targetId===selectedId)||null,locks=relationshipEffectiveLocks(draft,entry),next=relationshipLayout(value);for(const key of [...(locks.image?relationshipImageGeometry:[]),...(locks.bubble?relationshipBubbleGeometry:[])])next[key]=layout[key];session.edit(selectedId,{layout:next});if(inline&&session.apply())mark();layout=session.state(selectedId).layout;paint()}
   writer.addEventListener('input',()=>{session.edit(selectedId,{quote:writer.value});if(inline&&session.apply())mark();paint()});
   styleSelect.setAttribute('aria-label','Speech bubble style');
   for(const style of relationshipBubbleStyles){const o=el('option',style[0].toUpperCase()+style.slice(1));o.value=style;styleSelect.append(o)}
   styleSelect.value=layout.bubbleStyle;styleSelect.addEventListener('change',()=>changeLayout({...layout,bubbleStyle:styleSelect.value}));
   const cleanButton=action('Clean preview',()=>{if(writing)setWriting(false);clean=!clean;modal.classList.toggle('clean-layout-preview',clean);cleanButton.textContent=clean?'Edit layout':'Clean preview';paint()});
   const reset=action('Reset layout',()=>{showBubbles=true;changeLayout(relationshipLayout());styleSelect.value=layout.bubbleStyle});
   const apply=action('Apply layout',()=>{if(busy||!alive(view,user))return;applied=session.apply();if(applied)mark();if(!inline)modal.close()});
   buttons.append(reset,...(inline?[]:[apply,action('Cancel',()=>modal.close())]));tools.append(styleSelect,write,fontTools,directionTools,mirrorArt,neutral,context,help,buttons,cleanButton);
   modal.append(scene,tools);(inline?inlineHost:body).append(modal);
   function paint(){
    relationshipApplyLayout(stage,bubble,layout);
    const state=session.state(selectedId);
    bubble.hidden=!showBubbles||(clean&&!state.display);copy.hidden=writing;writer.hidden=!writing;
    copy.textContent=state.display||'Speech bubble preview';const fitted=relationshipFitBubble(stage,bubble,writing?(writer.value||writer.placeholder):copy.textContent,more);copy.hidden=writing||!fitted;writer.hidden=!writing||!fitted;if(writing&&!fitted){writing=false;modal.classList.remove('is-writing-dialogue');write.setAttribute('aria-pressed','false');write.textContent='Write'}
    context.textContent=selectedId===null?'Editing: Default reaction':'Editing: '+(relationshipPortraitRow(characters.find(c=>c.$id===selectedId),arc).name||'Character');
    neutral.classList.toggle('selected',selectedId===null);mirrorArt.disabled=clean||relationshipEffectiveLocks(draft,connections.find(e=>e.targetId===selectedId)).image;mirrorArt.setAttribute('aria-pressed',String(layout.artMirrored));
    fontValue.textContent=layout.bubbleTextScale+'%';
    const bubbleLocked=relationshipEffectiveLocks(draft,connections.find(e=>e.targetId===selectedId)).bubble;styleSelect.disabled=connections.find(e=>e.targetId===selectedId)?.useDefaultReaction===true;smaller.disabled=bubbleLocked||layout.bubbleTextScale<=60;larger.disabled=bubbleLocked||layout.bubbleTextScale>=180;
    for(const [id,button] of directionButtons){button.disabled=bubbleLocked;button.setAttribute('aria-pressed',String(id===layout.bubbleDirection));button.classList.toggle('selected',id===layout.bubbleDirection)}
    if(writing&&!bubble.hidden){writer.style.height='auto';writer.style.height=Math.max(16,writer.scrollHeight)+'px'}
    // The resize grip follows the rendered artwork box, but remains within reach.
    const sr=stage.getBoundingClientRect(),ar=art.getBoundingClientRect();
    const x=Math.max(12,Math.min(sr.width-16,ar.right-sr.left-10)),y=Math.max(12,Math.min(sr.height-16,ar.top-sr.top+12));
    handle.style.left=x+'px';handle.style.top=y+'px';
    toggle.setAttribute('aria-checked',String(showBubbles));toggle.classList.toggle('is-on',showBubbles)
   }
   function bindDrag(node,kind){
    node.addEventListener('pointerdown',e=>{
     if(clean||busy||e.button!==0||e.target.closest('.relationship-speech-dismiss,.relationship-bubble-writer,.relationship-bubble-more')||(writing&&kind==='bubble')||relationshipEffectiveLocks(draft,connections.find(x=>x.targetId===selectedId))[kind==='bubble'?'bubble':'image'])return;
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
     if(clean||busy||e.target===writer||(writing&&kind==='bubble')||relationshipEffectiveLocks(draft,connections.find(x=>x.targetId===selectedId))[kind==='bubble'?'bubble':'image']||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();e.stopPropagation();
     const step=e.shiftKey?5:1,dx=e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0,dy=e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0;
     if(kind==='resize')layout=relationshipLayout({...layout,artScale:layout.artScale+(dx||-dy)});
     else if(kind==='bubble')layout=relationshipLayout({...layout,bubbleX:layout.bubbleX+dx,bubbleY:layout.bubbleY+dy});
     else layout=relationshipLayout({...layout,artX:layout.artX+dx,artY:layout.artY+dy});changeLayout(layout)
    })
   }
   bindDrag(dragSurface,'art');bindDrag(bubble,'bubble');bindDrag(handle,'resize');
   modal.addEventListener('close',()=>{compositionSpriteCleanup?.();observer?.disconnect();modal.remove();if(applied&&alive(view,user)){drawSettings();drawEntries();drawLibrary();const target=entry?entries:settings;target.querySelector('.relationship-layout-editor>.action')?.focus({preventScroll:true})}else if(open.isConnected)open.focus({preventScroll:true})},{once:true});
   if(!inline)modal.showModal();loadWriter();paint();observer=new ResizeObserver(paint);observer.observe(stage);if(inline){inlineCleanup=()=>{compositionSpriteCleanup?.();observer.disconnect()}}else cleanButton.focus({preventScroll:true})
  }
 }

 function drawSettings(){
  settings.replaceChildren(el('h3','Overview appearance'));
  const typing=el('input');typing.type='checkbox';typing.checked=draft.typing;typing.addEventListener('change',()=>{draft.typing=typing.checked;mark()});const label=el('label',' Animate speech bubble text');label.prepend(typing);
  const colors=el('div',undefined,'relationship-editor-colors');colors.append(color(draft,'backgroundTop','Gradient top'),color(draft,'backgroundBottom','Gradient bottom'));
  const images=el('div',undefined,'relationship-editor-images');images.append(imageField(draft,'backgroundId','background','Optional background image',drawSettings));
  settings.append(label,colors,images,spriteField(null,v=>{draft.spriteExpression=v;mark();drawSettings();drawEntries()}),overviewLayoutEditor())
 }
 const add=action('+ Add connection',()=>{
  if(busy||!choose.value||draft.entries.some(e=>e.targetId===choose.value)||!characters.some(c=>c.$id===choose.value))return;
  draft.entries.push({targetId:choose.value,status:'',quote:'',color:'#ff83ef',reactionId:null,...relationshipPerspective(),overviewLayout:relationshipInitialLayout(draft),positionLocks:relationshipLocks()});mark();drawEntries()
 });
 addBar.append(workspaceField('Connect an existing character',choose),add);
 function populate(){
  choose.replaceChildren();const blank=el('option','Choose character…');blank.value='';choose.append(blank);
  for(const c of characters.filter(c=>c.$id!==row.$id&&relationshipPresent(c,arc)&&!draft.entries.some(e=>e.targetId===c.$id)).sort((a,b)=>String(a.name||'').localeCompare(String(b.name||'')))){const opt=el('option',c.name||'Unnamed character');opt.value=c.$id;choose.append(opt)}
  add.disabled=true
 }
 choose.addEventListener('change',()=>{add.disabled=busy||!choose.value});

 // Unified relationship studio. All edits affect only the current arc's own draft.
 const studioHistory=[],studioRedo=[];let studioDetailMode='perspective';
 function snapshotStudio(){return {data:JSON.stringify(draft),files:new Map(pending),selected:selectedConnection}}
 function rememberStudio(){studioHistory.push(snapshotStudio());if(studioHistory.length>60)studioHistory.shift();studioRedo.length=0}
 function restoreStudio(snapshot){draft=readRelationshipOverview(JSON.parse(snapshot.data));pending.clear();for(const [id,file] of snapshot.files)pending.set(id,file);selectedConnection=snapshot.selected;mark();drawEntries()}
 function studioChange(fn,redraw=true){if(busy)return;rememberStudio();fn();mark();if(redraw)drawEntries()}
 function studioConfirm(message,fn,confirmLabel='Clear'){const dialog=el('dialog',undefined,'relationship-studio-pop-dialog');dialog.append(el('p',message),action('Cancel',()=>dialog.close()),action(confirmLabel,()=>{dialog.close();fn()}));dialog.addEventListener('close',()=>dialog.remove(),{once:true});body.append(dialog);dialog.showModal()}
 function studioPopup(anchor,content,{upward=false,wide=false,closeButton=true,positionAnchor=anchor,manualDismiss=false}={}){
  body.querySelector('.relationship-studio-pop')?.remove();
  const pop=el('div',undefined,'relationship-studio-pop'),close=action('×',()=>pop.remove());close.className='studio-pop-close';close.setAttribute('aria-label','Close menu');if(closeButton)pop.append(close);else pop.classList.add('studio-no-close');pop.append(content);
  const host=anchor.closest('.relationship-studio')||body,workspace=host.closest('.unified-editor-workspace');host.append(pop);
  // A top-layer popover does not enlarge or scroll the editor's content.
  if(typeof pop.showPopover==='function'){pop.setAttribute('popover',manualDismiss?'manual':'auto');pop.showPopover()}
  const rect=positionAnchor.getBoundingClientRect(),bounds=workspace?.getBoundingClientRect()||{top:0,bottom:innerHeight,left:0,right:innerWidth};
  const top=Math.max(8,bounds.top+5),bottom=Math.min(innerHeight-8,bounds.bottom-5),left=Math.max(8,bounds.left+5),right=Math.min(innerWidth-8,bounds.right-5);
  const above=Math.max(0,rect.top-top-6),below=Math.max(0,bottom-rect.bottom-6);
  // Prefer opening upward; only use the lower side when the anchor is near the top.
  const up=upward||above>=Math.min(140,below)||above>=below,available=Math.max(60,up?above:below);
  pop.style.maxHeight=Math.min(available,Math.max(60,bottom-top))+'px';pop.style.width=Math.min(wide?Math.max(180,rect.width):290,Math.max(120,right-left))+'px';
  const w=pop.offsetWidth,ht=pop.offsetHeight;pop.style.left=Math.max(left,Math.min(right-w,rect.left))+'px';
  pop.style.top=Math.max(top,Math.min(bottom-ht,up?rect.top-ht-6:rect.bottom+6))+'px';
  anchor.setAttribute('aria-expanded','true');const dismiss=()=>{anchor.setAttribute('aria-expanded','false');pop.remove()};close.addEventListener('click',dismiss);pop.addEventListener('toggle',ev=>{if(ev.newState==='closed')dismiss()});if(manualDismiss||typeof pop.showPopover!=='function'){const outside=ev=>{if(!pop.isConnected||!pop.contains(ev.target)&&!anchor.contains(ev.target)){dismiss();document.removeEventListener('pointerdown',outside,true)}};document.addEventListener('pointerdown',outside,true)}pop.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.stopPropagation();dismiss();anchor.focus({preventScroll:true})}});return pop
 }
 function studioSelect(label,options,value,change){const select=el('select');select.setAttribute('aria-label',label);for(const [id,name] of options){const opt=el('option',name);opt.value=id;select.append(opt)}select.value=value;select.addEventListener('change',()=>change(select.value));return select}
 function studioColoredSelect(label,options,value,change,positionAnchor=null){
  const button=action('',()=>{const panel=el('div',undefined,'studio-colored-options');panel.setAttribute('role','group');panel.setAttribute('aria-label',label);
   for(const [id,name,tint] of options){const item=action(name,()=>{body.querySelector('.relationship-studio-pop')?.remove();button.setAttribute('aria-expanded','false');setValue(id);const focusTarget=change(id);(focusTarget instanceof HTMLElement?focusTarget:button).focus({preventScroll:true})});item.style.color=tint;item.setAttribute('aria-pressed',String(id===button.value));panel.append(item)}
   studioPopup(button,panel,{upward:true,wide:true,closeButton:false,positionAnchor:positionAnchor||button});panel.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
  });button.classList.add('studio-colored-select');button.setAttribute('aria-label',label);button.setAttribute('aria-expanded','false');const text=el('span'),chevron=el('span','⌃','studio-select-chevron');chevron.setAttribute('aria-hidden','true');button.replaceChildren(text,chevron);
  function setValue(id){const option=options.find(o=>o[0]===id)||options[0];button.value=option[0];text.textContent=option[1];button.style.color=option[2]}
  setValue(value);return button
 }
 function studioFrame(file,alt){const frame=el('div',undefined,'profile-gallery-image'),img=el('img');img.alt=alt;const url=URL.createObjectURL(file.file);img.addEventListener('load',()=>URL.revokeObjectURL(url),{once:true});img.addEventListener('error',()=>URL.revokeObjectURL(url),{once:true});img.src=url;frame.append(img);return frame}
 function studioUpload(label,callback){const input=el('input');input.type='file';input.accept='.jpg,.jpeg,.png,.webp,.gif';input.setAttribute('aria-label',label);input.addEventListener('change',()=>{const file=input.files?.[0];if(!file)return;if(!validPlotImage(file)){report('Choose a JPG, PNG, WebP or GIF up to 5 MB.');return}studioChange(()=>callback({file,id:crypto.randomUUID()}))});return input}
 function drawStudio(){
  entries.replaceChildren();body.querySelector('.relationship-studio-pop')?.remove();
  const connections=relationshipListEntries(row,draft,new Map(characters.map(c=>[c.$id,c])),arc,true).filter(e=>!deletedConnections.has(e.targetId));
  if(selectedConnection&&!connections.some(e=>e.targetId===selectedConnection))selectedConnection='';
  if(!selectedConnection&&connections.length&&relationshipMode!=='overview')selectedConnection=connections[0].targetId;
  const target=characters.find(c=>c.$id===selectedConnection),entry=draft.entries.find(e=>e.targetId===selectedConnection),selected=connections.find(e=>e.targetId===selectedConnection);
  const tabs=el('div',undefined,'studio-main-tabs');
  for(const [id,label] of [['overview','Overview Layout'],['perspective','Relationship Detail Layout']]){const btn=action(label,()=>{relationshipMode=id;studioHistory.length=0;studioRedo.length=0;drawEntries()});btn.setAttribute('aria-pressed',String(relationshipMode===id));tabs.append(btn)}entries.append(tabs);
  function historyBar(clear){const bar=el('div',undefined,'studio-history'),undo=action('↶',()=>{if(!studioHistory.length)return;studioRedo.push(snapshotStudio());restoreStudio(studioHistory.pop())}),redo=action('↷',()=>{if(!studioRedo.length)return;studioHistory.push(snapshotStudio());restoreStudio(studioRedo.pop())}),reset=action('Clear',clear);undo.setAttribute('aria-label','Undo');redo.setAttribute('aria-label','Redo');undo.disabled=!studioHistory.length;redo.disabled=!studioRedo.length;reset.classList.add('profile-delete');bar.append(undo,redo,reset);return {bar,update(){undo.disabled=!studioHistory.length;redo.disabled=!studioRedo.length}}}
  if(relationshipMode==='overview'){
   const sceneScroll=el('div',undefined,'studio-scene-scroll'),scene=el('div',undefined,'relationship-overview-shell studio-scene'),stage=el('div',undefined,'relationship-reaction-stage'),bg=el('div',undefined,'relationship-reaction-backdrop'),art=el('div',undefined,'relationship-reaction-art'),bubble=el('div',undefined,'relationship-speech'),copy=el('div',undefined,'relationship-speech-text'),right=el('div',undefined,'relationship-overview-right'),list=el('div',undefined,'relationship-overview-list'),title=el('h2','Relationships:'),toolbar=el('div',undefined,'studio-toolbar');
   title.append(el('span',relationshipArcLabel(arc),'relationship-overview-arc-label'));
   title.style.setProperty('--relationship-arc-color',characterArcs.find(([id])=>id===arc)?.[2]||'#25dde8');
   const inheriting=entry?.useDefaultReaction===true,current=relationshipReactionEntry(entry)||null,slot=current?'entry/'+current.targetId:'neutral',bgSlot=current?'reaction-bg/'+current.targetId:'background';
   let layout=relationshipEffectiveLayout(draft,current),selectedElement='',drag=null,editingQuote=false;
   const locks=()=>relationshipEffectiveLocks(draft,selectedConnection?(ownRead()||selected||{}):null),positionLocked=kind=>kind==='art'||kind==='resize'?locks().image:locks().bubble;
   const own=()=>{if(!selectedConnection)return null;let found=draft.entries.find(e=>e.targetId===selectedConnection);if(!found){found={targetId:selectedConnection,status:'',quote:'',color:'#ff83ef',reactionId:null,...relationshipPerspective(),overviewLayout:relationshipInitialLayout(draft),positionLocks:relationshipLocks()};draft.entries.push(found)}return found};
   const artwork=relationshipLibraryAsset(draft,current?.reactionLibraryId,'art'),fallback=relationshipLibraryAsset(draft,draft.defaultReactionLibraryId,'art');
   const file=pending.get(slot)||pending.get('neutral'),artId=relationshipReactionArt(draft,current);
   const frame=linked()?fullBodyFrame(bodyRow()):artwork&&(artwork.fileId||pending.has('library/'+artwork.id))?relationshipLibraryFrame(artwork,pending):pending.has(slot)?studioFrame(pending.get(slot),'Reaction artwork'):!current?.reactionId&&fallback&&(fallback.fileId||pending.has('library/'+fallback.id))?relationshipLibraryFrame(fallback,pending):!current?.reactionId&&file?studioFrame(file,'Reaction artwork'):artId?profileArtworkImage(artId,'Reaction artwork'):fullBodyFrame(bodyRow());
   frame.classList.add('relationship-reaction-image');art.append(frame);const expression=relationshipArtworkExpression(draft,current,linked()),spriteCleanup=relationshipSpritePaint(spriteSession,art,frame,expression,()=>alive(view,user)&&entries.contains(stage));
   function paintBackground(){const selected=draft.entries.find(e=>e.targetId===selectedConnection)||null,background=relationshipReactionBackground(draft,selected,artContext()),key=relationshipReactionEntry(selected)?'reaction-bg/'+selected.targetId:'background',backdrop=pending.get(key)||(!background.own?pending.get('background'):null),bgId=background.id;bg.style.background='linear-gradient(180deg,'+background.top+','+background.bottom+')';bg.replaceChildren();if(!linked()&&backdrop)bg.append(studioFrame(backdrop,'Background'));else if(bgId)bg.append(profileArtworkImage(bgId,'Background',background.binding))}paintBackground();
   const quote=()=>relationshipReactionEntry(ownRead())?.quote??draft.neutralQuote??'';
   const ownRead=()=>draft.entries.find(e=>e.targetId===selectedConnection)||null;
   const more=action('Read / edit full dialogue',()=>relationshipDialogueDialog(more,quote(),busy||inheriting?null:value=>{if(busy||!alive(view,user)||!stage.isConnected)return;rememberStudio();const e=own();if(e)e.quote=value;else draft.neutralQuote=value;mark();paint();hist.update()}));more.className='relationship-bubble-more';more.hidden=true;bubble.append(copy,more);stage.append(bg,relationshipArtViewport(art),bubble);
   const grip=action('↗',()=>{}),bubbleGrip=action('↘',()=>{}),mirror=action('',()=>{if(busy||inheriting||locks().image)return;rememberStudio();assignLayout({...layout,artMirrored:!layout.artMirrored});hist.update()});grip.className='studio-art-grip';bubbleGrip.className='studio-bubble-grip';mirror.className='studio-art-mirror';mirror.append(relationshipMirrorIcon());mirror.title='Mirror image horizontally';mirror.setAttribute('aria-label','Mirror image horizontally');grip.setAttribute('aria-label','Resize artwork proportionally');bubbleGrip.setAttribute('aria-label','Resize speech bubble');const tailGrip=action('',()=>{if(busy||inheriting||locks().bubble)return;rememberStudio();assignLayout({...layout,bubbleDirection:relationshipNextTail(layout.bubbleDirection)});hist.update()});tailGrip.className='studio-bubble-tail';tailGrip.append(relationshipTailIcon());tailGrip.title='Rotate bubble pointer clockwise';tailGrip.setAttribute('aria-label',tailGrip.title);stage.append(grip,bubbleGrip,mirror,tailGrip);
   function paint(){
    relationshipApplyLayout(stage,bubble,layout);if(!editingQuote)copy.textContent=quote()||'Click to write dialogue';const fitted=relationshipFitBubble(stage,bubble,editingQuote?copy.innerText:copy.textContent,more);copy.hidden=!fitted&&!editingQuote;if(editingQuote&&!fitted){copy.blur();return}art.classList.toggle('studio-picked',selectedElement==='art');bubble.classList.toggle('studio-picked',selectedElement==='bubble');
    grip.hidden=mirror.hidden=selectedElement!=='art'||locks().image||inheriting;mirror.setAttribute('aria-pressed',String(layout.artMirrored));bubbleGrip.hidden=tailGrip.hidden=selectedElement!=='bubble'||locks().bubble||inheriting;art.classList.toggle('studio-position-locked',locks().image);bubble.classList.toggle('studio-position-locked',locks().bubble);
    const sr=stage.getBoundingClientRect(),ar=art.getBoundingClientRect(),br=bubble.getBoundingClientRect();tailGrip.style.left=Math.max(15,Math.min(sr.width-15,(br.left+br.right)/2-sr.left))+'px';tailGrip.style.top=Math.max(15,Math.min(sr.height-15,br.bottom-sr.top))+'px';const left=Math.max(sr.left,ar.left),right=Math.min(sr.right,ar.right);mirror.style.left=Math.max(15,Math.min(sr.width-15,(left+right)/2-sr.left))+'px';mirror.style.top=Math.max(15,Math.min(sr.height-15,ar.bottom-sr.top-15))+'px';for(const [node,handle,upper] of [[art,grip,true],[bubble,bubbleGrip,false]]){const rect=node.getBoundingClientRect();handle.style.left=Math.max(12,Math.min(sr.width-12,rect.right-sr.left))+'px';handle.style.top=Math.max(12,Math.min(sr.height-12,(upper?rect.top:rect.bottom)-sr.top))+'px'}
   }
   function assignLayout(next){const e=own();relationshipStoreLayout(draft,e,next);layout=relationshipEffectiveLayout(draft,e);mark();paint()}
   function startQuoteEdit(){
    if(editingQuote||busy||inheriting)return;if(!more.hidden){more.click();return}rememberStudio();editingQuote=true;selectedElement='bubble';copy.textContent=quote();copy.contentEditable='plaintext-only';copy.setAttribute('role','textbox');copy.setAttribute('aria-label','Speech bubble dialogue');copy.setAttribute('aria-multiline','true');copy.spellcheck=true;paint();copy.focus({preventScroll:true});const range=document.createRange();range.selectNodeContents(copy);range.collapse(false);const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(range);hist.update()
   }
   copy.addEventListener('input',()=>{if(!editingQuote)return;let value=copy.innerText.replace(/\r/g,'');if(value.length>500){value=value.slice(0,500);copy.textContent=value;const range=document.createRange();range.selectNodeContents(copy);range.collapse(false);const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(range)}const e=own();if(e)e.quote=value;else draft.neutralQuote=value;mark();paint();hist.update()});
   copy.addEventListener('keydown',ev=>{if(!editingQuote)return;if(ev.key==='Escape'||ev.key==='Enter'&&(ev.ctrlKey||ev.metaKey)){ev.preventDefault();ev.stopPropagation();copy.blur()}});
   copy.addEventListener('blur',()=>{if(!editingQuote)return;editingQuote=false;copy.contentEditable='false';copy.removeAttribute('role');copy.removeAttribute('aria-multiline');paint()});
   function bubbleOptions(anchor){if(busy||inheriting)return;const panel=el('div',undefined,'studio-pop-fields');panel.append(workspaceField('Bubble type',studioSelect('Bubble style',relationshipBubbleStyles.map(s=>[s,s[0].toUpperCase()+s.slice(1)]),layout.bubbleStyle,v=>{if(busy||inheriting)return;rememberStudio();assignLayout({...layout,bubbleStyle:v});hist.update()})));studioPopup(anchor,panel)}
   function bind(node,kind){node.tabIndex=0;node.addEventListener('pointerdown',ev=>{if(ev.button!==0||busy||inheriting||ev.target.closest('.relationship-bubble-more'))return;if(kind==='bubble'&&editingQuote&&copy.contains(ev.target)){ev.stopPropagation();return}if(editingQuote)copy.blur();ev.stopPropagation();if(positionLocked(kind)){if(kind==='bubble')startQuoteEdit();return}ev.preventDefault();selectedElement=kind==='art'||kind==='resize'?'art':'bubble';paint();const rect=stage.getBoundingClientRect(),ar=art.getBoundingClientRect(),br=bubble.getBoundingClientRect();drag={node,id:ev.pointerId,kind,x:ev.clientX,y:ev.clientY,start:{...layout},w:rect.width,h:rect.height,aw:ar.width,ah:ar.height,bw:br.width,bh:br.height,moved:false};try{node.setPointerCapture(ev.pointerId)}catch{}});
    node.addEventListener('pointermove',ev=>{if(!drag||drag.id!==ev.pointerId||drag.node!==node||positionLocked(kind))return;const d=drag,dx=ev.clientX-d.x,dy=ev.clientY-d.y;if(!d.moved&&Math.hypot(dx,dy)<4)return;if(!d.moved){rememberStudio();d.moved=true;body.querySelector('.relationship-studio-pop')?.remove()}let next=d.start;if(d.kind==='bubble-size')next={...next,bubbleWidth:Math.max(20,(d.bw+dx)/Math.max(1,d.w)*100),bubbleHeight:Math.max(8,(d.bh+dy)/Math.max(1,d.h)*100)};else if(d.kind==='resize')next=relationshipStudioScale(next,dx,dy,d.aw,d.ah);else next=relationshipDragLayout(next,d.kind,dx,dy,d.kind==='art'?Math.max(1,d.aw/(d.start.artScale/100)):d.w,d.kind==='art'?Math.max(1,d.ah/(d.start.artScale/100)):d.h);assignLayout(next);hist.update()});
    const finish=ev=>{if(!drag||drag.id!==ev.pointerId||drag.node!==node)return;const click=!drag.moved;drag=null;if(click&&kind==='bubble'&&ev.type==='pointerup'){body.querySelector('.relationship-studio-pop')?.remove();startQuoteEdit()}};for(const name of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(name,finish)
   }
   bind(art,'art');bind(bubble,'bubble');bubble.addEventListener('keydown',ev=>{if(ev.target===bubble&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();startQuoteEdit()}});bind(grip,'resize');bind(bubbleGrip,'bubble-size');grip.addEventListener('keydown',ev=>{if(busy||inheriting||locks().image||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(ev.key))return;ev.preventDefault();rememberStudio();assignLayout({...layout,artScale:layout.artScale+(['ArrowUp','ArrowRight'].includes(ev.key)?5:-5)});hist.update()});function selectDefault(){if(busy)return;if(editingQuote)copy.blur();if(selectedConnection){selectedConnection='';drawEntries()}else{selectedElement='';paint();body.querySelector('.relationship-studio-pop')?.remove()}}
   scene.addEventListener('click',ev=>{if(ev.target.closest('.relationship-list-row, .relationship-reaction-art, .relationship-speech, .studio-art-grip, .studio-bubble-grip, button, select, input, textarea, a, [contenteditable=true]'))return;selectDefault()});
   let draggedConnection='',scrollFrame=0,scrollSpeed=0;
   function stopListScroll(){scrollSpeed=0;if(scrollFrame){cancelAnimationFrame(scrollFrame);scrollFrame=0}}
   function endListDrag(){draggedConnection='';stopListScroll()}
   function scrollListFrame(){scrollFrame=0;if(!draggedConnection||!list.isConnected||!scrollSpeed||!list.getClientRects().length)return;const before=list.scrollTop;list.scrollTop+=scrollSpeed;if(list.scrollTop!==before)scrollFrame=requestAnimationFrame(scrollListFrame)}
   list.addEventListener('dragover',ev=>{if(!draggedConnection)return;ev.preventDefault();ev.dataTransfer.dropEffect='move';const rect=list.getBoundingClientRect(),edge=Math.min(64,rect.height/3);if(ev.clientY<rect.top||ev.clientY>rect.bottom){stopListScroll();return}const fromTop=ev.clientY-rect.top,fromBottom=rect.bottom-ev.clientY;scrollSpeed=fromTop<edge?-Math.max(2,Math.ceil(14*(1-fromTop/edge))):fromBottom<edge?Math.max(2,Math.ceil(14*(1-fromBottom/edge))):0;if(!scrollSpeed)stopListScroll();else if(!scrollFrame)scrollFrame=requestAnimationFrame(scrollListFrame)});
   list.addEventListener('dragleave',ev=>{const rect=list.getBoundingClientRect();if(ev.relatedTarget&&list.contains(ev.relatedTarget))return;if(ev.clientX<rect.left||ev.clientX>=rect.right||ev.clientY<rect.top||ev.clientY>=rect.bottom)stopListScroll()});
   list.addEventListener('drop',endListDrag);
   for(const [index,conn] of connections.entries()){const other=characters.find(c=>c.$id===conn.targetId),btn=relationshipOverviewListRow(conn,listPortrait(other),relationshipOverviewSlotColor(draft,index));btn.classList.toggle('selected',conn.targetId===selectedConnection);btn.setAttribute('aria-pressed',String(conn.targetId===selectedConnection));btn.addEventListener('click',()=>{selectedConnection=conn.targetId;drawEntries()});if(!conn.incoming){btn.draggable=true;btn.addEventListener('dragstart',ev=>{if(busy){ev.preventDefault();return}draggedConnection=conn.targetId;ev.dataTransfer.effectAllowed='move';ev.dataTransfer.setData('text/plain',conn.targetId)});btn.addEventListener('dragend',endListDrag);btn.addEventListener('drop',ev=>{if(!draggedConnection)return;ev.preventDefault();ev.stopPropagation();const from=draft.entries.findIndex(e=>e.targetId===draggedConnection),to=draft.entries.findIndex(e=>e.targetId===conn.targetId);endListDrag();if(from<0||to<0||from===to)return;studioChange(()=>draft.entries.splice(to,0,draft.entries.splice(from,1)[0]))}) }const wrap=el('div',undefined,'studio-connection-row');wrap.append(btn);
    if(conn.targetId===selectedConnection){const remove=action('×',()=>{
     if(busy)return;if(row.createdById!==user||(other&&other.createdById!==user)){report('Deleting a relationship with another creator’s character is not supported yet.');return}
     if(embedded.sharedBusy?.(conn.targetId)){report('A shared relationship save is in progress.');return}
     studioConfirm('Delete this relationship in '+relationshipArcLabel(arc)+'? Both perspectives, reactions, shared description, artwork references and timeline for this arc will be removed when you save. Original uploaded files and other arcs are retained.',()=>{
      if(embedded.sharedBusy?.(conn.targetId)){report('A shared relationship save is in progress.');return}
      embedded.dropShared?.(conn.targetId);deletedConnections.set(conn.targetId,other||null);draft.entries=draft.entries.filter(e=>e.targetId!==conn.targetId);pending.delete('entry/'+conn.targetId);pending.delete('reaction-bg/'+conn.targetId);selectedConnection='';studioHistory.length=0;studioRedo.length=0;mark();drawEntries()
     },'Delete relationship')
    });remove.classList.add('studio-connection-remove');remove.setAttribute('aria-label','Delete relationship with '+(other?.name||'character'));remove.title='Delete relationship';wrap.append(remove)}list.append(wrap)}
   const schemeButton=action('◉',()=>{const panel=el('div',undefined,'studio-pop-fields studio-scheme-fields'),colors=relationshipOverviewColors(draft.overviewColors),inputs=[],message=el('p',undefined,'studio-scheme-message');
    panel.append(el('strong','Overview color scheme'),el('p','Colors repeat in list order.','studio-portrait-hint'));
    const swatches=el('div',undefined,'studio-scheme-swatches');
    for(let i=0;i<3;i++){const label=el('label',String(i+1)),input=el('input');input.type='color';input.value=colors[i];input.setAttribute('aria-label','Position '+(i+1)+' color');label.append(input);inputs.push(input);swatches.append(label)}
    function setScheme(values){if(new Set(values.map(v=>v.toLowerCase())).size!==3){message.textContent='Choose three different colors.';return}studioChange(()=>{draft.overviewColors=relationshipOverviewColors(values)},false);for(const [index,btn] of [...list.querySelectorAll('.relationship-list-row')].entries())btn.style.setProperty('--relationship-color',relationshipOverviewSlotColor(draft,index));paintSchemeWheel();hist.update();body.querySelector('.relationship-studio-pop')?.remove()}
    const apply=action('Apply',()=>setScheme(inputs.map(input=>input.value))),reset=action('Default',()=>setScheme(relationshipOverviewDefaultColors));panel.append(swatches,message,apply,reset);studioPopup(schemeButton,panel)
   });schemeButton.classList.add('studio-scheme-button');schemeButton.setAttribute('aria-label','Overview color scheme');schemeButton.title='Overview color scheme';function paintSchemeWheel(){const [a,b,c]=relationshipOverviewColors(draft.overviewColors);schemeButton.style.background='conic-gradient('+a+' 0deg 120deg,'+b+' 120deg 240deg,'+c+' 240deg 360deg)'}paintSchemeWheel();title.append(schemeButton);
   const visibleIds=new Set(connections.map(e=>e.targetId));const available=characters.filter(c=>c.$id!==row.$id&&relationshipPresent(c,arc)&&!visibleIds.has(c.$id)&&!deletedConnections.has(c.$id));const addSelect=studioSelect('Add Relationship',[['','Add Relationship…'],...available.map(c=>[c.$id,c.name||'Unnamed character'])],'',id=>{if(!available.some(c=>c.$id===id))return;studioChange(()=>{selectedConnection=id;own()})});addSelect.className='studio-add-relationship';const footer=el('div',undefined,'relationship-overview-footer studio-reader-footer');footer.append(addSelect);right.append(title,list,footer);scene.append(stage,right);sceneScroll.append(scene);entries.append(sceneScroll,toolbar);
   const imageButton=action('Image',()=>{const panel=el('div',undefined,'studio-pop-fields'),entryForMenu=selectedConnection?(ownRead()||relationshipPerspective()):null;
     panel.append(spriteField(entryForMenu,v=>studioChange(()=>{const e=own();(e||draft).spriteExpression=v})));studioPopup(imageButton,panel)});
   const bubbleButton=action('Bubble',()=>{selectedElement='bubble';paint();bubbleOptions(bubbleButton)});
   function changeBackground(fn){studioChange(fn,false);paintBackground();hist.update();body.querySelector('.relationship-studio-pop')?.remove()}
   const backgroundButton=action('Background',()=>{const panel=el('div',undefined,'studio-pop-fields');panel.append(action('Default',()=>changeBackground(()=>{const e=own();if(e){e.reactionBackgroundTop=null;e.reactionBackgroundBottom=null;e.reactionBackgroundId=null;e.reactionBackgroundIdAsset=null;pending.delete('reaction-bg/'+e.targetId)}else{draft.backgroundTop='#360d46';draft.backgroundBottom='#b52da9';draft.backgroundId=null;draft.backgroundIdAsset=null;pending.delete('background')}})));for(const [name,top,bottom] of [['Happy','#55451c','#e8c34f'],['Sad','#1b3058','#467ac2'],['Angry','#481c25','#bd4242'],['Neutral','#252632','#797989'],['Romantic','#512846','#d965a1'],['Scared','#312349','#8562b4']]){const button=action(name,()=>changeBackground(()=>{const e=own();if(e){e.reactionBackgroundTop=top;e.reactionBackgroundBottom=bottom;e.reactionBackgroundId=null;e.reactionBackgroundIdAsset=null;pending.delete('reaction-bg/'+e.targetId)}else{draft.backgroundTop=top;draft.backgroundBottom=bottom;draft.backgroundId=null;draft.backgroundIdAsset=null;pending.delete('background')}}));button.style.borderColor=bottom;panel.append(button)}if(linked()){const obj=ownRead()||draft,key=selectedConnection?'reactionBackgroundId':'backgroundId',holder={[key+'Asset']:obj[key+'Asset']};panel.append(workspaceField('Custom background from folder',moduleArtworkSelect(artContext(),holder,key,'Relationship backgrounds',()=>changeBackground(()=>{const e=own(),dest=e||draft;dest[key+'Asset']=holder[key+'Asset'];pending.delete(e?'reaction-bg/'+e.targetId:'background')}))))}else panel.append(studioUpload('Custom background',item=>{const e=own();pending.set(e?'reaction-bg/'+e.targetId:'background',item)}));studioPopup(backgroundButton,panel)});
   const hist=historyBar(()=>studioConfirm('Clear the selected reaction layout, image, bubble and background? Relationship perspectives and shared content are kept.',()=>studioChange(()=>{const e=own();if(e){e.overviewLayout=relationshipInitialLayout(draft);e.quote='';e.reactionId=null;e.reactionLibraryId=null;e.spriteExpression=null;e.reactionBackgroundTop=null;e.reactionBackgroundBottom=null;e.reactionBackgroundId=null;pending.delete('entry/'+e.targetId);pending.delete('reaction-bg/'+e.targetId)}else{draft.overviewLayout=relationshipLayout();draft.neutralQuote='';draft.artId=null;draft.defaultReactionLibraryId=null;draft.spriteExpression='default';draft.backgroundId=null;draft.backgroundIdAsset=null;draft.backgroundTop='#360d46';draft.backgroundBottom='#b52da9';pending.delete('neutral');pending.delete('background')}})));
   const editDefault=action('Edit Default',selectDefault);editDefault.setAttribute('aria-pressed',String(!selectedConnection));
   const defaultToggle=el('input');defaultToggle.type='checkbox';defaultToggle.checked=inheriting;defaultToggle.disabled=!selectedConnection;defaultToggle.setAttribute('aria-label','Use default reaction');defaultToggle.addEventListener('change',()=>studioChange(()=>{const e=own();if(e)e.useDefaultReaction=defaultToggle.checked}));const defaultLabel=el('label',' Use Default','studio-default-toggle');defaultLabel.prepend(defaultToggle);
   imageButton.disabled=bubbleButton.disabled=backgroundButton.disabled=inheriting;art.classList.toggle('studio-inherited-reaction',inheriting);bubble.classList.toggle('studio-inherited-reaction',inheriting);
   if(inheriting){const clear=hist.bar.lastElementChild;clear.disabled=true;clear.title='Uncheck Use Default to edit or clear this reaction.'}
   const lockButton=action('',()=>{if(busy||inheriting||!selectedConnection)return;if(lockPop?.isConnected){lockPop.remove();lockButton.setAttribute('aria-expanded','false');return}
    const panel=el('div',undefined,'studio-position-lock-menu');
    const choices=[['image','Image'],['bubble','Bubble']].map(([kind,label])=>{const b=action('',()=>{if(busy||inheriting)return;studioChange(()=>relationshipTogglePositionLock(draft,own(),kind),false);layout=relationshipEffectiveLayout(draft,ownRead());selectedElement='';paint();hist.update();syncLocks()});b.dataset.lockKind=kind;panel.append(b);return {b,kind,label}});
    function syncLocks(){const value=locks();for(const {b,kind,label} of choices){const locked=value[kind];b.replaceChildren(relationshipLockIcon(locked),el('span',label));b.dataset.locked=String(locked);b.setAttribute('aria-pressed',String(locked));b.setAttribute('aria-label',label+' position '+(locked?'locked':'unlocked'))}paintLockButton()}
    syncLocks();lockPop=studioPopup(lockButton,panel,{upward:true,closeButton:false,manualDismiss:true})
   });let lockPop=null;
   function paintLockButton(){const value=locks(),all=value.image&&value.bubble,none=!value.image&&!value.bubble;lockButton.replaceChildren(relationshipLockIcon(all));lockButton.dataset.locked=all?'true':none?'false':'mixed';lockButton.title='Position locks: Image '+(value.image?'locked':'unlocked')+', Bubble '+(value.bubble?'locked':'unlocked');lockButton.setAttribute('aria-label',lockButton.title)}
   lockButton.classList.add('studio-position-lock-button');lockButton.setAttribute('aria-expanded','false');lockButton.disabled=inheriting;paintLockButton();
   toolbar.append(imageButton,bubbleButton,backgroundButton,editDefault,defaultLabel);if(selectedConnection)toolbar.append(lockButton);
   if(arc!=='1'){const options=action('⋯',()=>{const panel=el('div',undefined,'studio-pop-fields');panel.append(arcPanel);studioPopup(options,panel)});options.setAttribute('aria-label','Arc options');toolbar.append(options)}
   toolbar.append(hist.bar);paint();const observer=new ResizeObserver(paint);observer.observe(stage);inlineCleanup=()=>{spriteCleanup();observer.disconnect();endListDrag()};return
  }
  // Details: actual profile portraits/arrows; compact controls edit only this side.
  const selector=studioSelect('Selected relationship',connections.map(e=>[e.targetId,characters.find(c=>c.$id===e.targetId)?.name||'Unavailable character']),selectedConnection,v=>{selectedConnection=v;studioHistory.length=0;studioRedo.length=0;drawEntries()});
  const selectRow=el('div',undefined,'studio-detail-select');entries.append(selectRow);
  const editPortrait=action('Edit Portrait',()=>openPortrait(editPortrait));editPortrait.classList.add('studio-global-portrait-button');selectRow.append(editPortrait,selector);
  const sub=el('div',undefined,'studio-subtabs');for(const [id,label] of [['perspective','Perspective'],['shared','Shared Content']]){const btn=action(label,()=>{if(studioDetailMode!==id){studioDetailMode=id;drawEntries()}});btn.disabled=!target;btn.setAttribute('aria-pressed',String(id===studioDetailMode));sub.append(btn)}selectRow.prepend(sub);
  if(!target||!selected){entries.append(el('p','Add a relationship in Overview Layout first.'));return}
  if(studioDetailMode==='shared'){const sharedSlot=el('div',undefined,'studio-shared-slot');entries.append(sharedSlot);embedded.openShared(target,sharedSlot);return}
  if(!entry){entries.append(action('Set your perspective',()=>studioChange(()=>{const {incoming,...own}=selected;draft.entries.push({...own,overviewLayout:relationshipInitialLayout(draft),positionLocks:relationshipLocks()})})));return}
  const perspective=el('div',undefined,'studio-perspective-body');entries.append(perspective);
  const live=el('div',undefined,'studio-detail-preview'),reverse=relationshipReverse(target,row.$id,arc);
  function refresh(){const render=renderRelationshipDetail(row,target,entry,arc,null,()=>{},()=>{},{animation:true,editorPreview:true,libraryConfig:{...draft,portraitSettings:globalPortrait.value},pending:new Map([...pending,...globalPortrait.files]),artSource});const head=render.shell.querySelector('.relationship-detail-header');if(head){const ownPortrait=head.firstElementChild?.querySelector('.relationship-portrait-button');if(ownPortrait){ownPortrait.classList.add('studio-editable-portrait');ownPortrait.tabIndex=0;ownPortrait.setAttribute('role','button');ownPortrait.setAttribute('aria-label','Change Portrait');ownPortrait.append(el('span','Change Portrait','relationship-profile-tooltip'));ownPortrait.addEventListener('click',()=>openPortrait(ownPortrait));ownPortrait.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();openPortrait(ownPortrait)}})}live.replaceChildren(head)}}
  detailRefresh=refresh;refresh();perspective.append(live);
  const controls=el('div',undefined,'studio-detail-controls'),typeWrap=el('div',undefined,'studio-status-control'),custom=el('input'),statusColor=el('input');
  Object.assign(entry,relationshipStatusState(entry));custom.type='text';custom.maxLength=120;custom.placeholder='Not specified';custom.setAttribute('aria-label','Custom relationship type');custom.value=entry.customStatus;
  statusColor.type='color';statusColor.value=entry.customStatusColor;statusColor.setAttribute('aria-label','Custom relationship type color');statusColor.title='Custom relationship type color';
  const type=studioColoredSelect('Relationship type',[['','Not specified',relationshipTypeColor('')],...relationshipStatusPresets.map(t=>[t,t,relationshipTypeColor(t)]),['__custom','Custom…',relationshipTypeColor('')]],entry.statusMode==='custom'?'__custom':entry.status,v=>{
   studioChange(()=>{entry.statusMode=v==='__custom'?'custom':'preset';entry.status=v==='__custom'?entry.customStatus.trim():v},false);syncStatusControls();hist.update();return v==='__custom'?custom:type
  },typeWrap);
  function syncStatusControls(){const active=entry.statusMode==='custom';typeWrap.classList.toggle('is-custom',active);custom.hidden=statusColor.hidden=!active;custom.value=entry.customStatus;custom.style.color=relationshipStatusColor(entry);statusColor.value=entry.customStatusColor;type.title=active?'Choose another relationship type':''}
  let textSnapshot=false,colorSnapshot=false;
  custom.addEventListener('focus',()=>{textSnapshot=false});custom.addEventListener('input',()=>{if(!textSnapshot){rememberStudio();textSnapshot=true}entry.customStatus=custom.value;entry.status=custom.value.trim();custom.style.color=relationshipStatusColor(entry);mark();hist.update()});
  custom.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();custom.blur()}});
  statusColor.addEventListener('pointerdown',()=>{colorSnapshot=false});statusColor.addEventListener('focus',()=>{colorSnapshot=false});statusColor.addEventListener('change',()=>{colorSnapshot=false});statusColor.addEventListener('input',()=>{if(!colorSnapshot){rememberStudio();colorSnapshot=true}entry.customStatusColor=statusColor.value;custom.style.color=relationshipStatusColor(entry);mark();hist.update()});
  typeWrap.append(statusColor,custom,type);syncStatusControls();
  const mood=studioColoredSelect('Emotion',relationshipMoods.map(([id,label,symbol,tint])=>[id,(symbol?symbol+' ':'')+label,tint]),entry.mood,v=>studioChange(()=>relationshipSelectMood(entry,v),false));controls.append(typeWrap,mood);if(linked())controls.append(studioSelect('Decoration source',[['folder','Folder emotion (if available)'],['standard','Standard symbols']],entry.decorationMode||'folder',v=>studioChange(()=>{entry.decorationMode=v},false)));perspective.append(controls);
  const meterTools=el('div',undefined,'studio-meter-tools'),meterList=el('div',undefined,'studio-meter-list');function openPortrait(anchor){
 const panel=el('div',undefined,'studio-pop-fields studio-portrait-settings'),settings=()=>globalPortrait.value||{custom:false,customFrame:false,imageId:null,frameId:null,color:null,animation:true};
 function update(patch){globalPortrait.value=relationshipPortraitSettings({...settings(),...patch});globalPortrait.dirty=true;for(const refresh of globalPortrait.refreshers)refresh()}
 const portraitControls=el('div',undefined,'studio-pop-fields'),frameControls=el('div',undefined,'studio-pop-fields');
 const mode=studioSelect('Portrait mode',[['default','Default profile portrait'],['custom','Custom portrait']],settings().custom?'custom':'default',v=>{update({custom:v==='custom'});sync()});
 const frameMode=studioSelect('Frame mode',[['default','Default frame'],['custom','Custom frame']],settings().customFrame?'custom':'default',v=>{update({customFrame:v==='custom'});sync()});
 function upload(slot,key,label){const input=el('input');input.type='file';input.accept='.png,.webp,.jpg,.jpeg,.gif';input.setAttribute('aria-label',label);input.addEventListener('change',()=>{const file=input.files?.[0];if(!file)return;if(!validPlotImage(file)){report('Choose an image up to 5 MB.');return}const id=crypto.randomUUID();globalPortrait.files.set(slot,{file,id});update({[key]:id});sync()});return input}
 const portraitStatus=el('span',undefined,'studio-portrait-asset-status'),frameStatus=el('span',undefined,'studio-portrait-asset-status');
 function assetRemove(label,callback){const btn=action('×',callback);btn.classList.add('studio-asset-remove');btn.setAttribute('aria-label',label);btn.title=label;return btn}
 const portraitInput=upload('global-portrait','imageId','Custom portrait'),portraitRow=el('div',undefined,'studio-portrait-upload-row'),frameRow=el('div',undefined,'studio-portrait-upload-row');
 portraitRow.append(portraitInput,assetRemove('Remove custom portrait',()=>{portraitInput.value='';globalPortrait.files.delete('global-portrait');update({imageId:null,custom:false});mode.value='default';sync()}));portraitControls.append(portraitStatus,portraitRow);
 // Future library adapter. Provider must authorize file access and return {fileId}, or null on cancel.
 frameControls.append(frameStatus,frameRow);
 const provider=embedded?.pickPortraitFrameAsset;
 if(linked()){frameRow.append(el('p','Assign the Portrait Frame slot in Manage Folders → Relationships → Frames.','tag-helper'))}else if(typeof provider==='function'){const pick=action('Choose from folder',async()=>{pick.disabled=true;try{const selected=await provider({characterId:row.$id,purpose:'relationship-portrait-frame',currentFileId:settings().frameId});if(!alive(view,user)||!panel.isConnected||!selected)return;const id=validEmotionSheetId(selected.fileId);if(!id){report('The selected frame is unavailable.');return}globalPortrait.files.delete('global-frame');update({frameId:id,customFrame:true});sync()}catch(err){report('Could not select frame artwork.')}finally{pick.disabled=false}});frameRow.append(pick)}else frameRow.append(upload('global-frame','frameId','Custom frame artwork'));
 frameRow.append(assetRemove('Remove custom frame',()=>{const input=frameRow.querySelector('input[type=file]');if(input)input.value='';globalPortrait.files.delete('global-frame');update({frameId:null,customFrame:false});frameMode.value='default';sync()}));
 const frameColor=el('input');frameColor.type='color';frameColor.value=settings().color||relationshipProfileAccent(relationshipPortraitRow(row,arc));frameColor.setAttribute('aria-label','Default frame color');frameColor.addEventListener('input',()=>update({color:frameColor.value}));
 const resetColor=action('Use profile color',()=>{update({color:null});frameColor.value=relationshipProfileAccent(relationshipPortraitRow(row,arc))});
 const colorRow=el('div',undefined,'studio-frame-color-row');colorRow.append(el('span','Frame color'),frameColor,resetColor);
 const motion=el('input');motion.type='checkbox';motion.checked=settings().animation!==false;motion.addEventListener('change',()=>update({animation:motion.checked}));const label=el('label',' Animation','studio-portrait-motion');label.prepend(motion);
 function sync(){const s=settings();portraitControls.hidden=!s.custom;frameControls.hidden=!s.customFrame;portraitStatus.textContent=s.imageId?'Custom portrait selected':'Choose a portrait';const hasFrame=linked()?!!moduleArtworkResolve(artContext(),s,'frameId','Relationship frames','frame').id:!!s.frameId;frameStatus.textContent=hasFrame?'Custom frame selected':'Transparent PNG recommended';frameColor.disabled=resetColor.disabled=!!(s.customFrame&&hasFrame)}
 panel.append(el('p',linked()?'Portraits follow the selected Arc and its folder inheritance. Frames and animation retain their existing settings.':'Applies to all relationships and arcs.','studio-portrait-hint'));if(linked())panel.append(el('p','Dedicated Relationship Portrait → Character Portrait → placeholder. Assign your own portrait in Manage Folders → Relationships → Portraits. No full-body cropping.','tag-helper'));else panel.append(workspaceField('Portrait',mode),portraitControls);panel.append(workspaceField('Frame',frameMode),frameControls,colorRow,label);sync();studioPopup(anchor,panel)
 }
  const standard=action('+ Standard',()=>{const choices=relationshipAvailableMeterPresets(entry.meters);if(!choices.length||entry.meters.length>=30)return;const panel=el('div',undefined,'studio-colored-options studio-standard-meter-options');panel.setAttribute('role','group');panel.setAttribute('aria-label','Standard barometer');
   for(const [name,tint] of choices){const item=action(name,()=>{body.querySelector('.relationship-studio-pop')?.remove();standard.setAttribute('aria-expanded','false');if(entry.meters.length<30)studioChange(()=>entry.meters.push({name,value:50,color:tint}));entries.querySelector('.studio-standard-meter-button')?.focus({preventScroll:true})});item.style.color=tint;panel.append(item)}
   studioPopup(standard,panel,{upward:true,closeButton:false});panel.querySelector('button')?.focus({preventScroll:true})
  }),customMeter=action('+ Custom',()=>{if(entry.meters.length<30)studioChange(()=>entry.meters.push({name:'',value:50,color:'#25dde8'}))});standard.classList.add('studio-standard-meter-button');standard.setAttribute('aria-expanded','false');standard.disabled=entry.meters.length>=30||!relationshipAvailableMeterPresets(entry.meters).length;
  const heading=el('span','Barometers','studio-meter-heading');meterTools.append(heading,standard,customMeter);perspective.append(meterTools);const lower=el('div',undefined,'studio-perspective-scroll');lower.append(meterList);perspective.append(lower);
  let draggedMeter=-1;
  for(const [index,meter] of entry.meters.entries()){const line=el('div',undefined,'studio-meter-row'),preset=relationshipMeterPreset(meter.name);
   const grip=action('⠿',()=>{});grip.classList.add('studio-meter-grip');grip.draggable=true;grip.title='Drag to reorder, or use Up/Down arrow keys';grip.setAttribute('aria-label','Reorder '+(meter.name||'custom barometer'));
   grip.addEventListener('dragstart',ev=>{draggedMeter=index;ev.dataTransfer.effectAllowed='move';ev.dataTransfer.setData('application/x-paradox-meter',String(index));line.classList.add('studio-meter-dragging')});
   grip.addEventListener('dragend',()=>{draggedMeter=-1;for(const item of meterList.children)item.classList.remove('studio-meter-dragging','studio-meter-drop')});
   line.addEventListener('dragover',ev=>{if(draggedMeter<0||draggedMeter===index)return;ev.preventDefault();ev.dataTransfer.dropEffect='move';line.classList.add('studio-meter-drop')});
   line.addEventListener('dragleave',ev=>{if(!line.contains(ev.relatedTarget))line.classList.remove('studio-meter-drop')});
   line.addEventListener('drop',ev=>{if(draggedMeter<0)return;ev.preventDefault();const from=draggedMeter;draggedMeter=-1;if(from!==index)studioChange(()=>entry.meters.splice(index,0,entry.meters.splice(from,1)[0]))});
   grip.addEventListener('keydown',ev=>{const delta=ev.key==='ArrowUp'?-1:ev.key==='ArrowDown'?1:0;if(!delta||index+delta<0||index+delta>=entry.meters.length)return;ev.preventDefault();studioChange(()=>relationshipMove(entry.meters,index,delta));entries.querySelectorAll('.studio-meter-grip')[index+delta]?.focus({preventScroll:true})});line.append(grip);let colorPicker=null;const meterLabel=el('div',undefined,'studio-meter-label-fields');if(preset){const name=el('strong',preset[0]);name.style.color=preset[1];meterLabel.append(name)}else{const nameField=field(meter,'name','Name',80),colorField=color(meter,'color','Color');colorPicker=colorField.querySelector('input');meterLabel.append(nameField,colorField)}line.append(meterLabel);const range=el('input'),out=el('output',meter.value+'%');range.type='range';range.min='0';range.max='100';range.value=String(meter.value);range.setAttribute('aria-label',meter.name||'Barometer value');range.classList.add('studio-colored-range');function paintMeter(){const locked=relationshipMeterPreset(meter.name),tint=locked?.[1]||relationshipColor(meter.color,'#25dde8');if(colorPicker){colorPicker.value=tint;colorPicker.disabled=!!locked;colorPicker.title=locked?'Standard barometer color (locked)':'Choose custom barometer color';colorPicker.setAttribute('aria-label',locked?'Standard barometer color (locked)':'Custom barometer color')}range.setAttribute('aria-label',meter.name||'Barometer value');range.style.setProperty('--meter-fill',tint);range.style.setProperty('--meter-value',meter.value+'%');out.style.color=tint;out.textContent=meter.value+'%';standard.disabled=entry.meters.length>=30||!relationshipAvailableMeterPresets(entry.meters).length}range.addEventListener('pointerdown',rememberStudio);range.addEventListener('keydown',ev=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(ev.key)&&!ev.repeat)rememberStudio()});range.addEventListener('input',()=>{meter.value=Number(range.value);paintMeter();mark();hist.update()});line.addEventListener('input',paintMeter);paintMeter();line.append(range,out,action('×',()=>studioChange(()=>entry.meters.splice(index,1))));meterList.append(line)}
  const hidden=el('details',undefined,'studio-hidden-thoughts');hidden.append(el('summary','Hidden Thoughts'),field(entry,'hidden','Hidden thoughts & feelings',10000,true));lower.append(hidden);
  const footer=el('div',undefined,'studio-toolbar'),hist=historyBar(()=>studioConfirm('Clear your current perspective? The other character, reaction layout and shared records are retained.',()=>studioChange(()=>{Object.assign(entry,{status:'',statusMode:'preset',customStatus:'',customStatusColor:'#a9a9ba',meters:[],hidden:'',mood:'none',moodColor:relationshipMoods[0][3],motion:true,portraitLibraryId:null,symbolLibraryId:null,portraitFrameColor:null})})));footer.append(hist.bar);perspective.append(footer)
 }

 function drawEntries(){
  inlineCleanup?.();inlineCleanup=null;detailRefresh=null;if(embedded){const workspace=body.closest('.unified-editor-workspace'),scroll=workspace?.scrollTop??0,listScroll=entries.querySelector('.studio-scene .relationship-overview-list')?.scrollTop??0,pageX=window.scrollX,pageY=window.scrollY;drawStudio();const overviewList=entries.querySelector('.studio-scene .relationship-overview-list');if(overviewList)overviewList.scrollTop=listScroll;if(workspace)workspace.scrollTop=scroll;if(window.scrollX!==pageX||window.scrollY!==pageY)window.scrollTo(pageX,pageY);return}
  entries.replaceChildren();populate();if(embedded){const all=relationshipListEntries(row,draft,new Map(characters.map(c=>[c.$id,c])),arc,true);connectionSelect.replaceChildren();for(const entry of all){const target=characters.find(c=>c.$id===entry.targetId),opt=el('option',target?.name||'Unavailable character');opt.value=entry.targetId;connectionSelect.append(opt)}if(!all.some(e=>e.targetId===selectedConnection))selectedConnection=all[0]?.targetId||'';connectionSelect.value=selectedConnection;modeBar.replaceChildren();for(const [mode,label] of [['overview','Overview Layout'],['perspective','Relationship Detail'],['shared','Shared Content'],['timeline','Timeline']]){const btn=action(label,()=>{if(mode==='shared'||mode==='timeline'){const target=characters.find(c=>c.$id===selectedConnection);if(target)embedded.openShared(target,mode);return}chooseRelationshipMode(mode)});btn.setAttribute('aria-pressed',String(relationshipMode===mode));btn.disabled=mode!=='overview'&&!selectedConnection;modeBar.append(btn)}}
  if(embedded&&relationshipMode==='overview'){const host=el('div',undefined,'editor-overview-composition'),controls=el('div',undefined,'editor-overview-controls');entries.append(host,controls);overviewLayoutEditor().openInline(host);const order=el('div',undefined,'editor-relationship-order');for(const [index,entry] of draft.entries.entries()){const target=characters.find(c=>c.$id===entry.targetId),line=el('div',undefined,'editor-relationship-order-row'),up=action('↑',()=>{if(relationshipMove(draft.entries,index,-1)){mark();drawEntries()}}),down=action('↓',()=>{if(relationshipMove(draft.entries,index,1)){mark();drawEntries()}});up.disabled=index===0;down.disabled=index===draft.entries.length-1;line.append(el('span',target?.name||'Character'),up,down);order.append(line)}controls.append(order);const entry=draft.entries.find(e=>e.targetId===selectedConnection);if(entry){controls.append(spriteField(entry,v=>{entry.spriteExpression=v;mark();drawEntries()}))}return}
  for(const incoming of relationshipListEntries(row,draft,new Map(characters.map(c=>[c.$id,c])),arc,true).filter(e=>e.incoming)){
   if(embedded&&incoming.targetId!==selectedConnection)continue;const target=characters.find(c=>c.$id===incoming.targetId),card=el('section',undefined,'ability-editor-card');
   card.append(el('h3',target?.name||'Character'),el('p','This character already has a connection to yours. Your perspective is not yet configured.'),action('Set your perspective',()=>{if(busy)return;const {incoming:unused,...entry}=incoming;draft.entries.push({...entry,overviewLayout:relationshipInitialLayout(draft),positionLocks:relationshipLocks()});mark();drawEntries()}),action('Edit shared description & artwork',()=>{if(!busy&&target){if(embedded){embedded.openShared(target);return}if(dirty){report('Save or cancel your perspective changes before editing the shared relationship.');return}void editRelationshipShared(row,target,arc,form)}}));entries.append(card)
  }
  for(const [index,entry] of draft.entries.entries()){
   if(embedded&&entry.targetId!==selectedConnection)continue;
   const target=characters.find(c=>c.$id===entry.targetId),card=el('section',undefined,'ability-editor-card relationship-entry-editor'),head=el('div',undefined,'relationship-entry-head'),bar=flexBar();
   const face=portraitImage(listPortrait(target)||{name:'?'},'profile');face.classList.add('relationship-list-portrait');head.append(face,el('h3',target?relationshipPortraitRow(target,arc).name||'Unnamed character':'Unavailable character'));if(target&&!relationshipPresent(target,arc))card.append(el('p','This character has no enabled version in this arc; this connection is hidden from the viewer.'));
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
    preview.replaceChildren(relationshipDetailPortrait(row,row.name||'Your character',entry.moodColor,entry,arc,null,true,draft,pending,artSource),previewStatus);
    previewStatus.textContent=entry.motion?'Animation on':'Animation off';
    if(entry.motion&&matchMedia('(prefers-reduced-motion: reduce)').matches)previewStatus.textContent='Animation on · device reduced-motion preference is active'
   }
   mood.addEventListener('change',()=>{if(!relationshipSelectMood(entry,mood.value))return;colorInput.value=entry.moodColor;motion.checked=entry.motion;mark();drawEntries();drawLibrary()});
   motion.addEventListener('change',()=>{entry.motion=motion.checked;mark();drawAnimationPreview()});
   
   colorInput.addEventListener('change',drawAnimationPreview);drawAnimationPreview();
   const customDecoration=linked()?workspaceField('Decoration source',studioSelect('Decoration source',[['folder','Folder emotion (if available)'],['standard','Standard symbols']],entry.decorationMode||'folder',v=>{entry.decorationMode=v;mark();drawAnimationPreview()})):libraryPicker(entry,'symbolLibraryId','symbol','Custom decoration from library','Use standard emotional symbols',()=>{entry.motion=true;motion.checked=true;drawAnimationPreview();drawLibrary()});
   const portraitPicker=linked()?el('p','Manage the dedicated Relationship Portrait in the connected folder.','tag-helper'):libraryPicker(entry,'portraitLibraryId','art','Detail portrait / chibi from library','Use regular character portrait',()=>{drawAnimationPreview();drawLibrary()});
   const reactionPicker=spriteField(entry,v=>{entry.spriteExpression=v;mark();drawEntries()});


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
      const colorField=color(m,'color','Bar color'),picker=colorField.querySelector('input');
      function syncMeterColor(){const standard=relationshipMeterPreset(m.name);picker.value=standard?.[1]||relationshipColor(m.color,'#25dde8');picker.disabled=!!standard;picker.title=standard?'Standard barometer color (locked)':'Choose custom barometer color'}
      nameField.querySelector('input').addEventListener('input',syncMeterColor);
      nameField.querySelector('input').addEventListener('change',()=>{
       const standard=relationshipMeterPreset(m.name);if(!standard)return;
       Object.assign(m,relationshipReadMeter(m));mark();drawMeters()
      });
      syncMeterColor();line.append(nameField,colorField)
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
    }));if(!embedded||relationshipMode==='perspective')card.append(line)
   }
   const shared=action('Edit shared description & artwork',()=>{if(busy||!target)return;if(embedded){embedded.openShared(target);return}if(dirty){report('Save or cancel your perspective changes before editing the shared relationship.');return}void editRelationshipShared(row,target,arc,form)});shared.disabled=!target||!relationshipPresent(target,arc);
   if(embedded){const live=el('div',undefined,'editor-live-relationship-detail');function refreshDetail(){const result=renderRelationshipDetail(row,target,entry,arc,null,()=>{},()=>{},{animation:true,editorPreview:true,libraryConfig:draft,pending,artSource});live.replaceChildren(result.shell)}detailRefresh=refreshDetail;refreshDetail();const statusField=legacyStatusField(entry,'Relationship type');card.append(live,statusField,perspective,el('p','Other character’s perspective is read-only. Edit it from their own profile.','notice'),remove)} else card.append(head,legacyStatusField(entry,'Relationship status'),color(entry,'color','Other character’s name / portrait accent color'),reactionPicker,overviewLayoutEditor(entry),perspective,shared,bar);
   entries.append(card)
  }
  if(!draft.entries.length)entries.append(el('p','Add a character to begin building the relationship list.'))
 }
 if(embedded)embedded.register({refreshArtwork,changed:()=>dirty,externalRemovals:()=>[...deletedConnections].filter(([,target])=>target).map(([id,target])=>({id,arc,target})),reset(){deletedConnections.clear();inlineCleanup?.();detailRefresh=null;const kept=draft.library;draft=newRelationshipOverview();draft.library=kept;for(const key of [...pending.keys()])if(!key.startsWith('library/'))pending.delete(key);selectedConnection='';mark();drawSettings();drawEntries();drawLibrary()},validate(){return draft.library.some(a=>!a.name.trim()||(!a.fileId&&!pending.has('library/'+a.id)))?'Give every library entry a name and an image, or remove unfinished entries before saving.':''},collect(destination,uploads){
  const value=readRelationshipOverview(draft),oldLibrary=relationshipArcOverview(destination,arc).library;
  for(const old of oldLibrary)if(!value.library.some(a=>a.id===old.id))relationshipClearLibraryAcrossArcs(destination,value,arc,old.id);
  for(const a of value.library){a.name=a.name.trim();const file=pending.get('library/'+a.id);if(file){a.fileId=file.id;uploads.set(file.id,file)}}
  for(const [slot,key] of [['neutral','artId'],['background','backgroundId']]){const file=pending.get(slot);if(file){value[key]=file.id;uploads.set(file.id,file)}}
  for(const e of value.entries){const file=pending.get('entry/'+e.targetId),bg=pending.get('reaction-bg/'+e.targetId);if(file){e.reactionId=file.id;uploads.set(file.id,file)}if(bg){e.reactionBackgroundId=bg.id;uploads.set(bg.id,bg)}}
  relationshipSaveArcOverview(destination,arc,value);
  for(const id of deletedConnections.keys())if(relationshipPairOwner(row.$id,id)===row.$id)relationshipDeleteArcPair(destination,arc,id);
 }});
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
 async function refreshArtwork(){const token=++artRefreshToken,source=await characterArtworkSource(user);if(token!==artRefreshToken||!alive(view,user)||!body.isConnected)return;artSource=source;spriteSession=relationshipSpriteSession(row,user,()=>artSource,arc);if(artworkInitialized){drawSettings();drawLibrary();drawEntries()}}
 choose.disabled=true;report('Loading characters and artwork…');
 try{const [data]=await Promise.all([listCharacters(),refreshArtwork()]);if(!alive(view,user))return;characters=data;artworkInitialized=true;choose.disabled=false;drawSettings();drawLibrary();drawEntries();status.hidden=true}
 catch(e){if(alive(view,user))report(charsError(e))}
}

