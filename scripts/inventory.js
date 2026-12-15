'use strict';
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
 const layout=(p,i=0)=>({...position(p),scale:Math.max(.01,num(p?.scale,1)),rotation:num(p?.rotation,0),mirrorX:p?.mirrorX===true,layer:Number.isSafeInteger(p?.layer)?p.layer:i});
 const color=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:null;
 const b=value.bag;
 return {capacity:value.capacity,layoutVersion:value.layoutVersion===1?1:0,canvasHeight:Math.min(400,Math.max(45,num(value.canvasHeight,65))),customDrop:value.customDrop===true,bag:{name:str(b.name),description:str(b.description),closedImageId:validEmotionSheetId(b.closedImageId),openImageId:validEmotionSheetId(b.openImageId),layout:layout(b.layout),glow:color(b.glow),dropArea:{...position(b.dropArea),width:Math.max(.01,num(b.dropArea?.width,.4)),height:Math.max(.01,num(b.dropArea?.height,.4))},infoPosition:position(b.infoPosition)},items:value.items.map((i,index)=>({id:i.id,name:str(i.name),description:str(i.description),imageId:validEmotionSheetId(i.imageId),imageIdAsset:validEmotionSheetId(i.imageIdAsset),stored:i.stored!==false,layout:layout(i.layout,index),infoPosition:position(i.infoPosition),customInfo:i.customInfo===true,glow:color(i.glow)}))};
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
 node.style.setProperty('--object-angle',p.rotation+'deg');node.style.setProperty('--object-mirror',p.mirrorX?'-1':'1');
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
 function art(id,kind,title){return id?profileArtworkImage(id,title,row.moduleArtworkBindings?.[id]):fallback(kind,title)}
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

function editInventoryLayout(row,arc='1',form='normal',embedded=null){
 if(!authorized)return;
 const user=authorized.$id,view=embedded?embedded.view:++viewVersion,body=embedded?embedded.host:characterShell('Edit inventory layout'),model=readCharacterVersions(row),a=model.arcs[arc],base=arc==='1'&&form==='normal',target=base?a:form==='normal'?a?.normal:a?.forms.find(f=>f.id===form)?.data;
 const back=()=>void openCharacter(row.$id,arc,form);
 if(model.invalid||!target||!a?.enabled||!(embedded?embedded.value:target.inventory)){body.append(el('p','Create a valid inventory before editing its layout.'),action('Back to profile',back));return}
 const projected=moduleArtworkProjection({inventory:embedded?embedded.value:target.inventory},embedded?.artContext),bindings=projected.moduleArtworkBindings||{};
 let draft=inventoryPreparedLayout(projected.inventory),dirty=false,busy=false,selected=embedded?embedded.selected:'bag',open=true,mode='object',drag=null,preview=false;
 const top=flexBar(),bottom=flexBar(),status=el('p','','notice'),workspace=el('div',undefined,'inventory-layout-workspace'),canvas=el('div',undefined,'inventory-stage inventory-layout-canvas'),panel=el('div',undefined,'inventory-layout-controls'),previewHost=el('div',undefined,'inventory-layout-preview'),canvasWrap=el('div',undefined,'inventory-layout-canvas-wrap'),nodes=new Map();
 status.hidden=true;status.setAttribute('role','status');
 const report=t=>{status.hidden=false;status.textContent=t};
 const mark=()=>{dirty=true;status.hidden=true;if(embedded)embedded.update(draft)};
 const leave=()=>{if(!busy&&(!dirty||confirm('Discard unsaved inventory layout changes?')))back()};
 if(!embedded)for(const bar of [top,bottom])bar.append(action('Save layout',()=>void persist()),action('Cancel',leave));
 if(embedded){body.classList.add('editor-inventory-layout');panel.classList.add('editor-inventory-layout-tools');embedded.panelHost.append(panel)}
 const tabs=flexBar(),editButton=action('Layout editor',()=>switchPreview(false)),previewButton=action('Test interactions',()=>switchPreview(true)),reset=action('Reset arrangement',()=>{
  if(busy||!confirm('Reset positions, layers, drop area and information positions? Existing item sizes and all artwork will be retained.'))return;
  const previous=draft;draft=inventoryPreparedLayout({...draft,layoutVersion:0,customDrop:false,items:draft.items.map(i=>({...i,customInfo:false,layout:{...i.layout,rotation:0}})),bag:{...draft.bag,layout:{...draft.bag.layout,rotation:0}}});
  mark();switchPreview(false);paint()
 });
 tabs.append(editButton,previewButton,reset);
 if(!embedded)body.append(el('h3',(row.name||'Character')+' · '+(characterArcs.find(([id])=>id===arc)?.[1]||'Arc')+' · '+(form==='normal'?'Normal form':a.forms.find(f=>f.id===form)?.name||'Form')),top,status,tabs,el('p','Drag objects freely. Select an object to adjust size, rotation and layer; use the drop area or item-info modes for finer placement. Save to apply the layout to the profile.'));
 canvas.setAttribute('role','group');canvas.setAttribute('aria-label','Inventory layout canvas');
 if(embedded){body.append(status,tabs);canvasWrap.append(canvas);workspace.append(canvasWrap)}else{canvasWrap.append(el('p','Canvas preview · all items shown'),canvas);workspace.append(canvasWrap,panel)}body.append(workspace,previewHost,bottom);
 const zone=el('div','Storage / drop area','inventory-layout-drop'),contextTools=el('div',undefined,'editor-canvas-tools'),rotateHandle=el('button','↻','editor-inventory-rotate-handle'),resizeHandle=el('button',undefined,'editor-inventory-resize-handle'),dropHandle=el('button',undefined,'editor-inventory-drop-handle'),pop=el('div',undefined,'inventory-layout-info-marker');
 zone.tabIndex=0;zone.setAttribute('role','button');zone.setAttribute('aria-label','Move storage area');
 pop.tabIndex=0;pop.setAttribute('role','button');pop.setAttribute('aria-label','Move item information box');
 function objectFor(id){return id==='bag'?draft.bag:draft.items.find(i=>i.id===id)}
 function labelFor(id){return objectFor(id)?.name||(id==='bag'?'Bag':'Unnamed item')}
 function makeImage(id,label,mapKey){if(embedded?.artContext?.loading)return el('span','','inventory-layout-placeholder');const pending=embedded?.pending.get(mapKey);return pending&&!embedded?.artContext?.linked?embedded.preview(pending.file,label):id?profileArtworkImage(id,label,bindings[id]):el('span',label,'inventory-layout-placeholder')}
 const bagNode=el('button',undefined,'inventory-object inventory-layout-object inventory-layout-bag');bagNode.type='button';
 const closed=el('div',undefined,'inventory-layout-art inventory-layout-closed'),opened=el('div',undefined,'inventory-layout-art inventory-layout-open');
 const closedId=draft.bag.closedImageId||draft.bag.openImageId,openId=draft.bag.openImageId||draft.bag.closedImageId;
 const distinctOpen=openId!==closedId||!!embedded?.pending.has('bag/openImageId');
 closed.append(makeImage(closedId,'Closed bag','bag/closedImageId'));if(distinctOpen)opened.append(makeImage(openId,'Open bag','bag/openImageId'));
 bagNode.append(closed,opened);canvas.append(bagNode);nodes.set('bag',bagNode);
 draft.items.forEach(item=>{const node=el('button',undefined,'inventory-object inventory-layout-object');node.type='button';node.append(makeImage(item.imageId,item.name||'Item','item/'+item.id));canvas.append(node);nodes.set(item.id,node)});
 canvas.append(zone,pop);if(embedded){rotateHandle.type='button';rotateHandle.setAttribute('aria-label','Rotate selected object');canvas.append(rotateHandle,contextTools);contextTools.addEventListener('pointerdown',ev=>ev.stopPropagation());resizeHandle.type=dropHandle.type='button';resizeHandle.setAttribute('aria-label','Resize selected object');dropHandle.setAttribute('aria-label','Resize drop range');zone.append(dropHandle);canvas.append(resizeHandle);canvas.addEventListener('click',ev=>{if(ev.target===canvas||ev.target===canvasWrap){selected=null;mode='object';embedded.selectItem?.(null);paint();controls()}});}
 for(const [id,node] of nodes){
  node.setAttribute('aria-label','Select '+labelFor(id));
  node.addEventListener('pointerdown',e=>start(e,id,'object',node));
  node.addEventListener('click',()=>{if(busy)return;selected=id;mode='object';paint();controls();embedded?.selectItem?.(id)});
  node.addEventListener('keydown',e=>nudge(e,id,'object'));
 }
 for(const [node,kind] of [[zone,'drop'],[pop,'info']]){
  node.addEventListener('pointerdown',e=>start(e,selected,kind,node));
  node.addEventListener('keydown',e=>nudge(e,selected,kind));
 }
 if(embedded){embedded.setSelected=id=>{selected=id&&objectFor(id)?id:null;mode='object';paint();controls()};embedded.getPreview=()=>preview;embedded.setPreview=switchPreview;}
 function switchPreview(value){
  if(busy)return;preview=value;workspace.hidden=value;previewHost.hidden=!value;
  editButton.disabled=!value;previewButton.disabled=value;reset.disabled=value;if(embedded)panel.hidden=true;
  previewHost.replaceChildren();if(value){if(embedded?.artContext?.loading)previewHost.append(el('p','Loading artwork…','tag-helper'));else previewHost.append(inventoryContent({...row,inventory:readInventory(draft),moduleArtworkBindings:bindings}))}else paint()
 }
 function paint(){
  inventoryStageLayout(canvas,draft);
  const order=new Map(inventoryOrderedObjects(draft).map((v,i)=>[v.id,i]));
  for(const [id,node] of nodes){
   inventoryPlaceObject(node,objectFor(id),id==='bag',order.get(id));
   node.classList.toggle('inventory-layout-selected',mode==='object'&&selected===id);
   node.setAttribute('aria-pressed',String(mode==='object'&&selected===id));
  }
  closed.hidden=open&&distinctOpen;opened.hidden=!open||!distinctOpen;
  zone.hidden=embedded?!selected||selected!=='bag'&&mode!=='drop':mode!=='drop';const rect=inventoryDropRect(draft);
  zone.style.left=rect.x*100+'%';zone.style.top=rect.y*100+'%';zone.style.width=rect.width*100+'%';zone.style.height=rect.height*100+'%';
  if(embedded){const object=selected&&nodes.get(selected);resizeHandle.hidden=!object||mode!=='object';rotateHandle.hidden=resizeHandle.hidden;contextTools.hidden=!object;dropHandle.hidden=zone.hidden;if(object){const bounds=canvas.getBoundingClientRect(),rect=object.getBoundingClientRect();resizeHandle.style.left=(rect.right-bounds.left)+'px';resizeHandle.style.top=(rect.bottom-bounds.top)+'px';resizeHandle.style.zIndex='10006';rotateHandle.style.left=(rect.right-bounds.left)+'px';rotateHandle.style.top=(rect.top-bounds.top)+'px';contextTools.style.left=Math.max(2,Math.min(bounds.width-125,rect.left-bounds.left))+'px';contextTools.style.top=Math.max(2,Math.min(bounds.height-30,rect.bottom-bounds.top+9))+'px'}}
  pop.hidden=mode!=='info'||!selected||selected==='bag';
  if(!pop.hidden){const item=objectFor(selected);pop.replaceChildren(el('strong',item.name||'Item'),el('p',item.description||'Item information'));const pos=item.customInfo?item.infoPosition:{x:inventoryClamp(item.layout.x,.15,.85),y:inventoryClamp(item.layout.y+.2,.15,.85)};pop.style.left=pos.x*100+'%';pop.style.top=pos.y*100+'%'}
 }
 if(embedded){for(const [handle,kind] of [[resizeHandle,'resize'],[dropHandle,'resize-drop'],[rotateHandle,'rotate']])handle.addEventListener('pointerdown',ev=>{if(!selected||busy||drag||ev.button!==0)return;ev.stopPropagation();ev.preventDefault();const bounds=canvas.getBoundingClientRect(),object=objectFor(selected),rect=inventoryDropRect(draft);drag={id:selected,kind,node:handle,pointer:ev.pointerId,x:ev.clientX,y:ev.clientY,width:bounds.width,height:bounds.height,scale:object.layout.scale,angle:object.layout.rotation,cx:bounds.left+object.layout.x*bounds.width,cy:bounds.top+object.layout.y*bounds.height,rect:{...rect},moved:false};try{handle.setPointerCapture(ev.pointerId)}catch{}});}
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
  if(kind==='object'){selected=id;mode='object';paint();controls();embedded?.selectItem?.(id)}
  const bounds=canvas.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
  const p=positionFor(id,kind);drag={id,kind,node,pointer:e.pointerId,x:e.clientX,y:e.clientY,origin:p,width:bounds.width,height:bounds.height,moved:false};
  try{node.setPointerCapture(e.pointerId)}catch{}
  e.preventDefault();node.focus({preventScroll:true})
 }
 canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.moved&&Math.hypot(dx,dy)<3)return;d.moved=true;
  if(d.kind==='rotate'){const obj=objectFor(d.id),from=Math.atan2(d.y-d.cy,d.x-d.cx),to=Math.atan2(e.clientY-d.cy,e.clientX-d.cx);obj.layout.rotation=((d.angle+(to-from)*180/Math.PI+540)%360)-180;mark();paint()}else if(d.kind==='resize'){const obj=objectFor(d.id);obj.layout.scale=inventoryClamp(d.scale+dx/d.width/(d.id==='bag'?.366:.205),.25,2);mark();paint()}else if(d.kind==='resize-drop'){draft.customDrop=true;draft.bag.dropArea={...d.rect,width:inventoryClamp(d.rect.width+2*dx/d.width,.05,1),height:inventoryClamp(d.rect.height+2*dy/d.height,.05,1)};mark();paint()}else setPosition(d.id,d.kind,d.origin.x+dx/d.width,d.origin.y+dy/d.height);if(e.cancelable)e.preventDefault()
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
  panel.replaceChildren();if(embedded){panel.hidden=true;contextTools.replaceChildren();if(!selected)return;const obj=objectFor(selected);const mirror=action('Mirror',()=>{obj.layout.mirrorX=!obj.layout.mirrorX;mark();paint();controls()});mirror.setAttribute('aria-pressed',String(obj.layout.mirrorX));const glow=el('input');glow.type='color';glow.value=obj.glow||'#25dde8';glow.setAttribute('aria-label','Object color');glow.title='Glow color';glow.addEventListener('input',()=>{obj.glow=glow.value;mark();paint()});const colorLabel=el('label','Color');colorLabel.append(glow);const info=action(selected==='bag'?'Open/close':'Info',()=>{if(selected==='bag'){open=!open}else mode=mode==='info'?'object':'info';paint();controls()});contextTools.append(mirror,colorLabel,info);return}else panel.append(el('h3','Canvas settings'),slider('Canvas height relative to width',45,400,1,Math.round(draft.canvasHeight),v=>{draft.canvasHeight=v}));
  const toggle=action(open?'Show closed bag':'Show open bag',()=>{if(busy)return;open=!open;paint();controls()});panel.append(toggle);
  const select=el('select');for(const {id} of inventoryOrderedObjects(draft)){const option=el('option',labelFor(id));option.value=id;select.append(option)}select.value=selected;select.addEventListener('change',()=>{selected=select.value;mode='object';paint();controls();embedded?.selectItem?.(selected)});
  if(!embedded)panel.append(el('h3','Selected object'),workspaceField('Object',select));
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
  if(embedded){const mirror=el('input');mirror.type='checkbox';mirror.checked=obj.layout.mirrorX;mirror.addEventListener('change',()=>{obj.layout.mirrorX=mirror.checked;mark();paint()});const label=el('label',' Mirror horizontally');label.prepend(mirror);panel.append(label)}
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
 paint();controls();switchPreview(false);if(embedded){const observer=new ResizeObserver(()=>paint());observer.observe(canvas);embedded.dispose=()=>observer.disconnect()}
}

function editInventory(row,arc='1',form='normal',copySource=null,embedded=null){
 if(!authorized)return;
 const user=authorized.$id,view=embedded?embedded.view:++viewVersion,body=embedded?embedded.host:characterShell('Edit inventory'),model=readCharacterVersions(row),a=model.arcs[arc],base=arc==='1'&&form==='normal',target=base?a:form==='normal'?a?.normal:a?.forms.find(f=>f.id===form)?.data;
 const back=()=>void openCharacter(row.$id,arc,form);
 if(model.invalid||!target||!a?.enabled){body.append(el('p','Stored version data cannot be edited safely.'),action('Back to profile',back));return}
 const existing=readInventory(target.inventory),copied=copySource?inventoryCopyFrom(model,copySource.arc,copySource.form,arc,form):null,pending=new Map();
 if(copySource&&!copied){body.append(el('p','The selected source inventory is unavailable.'),action('Back to profile',back));return}
 const draft=copied||existing||newInventory();
 let removed=false,artContext={loading:true},artToken=0;
 let dirty=!!copied,busy=false;
 const top=flexBar(),bottom=flexBar(),status=el('p','','notice'),counter=el('p',undefined,'inventory-count'),list=el('div',undefined,'ability-editor-list'),bag=el('section',undefined,'ability-editor-card inventory-editor-bag'),bagImages=el('div',undefined,'inventory-editor-images');
 status.hidden=true;status.setAttribute('role','status');counter.setAttribute('aria-live','polite');
 const report=t=>{status.hidden=false;status.textContent=t};
 function updateCounter(){const state=inventoryCounter(draft);counter.textContent=state.label+(state.over?' — capacity exceeded':'');counter.classList.toggle('inventory-over',state.over)}
 const mark=(notify=true)=>{dirty=true;status.hidden=true;updateCounter();if(notify)embedded?.onItemsChanged?.()};
 const leave=()=>{if(!busy&&(!dirty||confirm('Discard unsaved inventory changes?')))back()};
 if(!embedded)for(const bar of [top,bottom])bar.append(action('Save',()=>void persist()),action('Cancel',leave));
 if(!embedded)body.append(el('h3',(row.name||'Character')+' · '+(characterArcs.find(([id])=>id===arc)?.[1]||'Arc')+' · '+(form==='normal'?'Normal form':a.forms.find(f=>f.id===form)?.name||'Form')),top,status,el('p','Choose the bag or an item to edit its properties.'),counter);
 if(embedded)embedded.listHost.append(counter,status);
 function textField(obj,key,label,limit,multiline=false){
  const control=el(multiline?'textarea':'input');control.maxLength=limit;control.value=obj[key];if(multiline)control.rows=3;
  control.addEventListener('input',()=>{obj[key]=control.value;mark()});return workspaceField(label,control)
 }
 if(copied)body.append(el('p','Independent copy from '+copySource.label+'. Save to apply it to this version, or Cancel to keep the original.','inventory-copy-notice'));
 const capacity=el('input');capacity.type='number';capacity.min='0';capacity.step='1';capacity.value=String(draft.capacity);
 capacity.addEventListener('input',()=>{draft.capacity=capacity.valueAsNumber;mark()});
 bag.append(el('h3','Bag'),textField(draft.bag,'name','Bag name',150),workspaceField('Storage capacity (individual items)',capacity),textField(draft.bag,'description','Bag information (optional)',10000,true),bagImages);
 let selectedItem=embedded?null:'bag';const selector=el('select'),objectList=el('div',undefined,'editor-inventory-object-list');selector.setAttribute('aria-label','Bag or item to edit');const pick=()=>{selector.replaceChildren();for(const [id,name] of [['bag',draft.bag.name||'Bag'],...draft.items.map((item,n)=>[item.id,item.name||'Item '+(n+1)])]){const opt=el('option',name);opt.value=id;selector.append(opt)}if(selectedItem&&! [...selector.options].some(o=>o.value===selectedItem))selectedItem=null;selector.value=selectedItem||'';bag.hidden=!!embedded&&selectedItem!=='bag';if(embedded){body.hidden=!selectedItem;objectList.replaceChildren();for(const {id,object} of inventoryOrderedObjects(draft).reverse()){const btn=action(object.name||(id==='bag'?'Bag':'Unnamed item'),()=>{selectedItem=selectedItem===id?null:id;drawItems();embedded.syncSelection?.(selectedItem)});btn.setAttribute('aria-pressed',String(id===selectedItem));btn.draggable=true;btn.title='Drag to change layer order';btn.addEventListener('dragstart',ev=>ev.dataTransfer.setData('text/plain',id));btn.addEventListener('dragover',ev=>ev.preventDefault());btn.addEventListener('drop',ev=>{ev.preventDefault();const from=ev.dataTransfer.getData('text/plain'),ordered=inventoryOrderedObjects(draft).reverse(),old=ordered.findIndex(x=>x.id===from),next=ordered.findIndex(x=>x.id===id);if(old<0||next<0||old===next)return;ordered.splice(next,0,ordered.splice(old,1)[0]);ordered.reverse().forEach((x,n)=>x.object.layout.layer=n);mark();drawItems();embedded.redrawLayout?.()});objectList.append(btn)}}};selector.addEventListener('change',()=>{selectedItem=selector.value;drawItems()});body.append(bag);if(!embedded)body.append(el('h3','Inventory items'));
 const add=action('+ Add item',()=>{
  if(busy)return;
  const n=draft.items.length,id=crypto.randomUUID();
  draft.items.push({id,name:'',description:'',imageId:null,stored:true,layout:{x:draft.layoutVersion===1?.7:.5,y:draft.layoutVersion===1?Math.min(.9,.25+n*.12):.5,scale:1,rotation:0,layer:Math.max(0,draft.bag.layout.layer,...draft.items.map(i=>i.layout.layer))+1},infoPosition:{x:.5,y:.5},customInfo:false});
  selectedItem=id;mark();drawItems();list.lastElementChild?.querySelector('input')?.focus()
 });
 if(embedded){const header=el('div',undefined,'editor-inventory-list-heading');header.append(el('h3','Items'),add);embedded.listHost.append(header,objectList);body.append(list)}else body.append(add,list,bottom);
 if(existing||embedded){
  const removeInventory=action('Remove inventory from this version',()=>{
   if(busy||!confirm('Remove the entire inventory from this arc and form? Its section will be hidden. Other versions and uploaded artwork are kept. Any unsaved inventory edits will be discarded.'))return;
   if(embedded){removed=true;dirty=true;pending.clear();body.hidden=true;embedded.removed(true);return}void persist(true)
  });removeInventory.classList.add('profile-delete');if(embedded){const more=el('details',undefined,'editor-inventory-more');more.append(el('summary','Inventory options'),removeInventory);embedded.listHost.append(more)}else body.append(removeInventory)
 }
 function draftPreview(file,title){
  const frame=el('div',undefined,'profile-gallery-image'),img=el('img');img.alt=title;const url=URL.createObjectURL(file),release=()=>URL.revokeObjectURL(url);
  img.addEventListener('load',release,{once:true});img.addEventListener('error',release,{once:true});img.src=url;frame.append(img);return frame
 }
 function imageEditor(obj,key,mapKey,label,redraw){
  const field=el('fieldset',undefined,'profile-points-fieldset ability-image-editor');field.append(el('legend',label));
  if(artContext?.loading){field.append(el('p','Loading artwork…','tag-helper'));return field}
  if(artContext?.linked){const slot=mapKey==='bag/closedImageId'?'bag-closed':mapKey==='bag/openImageId'?'bag-open':null,r=moduleArtworkResolve(artContext,obj,key,'Inventory items',slot);if(r.id){const image=profileArtworkImage(r.id,label,r.binding);image.classList.add('ability-upload-preview');field.append(image)}if(slot)field.append(el('p','Assign this named slot in Manage Folders → Inventory.','tag-helper'));else field.append(workspaceField('Library image',moduleArtworkSelect(artContext,obj,key,'Inventory items',()=>{pending.delete(mapKey);mark();redraw();embedded?.redrawLayout?.()})));return field}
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
  list.replaceChildren();if(embedded)pick();if(!draft.items.length){if(!embedded)list.append(el('p','No individual items yet.'));return}
  draft.items.forEach((item,index)=>{
   if(embedded&&selectedItem!==item.id)return;
   const card=el('section',undefined,'ability-editor-card inventory-editor-item'),bar=flexBar(),stored=el('input');
   const size=el('input');size.type='range';size.min='25';size.max='200';size.step='5';size.value=String(Math.round(Math.min(2,Math.max(.25,item.layout.scale))*100));const sizeValue=el('output',size.value+'%');
   size.addEventListener('input',()=>{item.layout.scale=Number(size.value)/100;sizeValue.textContent=size.value+'%';mark()});const sizeField=workspaceField('Item display size',size);sizeField.append(sizeValue);stored.type='checkbox';stored.checked=item.stored;stored.addEventListener('change',()=>{item.stored=stored.checked;mark()});
   const remove=action('Delete item',()=>{if(busy||!confirm('Delete this item from this version?'))return;pending.delete('item/'+item.id);draft.items.splice(index,1);mark();drawItems()});remove.classList.add('profile-delete');bar.append(remove);
   const label=el('label',' Stored inside the bag');label.prepend(stored);
   card.append(el('h3','Item '+(index+1)),textField(item,'name','Item name',150),textField(item,'description','Item information (optional)',10000,true),...(!embedded?[sizeField]:[]),label,imageEditor(item,'imageId','item/'+item.id,'Item illustration (optional)',drawItems),bar);list.append(card)
  })
 }
 async function persist(remove=false){
  if(embedded)return;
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
 if(embedded){
  embedded.register({refreshArtwork,changed:()=>dirty,reset(){removed=true;dirty=true;pending.clear();body.hidden=true;embedded.removed(true)},validate(){if(removed||!dirty)return '';if(!draft.bag.name.trim())return 'Please enter a bag name.';if(!Number.isSafeInteger(draft.capacity)||draft.capacity<0)return 'Enter a non-negative whole number for storage capacity.';const i=draft.items.findIndex(item=>!item.name.trim());return i<0?'':'Please enter a name for item '+(i+1)+'.'},collect(model,uploads){const target=inventoryVersionTarget(model,arc,form);if(removed){target.inventory=null;return}const value=readInventory(draft);value.bag.name=value.bag.name.trim();value.bag.description=value.bag.description.trim();for(const key of ['closedImageId','openImageId']){const file=pending.get('bag/'+key);if(file){value.bag[key]=file.id;uploads.set(file.id,file)}}for(const item of value.items){item.name=item.name.trim();item.description=item.description.trim();const file=pending.get('item/'+item.id);if(file){item.imageId=file.id;uploads.set(file.id,file)}}target.inventory=value}});
  embedded.layout=(host,panelHost)=>{const context={view,host,panelHost,selected:selectedItem,pending,preview:draftPreview,value:draft,artContext,selectItem:id=>embedded.selectItem(id),update(value){draft.layoutVersion=value.layoutVersion;draft.canvasHeight=value.canvasHeight;draft.customDrop=value.customDrop;for(const k of ['layout','dropArea','infoPosition','glow'])draft.bag[k]=value.bag[k];for(const item of draft.items){const next=value.items.find(x=>x.id===item.id);if(next)for(const k of ['layout','infoPosition','customInfo','glow'])item[k]=next[k]}mark(false)},};editInventoryLayout(row,arc,form,context);embedded.syncSelection=context.setSelected;return context};
  embedded.restore=()=>{removed=false;selectedItem='bag';body.hidden=false;dirty=true;drawBagImages();drawItems();updateCounter()};
  embedded.refresh=()=>{drawBagImages();drawItems();updateCounter()};embedded.selectItem=id=>{selectedItem=id;drawItems()};
  embedded.hasInventory=()=>!removed&&(!!existing||dirty);
 }
 drawBagImages();drawItems();updateCounter();void refreshArtwork();
 async function refreshArtwork(){const token=++artToken,source=await characterArtworkSource(user);if(token!==artToken||!alive(view,user))return;artContext=moduleArtworkContext(row,arc,form,source);drawBagImages();drawItems();embedded?.redrawLayout?.()}
}

