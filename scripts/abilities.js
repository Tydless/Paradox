'use strict';
/* Structured abilities belong to the selected arc/form, like illustrated chapters. */
function readAbilities(value){
 if(value==null)return [];
 if(!Array.isArray(value)||value.some(a=>!a||typeof a.id!=='string'||!a.id||a.id.length>36)||new Set(value.map(a=>a.id)).size!==value.length)throw Error('Invalid ability data');
 const str=v=>typeof v==='string'?v:'';
 return value.map(a=>({id:a.id,name:str(a.name),category:a.category==='distance'?'distance':'melee',power:Number.isInteger(a.power)?Math.min(5,Math.max(1,a.power)):1,description:str(a.description),limitations:str(a.limitations),icon:str(a.icon)||'sparkles',color:typeof a.color==='string'&&/^#[0-9a-f]{6}$/i.test(a.color)?a.color:'#25DDE8',iconId:validEmotionSheetId(a.iconId),imageId:validEmotionSheetId(a.imageId),iconIdAsset:validEmotionSheetId(a.iconIdAsset),imageIdAsset:validEmotionSheetId(a.imageIdAsset)}))
}

/* Phase 7.2: ability cards and visual power/category indicators. */
function abilitySymbol(kind){
 const parts={...{"zap":"<path d=\"M27 3 8 27h15l-2 18 19-25H25Z\" fill=\"currentColor\" stroke=\"none\"/>","sword":"<path d=\"m12 35 25-29 5 1-1 6-25 27M8 28l13 13M5 43l9-10\" stroke-width=\"4\"/>","fire":"<path d=\"M25 3c5 12 15 15 15 26a16 16 0 0 1-32 0c0-8 5-13 9-17-1 8 3 11 5 12 5-6 5-14 3-21Z\" fill=\"currentColor\" stroke=\"none\"/>","ice":"<path d=\"M24 3v42M6 13l36 22M6 35l36-22M17 7l7 7 7-7M17 41l7-7 7 7M7 21l10-2-2-10M33 39l-2-10 10-2M7 27l10 2-2 10M33 9l-2 10 10 2\" stroke-width=\"2.5\"/>","shield":"<path d=\"M24 4 41 11v14c0 10-10 16-17 20C17 41 7 35 7 25V11Z\" stroke-width=\"3\"/><path d=\"m15 24 6 6 12-13\" stroke-width=\"3\"/>","heart":"<path d=\"M24 42 7 25C-7 9 15-1 24 13 33-1 55 9 41 25Z\" fill=\"currentColor\" stroke=\"none\"/>","eye":"<path d=\"M3 24Q24-2 45 24 24 50 3 24Z\" stroke-width=\"3\"/><circle cx=\"24\" cy=\"24\" r=\"8\" fill=\"currentColor\"/>","moon":"<path d=\"M34 4A21 21 0 1 0 44 31 19 19 0 0 1 34 4Z\" fill=\"currentColor\" stroke=\"none\"/>","sun":"<circle cx=\"24\" cy=\"24\" r=\"10\" fill=\"currentColor\"/><path d=\"M24 3v7m0 28v7M3 24h7m28 0h7M9 9l5 5m20 20 5 5M9 39l5-5m20-20 5-5\" stroke-width=\"3\"/>","wind":"<path d=\"M4 14h29c13 0 11-14 2-10M4 24h38M4 34h25c13 0 11 14 2 10\" stroke-width=\"3\"/>","water":"<path d=\"M24 3C18 15 8 23 8 31a16 16 0 0 0 32 0C40 23 30 15 24 3Z\" stroke-width=\"3\"/><path d=\"M15 31q0 8 9 9\" stroke-width=\"3\"/>","skull":"<path d=\"M24 4C3 4 1 29 13 33v10h22V33C47 29 45 4 24 4Z\" stroke-width=\"3\"/><circle cx=\"15\" cy=\"22\" r=\"5\" fill=\"currentColor\"/><circle cx=\"33\" cy=\"22\" r=\"5\" fill=\"currentColor\"/><path d=\"M24 28l-3 5h6ZM19 37v6m10-6v6\" stroke-width=\"2\"/>","portal":"<ellipse cx=\"24\" cy=\"24\" rx=\"14\" ry=\"21\" transform=\"rotate(35 24 24)\" stroke-width=\"3\"/><ellipse cx=\"24\" cy=\"24\" rx=\"7\" ry=\"15\" transform=\"rotate(35 24 24)\" stroke-width=\"2\"/><path d=\"m7 8 5 4m24 24 5 4\" stroke-width=\"3\"/>","music":"<path d=\"M16 35V9l25-5v25M16 15l25-5\" stroke-width=\"3\"/><ellipse cx=\"9\" cy=\"36\" rx=\"7\" ry=\"5\" fill=\"currentColor\"/><ellipse cx=\"34\" cy=\"30\" rx=\"7\" ry=\"5\" fill=\"currentColor\"/>","star":"<path d=\"m24 3 6 14 15 2-11 11 3 15-13-7-13 7 3-15L3 19l15-2Z\" fill=\"currentColor\" stroke=\"none\"/>","target":"<circle cx=\"24\" cy=\"24\" r=\"19\" stroke-width=\"3\"/><circle cx=\"24\" cy=\"24\" r=\"10\" stroke-width=\"3\"/><circle cx=\"24\" cy=\"24\" r=\"3\" fill=\"currentColor\"/>","clock":"<circle cx=\"24\" cy=\"24\" r=\"20\" stroke-width=\"3\"/><path d=\"M24 11v14l11 6\" stroke-width=\"3\"/>","glitch":"<path d=\"M5 8h29v8h9v12H29v12H5V28h10V16H5Z\" stroke-width=\"3\"/><path d=\"M2 21h19m4 13h20M30 3h12M9 45h12\" stroke-width=\"3\"/>"},
  sparkles:'<path d="M24 3c-2 12-9 19-21 21 12 2 19 9 21 21 2-12 9-19 21-21C33 22 26 15 24 3Z" fill="currentColor" stroke="none"/><path d="M39 3v10M34 8h10" stroke-width="2"/>',
  distance:'<path d="M8 5C31 4 44 17 43 40L8 5ZM8 5l4 31 31 4M6 42 43 5M31 5h12v12" fill="none" stroke-width="2.5"/><path d="m6 42 3-10 7 7Z" fill="currentColor"/>',
  melee:'<path d="M8 23v-6a5 5 0 0 1 9-3v-4a5 5 0 0 1 10-1v3a5 5 0 0 1 9 1v3a5 5 0 0 1 8 4v9c0 6-4 10-8 13H16l-8-9-4-10a4 4 0 0 1 7-4l5 8h13l4-5H18a4 4 0 0 1 0-8h8M17 14v7M27 12v8M36 16v8M15 35h23" fill="none" stroke-width="2.5"/>'
 };
 const wrap=el('span',undefined,'ability-symbol');wrap.setAttribute('aria-hidden','true');
 wrap.innerHTML='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" focusable="false">'+(Object.hasOwn(parts,kind)?parts[kind]:parts.sparkles)+'</svg>';return wrap
}
function abilityPowerMeter(power){
 const meter=el('span',undefined,'ability-power-meter');
 meter.setAttribute('role','img');meter.setAttribute('aria-label','Power level '+power+' out of 5');meter.title='Power '+power+'/5';
 const segments=Array.from({length:5},(_,i)=>{const x=i*27;return '<path d="M'+(x+22)+' 3H'+(x+45)+'L'+(x+24)+' 25H'+(x+1)+'Z" stroke="currentColor" stroke-width="2" fill="'+(i<power?'currentColor':'none')+'"/>'}).join('');
 meter.innerHTML='<svg viewBox="0 0 155 28" aria-hidden="true" focusable="false">'+segments+'</svg>';return meter
}
function abilityCategoryBadge(category){
 const label=category==='distance'?'Distance':'Melee',badge=el('span',undefined,'ability-category-badge');
 badge.title=label;badge.setAttribute('role','img');badge.setAttribute('aria-label',label+' attack');badge.append(abilitySymbol(category));return badge
}
function abilityContent(row){
 const abilities=readAbilities(row.abilityEntries),notes=String(row.abilities??'');
 if(!abilities.length&&!notes.trim())return null;
 const content=el('div',undefined,'profile-abilities-content');
 if(notes.trim())content.append(el('p',notes,'profile-ability-notes'));
 for(const a of abilities){
  const entry=el('article',undefined,'profile-ability-basic profile-ability-card');entry.style.setProperty('--ability-accent',a.color);
  const header=el('div',undefined,'ability-card-header'),icon=el('span',undefined,'ability-card-icon'),identity=el('div',undefined,'ability-card-identity');
  icon.append(a.iconId?profileArtworkImage(a.iconId,a.name+' icon',row.moduleArtworkBindings?.[a.iconId]):abilitySymbol(a.icon));identity.append(el('h3',a.name),abilityPowerMeter(a.power));header.append(icon,identity,abilityCategoryBadge(a.category));entry.append(header);
  if(a.description.trim()||a.limitations.trim()||a.imageId){
   const layout=el('div',undefined,'ability-card-body'+(a.imageId?' with-illustration':'')),copy=el('div',undefined,'ability-card-copy');
   for(const [label,value] of [['Description:',a.description],['Limitations:',a.limitations]])if(value.trim()){const p=el('p');p.append(el('strong',label),document.createTextNode(' '+value));copy.append(p)}
   layout.append(copy);if(a.imageId){const image=el('button',undefined,'profile-artwork-tile ability-move-art');image.type='button';image.setAttribute('aria-label','View '+a.name+' illustration');image.append(profileArtworkImage(a.imageId,a.name,row.moduleArtworkBindings?.[a.imageId]));image.addEventListener('click',()=>openProfileArtworkLightbox(a.imageId,a.name,image,row.moduleArtworkBindings?.[a.imageId]));layout.append(image)}entry.append(layout)
  }
  content.append(entry)
 }
 return content
}
function editAbilities(row,arc='1',form='normal',embedded=null){
 if(!authorized)return;
 const user=authorized.$id,view=embedded?embedded.view:++viewVersion,body=embedded?embedded.host:characterShell('Edit abilities'),model=readCharacterVersions(row),a=model.arcs[arc],base=arc==='1'&&form==='normal',target=base?a:form==='normal'?a?.normal:a?.forms.find(f=>f.id===form)?.data;
 const back=()=>void openCharacter(row.$id,arc,form);
 if(model.invalid||!target||!a?.enabled){body.append(el('p','Stored version data cannot be edited safely.'),action('Back to profile',back));return}
 let entries=readAbilities(target.abilityEntries),notes=String((base?row.abilities:target.abilities)??''),dirty=false,busy=false,artContext={loading:true},artToken=0;
 const pending=new Map(),list=el('div',undefined,'ability-editor-list'+(embedded?' editor-ability-grid':'')),status=el('p','','notice'),top=flexBar(),bottom=flexBar();
 status.hidden=true;status.setAttribute('role','status');
 const report=t=>{status.hidden=false;status.textContent=t};
 const mark=()=>{dirty=true;status.hidden=true};
 const leave=()=>{if(!busy&&(!dirty||confirm('Discard unsaved ability changes?')))back()};
 if(!embedded)for(const bar of [top,bottom])bar.append(action('Save',()=>void persist()),action('Cancel',leave));
 body.append(el('h3',(row.name||'Character')+' · '+(characterArcs.find(([id])=>id===arc)?.[1]||'Arc')+' · '+(form==='normal'?'Normal form':a.forms.find(f=>f.id===form)?.name||'Form')),top,status);
 const intro=el('textarea');intro.rows=4;intro.maxLength=10000;intro.value=notes;intro.addEventListener('input',()=>{notes=intro.value;mark()});
 const add=action('+ Add ability',()=>{if(busy)return;entries.push(readAbilities([{id:crypto.randomUUID()}])[0]);mark();draw();list.lastElementChild?.querySelector('input')?.focus()});
 if(!embedded)body.append(workspaceField('General ability notes (optional)',intro));
 body.append(el('p','Add individual abilities for this arc and form. Customize the icon, accent color, category, power level and optional move illustration for each ability.'),add,list,bottom);

 function draftImage(file,label){const frame=el('div',undefined,'profile-gallery-image'),img=el('img');img.alt=label;const url=URL.createObjectURL(file),release=()=>URL.revokeObjectURL(url);img.addEventListener('load',release,{once:true});img.addEventListener('error',release,{once:true});img.src=url;frame.append(img);return frame}
 function imagePreview(entry,key,label){if(artContext?.loading)return el('span','','ability-art-loading');if(artContext?.linked){const r=moduleArtworkResolve(artContext,entry,key,'Ability artwork');return r.id?profileArtworkImage(r.id,label,r.binding):null}const draft=pending.get(entry.id+'/'+key);return draft?draftImage(draft.file,label):entry[key]?profileArtworkImage(entry[key],label):null}
 function imageEditor(entry,key,label){
  const wrap=el('fieldset',undefined,'profile-points-fieldset ability-image-editor');wrap.append(el('legend',label));
  const preview=imagePreview(entry,key,label);if(preview){preview.classList.add('ability-upload-preview');wrap.append(preview)}
  if(artContext?.loading)return wrap;
  if(artContext?.linked){wrap.append(workspaceField('Library image',moduleArtworkSelect(artContext,entry,key,'Ability artwork',()=>{pending.delete(entry.id+'/'+key);mark();draw()})));return wrap}
  const input=el('input');input.type='file';input.accept='.png,.jpg,.jpeg,.webp,.gif';input.addEventListener('change',()=>{const file=input.files?.[0];if(!file)return;if(!validPlotImage(file)){report('Choose a supported image up to 5 MB.');input.value='';return}pending.set(entry.id+'/'+key,{file,id:crypto.randomUUID()});mark();draw()});
  wrap.append(workspaceField(preview?'Replace image':'Choose image',input));
  if(preview){const remove=action('Remove image',()=>{if(busy)return;pending.delete(entry.id+'/'+key);entry[key]=null;mark();draw()});remove.classList.add('profile-delete');wrap.append(remove)}
  return wrap
 }
 function draw(){
  list.replaceChildren();if(!entries.length)list.append(el('p','No individual abilities yet.'));
  entries.forEach((entry,index)=>{
   const card=el('section',undefined,'ability-editor-card'),bar=flexBar();
   const name=el('input');name.maxLength=150;name.value=entry.name;name.placeholder='Ability name';name.addEventListener('input',()=>{entry.name=name.value;mark()});
   const category=el('select');for(const [v,label] of [['melee','Melee'],['distance','Distance']]){const opt=el('option',label);opt.value=v;category.append(opt)}category.value=entry.category;category.addEventListener('change',()=>{entry.category=category.value;mark()});
   const power=el('select');for(let i=1;i<=5;i++){const opt=el('option',i+' / 5');opt.value=String(i);power.append(opt)}power.value=String(entry.power);power.addEventListener('change',()=>{entry.power=Number(power.value);mark()});
   function area(key){const input=el('textarea');input.rows=4;input.maxLength=10000;input.value=entry[key];input.addEventListener('input',()=>{entry[key]=input.value;mark()});return input}
   function move(delta){if(busy)return;const next=index+delta;if(next<0||next>=entries.length)return;[entries[index],entries[next]]=[entries[next],entries[index]];mark();draw()}
   const up=action('↑',()=>move(-1)),down=action('↓',()=>move(1)),duplicate=action('Duplicate',()=>{if(busy)return;const copy=readAbilities([{...entry,id:crypto.randomUUID(),name:entry.name?entry.name.slice(0,143)+' (copy)':''}])[0];for(const key of ['iconId','imageId']){const draft=pending.get(entry.id+'/'+key);if(draft)pending.set(copy.id+'/'+key,draft)}entries.splice(index+1,0,copy);mark();draw()}),remove=action('Delete',()=>{if(busy||!confirm('Delete this ability from this version?'))return;for(const key of ['iconId','imageId'])pending.delete(entry.id+'/'+key);entries.splice(index,1);mark();draw()});
   up.disabled=index===0;down.disabled=index===entries.length-1;up.setAttribute('aria-label','Move ability up');down.setAttribute('aria-label','Move ability down');remove.classList.add('profile-delete');bar.append(up,down,duplicate,remove);
   const options=el('div',undefined,'ability-editor-options');options.append(workspaceField('Category',category),workspaceField('Power level',power));
   const indicators=el('div',undefined,'ability-editor-indicators');indicators.style.setProperty('--ability-accent',entry.color);indicators.setAttribute('aria-live','polite');
   function paintIndicators(){indicators.style.setProperty('--ability-accent',entry.color);const icon=el('span',undefined,'ability-card-icon');icon.append(imagePreview(entry,'iconId','Ability icon')||abilitySymbol(entry.icon));indicators.replaceChildren(icon,abilityPowerMeter(entry.power),abilityCategoryBadge(entry.category));palette.style.setProperty('--ability-accent',entry.color);for(const b of palette.querySelectorAll('button')){const active=b.dataset.icon===entry.icon&&!imagePreview(entry,'iconId','Ability icon');b.setAttribute('aria-pressed',String(active));b.classList.toggle('selected',active)}}category.addEventListener('change',paintIndicators);power.addEventListener('change',paintIndicators);
   const palette=el('div',undefined,'ability-icon-picker');palette.setAttribute('role','group');palette.setAttribute('aria-label','Ability icon');
   for(const kind of ["sparkles","zap","sword","fire","ice","shield","heart","eye","moon","sun","wind","water","skull","portal","music","star","target","clock","glitch","melee","distance"]){const b=action('',()=>{entry.icon=kind;entry.iconId=null;entry.iconIdAsset=null;pending.delete(entry.id+'/iconId');mark();draw()});b.className='ability-icon-choice';b.dataset.icon=kind;b.title=kind[0].toUpperCase()+kind.slice(1);b.setAttribute('aria-label',b.title);b.append(abilitySymbol(kind));palette.append(b)}
   const color=el('input');color.type='color';color.value=entry.color;const hex=el('span',entry.color,'ability-color-value');color.addEventListener('input',()=>{entry.color=color.value;hex.textContent=entry.color;mark();paintIndicators()});
   const colors=el('div',undefined,'ability-color-picker');colors.append(workspaceField('Accent color',color),hex);for(const value of ['#25DDE8','#FF35D5','#A886FF','#55E58C','#FFB547','#FF6767','#E5E5EF']){const b=action('',()=>{entry.color=value;color.value=value;hex.textContent=value;mark();paintIndicators()});b.className='ability-color-swatch';b.style.backgroundColor=value;b.title=value;b.setAttribute('aria-label','Accent '+value);colors.append(b)}
   paintIndicators();
   card.append(el('h3','Ability '+(index+1)),bar,workspaceField('Ability name',name),options,colors,el('h3','Ability icon'),palette,imageEditor(entry,'iconId','Custom icon (optional)'),indicators,workspaceField('Description',area('description')),workspaceField('Limitations / costs',area('limitations')),imageEditor(entry,'imageId','Move illustration (optional)'));list.append(card)
  })
 }
 if(embedded)embedded.register({refreshArtwork,changed:()=>dirty,reset(){entries=[];pending.clear();mark();draw()},validate(){const missing=entries.findIndex(e=>!e.name.trim());return missing>=0?'Please enter a name for ability '+(missing+1)+'.':''},collect(model,uploads){const target=inventoryVersionTarget(model,arc,form);if(!target)return;target.abilityEntries=readAbilities(entries.map(e=>({...e,name:e.name.trim(),description:e.description.trim(),limitations:e.limitations.trim()})));for(const entry of target.abilityEntries)for(const key of ['iconId','imageId']){const item=pending.get(entry.id+'/'+key);if(item){entry[key]=item.id;uploads.set(item.id,item)}}}});
 async function persist(){
  if(busy||!alive(view,user))return;if(!dirty){back();return}
  const missing=entries.findIndex(e=>!e.name.trim());if(missing>=0){report('Please enter a name for ability '+(missing+1)+'.');list.children[missing]?.querySelector('input')?.focus();return}
  busy=true;const enabled=[...body.querySelectorAll('button,input,textarea,select')].filter(n=>!n.disabled);enabled.forEach(n=>n.disabled=true);report('Saving abilities…');
  try{
   const fresh=await request(profilePath(row.$id));if(!alive(view,user))return;
   if(fresh.$updatedAt!==row.$updatedAt){report('This profile changed elsewhere. Your draft is retained; reopen before saving to avoid overwriting changes.');return}
   if(!Object.hasOwn(fresh,'characterVersions')){report('The characterVersions column is missing.');return}
   target.abilityEntries=readAbilities(entries.map(e=>({...e,name:e.name.trim(),description:e.description.trim(),limitations:e.limitations.trim()})));for(const entry of target.abilityEntries)for(const key of ['iconId','imageId']){const item=pending.get(entry.id+'/'+key);if(item)entry[key]=item.id}
   if(!base)target.abilities=notes.trim()||null;
   const json=JSON.stringify(model);if(new TextEncoder().encode(json).length>1000000){report('Character version data exceeds the 1 MB editor limit.');return}
   const uploads=new Map([...pending.values()].map(item=>[item.id,item]));for(const item of uploads.values()){await uploadPlotImage(item.file,item.id);if(!alive(view,user))return}const latest=await request(profilePath(row.$id));if(!alive(view,user))return;if(latest.$updatedAt!==row.$updatedAt){report('Profile changed during upload. Your draft is retained.');return}
   const data={characterVersions:json};if(base&&notes!==String(row.abilities??''))data.abilities=notes.trim()||null;
   await request(profilePath(row.$id),'PATCH',{data});if(alive(view,user)){dirty=false;back()}
  }catch(e){if(alive(view,user))report(e.status===400?workspaceError(e):charsError(e))}
  finally{busy=false;enabled.forEach(n=>n.disabled=false)}
 }
 draw();void refreshArtwork();
 async function refreshArtwork(){const token=++artToken,source=await characterArtworkSource(user);if(token!==artToken||!alive(view,user))return;artContext=moduleArtworkContext(row,arc,form,source);draw()}
}


