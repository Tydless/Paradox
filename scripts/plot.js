'use strict';
const plotDefaults=[
 {id:'mainstory',name:'Story',description:'The central storyline',icon:'book',motif:'city'},
 {id:'subplots',name:'Subplots',description:'Individual storylines',icon:'branch',motif:''},
 {id:'worldbuilding',name:'World',description:'Game world, lore and mechanics',icon:'globe',motif:'cosmos'},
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
function plotIcon(key){const span=el('span');span.className='plot-icon';span.setAttribute('aria-hidden','true');span.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(Object.hasOwn(plotIcons,key)?plotIcons[key]:plotIcons.book)+'</svg>';return span}
function plotDecoration(kind){
 const d=el('div',undefined,'plot-decoration '+kind);d.setAttribute('aria-hidden','true');
 if(kind==='city'){
   for(let i=0;i<9;i++){const b=el('i');b.style.cssText='left:'+(i*11)+'%;height:'+([33,61,47,83,65,98,55,75,40][i])+'%;width:10%;bottom:0';d.append(b)}
 }else if(kind==='screens'){
   for(let i=0;i<8;i++){const s=el('i');s.style.cssText='left:'+((i%3)*34)+'%;top:'+(Math.floor(i/3)*33)+'%;transform:rotate('+([-7,4,9][i%3])+'deg)';d.append(s)}
 }else if(kind==='cosmos'){
   const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
   svg.setAttribute('viewBox','0 0 160 76');svg.setAttribute('preserveAspectRatio','xMidYMid slice');svg.setAttribute('shape-rendering','crispEdges');
   const rect=(x,y,w,h,fill,opacity=1)=>{const r=document.createElementNS(ns,'rect');for(const [k,v] of Object.entries({x,y,width:w,height:h,fill,opacity}))r.setAttribute(k,String(v));svg.append(r)};
   const primary='var(--motif-primary,var(--cyan))',secondary='var(--motif-secondary,var(--pink))',base='var(--motif-base,#25263b)';
   const tone=(color,n)=>'color-mix(in srgb,'+color+' '+n+'%,'+base+')';
   // Deterministic pixel stars and a stepped nebula, no uploaded artwork.
   for(let y=0;y<76;y+=4)for(let x=8;x<160;x+=4){
     const n=Math.sin(x*.17+y*.11)+Math.cos(x*.09-y*.19)+Math.sin((x+y)*.25)*.35;
     if(n>1.12)rect(x,y,4,4,tone(secondary,n>1.65?23:12),.65);
   }
   for(let i=0;i<48;i++){const x=(i*47+17)%157,y=(i*29+11)%75;rect(x,y,i%7===0?2:1,1,tone(i%3===0?secondary:primary,65),.3+(i%5)*.12)}
   for(const [x,y,k] of [[92,12,2],[127,29,2],[150,13,1],[72,45,1],[112,6,1],[149,49,1],[55,19,1],[85,65,1]]){
     rect(x-k*2,y,1+k*4,1,primary,.6);rect(x,y-k*2,1,1+k*4,primary,.6);rect(x,y,1,1,'#e3f5ff',.85)
   }
   function planet(cx,cy,r,main,accent){
     for(let yy=-r;yy<=r;yy+=1)for(let xx=-r;xx<=r;xx+=1){
       if(xx*xx+yy*yy>r*r)continue;
       const z=Math.sqrt(Math.max(0,1-(xx*xx+yy*yy)/(r*r)));
       const light=Math.max(0,Math.min(1,(-xx*.4-yy*.65)/r+z*.65));
       const bands=Math.sin(yy*.65+xx*.36+Math.sin(xx*.5)*1.6)+Math.cos(xx*.73-yy*.2)*.55;
       rect(cx+xx,cy+yy,1,1,tone(bands>.25?accent:main,Math.round((.25+light*.64)*100)))
     }
   }
   // Ring behind the large planet, then the foreground half.
   function ring(front){
     for(let x=84;x<162;x++)for(let y=22;y<76;y++){
       const dx=x-132,dy=y-63,u=dx*.79+dy*.61,v=-dx*.61+dy*.79;
       const q=u*u/(43*43)+v*v/(9*9);
       if(q>.65&&q<1.12&&(front?v>=0:v<0))rect(x,y,1,1,tone(q>.89?primary:secondary,q>.89?67:48),.82)
     }
   }
   ring(false);planet(132,63,29,primary,secondary);ring(true);
   planet(124,13,9,secondary,primary);planet(77,71,7,primary,secondary);
   d.append(svg);
 }else if(kind==='stars'){
   for(let i=0;i<13;i++){const s=el('span',i%3===0?'✦':'·');s.style.cssText='left:'+((i*37)%94)+'%;top:'+((i*23)%85)+'%;font-size:'+(i%3===0?20:13)+'px';d.append(s)}
 }return d
}

const plotPath='/tablesdb/6b0d445d000f2de8cecf/tables/6b0d4ee00037d8491381/rows';
const plotSettingsId='plotsettings';
const plotIconNames={book:'Book',branch:'Branches',globe:'Globe',bulb:'Lightbulb',clock:'Clock',archive:'Archive'};
function plotRow(id){return plotPath+'/'+encodeURIComponent(id)}
function plotError(e){return e.status===401||e.status===403?'Access denied. Check your creator label, table and artwork permissions.':e.status===404?'Plot Categories table or row not found. Check the Appwrite setup.':e.status===400?'Appwrite rejected the data. Check the six column keys and types.':e.status===413?'Image exceeds the bucket limit.':e.status===409?'A conflicting change occurred. Refresh and try again.':'Could not complete the request. Check the connection and try again.'}
async function listPlotRows(){
 const rows=[];let cursor='';
 for(;;){
   const p=new URLSearchParams();p.append('queries[]',query('limit',[100]));if(cursor)p.append('queries[]',query('cursorAfter',[cursor]));
   const result=await request(plotPath+'?'+p);
   if(!Array.isArray(result?.rows))throw Error('Invalid Plot response');
   rows.push(...result.rows);if(result.rows.length<100)return rows;
   const next=result.rows.at(-1)?.$id;if(!next||next===cursor)throw Error('Pagination failed');cursor=next;
 }
}
async function loadPlotRows(view,user){
 let rows=await listPlotRows();
 for(const [i,c] of plotDefaults.entries()){
   if(!alive(view,user))return null;
   if(rows.some(r=>r.$id===c.id))continue;
   try{const row=await request(plotPath,'POST',{rowId:c.id,data:{name:c.name,description:c.description,icon:c.icon,position:(i+1)*10,isArchived:false},permissions:[]});rows.push(row)}
   catch(e){if(e.status!==409)throw e;rows.push(await request(plotRow(c.id)))}
 }
 return rows
}
function plotSort(a,b){return (a.position??9999)-(b.position??9999)||String(a.name).localeCompare(String(b.name))||a.$id.localeCompare(b.$id)}
function plotButton(label,fn){return action(label,fn)}
function plotPrivateImage(id,cls){
 const node=el('div',undefined,cls);node.setAttribute('aria-hidden','true');
 if(id&&authorized){portraitNodes.set(node,{id,user:authorized.$id,url:''});portraitObserver.observe(node)}
 return node
}
function plotField(form,label,tag='input'){
 const l=el('label',label);l.className='plot-field';const input=el(tag);l.append(input);form.append(l);return input
}
function plotStatus(text=''){const p=el('p',text,'notice plot-status');p.setAttribute('role','status');return p}
function plotHeader(wrap,back){
 const head=el('header',undefined,'plot-heading');head.append(el('h1','Plot'));
 if(back)head.append(plotButton('← All categories',()=>{if(location.hash==='#plot')show('plot');else location.hash='plot'}));
 wrap.append(head);return head
}
function plotWrap(){return el('section',undefined,'plot-workspace')}
function plotBackground(wrap,settings){
 if(settings?.coverImageId){wrap.classList.add('plot-custom-background');wrap.prepend(plotPrivateImage(settings.coverImageId,'plot-wallpaper'))}
}
function plotCover(card,c){
 if(c.coverImageId)card.append(plotPrivateImage(c.coverImageId,'plot-decoration custom-cover'));
 else{const motif=plotDefaults.find(d=>d.id===c.$id)?.motif;if(motif)card.append(plotDecoration(motif))}
}
function plotImageInput(form,label){
 const input=plotField(form,label);input.type='file';input.accept='.jpg,.jpeg,.png,.webp,.gif';return input
}
function validPlotImage(file){return file&&imageTypes.has(file.type)&&/\.(jpe?g|png|webp|gif)$/i.test(file.name)&&file.size>0&&file.size<=5000000}
/* 12.2c: published/legacy artwork stays readable by authorized creators.
   Private Asset Library uploads deliberately do not use this function. */
function sharedArtworkPermissions(user){
 if(typeof user!=='string'||!/^[a-zA-Z0-9._-]{1,36}$/.test(user))throw Error('Missing artwork owner.');
 return ['read','update','delete'].map(p=>p+'("user:'+user+'")').concat('read("label:paradoxcreator")')
}
async function uploadPlotImage(file,id){
 const user=authorized?.$id,permissions=sharedArtworkPermissions(user);
 if(!authorized?.labels?.includes('paradoxcreator'))throw Error('Creator access required.');
 const data=new FormData();data.append('fileId',id);data.append('file',file,file.name);
 for(const p of permissions)data.append('permissions[]',p);
 let saved;
 try{const response=await artworkRequest(artworkPath,'POST',data);saved=await response.json()}
 catch(e){if(e.status!==409)throw e;saved=await request(filePath(id))}
 if(authorized?.$id!==user)throw Error('Account changed.');
 if(saved?.$id!==id||saved.sizeOriginal!==file.size||saved.name!==file.name||saved.chunksUploaded!==saved.chunksTotal||!Array.isArray(saved.$permissions)||saved.$permissions.length!==permissions.length||!permissions.every(p=>saved.$permissions.includes(p)))throw Error('Artwork upload or shared permissions could not be verified.');
 return id
}
async function checkPlotRow(row){
 const fresh=await request(plotRow(row.$id));if(fresh.$updatedAt!==row.$updatedAt){const e=Error('Changed');e.status=409;throw e}return fresh
}
function plotEditor(row,rows,settings){
 if(!authorized)return;
 const user=authorized.$id,view=++viewVersion,wrap=plotWrap();plotBackground(wrap,settings);plotHeader(wrap,true);
 const panel=el('section',undefined,'panel plot-category-view');panel.append(el('h2',row?'Edit category':'New category'));
 const body=el('div',undefined,'panel-inner'),form=el('form',undefined,'plot-form');body.append(form);panel.append(body);wrap.append(panel);main.replaceChildren(wrap);
 const name=plotField(form,'Name *');name.required=true;name.maxLength=150;name.value=row?.name??'';
 const description=plotField(form,'Description','textarea');description.rows=3;description.maxLength=10000;description.value=row?.description??'';
 const icon=plotField(form,'Icon','select');for(const [key,label] of Object.entries(plotIconNames)){const opt=el('option',label);opt.value=key;icon.append(opt)}icon.value=Object.hasOwn(plotIcons,row?.icon)?row.icon:'book';
 const position=plotField(form,'Display order (smaller numbers appear first)');position.type='number';position.step='1';position.min='0';position.max='1000000';position.required=true;position.value=String(row?.position??Math.min(1000000,Math.max(0,...rows.filter(r=>r.$id!==plotSettingsId).map(r=>r.position??0))+10));
 if(row){const preview=el('div',undefined,'plot-cover-preview');if(row.coverImageId){preview.append(plotPrivateImage(row.coverImageId,'plot-preview-image'));form.append(preview)}}
 const file=plotImageInput(form,'Optional cover image (up to 5 MB)');
 let remove=null;if(row?.coverImageId){const l=el('label',' Remove current custom image','plot-check');remove=el('input');remove.type='checkbox';l.prepend(remove);form.append(l)}
 const hint=el('p','Images are stored privately. Removing or replacing an image keeps the previous file in storage. Default categories return to their original decoration when a custom image is removed.','plot-note');form.append(hint);
 const status=plotStatus();status.hidden=true;form.append(status);
 const bar=flexBar(),save=el('button','Save category','action');save.type='submit';const cancel=plotButton('Cancel',()=>show('plot'));bar.append(save,cancel);form.append(bar);
 const id=row?.$id??crypto.randomUUID();let pending=null,saving=false;
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(saving||!alive(view,user))return;
  const chosen=file.files?.[0],pos=Number(position.value);
  status.hidden=false;if(!name.value.trim()||!Number.isInteger(pos)||pos<0||pos>1000000){status.textContent='Enter a name and a valid display order.';return}
  if(chosen&&!validPlotImage(chosen)){status.textContent='Choose a JPG, PNG, WebP or GIF of at most 5 MB.';return}
  if(chosen&&remove?.checked){status.textContent='Choose either a replacement image or removal, not both.';return}
  saving=true;save.disabled=true;cancel.disabled=true;status.textContent='Saving…';
  const data={name:name.value.trim(),description:description.value.trim()||null,icon:icon.value,position:pos,isArchived:row?.isArchived===true};
  try{
   if(row)await checkPlotRow(row);if(!alive(view,user))return;
   if(chosen){if(!pending||pending.file!==chosen)pending={file:chosen,id:crypto.randomUUID()};data.coverImageId=await uploadPlotImage(chosen,pending.id)}
   else if(remove?.checked)data.coverImageId=null;
   if(!alive(view,user))return;
   if(row){await checkPlotRow(row);if(!alive(view,user))return;await request(plotRow(id),'PATCH',{data})}
   else{try{await request(plotPath,'POST',{rowId:id,data,permissions:[]})}catch(e){if(e.status!==409)throw e;const prior=await request(plotRow(id));if(!Object.entries(data).every(([k,v])=>(prior[k]??null)===(v??null)))throw e}}
   if(alive(view,user))show('plot')
  }catch(e){if(alive(view,user))status.textContent=plotError(e)+(e.status===409?' Your unsaved input is still here.':'')}
  finally{saving=false;save.disabled=false;cancel.disabled=false}
 })
}
function plotBackgroundEditor(settings){
 if(!authorized)return;
 const user=authorized.$id,view=++viewVersion,wrap=plotWrap();plotBackground(wrap,settings);plotHeader(wrap,true);
 const panel=el('section',undefined,'panel plot-category-view');panel.append(el('h2','Plot background'));
 const body=el('div',undefined,'panel-inner'),form=el('form',undefined,'plot-form');panel.append(body);body.append(form);wrap.append(panel);main.replaceChildren(wrap);
 if(settings?.coverImageId){const preview=el('div',undefined,'plot-cover-preview');preview.append(plotPrivateImage(settings.coverImageId,'plot-preview-image'));form.append(preview)}
 const file=plotImageInput(form,'Background image (up to 5 MB)');
 const status=plotStatus();status.hidden=true;const bar=flexBar();let pending=null,saving=false;
 const save=el('button','Save background','action');save.type='submit';const reset=plotButton('Restore default background',()=>void change(true));reset.disabled=!settings?.coverImageId;bar.append(save,reset,plotButton('Cancel',()=>show('plot')));form.append(el('p','The background is shared with your friend. The original uploaded image is kept in private storage.'),status,bar);
 async function change(clear){
  if(saving||!alive(view,user))return;
  const chosen=file.files?.[0];status.hidden=false;
  if(!clear&&!validPlotImage(chosen)){status.textContent='Choose a valid image up to 5 MB.';return}
  saving=true;save.disabled=true;reset.disabled=true;status.textContent='Saving…';
  try{
   if(settings)await checkPlotRow(settings);if(!alive(view,user))return;
   let id=null;if(!clear){if(!pending||pending.file!==chosen)pending={file:chosen,id:crypto.randomUUID()};id=await uploadPlotImage(chosen,pending.id)}
   if(!alive(view,user))return;
   if(settings){await checkPlotRow(settings);if(!alive(view,user))return;await request(plotRow(plotSettingsId),'PATCH',{data:{coverImageId:id}})}
   else{await request(plotPath,'POST',{rowId:plotSettingsId,data:{name:'Plot appearance settings',coverImageId:id,position:0,isArchived:true},permissions:[]})}
   if(alive(view,user))show('plot')
  }catch(e){if(alive(view,user))status.textContent=plotError(e)}
  finally{saving=false;save.disabled=false;reset.disabled=!settings?.coverImageId}
 }
 form.addEventListener('submit',e=>{e.preventDefault();void change(false)})
}
async function togglePlotArchive(row,view,user,status,button){
 if(!alive(view,user)||button.disabled)return;
 button.disabled=true;status.textContent='Saving…';status.hidden=false;
 try{await checkPlotRow(row);if(!alive(view,user))return;await request(plotRow(row.$id),'PATCH',{data:{isArchived:row.isArchived!==true}});if(alive(view,user))show('plot')}
 catch(e){if(alive(view,user))status.textContent=plotError(e)}
 finally{button.disabled=false}
}
async function renderPlotHub(route){
 if(!authorized)return;const view=viewVersion,user=authorized.$id,wrap=plotWrap(),heading=plotHeader(wrap,route.startsWith('plot/')),status=plotStatus('Loading shared categories…');wrap.append(status);const loading=beginPageLoad(view,user,'Loading Plot…');
 try{
  const rows=await loadPlotRows(view,user);if(!rows||!alive(view,user))return;
  const settings=rows.find(r=>r.$id===plotSettingsId);const categories=rows.filter(r=>r.$id!==plotSettingsId).map(r=>({...r,name:r.$id==='mainstory'&&r.name==='Main Story'?'Story':r.$id==='worldbuilding'&&r.name==='Worldbuilding'?'World':r.name})).sort(plotSort);plotBackground(wrap,settings);status.remove();
  const cat=route.startsWith('plot/')?categories.find(c=>c.$id===route.slice(5)):null;
  if(route==='plot/mainstory'){renderStoryLanding(wrap,categories,view,user);return}
  if(route==='plot/mainstory/main'||route==='plot/subplots'){await renderStoryBoard(wrap,route==='plot/subplots'?'subplots':'mainstory',view,user);return}
  if(cat){
   const panel=el('section',undefined,'panel plot-category-view'),title=el('h2');title.append(plotIcon(cat.icon),el('span',cat.name));panel.append(title);
   const body=el('div',undefined,'panel-inner'),bar=flexBar(),state=plotStatus();state.hidden=true;
   bar.append(plotButton('Edit category',()=>plotEditor(cat,categories,settings)));
   const archive=plotButton(cat.isArchived?'Restore category':'Archive category',()=>void togglePlotArchive(cat,view,user,state,archive));bar.append(archive);body.append(bar,state,el('p',cat.description??''),el('p','Plot entries are not connected yet.','notice'));if(cat.$id==='mainstory'){const subplot=categories.find(c=>c.$id==='subplots');if(subplot){const link=el('a',subplot.name,'action');link.href='#plot/subplots';body.append(link)}}panel.append(body);wrap.append(panel);return
  }
  const controls=flexBar();controls.className='plot-toolbar';controls.append(plotButton('Customize background',()=>plotBackgroundEditor(settings)));wrap.append(controls);
  const grid=el('div',undefined,'plot-grid');
  const order=['mainstory','worldbuilding','timeline','ideas','archive'];const overview=categories.filter(r=>!r.isArchived&&r.$id!=='subplots').sort((a,b)=>(order.includes(a.$id)?order.indexOf(a.$id):4)-(order.includes(b.$id)?order.indexOf(b.$id):4)||Number(a.$id==='archive')-Number(b.$id==='archive')||plotSort(a,b));
  for(const c of overview){
   const item=el('div',undefined,'plot-card-wrap'),card=el('a',undefined,'plot-card');card.href='#plot/'+encodeURIComponent(c.$id);item.dataset.plotCategory=c.$id;
   const top=el('div',undefined,'plot-card-title');top.append(plotIcon(c.icon),el('span',c.name));
   const desc=el('div',undefined,'plot-card-body');if(c.$id!=='archive')desc.append(el('strong',c.description??''));const count=el('small',c.$id==='mainstory'?'— entries':'0 entries');desc.append(count);
   if(c.$id==='mainstory')void listStoryEntries().then(rows=>{if(alive(view,user))count.textContent=storyCount(rows.filter(r=>storyGroups.includes(r.categoryId)).length)}).catch(()=>{});
   plotCover(card,c);card.append(top,desc);const edit=plotButton('Edit',()=>plotEditor(c,categories,settings));edit.className='plot-edit';edit.setAttribute('aria-label','Edit '+c.name);item.append(card,edit);grid.append(item)
  }
  wrap.append(grid);
  
  const archived=categories.filter(r=>r.isArchived);
  if(archived.length){const details=el('details',undefined,'plot-archived');details.append(el('summary','Archived categories ('+archived.length+')'));for(const c of archived){const line=el('div',undefined,'plot-archived-row'),link=el('a',c.name);link.href='#plot/'+encodeURIComponent(c.$id);line.append(link,plotButton('Edit',()=>plotEditor(c,categories,settings)));const restore=plotButton('Restore',()=>void togglePlotArchive(c,view,user,status,restore));line.append(restore);details.append(line)}status.hidden=true;wrap.append(details,status)}
  wrap.append(el('p','Categories and appearance are shared. Story plotlines have their own workspace; other categories and discussions are pending.','plot-note'));
 }catch(e){if(alive(view,user)){status.hidden=false;status.textContent=plotError(e);if(!wrap.contains(status))wrap.append(status)}}finally{loading.cancel();if(alive(view,user))loading.finish(wrap)}
}
