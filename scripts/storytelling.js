'use strict';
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
