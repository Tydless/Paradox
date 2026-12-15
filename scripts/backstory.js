'use strict';
function readBackstoryBlocks(value){
 if(value==null)return [];
 if(!Array.isArray(value)||value.some(b=>!b||typeof b.id!=='string'||!b.id||b.id.length>36)||new Set(value.map(b=>b.id)).size!==value.length)throw Error('Invalid backstory chapters');
 const str=v=>typeof v==='string'?v:'',pick=(v,allowed,def)=>allowed.includes(v)?v:def,num=(v,def,min,max)=>typeof v==='number'&&Number.isFinite(v)?Math.min(max,Math.max(min,v)):def;
 return value.map(b=>({id:b.id,title:str(b.title),text:str(b.text),align:pick(b.align,['left','center','right'],'left'),titleAlign:pick(b.titleAlign,['left','center','right'],'center'),imageId:validEmotionSheetId(b.imageId),imageIdAsset:validEmotionSheetId(b.imageIdAsset),imageLayout:pick(b.imageLayout,['left','right','above','below'],'right'),imageWidth:num(b.imageWidth,38,20,60),backgroundId:validEmotionSheetId(b.backgroundId),backgroundIdAsset:validEmotionSheetId(b.backgroundIdAsset),opacity:num(b.opacity,25,0,100),backgroundX:num(b.backgroundX,50,0,100),backgroundY:num(b.backgroundY,50,0,100),backgroundFit:pick(b.backgroundFit,['cover','contain'],'cover')}));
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
   const node=el('button',undefined,'profile-artwork-tile');node.type='button';node.setAttribute('aria-label','View '+label);node.append(profileArtworkImage(b[key],label,row.moduleArtworkBindings?.[b[key]]));node.addEventListener('click',()=>openProfileArtworkLightbox(b[key],label,node,row.moduleArtworkBindings?.[b[key]]));return node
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
function editIllustratedBackstory(row,arc='1',form='normal',relationship=null,embedded=null){
 if(!authorized)return;const user=authorized.$id,view=embedded?embedded.view:++viewVersion,body=embedded?embedded.host:characterShell(relationship?'Edit relationship timeline':'Edit illustrated Backstory'),model=readCharacterVersions(row),a=model.arcs[arc],base=arc==='1'&&form==='normal',target=relationship?relationshipTimelinePair(model,arc,relationship.otherId):base?a:form==='normal'?a?.normal:a?.forms.find(f=>f.id===form)?.data;
 const back=()=>relationship?void editRelationshipShared(relationship.source,relationship.target,arc,relationship.form):void openCharacter(row.$id,arc,form);
 const noun=relationship?'event':'chapter',heading=relationship?'Timeline':'Backstory',compactTimeline=!!(relationship&&embedded?.compactTimeline);
 if(model.invalid||!target||!a?.enabled||(relationship&&(!relationshipPresent(relationship.source,arc)||!relationshipPresent(relationship.target,arc)))){body.append(el('p','Stored version data cannot be edited safely.'),action('Back',back));return}
 let blocks=readBackstoryBlocks(relationship?target.timeline:target.backstoryBlocks),intro=relationship?'':String((base?row.backstory:target.backstory)??''),dirty=false,busy=false,artContext={loading:true},artToken=0;
 const pending=new Map(),status=el('p','','notice'),list=el('div',undefined,'backstory-editor-list'),preview=el('section',undefined,'backstory-editor-preview profile-info-card'),top=flexBar(),bottom=flexBar();let timelineDialog=null,timelinePreviewBody=null;
 status.hidden=true;status.setAttribute('role','status');preview.hidden=true;
 const report=t=>{status.hidden=false;status.textContent=t};
 let activeChapter=null,previewChapter=null,previewDismissed=false;const mark=()=>{dirty=true;status.hidden=true;if(!preview.hidden)renderPreview();if(timelineDialog?.open)renderTimelinePreview()};
 const leave=()=>{if(!busy&&(!dirty||confirm('Discard unsaved '+heading.toLowerCase()+' changes?')))back()};
 if(!compactTimeline)body.append(el('h3',relationship?(relationshipPortraitRow(relationship.source,arc).name||'Character')+' & '+(relationshipPortraitRow(relationship.target,arc).name||'Character')+' · '+relationshipArcLabel(arc):(row.name||'Character')+' · '+(characterArcs.find(([id])=>id===arc)?.[1]||'Arc')+' · '+(form==='normal'?'Normal form':a.forms.find(f=>f.id===form)?.name||'Form')));
 const introInput=el('textarea');introInput.rows=5;introInput.maxLength=longFields.find(([key])=>key==='backstory')?.[2]||10000;introInput.value=intro;introInput.addEventListener('input',()=>{intro=introInput.value;mark()});
 if(!embedded)for(const bar of [top,bottom])bar.append(action('Save',()=>void persist()),action('Cancel',leave));
 const add=action('+ Add '+noun,()=>{if(busy)return;const block=readBackstoryBlocks([{id:crypto.randomUUID()}])[0];blocks.push(block);activeChapter=block.id;previewDismissed=false;mark();draw();list.lastElementChild?.querySelector('input')?.focus()});
 const closePreview=action('×',()=>{preview.hidden=true;preview.replaceChildren();previewChapter=null;previewDismissed=true});closePreview.setAttribute('aria-label','Close preview');
 function renderPreview(){const selected=previewChapter?blocks.filter(b=>b.id===previewChapter):blocks;const head=el('div',undefined,'editor-preview-heading');head.append(el('h3',heading+' preview'),closePreview);preview.replaceChildren(head,backstoryVisualContent({backstory:previewChapter||relationship?'':embedded?embedded.intro():intro,backstoryBlocks:selected},previewArt,relationship?'Relationship event':'Backstory')||el('p','Nothing to preview yet.'))}
 function openPreview(id=null){previewChapter=id;preview.hidden=false;renderPreview()}
 function renderTimelinePreview(){if(!timelinePreviewBody)return;timelinePreviewBody.replaceChildren(relationshipTimelineContent({timeline:blocks},arc,previewArt)||el('p','Nothing to preview yet.'))}
 function openTimelinePreview(){
  if(busy||timelineDialog?.open)return;
  const dialog=el('dialog',undefined,'studio-timeline-preview-dialog'),header=el('div',undefined,'studio-timeline-preview-heading'),close=action('×',()=>dialog.close());close.setAttribute('aria-label','Close timeline preview');
  header.append(el('h3','Timeline preview'),close);timelinePreviewBody=el('div',undefined,'studio-timeline-preview-body relationship-detail-scroll');dialog.setAttribute('aria-label','Timeline preview');dialog.append(header,timelinePreviewBody);main.append(dialog);timelineDialog=dialog;renderTimelinePreview();
  dialog.addEventListener('close',()=>{dialog.remove();timelineDialog=null;timelinePreviewBody=null;if(showPreview.isConnected)showPreview.focus({preventScroll:true})},{once:true});dialog.addEventListener('click',ev=>{if(ev.target===dialog){const rect=dialog.getBoundingClientRect();if(ev.clientX<rect.left||ev.clientX>rect.right||ev.clientY<rect.top||ev.clientY>rect.bottom)dialog.close()}});dialog.showModal()
 }
 const showPreview=action(compactTimeline?'Preview':'Preview '+heading,()=>{if(!busy){if(compactTimeline)openTimelinePreview();else openPreview()}});
 if(compactTimeline)body.append(status);else body.append(top,status);
 if(!relationship&&!embedded)body.append(workspaceField('Introduction / existing backstory (optional)',introInput));
 const split=el('div',undefined,'editor-story-split');split.append(list,preview);
 if(compactTimeline){const intro=el('div',undefined,'studio-timeline-intro');intro.append(el('p','Add events in chronological order for '+relationshipArcLabel(arc)+'. This timeline is shared by both characters. Titles, text, illustrations and backgrounds are optional. Include a chapter number or date in the title if desired.'),showPreview);add.textContent='Add Event  +';add.classList.add('studio-add-event');const scrollContent=el('div',undefined,'studio-timeline-scroll-content');scrollContent.append(intro,split,add);body.append(scrollContent);body.tabIndex=0;body.setAttribute('aria-label','Relationship timeline events');const updateOverflow=()=>{body.classList.toggle('studio-timeline-overflow',body.scrollHeight>body.clientHeight+1)};const observer=new ResizeObserver(()=>{if(!alive(view,user)){observer.disconnect();return}updateOverflow()});observer.observe(body);observer.observe(scrollContent);updateOverflow()}
 else body.append(el('p',relationship?'Add events in chronological order for '+relationshipArcLabel(arc)+'. This timeline is shared by both characters. Titles, text, illustrations and backgrounds are optional. Include a chapter number or date in the title if desired.':'Add individual illustrated chapters. Titles, text, illustrations and backgrounds are optional.'),add,...(embedded?[]:[showPreview]),split,bottom);
 function draftImage(file,title){const frame=el('div',undefined,'profile-gallery-image'),img=el('img');img.alt=title;const url=URL.createObjectURL(file),release=()=>URL.revokeObjectURL(url);img.addEventListener('load',release,{once:true});img.addEventListener('error',release,{once:true});img.src=url;frame.append(img);return frame}
 function previewArt(b,key,title){
  if(artContext?.loading)return null;
  if(artContext?.linked){const r=relationship?relationshipPairArtResolve(artContext,b,key):moduleArtworkResolve(artContext,b,key,'Backstory artwork');if(!r.id)return null;const node=el('button',undefined,'profile-artwork-tile');node.type='button';node.append(profileArtworkImage(r.id,title,r.binding));node.addEventListener('click',()=>openProfileArtworkLightbox(r.id,title,node,r.binding));return node}
  const draft=pending.get(b.id+'/'+key);if(!draft&&!b[key])return null;
  const node=el('button',undefined,'profile-artwork-tile');node.type='button';node.setAttribute('aria-label','View '+title);node.append(draft?draftImage(draft.file,title):profileArtworkImage(b[key],title));
  if(draft)node.addEventListener('click',()=>{const dialog=el('dialog',undefined,'profile-art-lightbox'),close=action('×',()=>dialog.close());close.className='profile-art-close';close.setAttribute('aria-label','Close artwork');dialog.setAttribute('aria-label',title);dialog.append(close,draftImage(draft.file,title));dialog.addEventListener('close',()=>{dialog.remove();if(node.isConnected)node.focus()},{once:true});main.append(dialog);dialog.showModal()});
  else node.addEventListener('click',()=>openProfileArtworkLightbox(b[key],title,node));return node
 }
 function selectField(label,b,key,choices){const input=el('select');for(const [v,n] of choices){const opt=el('option',n);opt.value=v;input.append(opt)}input.value=b[key];input.addEventListener('change',()=>{b[key]=input.value;mark()});return workspaceField(label,input)}
 function slider(label,b,key,min,max){const wrap=el('label',undefined,'backstory-slider'),name=el('span',label+' · '+b[key]+'%'),input=el('input');input.type='range';input.min=String(min);input.max=String(max);input.value=String(b[key]);input.addEventListener('input',()=>{b[key]=Number(input.value);name.textContent=label+' · '+b[key]+'%';mark()});wrap.append(name,input);return wrap}
 function imageEditor(b,key,label){
  const wrap=el('fieldset',undefined,'profile-points-fieldset backstory-image-editor');wrap.append(el('legend',label));const image=previewArt(b,key,label);if(image){image.classList.add('backstory-editor-thumb');wrap.append(image)}
  if(artContext?.loading){wrap.append(el('p','Loading artwork…','tag-helper'));return wrap}
  if(artContext?.linked){const change=()=>{pending.delete(b.id+'/'+key);mark();draw()};wrap.append(workspaceField('Library image',relationship?relationshipPairArtSelect(artContext,b,key,change):moduleArtworkSelect(artContext,b,key,'Backstory artwork',change)))}else{
  const input=el('input');input.type='file';input.accept='.png,.jpg,.jpeg,.webp,.gif';input.addEventListener('change',()=>{const file=input.files?.[0];if(!file)return;if(!validPlotImage(file)){report('Choose a supported image up to 5 MB.');input.value='';return}pending.set(b.id+'/'+key,{file,id:crypto.randomUUID()});mark();draw()});
  if(embedded){input.hidden=true;const pick=action(image?'Replace '+(key==='imageId'?'image':'background'):(key==='imageId'?'+ Image':'+ Background'),()=>input.click());wrap.append(input,pick);if(!image){wrap.classList.add('editor-empty-image-slot');return wrap}}else wrap.append(workspaceField(image?'Replace image':'Choose image',input));
  if(image){const remove=action('Remove image',()=>{if(!confirm('Remove this image? Original file is kept.'))return;pending.delete(b.id+'/'+key);b[key]=null;mark();draw()});remove.classList.add('profile-delete');wrap.append(remove)}
  }
  if(key==='imageId')wrap.append(selectField('Illustration placement',b,'imageLayout',[['left','Left of text'],['right','Right of text'],['above','Above text'],['below','Below text']]),slider('Side illustration width',b,'imageWidth',20,60));
  else wrap.append(slider('Background opacity',b,'opacity',0,100),slider('Horizontal position',b,'backgroundX',0,100),slider('Vertical position',b,'backgroundY',0,100),selectField('Background fit',b,'backgroundFit',[['cover','Fill chapter'],['contain','Fit entire image']]));
  return wrap
 }
 function draw(){list.replaceChildren();if(!blocks.length)list.append(el('p',relationship?'No relationship events yet.':'No illustrated chapters yet.'));
  blocks.forEach((b,index)=>{
   const card=el('section',undefined,'backstory-editor-card'),bar=flexBar(),name=el('input'),copy=el('textarea');const header=el('div',undefined,'editor-chapter-heading'),title=el('strong',b.title||(relationship?'Event ':'Chapter ')+(index+1)),toggle=action(compactTimeline?(activeChapter===b.id?'⌃':'⌄'):(activeChapter===b.id?'Close':'Edit'),()=>{activeChapter=activeChapter===b.id?null:b.id;previewDismissed=false;draw()});if(compactTimeline){toggle.setAttribute('aria-label',(activeChapter===b.id?'Collapse':'Expand')+' event '+(index+1));toggle.setAttribute('aria-expanded',String(activeChapter===b.id));header.addEventListener('click',ev=>{if(ev.target!==toggle&&!toggle.contains(ev.target))toggle.click()})}header.append(title,toggle);card.append(header);
   name.maxLength=150;name.value=b.title;name.placeholder=relationship?'Optional event title / chapter number':'Optional chapter title';name.addEventListener('input',()=>{b.title=name.value;title.textContent=b.title||(relationship?'Event ':'Chapter ')+(index+1);mark()});copy.rows=7;copy.maxLength=30000;copy.value=b.text;copy.addEventListener('input',()=>{b.text=copy.value;mark()});
   function move(delta){if(busy)return;const next=index+delta;if(next<0||next>=blocks.length)return;[blocks[index],blocks[next]]=[blocks[next],blocks[index]];mark();draw()}
   const up=action('↑',()=>move(-1)),down=action('↓',()=>move(1)),remove=action('Delete '+noun,()=>{if(busy||!confirm('Delete this '+noun+' and its text? Original images are kept.'))return;pending.delete(b.id+'/imageId');pending.delete(b.id+'/backgroundId');blocks.splice(index,1);if(activeChapter===b.id)activeChapter=null;if(previewChapter===b.id){preview.hidden=true;previewChapter=null}mark();draw()});
   up.disabled=index===0;down.disabled=index===blocks.length-1;up.setAttribute('aria-label','Move '+noun+' up');down.setAttribute('aria-label','Move '+noun+' down');remove.classList.add('profile-delete');bar.append(up,down,remove);
   const align=[['left','Left'],['center','Centered'],['right','Right']],images=el('div',undefined,'backstory-editor-images');if(embedded){const group=el('fieldset',undefined,'editor-illustrations');group.append(el('legend','Illustrations'));group.append(imageEditor(b,'imageId','Illustration'),imageEditor(b,'backgroundId','Background image'));images.append(group)}else images.append(imageEditor(b,'imageId','Illustration'),imageEditor(b,'backgroundId','Background image'));
   if(!embedded||activeChapter===b.id){if(!embedded)bar.append(action('Live preview',()=>openPreview(b.id)));card.append(bar,workspaceField('Title',name),selectField('Title alignment',b,'titleAlign',align),workspaceField(relationship?'Event description':'Story text',copy),selectField('Text alignment',b,'align',align),images)}list.append(card)
  });if(embedded){if(!compactTimeline&&activeChapter&&!previewDismissed)openPreview(activeChapter);else{preview.hidden=true;preview.replaceChildren();previewChapter=null}}
 }
 if(embedded)embedded.register({refreshArtwork,changed:()=>dirty,reset(){blocks=[];pending.clear();activeChapter=null;previewChapter=null;preview.hidden=true;mark();draw()},collect(model,uploads){const draft=readBackstoryBlocks(blocks);for(const block of draft)for(const key of ['imageId','backgroundId']){const item=pending.get(block.id+'/'+key);if(item){block[key]=item.id;uploads.set(item.id,item)}}if(relationship)relationshipSaveTimeline(model,arc,relationship.otherId,draft);else{const destination=inventoryVersionTarget(model,arc,form);if(destination)destination.backstoryBlocks=draft}}});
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
 if(embedded&&!relationship){body.parentElement?.addEventListener('input',ev=>{if(!body.contains(ev.target)&&!preview.hidden)renderPreview()})}
 draw();void refreshArtwork();
 async function refreshArtwork(){const token=++artToken,source=await characterArtworkSource(user);if(token!==artToken||!alive(view,user))return;artContext=relationship?relationshipPairArtContext(relationship.source,relationship.target,arc,source,'Relationship timeline artwork'):moduleArtworkContext(row,arc,form,source);draw();if(timelineDialog?.open)renderTimelinePreview()}
}


