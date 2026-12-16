'use strict';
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
 actions.append(action('My Asset Library',()=>{location.hash='profile/folders'}));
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
   const matches=rows.filter(row=>id?creatorCreditId(row)===id:!creatorCreditId(row)&&creatorCreditName(row)===name),artSource=await characterArtworkSource(user);if(!alive(view,user))return;
   loading.remove();const grid=el('div',undefined,'creator-character-list');
   for(const row of matches){const link=el('a',undefined,'creator-character-link');link.href='#characters/profile/'+encodeURIComponent(row.$id);const versions=readCharacterVersions(row),arc=versions.defaultArc,form=versions.arcs[arc]?.showcase||'normal',display=characterArtworkDisplay(resolveCharacterVariant(row,versions,arc,form),arc,form,artSource);link.append(portraitImage(display,'home'),el('span',row.name||'Unnamed'));grid.append(link)}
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
