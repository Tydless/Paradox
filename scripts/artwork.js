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
