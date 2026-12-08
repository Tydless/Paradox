'use strict';
function readProfileArtwork(value){
 if(value==null)return [];
 if(!Array.isArray(value)||value.some(x=>!x||typeof x.id!=='string'||!x.id||x.id.length>36||typeof x.fileId!=='string'||!x.fileId||x.fileId.length>36))throw Error('Invalid profile artwork data');
 if(new Set(value.map(x=>x.id)).size!==value.length)throw Error('Duplicate artwork IDs');
 return value.map(x=>({id:x.id,fileId:x.fileId,title:typeof x.title==='string'?x.title:''}))
}

/* Private, original-size artwork, shared by profile gallery and future illustrated sections. */
function profileArtworkImage(fileId,title='Artwork',privateBinding=null){
 const frame=el('div',undefined,'profile-gallery-image');frame.append(el('span','Loading artwork…','profile-gallery-loading'));
 if(fileId&&authorized){portraitNodes.set(frame,{id:fileId,user:authorized.$id,url:'',artTitle:title,privateBinding});portraitObserver.observe(frame)}
 return frame
}
function openProfileArtworkLightbox(fileId,title,trigger,privateBinding=null){
 if(!authorized||!fileId||main.querySelector('.profile-art-lightbox'))return;
 const modal=el('dialog',undefined,'profile-art-lightbox');modal.setAttribute('aria-label',title||'Artwork preview');
 const close=action('×',()=>modal.close());close.className='profile-art-close';close.setAttribute('aria-label','Close artwork');
 const frame=profileArtworkImage(fileId,title,privateBinding);modal.append(close,frame);
 if(title)modal.append(el('p',title,'profile-art-caption'));
 modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
 modal.addEventListener('close',()=>{modal.remove();if(trigger?.isConnected)trigger.focus()},{once:true});
 main.append(modal);modal.showModal();close.focus()
}
function profileArtworkGallery(row){
 const items=Array.isArray(row.privateGallery)?row.privateGallery:readProfileArtwork(row.profileArtwork);if(!items.length)return null;
 const gallery=el('section',undefined,'profile-artwork-gallery'),heading=el('h2','Artwork'),grid=el('div',undefined,'profile-artwork-grid');
 for(const item of items){const button=el('button',undefined,'profile-artwork-tile');button.type='button';button.setAttribute('aria-label','View '+(item.title||'artwork'));button.append(profileArtworkImage(item.fileId,item.title||'Character artwork',item.privateBinding));if(item.title)button.append(el('span',item.title,'profile-art-caption'));button.addEventListener('click',()=>openProfileArtworkLightbox(item.fileId,item.title,button,item.privateBinding));grid.append(button)}
 gallery.append(heading,grid);return gallery
}
function editProfileArtwork(row,arc='1',form='normal',embedded=null){
 if(!authorized)return;const user=authorized.$id,view=embedded?embedded.view:++viewVersion,body=embedded?embedded.host:characterShell('Edit artwork'),model=readCharacterVersions(row);
 const a=model.arcs[arc],target=arc==='1'&&form==='normal'?a:form==='normal'?a?.normal:a?.forms.find(x=>x.id===form)?.data;
 const back=()=>void openCharacter(row.$id,arc,form);
 if(model.invalid||!target||!a?.enabled){body.append(el('p','Artwork cannot be edited for this version. Existing data has not been changed.'),action('Back to profile',back));return}
 let items=readProfileArtwork(target.profileArtwork),busy=false,dirty=false;
 const pending=new Map(),list=el('div',undefined,'profile-art-edit-list'),status=el('p','','notice');status.hidden=true;status.setAttribute('role','status');
 const report=t=>{status.hidden=false;status.textContent=t};
 const label=characterArcs.find(([id])=>id===arc)?.[1]||'Arc';
 const formName=form==='normal'?'Normal form':a.forms.find(x=>x.id===form)?.name||'Form';
 body.append(el('h3',(row.name||'Character')+' · '+label+' · '+formName));
 const top=flexBar(),bottom=flexBar(),file=el('input');file.type='file';file.multiple=true;file.accept='.jpg,.jpeg,.png,.webp,.gif';file.setAttribute('aria-label','Add artwork images');
 const choose=el('label','Add artwork','profile-art-upload-label');choose.append(file);
 function leave(){if(!busy&&(!dirty||confirm('Discard unsaved artwork changes?')))back()}
 if(!embedded)for(const bar of [top,bottom])bar.append(action('Save',()=>void persist()),action('Cancel',leave));
 body.append(top,choose,el('p','JPG, PNG, WebP or GIF · Up to 5 MB per file. Original images are preserved.'),status,list,bottom);
 function redraw(){
  list.replaceChildren();if(!items.length)list.append(el('p','No additional artwork yet.'));
  items.forEach((item,index)=>{
   const card=el('div',undefined,'profile-art-edit-card'),preview=el('div',undefined,'profile-art-edit-preview'),controls=el('div',undefined,'profile-art-edit-controls');
   const draft=pending.get(item.id);
   if(draft){const img=el('img');img.alt='Selected artwork';img.src=URL.createObjectURL(draft.file);const url=img.src;const clean=()=>URL.revokeObjectURL(url);img.addEventListener('load',clean,{once:true});img.addEventListener('error',clean,{once:true});preview.append(img)}
   else {const button=el('button',undefined,'profile-artwork-tile');button.type='button';button.setAttribute('aria-label','Preview artwork');button.append(profileArtworkImage(item.fileId,item.title));button.addEventListener('click',()=>openProfileArtworkLightbox(item.fileId,item.title,button));preview.append(button)}
   const title=el('input');title.maxLength=150;title.value=item.title;title.placeholder='Optional caption';title.setAttribute('aria-label','Artwork caption');title.addEventListener('input',()=>{item.title=title.value;dirty=true});
   const buttons=flexBar(),up=action('↑',()=>move(index,-1)),down=action('↓',()=>move(index,1)),remove=action('Remove',()=>{if(!confirm('Remove this artwork from this version? The original file will not be deleted.'))return;items.splice(index,1);pending.delete(item.id);dirty=true;redraw()});
   up.disabled=index===0;down.disabled=index===items.length-1;up.setAttribute('aria-label','Move artwork up');down.setAttribute('aria-label','Move artwork down');remove.classList.add('profile-delete');
   const replace=el('input');replace.type='file';replace.accept=file.accept;replace.setAttribute('aria-label','Replace artwork');replace.addEventListener('change',()=>{const selected=replace.files?.[0];if(!selected)return;if(!validPlotImage(selected)){report('Choose a supported image up to 5 MB.');replace.value='';return}pending.set(item.id,{file:selected,id:crypto.randomUUID()});dirty=true;redraw()});
   buttons.append(up,down,remove);controls.append(title,workspaceField('Replace image',replace),buttons);card.append(preview,controls);list.append(card)
  })
 }
 function move(index,delta){const next=index+delta;if(next<0||next>=items.length)return;[items[index],items[next]]=[items[next],items[index]];dirty=true;redraw()}
 file.addEventListener('change',()=>{let rejected=0;for(const image of file.files||[]){if(!validPlotImage(image)){rejected++;continue}const id=crypto.randomUUID(),fileId=crypto.randomUUID();items.push({id,fileId,title:''});pending.set(id,{file:image,id:fileId});dirty=true}file.value='';redraw();if(rejected)report('Some files were skipped. Use supported images up to 5 MB.');else status.hidden=true});
 if(embedded)embedded.register({changed:()=>dirty,collect(model,uploads){const draft=readProfileArtwork(items);for(const item of draft){const upload=pending.get(item.id);if(upload){item.fileId=upload.id;uploads.set(upload.id,upload)}}const destination=inventoryVersionTarget(model,arc,form);if(destination)destination.profileArtwork=draft}});
 async function persist(){
  if(busy||!alive(view,user))return;if(!dirty){back();return}
  busy=true;const enabled=[...body.querySelectorAll('button,input')].filter(n=>!n.disabled);enabled.forEach(n=>n.disabled=true);report('Saving artwork…');
  try{
   const fresh=await request(profilePath(row.$id));if(!alive(view,user))return;
   if(fresh.$updatedAt!==row.$updatedAt){report('This profile changed elsewhere. Reopen it before saving to avoid overwriting changes.');return}
   if(!Object.hasOwn(fresh,'characterVersions')){report('The characterVersions column is missing.');return}
   for(const item of items){const upload=pending.get(item.id);if(upload){item.fileId=await uploadPlotImage(upload.file,upload.id);if(!alive(view,user))return}}
   target.profileArtwork=readProfileArtwork(items);const json=JSON.stringify(model);
   if(new TextEncoder().encode(json).length>1000000){report('Character version data exceeds the 1 MB editor limit.');return}
   const latest=await request(profilePath(row.$id));if(!alive(view,user))return;
   if(latest.$updatedAt!==row.$updatedAt){report('Profile changed during upload. Your draft is retained here; uploaded originals remain in private storage.');return}
   await request(profilePath(row.$id),'PATCH',{data:{characterVersions:json}});if(alive(view,user)){dirty=false;back()}
  }catch(e){if(alive(view,user))report(e.status===400?workspaceError(e):charsError(e))}
  finally{busy=false;enabled.forEach(n=>n.disabled=false)}
 }
 redraw()
}


