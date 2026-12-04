'use strict';
function editCharacterVersions(row,initialArc='1',initialForm='normal',embedded=null){
 if(!authorized)return;const user=authorized.$id,view=embedded?embedded.view:++viewVersion,body=embedded?embedded.host:characterShell('Edit story arcs & forms'),model=embedded?embedded.model:readCharacterVersions(row);
 const status=el('p','','notice');status.hidden=true;status.setAttribute('role','status');
 const report=t=>{status.hidden=false;status.textContent=t};
 if(model.invalid){body.append(el('p','Stored arc data could not be read. It has not been overwritten.'));if(!embedded)body.append(action('← Back to profile',()=>void openCharacter(row.$id)));return}
 let active=initialArc,formId=initialForm,busy=false,dirty=false;
 const pending=new Map(),urls=new Set(),top=flexBar(),content=el('div',undefined,'version-editor-content'),bottom=flexBar();
 const save=()=>action('Save',()=>void persist()),cancel=()=>action('Cancel',leave);if(!embedded){top.append(save(),cancel());bottom.append(save(),cancel())}body.append(el('h3',row.name||'Unnamed'),top,status,content,bottom);if(embedded)body.prepend(el('p','Manage story arcs and forms here. Closing this window keeps your changes in the character draft. Use the arc and form selectors in the main editor to edit content. Copies include the current content draft and pending image references; copied relationship records remain arc-specific.','notice'));
 function release(){for(const url of urls)URL.revokeObjectURL(url);urls.clear()}
 function leave(){if(busy||dirty&&!confirm('Discard unsaved arc and form changes?'))return;release();void openCharacter(row.$id,initialArc,initialForm)}
 function previousArc(){return [...characterArcs].reverse().find(([id])=>Number(id)<Number(active)&&model.arcs[id]?.enabled)}
 function dataFor(a,form){return form==='normal'?a.normal:a.forms.find(f=>f.id===form)?.data}
 function mark(){dirty=true;status.hidden=true}
 function removePending(arc,form){for(const k of pending.keys())if(k.startsWith(arc+'/'+form+'/'))pending.delete(k)}
 function copyPending(from,fromForm,to,toForm){for(const [k,v] of [...pending])if(k.startsWith(from+'/'+fromForm+'/'))pending.set(to+'/'+toForm+'/'+k.split('/')[2],v)}
 function copySource(arc,form='normal'){return embedded?embedded.snapshot(arc,form):{row,model,uploads:new Map()}}
 function draw(){
  release();content.replaceChildren(characterArcButtons(active,()=>true,id=>{active=id;formId='normal';draw()}));
  let a=model.arcs[active];const section=el('section',undefined,'version-editor-section');content.append(section);section.append(el('h3',characterArcs.find(([id])=>id===active)[1]));
  const prev=previousArc();
  if(!a){section.append(el('p','This character does not appear in this arc.'),action(prev?'Add arc — copy '+prev[1]:'Add arc — copy original profile',()=>{
   const snapshot=copySource(prev?.[0]||'1');if(!snapshot)return;embedded?.retainUploads(snapshot.uploads);
   model.arcs[active]={enabled:true,normal:active==='1'?null:variantData(resolveCharacterVariant(snapshot.row,snapshot.model,prev?.[0]||'1')),forms:[],showcase:'normal',lifeStatus:prev?validLifeStatus(model.arcs[prev[0]].lifeStatus):'alive'};if(prev&&active!=='1')copyPending(prev[0],'normal',active,'normal');formId='normal';mark();draw()
  }));return}
  const checkbox=el('input');checkbox.type='checkbox';checkbox.checked=a.enabled;if(embedded&&active==='1')checkbox.disabled=true;const label=el('label',' Appears in this arc');label.prepend(checkbox);
  checkbox.addEventListener('change',()=>{if(!checkbox.checked&&embedded?.arcMounted?.(active)){checkbox.checked=true;report('This arc has an open draft. Save or cancel it before disabling the arc.');return}if(!checkbox.checked&&Object.values(model.arcs).filter(x=>x.enabled).length===1){checkbox.checked=true;report('Keep at least one arc enabled.');return}a.enabled=checkbox.checked;if(!a.enabled&&model.defaultArc===active)model.defaultArc=characterArcs.find(([id])=>model.arcs[id]?.enabled)[0];mark();draw()});section.append(label);
  if(!a.enabled){section.append(el('p','Hidden from this arc. Saved artwork and details are retained.'));return}
  if(!embedded)section.append(lifeStatusPicker(a.lifeStatus,value=>{a.lifeStatus=value;mark()}));else section.append(el('p','Edit this arc’s life status in Core Info.'));
  const def=action(model.defaultArc===active?'Default arc ✓':'Set as default arc',()=>{model.defaultArc=active;mark();draw()});def.disabled=model.defaultArc===active;section.append(def);
  const select=el('select');select.setAttribute('aria-label','Form to edit');for(const f of [{id:'normal',name:'Normal form',symbol:'⊙'},...a.forms]){const opt=el('option',(f.symbol||'✦')+' '+f.name);opt.value=f.id;select.append(opt)}
  if(formId!=='normal'&&!a.forms.some(f=>f.id===formId))formId='normal';select.value=formId;select.addEventListener('change',()=>{formId=select.value;draw()});
  const bar=el('div',undefined,'version-form-bar');bar.append(select,action('+ Add form',()=>{const snapshot=copySource(active);if(!snapshot)return;embedded?.retainUploads(snapshot.uploads);const id=crypto.randomUUID();a.forms.push({id,name:'New form',symbol:'✦',data:variantData(resolveCharacterVariant(snapshot.row,snapshot.model,active)),contentModes:embedded?{personality:'inherit',backstory:'inherit'}:{},coreModes:embedded?{age:'inherit',pronouns:'inherit',gender:'inherit'}:{}});copyPending(active,'normal',active,id);formId=id;mark();draw()}));section.append(bar);
  const sources=characterArcs.flatMap(([arcId,arcLabel])=>(model.arcs[arcId]?.forms||[]).map(f=>({arcId,arcLabel,form:f})));
  if(sources.length){
   const copyBar=el('div',undefined,'version-copy-form'),sourceSelect=el('select');sourceSelect.setAttribute('aria-label','Transformation to copy');
   const ordered=[...sources].sort((x,y)=>Number(y.arcId===active&&y.form.id===formId)-Number(x.arcId===active&&x.form.id===formId));
   ordered.forEach((source,index)=>{const opt=el('option',source.arcLabel+' — '+(source.form.symbol||'✦')+' '+source.form.name);opt.value=String(index);sourceSelect.append(opt)});
   const copy=action('Copy form',()=>{
    if(busy)return;const source=ordered[Number(sourceSelect.value)];if(!source)return;
    const snapshot=copySource(source.arcId,source.form.id);if(!snapshot)return;const id=crypto.randomUUID(),duplicate=duplicateCharacterForm(model,source.arcId,source.form.id,active,id);
    if(!duplicate){report('Could not copy this form.');return}
    const copied=snapshot.model.arcs[source.arcId]?.forms.find(f=>f.id===source.form.id);if(copied)duplicate.data=variantData(copied.data);embedded?.retainUploads(snapshot.uploads);
    copyPending(source.arcId,source.form.id,active,id);formId=id;mark();draw();report('Form copied into '+characterArcs.find(([arcId])=>arcId===active)[1]+'. Save to keep the new form.')
   });
   copyBar.append(workspaceField('Copy existing transformation into this arc',sourceSelect),copy);section.append(copyBar)
  }
  const showcase=el('input');showcase.type='checkbox';showcase.checked=a.showcase===formId;const sl=el('label',' Use this form in the Character Showcase');sl.prepend(showcase);showcase.addEventListener('change',()=>{a.showcase=showcase.checked?formId:'normal';mark();draw()});section.append(sl);
  const alt=a.forms.find(f=>f.id===formId),data=dataFor(a,formId);
  if(alt){
   for(const [key,title,limit] of [['name','Form name',80],['symbol','Symbol (e.g. ✦, ☾, ⚡)',12]]){const input=el('input');input.maxLength=limit;input.value=alt[key];input.addEventListener('input',()=>{alt[key]=input.value;mark()});section.append(workspaceField(title,input))}
   const del=action('Delete form',()=>{if(!confirm('Remove this form and its pending changes? Original artwork files will be kept.'))return;embedded?.dropSession(active,formId);a.forms=a.forms.filter(f=>f.id!==formId);removePending(active,formId);if(a.showcase===formId)a.showcase='normal';formId='normal';mark();draw()});del.classList.add('profile-delete');section.append(del)
  }
  if(!embedded)section.append(inventoryEditorLinks(row,active,formId,()=>{if(busy||dirty&&!confirm('Discard unsaved arc changes before opening inventory management?'))return false;release();return true}),relationshipEditorLink(row,active,formId,()=>{if(busy||dirty&&!confirm('Discard unsaved arc changes before opening relationship management?'))return false;release();return true}));
  if(!data){section.append(el('p','Arc I normal form uses your original character profile.'));if(embedded)section.append(action('Return to Core Info',()=>embedded.closeToCore()));else section.append(action('Edit original profile',()=>{if(dirty&&!confirm('Discard unsaved version changes?'))return;release();editor(row)}));return}
  const savedModel=readCharacterVersions(row);const savedArc=savedModel.arcs[active];if(!embedded&&savedArc?.enabled&&(formId==='normal'||savedArc.forms.some(f=>f.id===formId)))section.append(action('Edit artwork',()=>{if(busy||dirty&&!confirm('Discard unsaved version changes before opening artwork management?'))return;release();editProfileArtwork(row,active,formId)}));else if(!embedded)section.append(el('p','Save this arc or form before adding additional artwork.'));else section.append(el('p','Version-specific artwork, abilities, inventory and relationship editing will move into the main tabs in the next integration step. Existing content is retained.'));
  if(!embedded&&formId==='normal'&&prev)section.append(action('Copy '+prev[1]+' normal form',()=>{if(!confirm('Replace these normal-form details and artwork references with the previous arc?'))return;removePending(active,formId);a.normal=variantData(resolveCharacterVariant(row,model,prev[0]));copyPending(prev[0],'normal',active,'normal');mark();draw()}));
  if(!embedded){
  const pointsEditor=profilePointsEditor(data),personalityEditor=profilePointsEditor(data,['personality']);
  function syncPoints(){const p=readProfilePoints(pointsEditor.value());p.personality=readProfilePoints(personalityEditor.value()).personality;data.profilePoints=JSON.stringify(p);mark()}
  for(const ed of [pointsEditor,personalityEditor]){ed.wrap.addEventListener('input',syncPoints);ed.wrap.addEventListener('click',()=>{if(ed.changed)syncPoints()})}
  const emotionKey=active+'/'+formId+'/emotionSheetId',emotion=emotionSheetEditor(data.emotionSheetId,()=>{if(emotion.pending)pending.set(emotionKey,emotion.pending);else{pending.delete(emotionKey);data.emotionSheetId=emotion.id}mark()});
  if(pending.has(emotionKey)){const draft=pending.get(emotionKey),img=el('img');const url=URL.createObjectURL(draft.file);urls.add(url);img.src=url;img.alt='Unsaved emotion sheet';emotion.wrap.querySelector('.profile-emotion-preview').replaceChildren(img);emotion.wrap.querySelector('.profile-emotion-editor > .action')?.removeAttribute('disabled')}
  for(const [key,title,limit] of fields.filter(([k])=>k!=='name'&&(!embedded||k!=='abilities'))){
   const long=longFields.some(([k])=>k===key),input=el(long?'textarea':'input');input.maxLength=limit;input.value=data[key]||'';if(long)input.rows=4;
   input.addEventListener('input',()=>{data[key]=input.value||null;mark()});section.append(workspaceField(key==='appearance'?'Appearance notes (optional)':title,input));if(key==='appearance')section.append(pointsEditor.wrap);if(key==='personality')section.append(personalityEditor.wrap,emotion.wrap);if(!embedded&&key==='abilities'&&savedArc?.enabled&&(formId==='normal'||savedArc.forms.some(f=>f.id===formId)))section.append(action('Edit abilities',()=>{if(busy||dirty&&!confirm('Discard unsaved arc changes before opening the ability editor?'))return;release();editAbilities(row,active,formId)}));if(!embedded&&key==='backstory'&&savedArc?.enabled&&(formId==='normal'||savedArc.forms.some(f=>f.id===formId)))section.append(action('Edit illustrated Backstory',()=>{if(busy||dirty&&!confirm('Discard unsaved arc changes?'))return;release();editIllustratedBackstory(row,active,formId)}))
  }
  const g=el('select');for(const [key,title] of [['','Not specified'],...genderOptions]){const opt=el('option',title);opt.value=key;g.append(opt)}g.value=data.gender||'';g.addEventListener('change',()=>{data.gender=g.value||null;mark()});section.append(workspaceField('Gender',g));
  }
  if(embedded)section.append(action('Edit selected version in main tabs',()=>embedded.choose(active,formId)));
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
 if(embedded){
  embedded.register({changed:()=>dirty,validate(){for(const a of Object.values(model.arcs))for(const f of a.forms)if(!f.name.trim())return 'Every alternative form needs a name. Open Arcs & forms to correct it.';return ''},collect(destination,uploads){
   // The main editor cloned the shared metadata model; only apply pending version image references here.
   for(const [k,item] of pending){const [arc,form,key]=k.split('/'),a=destination.arcs[arc],data=a&&dataFor(a,form);if(!data)continue;data[key]=item.id;uploads.set(item.id,item)}
  }});
  embedded.select=(arc,form='normal')=>{active=arc;formId=form;draw()};
  embedded.refresh=()=>draw();embedded.clearPending=removePending;
  const observer=new MutationObserver(()=>{if(!body.isConnected){release();observer.disconnect()}});
  observer.observe(main,{childList:true,subtree:true});
 }
 async function persist(){
  if(embedded||busy||!alive(view,user))return;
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
  try{const latest=await request(profilePath(row.$id));if(!alive(view,user))return;if(latest.$updatedAt!==row.$updatedAt){alert('This profile changed. Reopen it before deleting.');void openCharacter(row.$id);return}await request(profilePath(row.$id),'DELETE');if(alive(view,user)){history.replaceState(null,'','#characters');show('characters')}}
  catch(e){if(alive(view,user))alert(charsError(e))}
  finally{deleting=false;del.disabled=false}
 });del.classList.add('profile-delete');return del
}
function editor(row,initialArc='1',initialForm='normal'){
  if(!authorized)return;const user=authorized.$id,view=++viewVersion,body=characterShell(row?'Edit character':'New character');
  const embeddedEditors=new Map(),versionSessions=new Map(),arcRelationshipHosts=new Map(),copiedUploads=new Map(),lifePickers=new Map();let artworkDialog=null,versionDialog=null,versionContext=null,activeArc='1',activeForm='normal',activeTab='core';
  const f=el('form');f.style.cssText='display:grid;gap:14px;max-width:900px';
  const imageBar=el('div',undefined,'editor-image-toolbar'),topActions=el('div',undefined,'editor-top-actions');let imageButton=null,artworkButton=null,manageButton=null;
  const topSave=action('Save character',()=>f.requestSubmit(save)),topCancel=action('Cancel',()=>cancel.click());topCancel.classList.add('profile-delete');topActions.append(topSave,topCancel);imageBar.append(topActions);
  if(row){imageButton=action('Edit images',()=>{if(!saving){if(activeArc!=='1'||activeForm!=='normal'){openVersions();versionContext?.select?.(activeArc,activeForm)}else openImageDialog(row,view,user,body,imageButton,id=>{if(!lifeModel.invalid&&lifeModel.arcs['1'])lifeModel.arcs['1'].rightSideViewId=id})}});manageButton=action('Manage versions',()=>{if(saving)return;openVersions()});artworkButton=action('Edit artwork',()=>{if(!saving){const dialog=activeArc==='1'&&activeForm==='normal'?artworkDialog:versionSessions.get(activeArc+'/'+activeForm)?.artworkDialog;if(dialog&&!dialog.open)dialog.showModal()}})}else f.append(el('p','Create the character first to add images.'));body.append(imageBar);
  const controls={},picker=tagPicker(row),gender=genderPicker(row),pointsEditor=profilePointsEditor(row),personalityEditor=profilePointsEditor(row,['personality']);const lifeModel=readCharacterVersions(row);const relationshipPortraitState={value:relationshipPortraitSettings(lifeModel.relationshipOverview?.portraitSettings),files:new Map(),dirty:false,refreshers:new Set()};if(row)embeddedEditors.set('relationship-portrait',{changed:()=>relationshipPortraitState.dirty,collect(model,uploads){model.relationshipOverview??=newRelationshipOverview();model.relationshipOverview.portraitSettings=relationshipPortraitSettings(relationshipPortraitState.value);for(const file of relationshipPortraitState.files.values())uploads.set(file.id,file)}});const emotion=emotionSheetEditor(lifeModel.arcs['1']?.emotionSheetId,()=>{});let lifeChanged=false;const lifePicker=lifeStatusPicker(lifeModel.arcs['1']?.lifeStatus,value=>{if(lifeModel.invalid)return;lifeModel.arcs['1']??={enabled:true,normal:null,forms:[],showcase:'normal'};lifeModel.arcs['1'].lifeStatus=value;lifeChanged=true;syncLifePickers('1')});if(lifeModel.invalid)lifePicker.disabled=true;lifePickers.set('1',[lifePicker]);
  // Keep the original controls mounted so tabs retain input and pending uploads.
  const sections=[['core','Core Info','#65c99d'],['personality','Personality','#36b9bb'],['backstory','Backstory','#7699e0'],['abilities','Abilities','#aa91db'],['inventory','Inventory','#c28bd5'],['relationships','Relationships','#e19bbd'],['misc','Misc.','#d6bb65']];
  const tabs=el('div',undefined,'unified-editor-tabs'),workspace=el('div',undefined,'unified-editor-workspace'),panels={},tabButtons={};tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Editor sections');
  function selectTab(key){activeTab=key;for(const [id] of sections){panels[id].hidden=id!==key;tabButtons[id].setAttribute('aria-pressed',String(id===key))}workspace.scrollTop=0;versionSessions.get(activeArc+'/'+activeForm)?.refresh?.();if(typeof resetButton!=='undefined')refreshFooter()}
  for(const [id,title,color] of sections){const panel=el('section',undefined,'unified-editor-section'),button=action(title,()=>selectTab(id));panel.setAttribute('aria-label',title);button.style.setProperty('--editor-accent',color);button.classList.add('unified-editor-tab');panels[id]=panel;tabButtons[id]=button;workspace.append(panel);tabs.append(button)}
  const labels={};
  for(const [key,label,limit] of fields){
    const long=longFields.some(x=>x[0]===key),l=el('label',label+(key==='name'?' *':'')),input=el(long?'textarea':'input');l.className='unified-editor-field';
    input.name=key;input.maxLength=limit;input.required=key==='name';input.value=row?.[key]??'';
    if(long)input.rows=key==='backstory'?7:3;
    l.append(input);controls[key]=input;labels[key]=l;
  }
  const coreGrid=el('div',undefined,'unified-editor-core-grid'),ageStack=el('div',undefined,'unified-editor-stack'),genderBox=el('div',undefined,'unified-editor-gender');const race=el('input');race.maxLength=150;race.value=lifeModel.arcs['1']?.race??'';const raceLabel=workspaceField('Race',race);race.addEventListener('input',()=>{if(!lifeModel.invalid){lifeModel.arcs['1'].race=race.value.trim()||null;lifeChanged=true}});ageStack.append(labels.age,raceLabel);genderBox.append(gender.wrap);
  coreGrid.append(labels.name,labels.nickname,labels.pronouns,labels.description,picker.wrap,lifePicker,ageStack,genderBox);
  panels.core.append(coreGrid,pointsEditor.wrap,labels.appearance,labels.notes);labels.appearance.firstChild.textContent='Appearance notes (optional)';
  const personalityGrid=el('div',undefined,'unified-editor-two-col');personalityGrid.append(personalityEditor.wrap,emotion.wrap);panels.personality.append(personalityGrid,labels.personality);labels.personality.firstChild.textContent='Personality notes';
  panels.backstory.append(labels.backstory);labels.backstory.firstChild.textContent='Backstory notes';
  // Preserve old ability notes without displaying them in the new workspace.
  labels.abilities.hidden=true;panels.abilities.append(labels.abilities);
  function openVersions(){
    if(!row||saving)return;
    if(!versionDialog){
      versionDialog=el('dialog',undefined,'unified-editor-versions-dialog');versionDialog.setAttribute('aria-label','Arcs and forms');
      const host=el('div',undefined,'unified-editor-versions-content'),done=action('Done — return to editor',()=>versionDialog.close());
      versionDialog.append(done,host);versionDialog.addEventListener('cancel',e=>{e.preventDefault();versionDialog.close()});versionDialog.addEventListener('close',()=>{if(!inventoryVersionTarget(lifeModel,activeArc,activeForm))chooseVersion(activeArc,'normal');else{refreshVersionBar();versionSessions.get(activeArc+'/'+activeForm)?.refresh?.()}});f.append(versionDialog);
      versionContext={view,host,model:lifeModel,register:entry=>embeddedEditors.set('versions',entry),closeToCore:()=>{versionDialog.close();chooseVersion('1','normal');selectTab('core')},choose:(arc,form)=>{versionDialog.close();refreshVersionBar();chooseVersion(arc,form)},snapshot:(arc,form)=>{try{return draftSnapshot(arc,form,true)}catch(err){alert(err.message);return null}},retainUploads:uploads=>{for(const [id,file] of uploads)copiedUploads.set(id,file)},dropSession,arcMounted:arc=>[...versionSessions.keys()].some(k=>k.startsWith(arc+'/'))};
      editCharacterVersions(row,activeArc,activeForm,versionContext);
    }else versionContext.refresh?.();
    if(!versionDialog.open)versionDialog.showModal();
  }
  if(row){
    const mount=(key,host)=>({view,host,register:entry=>embeddedEditors.set(key,entry),intro:()=>controls.backstory.value});
    editAbilities(row,'1','normal',mount('abilities',panels.abilities));
    editIllustratedBackstory(row,'1','normal',null,mount('backstory',panels.backstory));
    artworkDialog=el('dialog',undefined,'unified-editor-artwork-dialog');artworkDialog.setAttribute('aria-label','Edit artwork');
    const artworkHost=el('div',undefined,'unified-editor-artwork-content');artworkDialog.append(action('Done — return to editor',()=>artworkDialog.close()),artworkHost);artworkDialog.addEventListener('cancel',e=>{e.preventDefault();artworkDialog.close()});f.append(artworkDialog);
    editProfileArtwork(row,'1','normal',mount('artwork',artworkHost));
    mountInventory(row,'1','normal',panels.inventory,mount);

    const relationshipHost=el('div'),sharedHosts=new Map();
    const relationshipMount=mount('relationships',relationshipHost);relationshipMount.portraitState=relationshipPortraitState;
    relationshipMount.sharedBusy=id=>embeddedEditors.get('relationship-shared/'+id)?.isBusy?.();relationshipMount.dropShared=id=>{const key='relationship-shared/'+id;sharedHosts.get(key)?.remove();sharedHosts.delete(key);embeddedEditors.delete(key)};
    relationshipMount.openShared=(target,slot)=>{
      if(saving||!slot||typeof slot.append!=='function')return;const key='relationship-shared/'+target.$id;
      function load(host){
        host.replaceChildren();embeddedEditors.delete(key);
        const context=mount(key,host);context.reload=()=>load(host);context.isSaving=()=>saving;context.isCurrent=()=>sharedHosts.get(key)===host;
        void editRelationshipShared(row,target,'1','normal',context)
      }
      if(!sharedHosts.has(key)){const host=el('div');sharedHosts.set(key,host);slot.append(host);load(host)}
      else slot.append(sharedHosts.get(key));
    };
    panels.relationships.append(relationshipHost);
    void editRelationshipOverview(row,'1','normal',relationshipMount);
  }else{for(const key of ['abilities','inventory','relationships'])panels[key].append(el('p','Save the character before configuring this section.'))}
  panels.misc.append(el('p','Additional character modules will be available here.'));
  function mountInventory(source,arc,form,parent,mount){
    const ih=el('div'),lh=el('div'),listHost=el('div',undefined,'editor-inventory-list'),properties=el('div',undefined,'editor-inventory-bottom'),layoutProperties=el('div',undefined,'editor-inventory-context'),split=el('div',undefined,'editor-inventory-split'),surface=el('div',undefined,'editor-inventory-surface'),empty=el('p','No inventory in this version. Create one to begin.'),im=mount('inventory',ih);ih.classList.add('editor-inventory-properties');lh.classList.add('editor-inventory-canvas');im.listHost=listHost;
    let needsLayout=true,context=null;function renderLayout(){if(!im.hasInventory?.()||surface.hidden)return;context?.dispose?.();lh.replaceChildren();layoutProperties.replaceChildren();try{context=im.layout(lh,layoutProperties);needsLayout=false}catch(err){lh.append(el('p','Complete valid inventory fields before opening layout.'))}}
    const create=action('Create / restore inventory',()=>{im.restore();empty.hidden=true;create.hidden=true;surface.hidden=false;renderLayout()});
    im.removed=()=>{empty.hidden=false;create.hidden=false;surface.hidden=true;context?.dispose?.();lh.replaceChildren();layoutProperties.replaceChildren()};im.onItemsChanged=()=>{needsLayout=true};im.redrawLayout=renderLayout;ih.addEventListener('change',()=>{if(needsLayout){im.refresh();renderLayout()}});ih.addEventListener('click',()=>{if(needsLayout)queueMicrotask(()=>{if(needsLayout)renderLayout()})});listHost.addEventListener('click',()=>{if(needsLayout)queueMicrotask(()=>{if(needsLayout)renderLayout()})});
    split.append(listHost,lh);properties.append(ih,layoutProperties);layoutProperties.hidden=true;surface.append(split,properties);parent.append(empty,create,surface);editInventory(source,arc,form,null,im);if(!im.hasInventory?.())surface.hidden=true;else{empty.hidden=true;create.hidden=true;renderLayout()}
  }
  const baseHosts={};
  for(const [key] of sections){const host=el('div',undefined,'unified-version-host');host.append(...panels[key].childNodes);panels[key].append(host);baseHosts[key]=host}
  arcRelationshipHosts.set('1',baseHosts.relationships);
  function syncLifePickers(arc){for(const picker of lifePickers.get(arc)||[])picker.setLifeStatus?.(lifeModel.arcs[arc]?.lifeStatus)}
  function dropSession(arc,form){
    const key=arc+'/'+form,s=versionSessions.get(key);if(!s)return;
    for(const host of Object.values(s.hosts))host.remove();s.artworkDialog?.remove();
    lifePickers.set(arc,(lifePickers.get(arc)||[]).filter(p=>p.isConnected));
    for(const id of embeddedEditors.keys())if(id.startsWith(key+':'))embeddedEditors.delete(id);versionSessions.delete(key);
  }
  function draftSnapshot(arc,form='normal',validate=false){
    const model=JSON.parse(JSON.stringify(lifeModel)),uploads=new Map(copiedUploads),base={...row};
    for(const [key] of fields)base[key]=controls[key].value.trim()||null;
    base.gender=gender.value;const p=readProfilePoints(pointsEditor.value());p.personality=readProfilePoints(personalityEditor.value()).personality;base.profilePoints=JSON.stringify(p);
    if(emotion.changed){model.arcs['1'].emotionSheetId=emotion.pending?emotion.pending.id:emotion.id;if(emotion.pending)uploads.set(emotion.pending.id,emotion.pending)}
    const key=arc+'/'+form,normalKey=arc+'/normal';
    for(const [id,entry] of embeddedEditors){
      if(!entry.changed())continue;
      const relevant=id==='versions'||(arc==='1'&&(id==='abilities'||id==='backstory'||id==='artwork'||id==='inventory'))||id.startsWith(key+':')||id.startsWith(normalKey+':');
      if(!relevant)continue;
      const error=validate&&id!=='versions'?entry.validate?.():'';if(error)throw Error(error);
      entry.collect(model,uploads)
    }
    return {row:base,model,uploads}
  }
  const versionBar=el('div',undefined,'unified-version-bar');
  function refreshVersionBar(){
    versionBar.replaceChildren();if(!row||lifeModel.invalid)return;
    versionBar.append(characterArcButtons(activeArc,id=>!!lifeModel.arcs[id]?.enabled,id=>chooseVersion(id,'normal')));
    const select=el('select');select.setAttribute('aria-label','Character form');const a=lifeModel.arcs[activeArc];
    for(const entry of [{id:'normal',name:'Normal form'},...(a?.forms||[])]){const opt=el('option',entry.name);opt.value=entry.id;select.append(opt)}select.value=activeForm;
    select.addEventListener('change',()=>chooseVersion(activeArc,select.value));versionBar.append(select,manageButton)
  }
  function chooseVersion(arc,form){
    if(saving||!row||lifeModel.invalid||!lifeModel.arcs[arc]?.enabled||!inventoryVersionTarget(lifeModel,arc,form))return;
    activeArc=arc;activeForm=form;const key=arc+'/'+form,isBase=key==='1/normal';
    if(!isBase&&!versionSessions.has(key))versionSessions.set(key,makeVersionSession(arc,form));
    for(const [id] of sections){baseHosts[id].hidden=!isBase;for(const [k,s] of versionSessions)s.hosts[id].hidden=k!==key}
    // Relationships are arc-wide: reparent one retained editor, never create competing form drafts.
    const host=arcRelationshipHosts.get(arc);if(host){for(const other of arcRelationshipHosts.values())other.hidden=other!==host;host.hidden=false;panels.relationships.append(host)}
    refreshVersionBar();selectTab(activeTab);
  }
  function makeVersionSession(arc,form){
    const key=arc+'/'+form,a=lifeModel.arcs[arc],target=inventoryVersionTarget(lifeModel,arc,form),alt=a.forms.find(f=>f.id===form);
    const source={...row,characterVersions:JSON.stringify(lifeModel)},hosts={},contents={},inputs={},coreControls={};
    const refreshers=[],session={hosts,artworkDialog:null,refresh:()=>{for(const fn of refreshers)fn()}};
    let textDirty=false;
    const mount=(name,host)=>({view,host,register:entry=>embeddedEditors.set(key+':'+name,entry),intro:()=>inputs.backstory.value});
    for(const [id] of sections){hosts[id]=el('div',undefined,'unified-version-host');contents[id]=el('div',undefined,'unified-version-content');hosts[id].append(contents[id]);panels[id].append(hosts[id]);}
    function inheritedValue(id){const snapshot=draftSnapshot(arc,'normal');return resolveCharacterVariant(snapshot.row,snapshot.model,arc,'normal')[id]}
    function coreMode(id,wrap,format=String){
      if(!alt)return;alt.coreModes??={};const shell=el('div',undefined,'unified-core-inheritance'),select=el('select'),note=el('p','','notice');select.setAttribute('aria-label',id+' content source');for(const [value,title] of [['custom','Custom'],['inherit','Inherit normal form'],['empty','Leave empty']]){const opt=el('option',title);opt.value=value;select.append(opt)}select.value=alt.coreModes[id]||'custom';wrap.before(shell);shell.append(select,note,wrap);
      function refresh(){wrap.hidden=select.value!=='custom';note.hidden=select.value==='custom';if(select.value==='inherit'){try{note.textContent='Inherited '+id+': '+format(inheritedValue(id))}catch{note.textContent='Inherited value will resolve after saving.'}}else note.textContent='Intentionally empty.'}
      select.addEventListener('change',()=>{alt.coreModes[id]=select.value;textDirty=true;refresh()});refreshers.push(refresh);refresh();
    }
    for(const [id,label,limit] of [...fields.filter(([id])=>id!=='name'&&id!=='abilities'),['race','Race',150]]){
      const input=el(longFields.some(([k])=>k===id)?'textarea':'input');input.maxLength=limit;input.value=target[id]??'';inputs[id]=input;
      input.addEventListener('input',()=>{target[id]=input.value||null;textDirty=true});
      const section=id==='personality'?'personality':id==='backstory'?'backstory':'core';const wrap=workspaceField(id==='personality'?'Personality notes':id==='backstory'?'Backstory notes':label,input);contents[section].append(wrap);if(section==='core')coreControls[id]=wrap
    }
    const gender=genderPicker(target),points=profilePointsEditor(target),personality=profilePointsEditor(target,['personality']),emotion=emotionSheetEditor(target.emotionSheetId,()=>{textDirty=true});
    function syncPoints(){const p=readProfilePoints(points.value());p.personality=readProfilePoints(personality.value()).personality;target.profilePoints=JSON.stringify(p);textDirty=true}
    for(const editor of [points,personality]){editor.wrap.addEventListener('input',syncPoints);editor.wrap.addEventListener('click',()=>{if(editor.changed)syncPoints()})}
    for(const event of ['click','change'])gender.wrap.addEventListener(event,()=>{if(gender.changed){target.gender=gender.value;textDirty=true}});
    const life=lifeStatusPicker(a.lifeStatus,value=>{a.lifeStatus=value;textDirty=true;if(arc==='1')lifeChanged=true;syncLifePickers(arc)});lifePickers.set(arc,[...(lifePickers.get(arc)||[]),life]);
    contents.core.prepend(el('h3',row.name+' — '+(alt?.name||'Normal form')),life,gender.wrap);
    contents.core.append(points.wrap);contents.personality.prepend(personality.wrap,emotion.wrap);
    for(const [id,wrap] of Object.entries(coreControls))coreMode(id,wrap,v=>String(v??'Not specified'));coreMode('gender',gender.wrap,v=>genderOptions.find(([key])=>key===v)?.[1]||'Not specified');
    for(const [key,group] of [['appearancePoints','appearance'],['basicPoints','basic']]){const wrap=points.wrap.querySelector('[data-point-group="'+group+'"]');if(wrap&&alt){/* The point editor redraws its fieldsets, so mode controls live outside it. */const selector=el('select');selector.setAttribute('aria-label',group+' points content source');for(const [value,label] of [['custom','Custom '+group+' points'],['inherit','Inherit '+group+' points'],['empty','Empty '+group+' points']]){const option=el('option',label);option.value=value;selector.append(option)}selector.value=alt.coreModes[key]||'custom';points.wrap.before(selector);const note=el('p','','notice');selector.after(note);function refresh(){const field=points.wrap.querySelector('[data-point-group="'+group+'"]');if(field)field.hidden=selector.value!=='custom';note.hidden=selector.value==='custom';try{note.textContent=selector.value==='inherit'?readProfilePoints(inheritedValue('profilePoints'))[group].map(p=>p.label+': '+p.value).join(' · ')||'No inherited points':'Intentionally empty.'}catch{note.textContent='Inherited points will resolve after saving.'}}selector.addEventListener('change',()=>{alt.coreModes[key]=selector.value;textDirty=true;refresh()});points.wrap.addEventListener('click',refresh);refreshers.push(refresh);refresh()}}
    refreshers.push(()=>syncLifePickers(arc));
    session.resetFields=tab=>{if(tab==='core'){for(const [id,wrap] of Object.entries(coreControls)){inputs[id].value='';target[id]=null}gender.reset();target.gender=null;points.reset();syncPoints();if(alt){for(const id of formCoreFields)alt.coreModes[id]='empty';for(const select of hosts.core.querySelectorAll('select[aria-label$="content source"]')){select.value='empty';select.dispatchEvent(new Event('change'))}}}else if(tab==='personality'){inputs.personality.value='';target.personality=null;personality.reset();syncPoints();emotion.reset()}else if(tab==='backstory'){inputs.backstory.value='';target.backstory=null}else if(tab==='abilities')target.abilities=null;textDirty=true;if(alt&&formContentSections.includes(tab)){alt.contentModes[tab]='empty';const select=hosts[tab].querySelector('select[aria-label="'+tab+' content source"]');if(select){select.value='empty';select.dispatchEvent(new Event('change'))}}session.refresh()};
    embeddedEditors.set(key+':fields',{changed:()=>textDirty||gender.changed||points.changed||personality.changed||emotion.changed,collect(model,uploads){const dest=inventoryVersionTarget(model,arc,form);if(!dest)return;if(gender.changed)dest.gender=gender.value;if(emotion.changed){dest.emotionSheetId=emotion.pending?emotion.pending.id:emotion.id;if(emotion.pending)uploads.set(emotion.pending.id,emotion.pending)}}});
    editAbilities(source,arc,form,mount('abilities',contents.abilities));editIllustratedBackstory(source,arc,form,null,mount('backstory',contents.backstory));
    const dialog=el('dialog',undefined,'unified-editor-artwork-dialog'),artHost=el('div',undefined,'unified-editor-artwork-content');dialog.setAttribute('aria-label','Edit version artwork');dialog.append(action('Done — return to editor',()=>dialog.close()),artHost);dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close()});f.append(dialog);session.artworkDialog=dialog;editProfileArtwork(source,arc,form,mount('artwork',artHost));
    mountInventory(source,arc,form,contents.inventory,mount);
    if(!arcRelationshipHosts.has(arc)){
      const wrap=el('div',undefined,'unified-version-host'),overview=el('div'),cache=new Map();
      wrap.append(overview);arcRelationshipHosts.set(arc,wrap);
      const rm={view,host:overview,portraitState:relationshipPortraitState,register:entry=>embeddedEditors.set(arc+':relationships',entry)};
      rm.sharedBusy=otherId=>embeddedEditors.get(arc+':relationship-shared/'+otherId)?.isBusy?.();rm.dropShared=otherId=>{const id=arc+':relationship-shared/'+otherId;cache.get(id)?.remove();cache.delete(id);embeddedEditors.delete(id)};
       rm.openShared=(other,slot)=>{if(saving||!slot||typeof slot.append!=='function')return;const id=arc+':relationship-shared/'+other.$id;
       function load(host){host.replaceChildren();embeddedEditors.delete(id);const ctx={view,host,register:entry=>embeddedEditors.set(id,entry),reload:()=>load(host),isSaving:()=>saving,isCurrent:()=>cache.get(id)===host};void editRelationshipShared(source,other,arc,'normal',ctx)}
       if(!cache.has(id)){const host=el('div');cache.set(id,host);slot.append(host);load(host)}else slot.append(cache.get(id))};
      void editRelationshipOverview(source,arc,'normal',rm);
    }
    contents.relationships.append(el('p','Relationships belong to this story arc and are shared across its forms.'));
    contents.misc.append(el('p','Additional character modules will be available here.'));
    if(alt){alt.contentModes??={};for(const id of formContentSections){
      const mode=el('select'),note=el('p','','notice');mode.setAttribute('aria-label',id+' content source');
      for(const [value,label] of [['custom','Customize this section'],['inherit','Inherit normal form'],['empty','Leave empty']]){const option=el('option',label);option.value=value;mode.append(option)}
      mode.value=alt.contentModes[id]||'custom';hosts[id].prepend(mode,note);
      function display(){contents[id].hidden=mode.value!=='custom';note.hidden=mode.value==='custom';note.textContent=mode.value==='inherit'?'Uses the normal form of this arc. Your independent draft is retained.':'This section is intentionally empty. Independent content is retained if you switch back to Custom.';if(mode.value==='inherit'){try{const snapshot=draftSnapshot(arc,'normal'),r=resolveCharacterVariant(snapshot.row,snapshot.model,arc,'normal');const lines=id==='personality'?[...readProfilePoints(r.profilePoints).personality.map(p=>p.label+': '+p.value),r.personality,r.emotionSheetId?'Emotion sheet attached':'']:id==='backstory'?[r.backstory,...readBackstoryBlocks(r.backstoryBlocks).map(b=>b.title||b.name||'Illustrated chapter')]:id==='abilities'?readAbilities(r.abilityEntries).map(a=>a.name):r.inventory?[r.inventory.bag.name,...r.inventory.items.map(i=>i.name)]:[];note.textContent+='\n'+(lines.filter(Boolean).join('\n')||'No content yet.')}catch{note.textContent+=' Preview unavailable until saved.'}}}
      mode.addEventListener('change',()=>{alt.contentModes[id]=mode.value;textDirty=true;display()});refreshers.push(display);display();
    }}
    return session;
  }
  const status=el('p', '', 'notice');status.setAttribute('role','status');status.hidden=true;
  const bar=flexBar(),save=el('button','Save character','action');save.type='submit';const cancel=action('Cancel',()=>{if(saving)return;const dirty=Object.entries(controls).some(([k,input])=>input.value!==String(row?.[k]??''))||lifeChanged||gender.changed||picker.changed||pointsEditor.changed||personalityEditor.changed||emotion.changed||[...embeddedEditors.values()].some(e=>e.changed()||e.externalDirty?.());if(dirty&&!confirm('Discard all unsaved character changes?'))return;row?void openCharacter(row.$id):show('characters')});cancel.classList.add('profile-delete');const footerLeft=el('div',undefined,'editor-top-actions'),footerRight=el('div',undefined,'editor-top-actions');footerLeft.append(save,cancel);if(row)footerRight.append(imageButton,artworkButton);const footerMiddle=el('div',undefined,'editor-top-actions');
  const resetButton=action('Reset Current Content',()=>{
   if(saving||lifeModel.invalid)return;const base=activeArc==='1'&&activeForm==='normal',key=activeArc+'/'+activeForm,entry=embeddedEditors.get((base?'':key+':')+activeTab);
   const relationshipKey=activeArc==='1'?'relationships':activeArc+':relationships',resetter=activeTab==='relationships'?embeddedEditors.get(relationshipKey):entry;
   const sharedPrefix=(activeArc==='1'?'':activeArc+':')+'relationship-shared/';
   const sharedDrafts=activeTab==='relationships'?[...embeddedEditors.entries()].filter(([id])=>id.startsWith(sharedPrefix)).map(([,item])=>item):[];
   if(sharedDrafts.some(item=>item.isBusy?.())){alert('A shared relationship save is in progress. Try resetting after it completes.');return}
   const unsavedShared=sharedDrafts.filter(item=>item.changed()||item.externalDirty?.());
   if(!confirm('Reset '+sections.find(([id])=>id===activeTab)[1]+' in this '+(activeTab==='relationships'?'arc (own perspectives only; saved shared records are retained)':'version')+'? Changes apply only on Save. Required name, global tags and arc-wide life status are retained.'+(unsavedShared.length?' Unsaved shared descriptions, artwork and timeline changes in this arc will also be discarded. Other arcs are not affected.':'')))return;
   for(const item of unsavedShared)item.discard?.();
   if(base){if(activeTab==='core'){for(const id of ['nickname','pronouns','age','description','appearance','notes'])controls[id].value='';race.value='';lifeModel.arcs['1'].race=null;lifeChanged=true;gender.reset();pointsEditor.reset()}else if(activeTab==='personality'){controls.personality.value='';personalityEditor.reset();emotion.reset()}else if(activeTab==='backstory')controls.backstory.value='';else if(activeTab==='abilities')controls.abilities.value=''}else versionSessions.get(key)?.resetFields?.(activeTab);
   resetter?.reset?.();lifeChanged=true;status.hidden=false;status.textContent='Current content reset in draft. Save to apply, or Cancel to discard.';
  });resetButton.classList.add('editor-reset-content');
  const deleteForm=action('Delete Current Form',()=>{
   if(saving||!row||lifeModel.invalid||activeArc==='1'&&activeForm==='normal')return;
   const arc=activeArc,form=activeForm,a=lifeModel.arcs[arc];
   if(form==='normal'&&a.forms.length){alert('Delete the dependent transformations before deleting this normal form.');return}
   if(!confirm('Delete this form and its pending changes? Original artwork files and shared relationship records are kept. Save to apply.'))return;
   dropSession(arc,form);versionContext?.clearPending?.(arc,form);
   if(form==='normal'){delete lifeModel.arcs[arc];if(lifeModel.defaultArc===arc)lifeModel.defaultArc='1';arcRelationshipHosts.get(arc)?.remove();arcRelationshipHosts.delete(arc);for(const id of embeddedEditors.keys())if(id.startsWith(arc+':'))embeddedEditors.delete(id);chooseVersion('1','normal')}
   else{a.forms=a.forms.filter(f=>f.id!==form);if(a.showcase===form)a.showcase='normal';chooseVersion(arc,'normal')}
   lifeChanged=true;refreshFooter();status.hidden=false;status.textContent='Form removed from draft. Save to apply, or Cancel to discard.';
  });deleteForm.classList.add('profile-delete');
  function refreshFooter(){resetButton.disabled=lifeModel.invalid||activeTab==='misc'||(!row&&['abilities','inventory','relationships'].includes(activeTab));deleteForm.disabled=!row||lifeModel.invalid||activeArc==='1'&&activeForm==='normal'}
  footerMiddle.append(resetButton,deleteForm);bar.append(footerLeft,footerMiddle,footerRight);bar.classList.add('unified-editor-footer');
  imageBar.append(versionBar);f.append(tabs,workspace,status,bar);f.classList.add('unified-editor-form');f.style.cssText='';body.classList.add('unified-editor-body');body.parentElement.classList.add('unified-editor-panel');body.parentElement.parentElement.classList.add('unified-editor-shell');body.append(f);selectTab('core');
  controls.name.addEventListener('invalid',()=>{if(row)chooseVersion('1','normal');selectTab('core')});
  const topStatus=el('p','','notice');topStatus.hidden=true;topStatus.setAttribute('role','status');imageBar.after(topStatus);const statusMirror=new MutationObserver(()=>{topStatus.hidden=status.hidden;topStatus.textContent=status.textContent});statusMirror.observe(status,{attributes:true,attributeFilter:['hidden'],childList:true,characterData:true,subtree:true});
  // Permanent character deletion lives in the profile actions menu.
  let saving=false;let createId=crypto.randomUUID();save.disabled=topSave.disabled=true;void listTags().then(tags=>{if(alive(view,user))picker.populate(tags)}).catch(()=>{if(alive(view,user))picker.fail()}).finally(()=>{if(alive(view,user))save.disabled=topSave.disabled=false});
  refreshVersionBar();if(row&&initialArc!=='1'||row&&initialForm!=='normal')chooseVersion(initialArc,initialForm);
  f.addEventListener('submit',async e=>{
    e.preventDefault();if(saving||!alive(view,user))return;const data={};for(const [key] of fields){const value=controls[key].value.trim();if(key==='name'&&!value){chooseVersion('1','normal');selectTab('core');status.hidden=false;status.textContent='Please enter a name.';controls[key].focus();return}if(!row||value!==String(row[key]??''))data[key]=value||null}
    if(!row){data.createdBy=String(authorized.name||'Creator').trim().slice(0,150)||'Creator';data.createdById=user;}
    if(lifeChanged)data.characterVersions=JSON.stringify(lifeModel);if(gender.changed)data.gender=gender.value;if(pointsEditor.changed||personalityEditor.changed){const p=readProfilePoints(pointsEditor.value());p.personality=readProfilePoints(personalityEditor.value()).personality;data.profilePoints=JSON.stringify(p)}
    if(picker.loaded&&picker.changed)data.tagIds=[...picker.selected];if(picker.loaded&&picker.clearLegacy)data.category=null;
    const externalPending=[...embeddedEditors.values()].some(entry=>entry.externalDirty?.());if(externalPending){selectTab('relationships');status.hidden=false;status.textContent='Save the pending shared record stored on the other character’s row before saving this character.';return}
    const changedEditors=[...embeddedEditors.entries()].filter(([,entry])=>entry.changed());
    for(const [key,entry] of changedEditors){const error=entry.validate?.();if(error){if(key==='versions')openVersions();else if(key.includes(':')){const [prefix,section]=key.split(':');const [arc,form='normal']=prefix.split('/');chooseVersion(arc,form);if(section==='artwork')versionSessions.get(prefix)?.artworkDialog?.showModal();else selectTab(section.startsWith('relationship')?'relationships':section==='fields'?'core':section)}else if(key==='artwork'){if(artworkDialog&&!artworkDialog.open)artworkDialog.showModal()}else selectTab(key.startsWith('relationship')?'relationships':key);status.hidden=false;status.textContent=error;return}}
    if((emotion.changed||changedEditors.length)&&lifeModel.invalid){status.hidden=false;status.textContent='Stored arc data is invalid. No changes were saved.';return}
    saving=true;const locked=[...f.querySelectorAll('input,textarea,select,button')].filter(n=>!n.disabled);locked.forEach(n=>n.disabled=true);save.disabled=topSave.disabled=true;cancel.disabled=topCancel.disabled=true;if(imageButton)imageButton.disabled=true;status.hidden=false;status.textContent='Saving…';
    try{
      if(picker.loaded&&picker.changed){const currentTags=await listTags();if(!alive(view,user))return;const oldIds=new Set(characterTagIds(row));if([...picker.selected].some(id=>!oldIds.has(id)&&!currentTags.some(t=>t.$id===id&&!t.isArchived))){status.textContent='A selected tag was archived or removed. Reopen the editor before assigning it.';return}}
      if(row){
        const latest=await request(profilePath(row.$id));if(!alive(view,user))return;
        if(latest.$updatedAt!==row.$updatedAt){status.textContent='Your friend may have edited this profile. Your draft is retained; reopen before saving to avoid overwriting their work.';return}
        const removalsByTarget=new Map();for(const [,entry] of changedEditors)for(const removal of entry.externalRemovals?.()||[]){if(!removalsByTarget.has(removal.id))removalsByTarget.set(removal.id,[]);removalsByTarget.get(removal.id).push(removal)}
        const externalUpdates=[];
        for(const [id,removals] of removalsByTarget){const other=await request(profilePath(id));if(!alive(view,user))return;if(other.createdById!==user||removals.some(r=>r.target.$updatedAt!==other.$updatedAt)){status.textContent='A connected character changed or belongs to another creator. Reopen before deleting the relationship.';return}
          const otherModel=readCharacterVersions(other);if(otherModel.invalid||!Object.hasOwn(other,'characterVersions'))throw Error('Connected character data cannot be read safely.');
          let changed=false;for(const {arc} of removals){const cfg=relationshipArcOverview(otherModel,arc);if(cfg.entries.some(e=>e.targetId===row.$id)){cfg.entries=cfg.entries.filter(e=>e.targetId!==row.$id);relationshipSaveArcOverview(otherModel,arc,cfg);changed=true}
           if(relationshipPairOwner(row.$id,id)===id&&relationshipArcPairList(otherModel,arc).some(p=>p.targetId===row.$id)){relationshipDeleteArcPair(otherModel,arc,row.$id);changed=true}}
          if(changed){const json=JSON.stringify(otherModel);if(new TextEncoder().encode(json).length>1000000)throw Error('Connected character data exceeds the editor limit.');externalUpdates.push({id,other,json,removals})}}
        if(emotion.changed||lifeChanged||changedEditors.length){
          if(!Object.hasOwn(latest,'characterVersions'))throw Error('Missing characterVersions');
          const model=JSON.parse(JSON.stringify(lifeModel)),uploads=new Map(copiedUploads);
          if(emotion.changed){model.arcs['1']??={enabled:true,normal:null,forms:[],showcase:'normal',lifeStatus:'alive'};model.arcs['1'].emotionSheetId=emotion.pending?emotion.pending.id:emotion.id;if(emotion.pending)uploads.set(emotion.pending.id,emotion.pending)}
          for(const [,entry] of changedEditors)entry.collect(model,uploads);
          const json=JSON.stringify(model);if(new TextEncoder().encode(json).length>1000000){status.textContent='Character version data exceeds the 1 MB editor limit.';return}
          for(const upload of uploads.values()){if(!json.includes(JSON.stringify(upload.id)))continue;await uploadPlotImage(upload.file,upload.id);if(!alive(view,user))return}
          const check=await request(profilePath(row.$id));if(!alive(view,user))return;if(check.$updatedAt!==row.$updatedAt){status.textContent='Profile changed during upload. Your draft is retained; uploaded originals remain in private storage.';return}
          data.characterVersions=json;
        }
        let completedRemovals=0;try{
         for(const update of externalUpdates){const fresh=await request(profilePath(update.id));if(!alive(view,user))return;if(fresh.$updatedAt!==update.other.$updatedAt)throw Error('Connected character changed during save.');const updated=await request(profilePath(update.id),'PATCH',{data:{characterVersions:update.json}});completedRemovals++;for(const removal of update.removals)Object.assign(removal.target,updated);if(!alive(view,user))return}
         if(externalUpdates.length){const fresh=await request(profilePath(row.$id));if(!alive(view,user))return;if(fresh.$updatedAt!==row.$updatedAt)throw Error('Current character changed during relationship deletion.')}
         if(Object.keys(data).length)await request(profilePath(row.$id),'PATCH',{data})
        }catch(error){if(completedRemovals){status.textContent='Some connected-character removals were saved, but this character was not fully saved. Retry Save or reopen to reconcile. '+charsError(error);return}throw error}
        if(alive(view,user))void openCharacter(row.$id,activeArc,activeForm)
      }
      else{if(emotion.changed){lifeModel.arcs['1'].emotionSheetId=emotion.pending?await uploadPlotImage(emotion.pending.file,emotion.pending.id):emotion.id;if(!alive(view,user))return;data.characterVersions=JSON.stringify(lifeModel)}const created=await request(characterPath,'POST',{rowId:createId,data,permissions:[]});if(alive(view,user))void openCharacter(created.$id)}
    }catch(e){if(alive(view,user)){if(!row&&e.status===409){try{const existing=await request(profilePath(createId));if(alive(view,user)&&existing?.$id){void openCharacter(createId);return}}catch{}}status.textContent=e.status===400&&Object.hasOwn(data,'createdBy')?'Appwrite rejected the character data. Make sure the createdBy Varchar (150) and createdById Varchar (36) columns are available and the other fields are valid.':charsError(e)}}
    finally{saving=false;locked.forEach(n=>n.disabled=false);save.disabled=topSave.disabled=false;cancel.disabled=topCancel.disabled=false;if(imageButton)imageButton.disabled=false}
  });
}
