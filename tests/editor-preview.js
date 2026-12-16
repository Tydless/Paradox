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
 function reset(stress=false){rows.clear();files.clear();writes.length=0;serial=0;for(const [id,name,age] of [['a-ness','Ness','20 years old'],['z-antihero','Anti-Hero','22 years old'],['0-rival','Rival','20 years old']])rows.set(id,seed(id,name,age));
  if(stress){const ness=rows.get('a-ness'),model=JSON.parse(ness.characterVersions);for(let i=1;i<=12;i++){const id='test-rel-'+String(i).padStart(2,'0'),sample=seed(id,'Test Relationship '+i,'20 years old'),sampleModel=JSON.parse(sample.characterVersions);sampleModel.relationshipOverview={entries:[]};sampleModel.relationshipPairs=[];sample.characterVersions=JSON.stringify(sampleModel);rows.set(id,sample);model.relationshipOverview.entries.push({targetId:id,status:['Friends','Rivals','Acquaintances'][((i-1)%3)],meters:[]})}ness.characterVersions=JSON.stringify(model)}
  authorized={$id:'test-creator',name:'Offline tester',labels:['paradoxcreator']};log.textContent='';openEditor()}
 function current(){return rows.get($('test-character').value)}
 function openEditor(arc='1',form='normal'){status.textContent='Editing disposable sample data.';editor(clone(current()),arc,form)}
 // Override production transport, not production editor functions.
 request=async function(path,method='GET',body){
  const pathname=path.split('?')[0];if(pathname.endsWith('/asset_folders/rows/test-creator')&&method==='GET')return {$id:'test-creator',$updatedAt:'fixture',folders:'[]',assets:'[]',$permissions:['read("user:test-creator")','update("user:test-creator")','delete("user:test-creator")']};
  if(pathname.endsWith('/asset_publications/rows')&&method==='GET')return {rows:[]};
  if(pathname===tagPath&&method==='GET')return {rows:[clone(sampleTag)]};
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
 $('test-relationships').onclick=async()=>{if(running||!confirm('Reset disposable sample data and load 12 test relationships?'))return;$('test-character').value='a-ness';reset(true);try{await wait(()=>!!button('Relationships'));button('Relationships').click();await wait(()=>!!main.querySelector('.studio-scene'));status.textContent='Relationship stress test: 12 temporary connections. Reset or refresh removes them.'}catch(e){status.textContent=e.message}};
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
   $('test-character').value='a-ness';reset(true);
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
   const statusControl=()=>main.querySelector('.studio-status-control'),statusButton=()=>statusControl().querySelector('[aria-label="Relationship type"]'),customStatus=()=>statusControl().querySelector('[aria-label="Custom relationship type"]'),customStatusColor=()=>statusControl().querySelector('[aria-label="Custom relationship type color"]'),selectType=label=>{statusButton().click();button(label,main.querySelector('.studio-colored-options[aria-label="Relationship type"]')).click()};
   const originalType=statusButton().value;
   check('Fixed type hides custom text and color controls',customStatus().hidden&&customStatusColor().hidden);
   selectType('Custom…');check('Custom uses inline text and color in existing row',!customStatus().hidden&&!customStatusColor().hidden&&customStatus().parentElement===statusButton().parentElement&&main.querySelector('.studio-detail-controls').children.length===2);
   check('Empty custom type displays Not specified',main.querySelector('.studio-detail-preview .relationship-direction.forward span').textContent==='Not specified');
   input(customStatus(),'Madly in Love');input(customStatusColor(),'#b245dc');
   const customArrow=()=>main.querySelector('.studio-detail-preview .relationship-direction.forward');
   check('Custom label and color update arrow live',customArrow().querySelector('span').textContent==='Madly in Love'&&customArrow().style.color==='rgb(178, 69, 220)');
   selectType('Friends');check('Preset hides color and uses fixed label',customStatus().hidden&&customStatusColor().hidden&&customArrow().querySelector('span').textContent==='Friends');
   selectType('Custom…');check('Custom text and color restored after preset',customStatus().value==='Madly in Love'&&customStatusColor().value==='#b245dc');
   input(customStatus(),'   ');check('Whitespace custom label becomes Not specified',customArrow().querySelector('span').textContent==='Not specified');
   input(customStatus(),'Madly in Love');selectType(originalType||'Not specified');
   const migrated=relationshipStatusState({status:'Old custom label'});check('Legacy custom labels migrate without losing text',migrated.statusMode==='custom'&&migrated.customStatus==='Old custom label');
   const roundTrip=relationshipStatusState(JSON.parse(JSON.stringify({status:'Friends',statusMode:'preset',customStatus:'Madly in Love',customStatusColor:'#b245dc'})));check('Custom label and color persist with preset active',roundTrip.status==='Friends'&&roundTrip.customStatus==='Madly in Love'&&roundTrip.customStatusColor==='#b245dc');
   check('Switching custom status does not add a control row',same(before,measure()));
   button('+ Standard').click();const menu=main.querySelector('.studio-standard-meter-options');check('Standard barometer button opens direct choices without nested select',!!menu&&!menu.querySelector('select')&&!!button('Attraction',menu));
   button('Attraction',menu).click();await wait(()=>main.querySelectorAll('.studio-meter-row').length===1);check('Selecting standard barometer adds it immediately and closes menu',!main.querySelector('.studio-standard-meter-options')&&main.querySelector('.studio-meter-row strong')?.textContent==='Attraction');
   button('+ Standard').click();check('Already selected standard barometer is excluded',!button('Attraction',main.querySelector('.studio-standard-meter-options')));button('Trust',main.querySelector('.studio-standard-meter-options')).click();await wait(()=>main.querySelectorAll('.studio-meter-row').length===2);
   button('+ Custom').click();await wait(()=>main.querySelectorAll('.studio-meter-row').length===3);
   const customRow=main.querySelectorAll('.studio-meter-row')[2],customName=customRow.querySelector('input:not([type=color]):not([type=range])'),customColor=customRow.querySelector('input[type=color]'),customRange=customRow.querySelector('input[type=range]');
   if(innerWidth>680){const standardRange=main.querySelector('.studio-meter-row input[type=range]').getBoundingClientRect(),customBounds=customRange.getBoundingClientRect();check('Standard and custom tracks align',Math.abs(standardRange.left-customBounds.left)<1&&Math.abs(standardRange.width-customBounds.width)<1)}
   input(customColor,'#123456');input(customName,' attraction ');check('Duplicate preset name allowed and color picker matches locked bar',main.querySelectorAll('.studio-meter-row').length===3&&customColor.disabled&&customColor.value==='#ed248c'&&customRange.style.getPropertyValue('--meter-fill')==='#ed248c');
   input(customName,'Unique custom');check('Renaming back restores custom color and unlocks picker',!customColor.disabled&&customColor.value==='#123456'&&customRange.style.getPropertyValue('--meter-fill')==='#123456');
   input(customName,'Attraction');check('Preset color lock reapplies immediately',customColor.disabled&&customColor.value==='#ed248c');
   for(let i=3;i>0;i--){button('×',main.querySelector('.studio-meter-row')).click();await wait(()=>main.querySelectorAll('.studio-meter-row').length===i-1)}
   button('Edit Portrait').click();let portraitPanel=main.querySelector('.studio-portrait-settings');const portraitMode=portraitPanel.querySelector('[aria-label="Portrait mode"]'),frameMode=portraitPanel.querySelector('[aria-label="Frame mode"]');choose(portraitMode,'custom');choose(frameMode,'custom');
   const portraitRemove=portraitPanel.querySelector('[aria-label="Remove custom portrait"]'),frameRemove=portraitPanel.querySelector('[aria-label="Remove custom frame"]');check('Portrait and frame use inline remove icons',portraitRemove.textContent==='×'&&frameRemove.textContent==='×'&&!!portraitRemove.parentElement.querySelector('input[type=file]')&&!!frameRemove.parentElement.querySelector('input[type=file]'));
   portraitRemove.click();frameRemove.click();check('Inline removal restores default modes',portraitMode.value==='default'&&frameMode.value==='default');main.querySelector('.studio-pop-close').click();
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
   const overview=()=>main.querySelector('.studio-scene'),getList=()=>overview().querySelector('.relationship-overview-list'),getRows=()=>[...getList().querySelectorAll('.relationship-list-row')],list=getList(),stage=overview().querySelector('.relationship-reaction-stage'),sceneHeight=overview().getBoundingClientRect().height,stageHeight=stage.getBoundingClientRect().height;
   check('Offline stress fixture contains 12 extra relationships',getRows().length===14);
   check('Overview scrolls relationship list only',list.scrollHeight>list.clientHeight&&getComputedStyle(list).overflowY==='scroll'&&Math.abs(overview().getBoundingClientRect().height-sceneHeight)<1&&Math.abs(stage.getBoundingClientRect().height-stageHeight)<1&&getComputedStyle(overview().closest('.unified-editor-workspace')).overflowY==='visible');
   list.scrollTop=0;const originalFirst=getRows()[0].textContent,dragTransfer=new DataTransfer(),rect=list.getBoundingClientRect();
   getRows()[0].dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:dragTransfer}));
   list.dispatchEvent(new DragEvent('dragover',{bubbles:true,cancelable:true,dataTransfer:dragTransfer,clientX:rect.left+20,clientY:rect.bottom-2}));
   await wait(()=>list.scrollTop>20);check('Dragging at bottom edge scrolls downward',list.scrollTop>20);
   list.scrollTop=list.scrollHeight;list.dispatchEvent(new DragEvent('dragover',{bubbles:true,cancelable:true,dataTransfer:dragTransfer,clientX:rect.left+20,clientY:rect.top+2}));
   const bottom=list.scrollTop;await wait(()=>list.scrollTop<bottom-20);check('Dragging at top edge scrolls upward',list.scrollTop<bottom-20);
   getRows()[1].dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dragTransfer}));
   check('Real relationship drag changes ordering',getRows()[1].textContent===originalFirst);
   getRows()[0].click();check('Relationship selected on click',!!main.querySelector('.studio-scene .relationship-list-row.selected'));
   overview().dispatchEvent(new MouseEvent('click',{bubbles:true}));
   check('Empty overview click selects Default',button('Edit Default').getAttribute('aria-pressed')==='true'&&!main.querySelector('.studio-scene .relationship-list-row.selected'));
   check('Unselected relationships have no delete control',!overview().querySelector('.studio-connection-remove'));getRows()[0].click();check('Only selected relationship has delete control',overview().querySelectorAll('.studio-connection-remove').length===1);overview().querySelector('.studio-connection-remove').click();button('Cancel',main.querySelector('dialog[open]')).click();check('Cancelling delete preserves all relationships',getRows().length===14);
   const addOptions=[...overview().querySelector('.studio-add-relationship').options];check('Already connected characters excluded from add selector',addOptions.length===1);
   button('Core Info').click();button('Save character').click();
   await wait(()=>rows.get('a-ness').description==='Unsaved base description');
   const saved=rows.get('a-ness'),model=readCharacterVersions(saved);
   check('One character-row update',writes.filter(w=>w.method==='PATCH'&&w.id==='a-ness').length===1);
   check('Both version drafts saved',saved.age==='23 years old'&&model.arcs['2'].normal.age==='25 years old');
   check('Transformation inheritance resolves after saving',resolveCharacterVariant(saved,model,'1','chaos-form').age==='23 years old');
   check('Other sample rows unchanged',writes.every(w=>w.id==='a-ness'));
   // Reset must discard both ownership types without writing or deleting shared records.
   openEditor();await wait(()=>!!button('Save character')&&!button('Save character').disabled);button('Relationships').click();await wait(()=>!!button('Relationship Detail Layout'));button('Relationship Detail Layout').click();await wait(()=>!!main.querySelector('.studio-detail-select select'));button('Shared Content').click();
   const sharedSelect=()=>main.querySelector('.studio-detail-select select'),sharedText=()=>main.querySelector('.studio-shared-slot textarea'),sharedSlot=()=>main.querySelector('.studio-shared-slot');
   const selectShared=async id=>{choose(sharedSelect(),id);await wait(()=>!!sharedText());};
   await selectShared('z-antihero');const originalLocal=sharedText().value;input(sharedText(),'Unsaved local shared draft');sharedSlot().querySelector('.studio-add-event').click();
   const fileInput=sharedSlot().querySelector('input[aria-label="Add relationship artwork"]'),data=new DataTransfer();data.items.add(new File(['sample'],'reset-test.png',{type:'image/png'}));fileInput.files=data.files;fileInput.dispatchEvent(new Event('change',{bubbles:true}));
   await selectShared('0-rival');const originalExternal=sharedText().value;input(sharedText(),'Unsaved external shared draft');
   const beforeResetWrites=writes.length,beforeResetFiles=files.size,confirmOriginal=window.confirm;let prompted='';
   try{window.confirm=message=>{prompted=message;return false};button('Reset Current Content').click();check('Cancelling reset retains shared draft',sharedText().value==='Unsaved external shared draft'&&prompted.includes('Unsaved shared'));
    window.confirm=message=>{prompted=message;return true};button('Reset Current Content').click();
   }finally{window.confirm=confirmOriginal}
   check('Reset requires confirmation, not a preliminary save',prompted.includes('Unsaved shared')&&writes.length===beforeResetWrites&&files.size===beforeResetFiles);
   await wait(()=>!!sharedSelect()?.querySelector('option[value="z-antihero"]')&&!!sharedText());await selectShared('z-antihero');
   check('Reset discards cached own-row shared draft and pending artwork/timeline',sharedText().value===originalLocal&&sharedSlot().querySelectorAll('.backstory-editor-card').length===1&&!sharedSlot().querySelector('.relationship-shared-editor-preview'));
   await selectShared('0-rival');check('Reset discards cached other-row shared draft',sharedText().value===originalExternal);
   const savedLocalPairs=JSON.stringify(readCharacterVersions(rows.get('a-ness')).relationshipPairs),savedOtherPairs=JSON.stringify(readCharacterVersions(rows.get('0-rival')).relationshipPairs);
   button('Save character').click();await wait(()=>writes.length>beforeResetWrites);
   check('Saving reset retains saved shared records on both rows',JSON.stringify(readCharacterVersions(rows.get('a-ness')).relationshipPairs)===savedLocalPairs&&JSON.stringify(readCharacterVersions(rows.get('0-rival')).relationshipPairs)===savedOtherPairs&&writes.slice(beforeResetWrites).every(w=>w.id==='a-ness')&&files.size===beforeResetFiles);
   // Independent deletion fixture: both pair ownership directions and incoming entries.
   reset(true);const fixture=readCharacterVersions(rows.get('a-ness')),fixtureOverview=relationshipArcOverview(fixture,'1');fixtureOverview.entries=fixtureOverview.entries.filter(e=>e.targetId!=='0-rival');relationshipSaveArcOverview(fixture,'1',fixtureOverview);rows.get('a-ness').characterVersions=JSON.stringify(fixture);openEditor();
   await wait(()=>!!button('Save character')&&!button('Save character').disabled);button('Relationships').click();await wait(()=>main.querySelectorAll('.studio-scene .relationship-list-row').length===14);
   check('Incoming-only connection is excluded from Add',!main.querySelector('.studio-add-relationship option[value="0-rival"]'));
   const deleteByName=async name=>{const row=[...main.querySelectorAll('.studio-scene .relationship-list-row')].find(n=>n.querySelector('strong')?.textContent===name);row.click();main.querySelector('.studio-connection-remove').click();button('Delete relationship',main.querySelector('dialog[open]')).click();await wait(()=>![...main.querySelectorAll('.studio-scene .relationship-list-row')].some(n=>n.querySelector('strong')?.textContent===name))};
   await deleteByName('Anti-Hero');await deleteByName('Rival');check('Confirmed deletion removes both relationships from draft only',writes.length===0&&main.querySelectorAll('.studio-scene .relationship-list-row').length===12);
   button('Save character').click();await wait(()=>writes.some(w=>w.id==='a-ness'));const deletedModel=readCharacterVersions(rows.get('a-ness'));check('Saved deletion removes own perspectives and own shared record',!relationshipArcOverview(deletedModel,'1').entries.some(e=>['z-antihero','0-rival'].includes(e.targetId))&&!relationshipArcPairList(deletedModel,'1').some(p=>p.targetId==='z-antihero'));
   check('Saved deletion removes reverse perspective and externally owned pair',!relationshipReverse(rows.get('z-antihero'),'a-ness')&&!relationshipReverse(rows.get('0-rival'),'a-ness')&&!relationshipArcPairList(readCharacterVersions(rows.get('0-rival')),'1').some(p=>p.targetId==='a-ness'));
   openEditor();await wait(()=>!!button('Relationships'));button('Relationships').click();await wait(()=>!!main.querySelector('.studio-add-relationship option[value="z-antihero"]'));choose(main.querySelector('.studio-add-relationship'),'z-antihero');button('Relationship Detail Layout').click();button('Shared Content').click();await wait(()=>!!main.querySelector('.studio-shared-slot textarea'));check('Re-added relationship starts with empty dynamic and timeline',main.querySelector('.studio-shared-slot textarea').value===''&&!main.querySelector('.studio-shared-slot .backstory-editor-card'));
   openEditor();log.textContent=results.join('\n')+'\nFinished. The editor is open with the saved sample changes.';
  }catch(e){log.textContent=results.join('\n')+'\nStopped: '+e.message;status.textContent='Smoke test stopped. The sample data is safe; inspect the result.'}
  finally{running=false;$('test-smoke').disabled=false}
 };
 reset();
})();
