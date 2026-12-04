'use strict';
// Deliberately excludes auth, navigation and production initialization.
// The page CSP prohibits all fetch/XHR connections; every write stays in memory.
(()=>{
 const $=id=>document.getElementById(id),status=$('test-status'),log=$('test-log'),rows=new Map(),files=new Map(),writes=[];
 let serial=0,running=false;
 const clone=value=>JSON.parse(JSON.stringify(value));
 const stamp=()=>new Date(2026,0,1,0,0,++serial).toISOString();
 const sampleTag={$id:'test-mc',name:'MC',color:'#29E8F1',isArchived:false,position:0};
 const error=(message,status)=>Object.assign(Error(message),{status});
 function seed(id,name,age){
  const row={$id:id,$updatedAt:stamp(),$createdAt:stamp(),name,nickname:id==='a-ness'?'Nuisance':'',pronouns:'He/Him',age,gender:'male',description:id==='a-ness'?'Possibly one of the Main Characters':'A reluctant companion.',personality:'Quick-witted and curious.',abilities:'',appearance:'',backstory:'The story begins here.',notes:'',profilePoints:JSON.stringify({appearance:[{label:'Hair color',value:id==='a-ness'?'Purple':'White'}],basic:[{label:'Height',value:'165 cm'}],personality:[{label:'Quirks',value:'Breaks the fourth wall'}]}),portraitId:null,fullBodyId:null,sideViewId:null,backViewId:null,tagIds:id==='a-ness'?['test-mc']:[],category:null,createdBy:'Offline tester',createdById:'test-creator'};
  const inv=newInventory();inv.capacity=5;inv.bag.name="MC’s Backpack";inv.items=[{id:'phone',name:'Phone',description:'An ordinary phone.',stored:true},{id:'notebook',name:'Notebook',description:'A few terrible ideas.',stored:false}];
  const normal=variantData({...row,age:'21 years old',inventory:inv,backstoryBlocks:[{id:'later',title:'A new beginning',text:'The next arc begins.'}]});
  const transformed=variantData({...row,description:'An embodiment of chaos.',appearance:'Glowing eyes.',inventory:inv,abilityEntries:[{id:'chaos',name:'Chaos burst',description:'A new power.'}]});
  const model={defaultArc:'1',arcs:{'1':{enabled:true,normal:null,lifeStatus:'alive',showcase:'normal',inventory:inv,abilityEntries:[{id:'escape',name:'Comic panel escape',description:'Escapes comic panels.',power:3}],backstoryBlocks:[{id:'meeting',title:'First meeting',text:'Two characters meet.'}],forms:id==='a-ness'?[{id:'chaos-form',name:'Chaos Incarnate',symbol:'✦',data:transformed,contentModes:{personality:'inherit',backstory:'inherit'},coreModes:{age:'inherit',pronouns:'inherit',gender:'inherit'}}]:[]},'2':{enabled:true,normal,forms:[],showcase:'normal',lifeStatus:'alive'}},relationshipOverview:{entries:id==='a-ness'?[{targetId:'z-antihero',status:'Rivals',meters:[]},{targetId:'0-rival',status:'Friends'}]:[{targetId:'a-ness',status:'Rivals'}]},relationshipPairs:id==='a-ness'?[{targetId:'z-antihero',dynamic:'An extremely entertaining rivalry.',artwork:[],timeline:[{id:'event-one',title:'First meeting',text:'The chaos begins.'}]}]:id==='0-rival'?[{targetId:'a-ness',dynamic:'An old friendship.',artwork:[],timeline:[]}]:[]};
  row.characterVersions=JSON.stringify(model);return row
 }
 function reset(){rows.clear();files.clear();writes.length=0;serial=0;for(const [id,name,age] of [['a-ness','Ness','20 years old'],['z-antihero','Anti-Hero','22 years old'],['0-rival','Rival','20 years old']])rows.set(id,seed(id,name,age));authorized={$id:'test-creator',name:'Offline tester'};log.textContent='';openEditor()}
 function current(){return rows.get($('test-character').value)}
 function openEditor(arc='1',form='normal'){status.textContent='Editing disposable sample data.';editor(clone(current()),arc,form)}
 // Override production transport, not production editor functions.
 request=async function(path,method='GET',body){
  const pathname=path.split('?')[0];if(pathname===tagPath&&method==='GET')return {rows:[clone(sampleTag)]};
  if(pathname===characterPath&&method==='GET')return {rows:[...rows.values()].map(clone)};
  if(pathname===characterPath&&method==='POST'){const row={...body.data,$id:body.rowId,$updatedAt:stamp(),$createdAt:stamp()};rows.set(row.$id,row);writes.push({method,id:row.$id});return clone(row)}
  if(pathname.startsWith(characterPath+'/')){const id=decodeURIComponent(pathname.slice(characterPath.length+1)),row=rows.get(id);if(!row)throw error('Sample row missing',404);
   if(method==='GET')return clone(row);
   if(method==='PATCH'){Object.assign(row,clone(body.data),{$updatedAt:stamp()});writes.push({method,id,keys:Object.keys(body.data)});status.textContent='Saved locally: '+row.name+' · '+writes.length+' write(s)';return clone(row)}
   if(method==='DELETE'){rows.delete(id);writes.push({method,id});return null}
  }
  if(pathname.startsWith(artworkPath+'/')&&method==='GET'){const id=decodeURIComponent(pathname.slice(artworkPath.length+1));const file=files.get(id);if(file)return {name:file.name,sizeOriginal:file.size,chunksUploaded:1,chunksTotal:1}}
  throw error('Offline fixture blocked request: '+method+' '+pathname,403)
 };
 uploadPlotImage=async(file,id)=>{files.set(id,file);return id};
 artworkRequest=async(path,method='GET',body)=>{
  if(method==='POST'){const id=body.get('fileId'),file=body.get('file');files.set(id,file);return new Response('{}',{status:200})}
  const id=decodeURIComponent(path.slice(artworkPath.length+1).split('/')[0]),file=files.get(id);
  if(!file)throw error('Sample image not available',404);return new Response(file)
 };
 // Profile rendering is real; navigation outside this test surface stays local.
 window.show=()=>openEditor();
 window.addEventListener('hashchange',()=>{if(location.hash==='#characters')openEditor()});
 window.addEventListener('error',e=>{log.textContent+='\nRuntime error: '+e.message});
 window.addEventListener('unhandledrejection',e=>{log.textContent+='\nUnhandled rejection: '+(e.reason?.message||String(e.reason))});
 $('test-edit').onclick=()=>openEditor();$('test-profile').onclick=()=>void openCharacter(current().$id);$('test-reset').onclick=()=>{if(confirm('Reset all disposable sample data?'))reset()};
 $('test-character').onchange=()=>openEditor();
 const wait=async(predicate)=>{for(let i=0;i<60;i++){if(predicate())return;await new Promise(r=>setTimeout(r,25))}throw Error('Timed out waiting for editor')};
 function visible(n){return !!n&&!n.closest('[hidden]')&&!n.closest('dialog:not([open])')}
 function button(label,within=main){return [...within.querySelectorAll('button')].find(n=>n.textContent.trim()===label&&visible(n))}
 function input(n,value){if(!n)throw Error('Input missing');n.value=value;n.dispatchEvent(new Event('input',{bubbles:true}))}
 function choose(n,value){if(!n)throw Error('Select missing');n.value=value;n.dispatchEvent(new Event('change',{bubbles:true}))}
 function findField(label){return [...main.querySelectorAll('label')].find(n=>visible(n)&&n.firstChild?.textContent.trim()===label)?.querySelector('input,textarea')}
 $('test-smoke').onclick=async()=>{
  if(running)return;if(!confirm('Reset sample data and run an automated local browser smoke test?'))return;
  running=true;$('test-smoke').disabled=true;const results=[];
  const check=(name,ok)=>{results.push((ok?'PASS: ':'FAIL: ')+name);log.textContent=results.join('\n');if(!ok)throw Error(name)};
  try{
   $('test-character').value='a-ness';reset();
   await wait(()=>!!button('Save character')&&!button('Save character').disabled);
   check('Seven real editor tabs mounted',main.querySelectorAll('.unified-editor-tab').length===7);
   const desc=findField('Description');input(desc,'Unsaved base description');
   button('Personality').click();button('Core Info').click();
   check('Tab switching retains original draft',findField('Description')?.value==='Unsaved base description');
   const selector=()=>main.querySelector('.unified-version-bar select');
   choose(selector(),'chaos-form');button('Core Info').click();
   check('Transformation selected',selector()?.value==='chaos-form');
   const ageMode=main.querySelector('.unified-version-host:not([hidden]) select[aria-label="age content source"]');
   check('Inherited age control loaded',ageMode?.value==='inherit');
   choose(selector(),'normal');input(findField('Age'),'23 years old');choose(selector(),'chaos-form');
   check('Pending normal age visible in inherited preview',[...main.querySelectorAll('.notice')].some(n=>visible(n)&&n.textContent.includes('Inherited age: 23 years old')));
   button('Arc II').click();input(findField('Age'),'25 years old');button('Arc I').click();
   check('Independent Arc I draft retained',findField('Age')?.value==='23 years old');
   button('Arc II').click();check('Independent Arc II draft retained',findField('Age')?.value==='25 years old');
   button('Arc I').click();button('Abilities').click();check('Embedded abilities mounted',!!button('+ Add ability')||[...main.querySelectorAll('h3')].some(n=>visible(n)&&n.textContent.includes('Abilities')));
   button('Inventory').click();button('Layout & preview')?.click();check('Embedded inventory canvas mounted',!!main.querySelector('.inventory-layout-canvas'));
   button('Relationships').click();check('Relationship workspace mounted',!!main.querySelector('.relationship-arc-editor'));
   button('Relationship Detail Layout').click();await wait(()=>!!main.querySelector('.studio-perspective-body'));
   const measure=()=>{const p=main.querySelector('.studio-perspective-body'),base=p.getBoundingClientRect().top;return ['.studio-detail-preview','.studio-detail-controls','.studio-meter-tools','.studio-toolbar'].map(s=>p.querySelector(s).getBoundingClientRect().top-base)};
   const same=(a,b)=>a.every((n,i)=>Math.abs(n-b[i])<1);
   check('New relationship defaults and sample start without barometers',relationshipPerspective().meters.length===0&&main.querySelectorAll('.studio-perspective-body .studio-meter-row').length===0);
   const before=measure(),baseHeight=main.querySelector('.studio-perspective-body').getBoundingClientRect().height;
   for(let i=0;i<8;i++){button('+ Custom').click();await wait(()=>main.querySelectorAll('.studio-perspective-body .studio-meter-row').length===i+1)}
   check('Adding barometers keeps portrait and upper controls fixed',same(before.slice(0,3),measure().slice(0,3)));
   const meterPanel=main.querySelector('.studio-perspective-scroll');
   check('Barometers expand editor instead of scrolling internally',getComputedStyle(meterPanel).overflowY==='visible'&&main.querySelector('.studio-perspective-body').getBoundingClientRect().height>baseHeight&&meterPanel.scrollHeight<=meterPanel.clientHeight+1);
   const getMeters=()=>[...main.querySelectorAll('.studio-perspective-body .studio-meter-row')];
   input(getMeters()[0].querySelector('input:not([type=color]):not([type=range])'),'First test meter');
   input(getMeters()[1].querySelector('input:not([type=color]):not([type=range])'),'Second test meter');
   const transfer=new DataTransfer();
   getMeters()[0].querySelector('.studio-meter-grip').dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:transfer}));
   getMeters()[1].dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:transfer}));
   check('Drag and drop changes barometer order',getMeters()[0].querySelector('input:not([type=color]):not([type=range])').value==='Second test meter');
   const grip=getMeters()[0].querySelector('.studio-meter-grip');grip.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true,cancelable:true}));
   check('Keyboard reordering changes barometer order',getMeters()[0].querySelector('input:not([type=color]):not([type=range])').value==='First test meter');
   for(let i=8;i>0;i--){button('×',getMeters()[0]).click();await wait(()=>getMeters().length===i-1)}
   check('Removing barometers restores original layout',same(before,measure())&&Math.abs(baseHeight-main.querySelector('.studio-perspective-body').getBoundingClientRect().height)<1);
   if(innerWidth>850){
    button('Shared Content').click();await wait(()=>!!main.querySelector('.studio-shared-slot .studio-timeline-panel'));
    check('Empty Perspective and Shared Content have identical heights',Math.abs(baseHeight-main.querySelector('.studio-shared-slot').getBoundingClientRect().height)<1);
    button('Perspective').click();await wait(()=>!!main.querySelector('.studio-perspective-body'));
    check('Switching detail tabs preserves control positions',same(before,measure()));
   }
   button('Overview Layout').click();await wait(()=>!!main.querySelector('.studio-scene'));
   const scene=main.querySelector('.studio-scene'),list=scene.querySelector('.relationship-overview-list'),stage=scene.querySelector('.relationship-reaction-stage'),sceneHeight=scene.getBoundingClientRect().height,stageHeight=stage.getBoundingClientRect().height;
   const extras=Array.from({length:20},()=>list.querySelector('.relationship-list-row').cloneNode(true));
   for(const extra of extras)list.append(extra);
   check('Overview scrolls relationship list only',list.scrollHeight>list.clientHeight&&getComputedStyle(list).overflowY==='scroll'&&Math.abs(scene.getBoundingClientRect().height-sceneHeight)<1&&Math.abs(stage.getBoundingClientRect().height-stageHeight)<1&&getComputedStyle(scene.closest('.unified-editor-workspace')).overflowY==='visible');
   for(const extra of extras)extra.remove();
   button('Core Info').click();button('Save character').click();
   await wait(()=>rows.get('a-ness').description==='Unsaved base description');
   const saved=rows.get('a-ness'),model=readCharacterVersions(saved);
   check('One character-row update',writes.filter(w=>w.method==='PATCH'&&w.id==='a-ness').length===1);
   check('Both version drafts saved',saved.age==='23 years old'&&model.arcs['2'].normal.age==='25 years old');
   check('Transformation inheritance resolves after saving',resolveCharacterVariant(saved,model,'1','chaos-form').age==='23 years old');
   check('Other sample rows unchanged',writes.every(w=>w.id==='a-ness'));
   openEditor();log.textContent=results.join('\n')+'\nFinished. The editor is open with the saved sample changes.';
  }catch(e){log.textContent=results.join('\n')+'\nStopped: '+e.message;status.textContent='Smoke test stopped. The sample data is safe; inspect the result.'}
  finally{running=false;$('test-smoke').disabled=false}
 };
 reset();
})();
