'use strict';
function el(tag,value,cls){const node=document.createElement(tag);if(value!==undefined)node.textContent=value;if(cls)node.className=cls;return node}
function action(label,fn){const b=el('button',label,'action');b.type='button';b.addEventListener('click',fn);return b}
function workspaceField(label,control){const wrap=el('label',label,'workspace-field');wrap.append(control);return wrap}
let memory=[];
const store={async load(){return assetFolderRead(memory)},async save(rows){memory=assetFolderRead(rows);return assetFolderRead(memory)}};
const host=document.getElementById('folder-preview'),tools=document.getElementById('preview-tools'),result=document.getElementById('preview-results');
const assets=folderAssetController();
const app=mountAssetFolders(host,store,()=>true,assets,async()=>[{$id:'demo-ness',name:'Ness',createdBy:'Sample creator'},{$id:'demo-gauge',name:'Gauge',createdBy:'Sample creator'}]);
tools.append(action('Load sample folders',async()=>{if(app.isBusy()||!confirm('Replace temporary folders and images?'))return;assets.reset();memory=[{id:'world',parentId:null,name:'Paradox',color:'#e19bbd',category:'World',purpose:''},{id:'ness',parentId:'world',name:'Ness',color:'#25dde8',category:'Character',purpose:'',characterId:'demo-ness'},{id:'sprites',parentId:'ness',name:'Relationship Sprites',color:'#e9bd65',category:'Asset',purpose:'Sprites'},{id:'art',parentId:'ness',name:'Artworks',color:'#bca0ff',category:'None',purpose:''}];await app.reload()}),action('Run folder model checks',()=>{
 const rows=assetFolderRead([{id:'a',parentId:null,name:'A',color:'#25dde8',category:'World'},{id:'b',parentId:'a',name:'B',color:'#ffffff',category:'Character'}]);let counter=0,logs=[];function check(name,ok){logs.push((ok?'PASS: ':'FAIL: ')+name)}
 const copy=assetFolderCopy(rows,'a',()=> 'copy'+(++counter));check('Recursive copy has new IDs and correct parent',copy.length===4&&copy[3].parentId===copy[2].id);
 check('Move to root',assetFolderMove(rows,'b',null)[1].parentId===null);try{assetFolderMove(rows,'a','b');check('Reject cyclic move',false)}catch{check('Reject cyclic move',true)}
 check('Recursive delete identifies descendants',assetFolderSubtree(rows,'a').size===2);try{assetFolderRead([...rows,{...rows[0]}]);check('Reject duplicate IDs',false)}catch{check('Reject duplicate IDs',true)}
 check('Empty library',assetFolderRead(null).length===0);check('Turnaround has four ordered slots',assetFolderSlots({category:'Asset',purpose:'Turnaround'}).map(s=>s[0]).join(',')==='front,side-left,side-right,back');
 check('Relationship sprites include Happy, Sad and Angry', ['happy','sad','angry'].every(id=>assetFolderSlots({category:'Asset',purpose:'Relationship sprites'}).some(s=>s[0]===id)));
 check('Artwork remains free-form',assetFolderSlots({category:'Asset',purpose:'Artwork'}).length===0);
 check('Character defaults include Relationships',assetFolderSuggestions(rows[1]).some(s=>s[2]==='Relationships'));
 check('Existing purpose suppresses duplicate suggestion',!assetFolderSuggestions(rows[1],[{parentId:'b',name:'Custom views',category:'Asset',purpose:'Turnaround'}]).some(s=>s[2]==='Turnaround'));
 check('Example is separate from private data',assetFolderRead(assetFolderExample).length===7&&!memory.some(f=>f.id.startsWith('example-')));
 check('All suggested folders have valid default colors',Object.values(assetFolderTemplates).flat().every(t=>/^#[0-9a-f]{6}$/i.test(t[3])));
 check('Editor-linked folders match tab colors',assetFolderTemplates.Character.find(t=>t[0]==='Relationships')[3]==='#e19bbd'&&assetFolderTemplates.Character.find(t=>t[0]==='Inventory')[3]==='#c28bd5'&&assetFolderTemplates.Character.find(t=>t[0]==='Backstory')[3]==='#7699e0');
 check('Custom saved color remains unchanged',assetFolderRead([{id:'custom',parentId:null,name:'Custom',category:'Asset',purpose:'Turnaround',color:'#123456'}])[0].color==='#123456');
 check('New folders inside Characters default to Character',assetFolderCreationDefaults({name:' Characters ',category:'None'},'Gauge').category==='Character');
 check('New folders inside Worlds default to World',assetFolderCreationDefaults({name:'Worlds',category:'None'},'Paradox').category==='World');
 check('Known character subfolder receives purpose and color',assetFolderCreationDefaults({name:'Ness',category:'Character'},'Backstory').purpose==='Backstory artwork'&&assetFolderCreationDefaults({name:'Ness',category:'Character'},'Backstory').color==='#7699e0');
 check('Known relationship subfolder receives purpose',assetFolderCreationDefaults({name:'Relationships',category:'Asset',purpose:'Relationships'},'Sprites').purpose==='Relationship sprites');
 check('Unknown character subfolder defaults to Asset',assetFolderCreationDefaults({name:'Ness',category:'Character'},'Custom').category==='Asset');
 check('Free-form artwork and root folders are not forced into categories',assetFolderCreationDefaults({name:'Artwork',category:'Asset',purpose:'Artwork'},'Custom').category==='None'&&assetFolderCreationDefaults(null,'Characters').category==='None');
 const characterGroup={id:'g',name:'Characters',category:'None'};
 check('Characters group offers Character template',assetFolderSuggestions(characterGroup)[0]?.[1]==='Character');
 check('Character template remains available after creating characters',assetFolderSuggestions(characterGroup,[{parentId:'g',name:'Character',category:'Character',purpose:''}])[0]?.[4]===true);
 check('Artwork named Characters remains free-form',assetFolderSuggestions({id:'g',name:'Characters',category:'Asset',purpose:'Artwork'}).length===0);
 const fixtureFolders=[{id:'turn',category:'Asset',purpose:'Turnaround'},{id:'art',category:'Asset',purpose:'Artwork'}],file={type:'image/png',size:1024},img={file,name:'test.png',width:32,height:32};
 const lib=folderAssetModel(()=> 'asset'+(++counter));lib.add([img],'turn','front',fixtureFolders);const id=lib.list()[0].id;
 check('Asset added to named slot',lib.list()[0].slot==='front');try{lib.add([img],'turn','front',fixtureFolders);check('Duplicate slot rejected',false)}catch{check('Duplicate slot rejected',true)}
 lib.copy(id,fixtureFolders);check('Copy uses new ID and shares original bytes',lib.count()===2&&lib.usage()===1024&&lib.list()[1].slot===null&&lib.list()[1].id!==id);
 lib.edit(id,{name:'Renamed',folderId:'art',slot:null},fixtureFolders);check('Move and rename preserve ID',lib.list()[0].id===id&&lib.list()[0].name==='Renamed'&&lib.list()[0].folderId==='art');
 lib.replace(id,{file:{type:'image/webp',size:512},width:64,height:64},fixtureFolders);check('Replace preserves ID and updates bytes',lib.list()[0].id===id&&lib.usage()===1536);
 try{lib.validateFolders([fixtureFolders[0]]);check('Prevent deleting occupied folder',false)}catch{check('Prevent deleting occupied folder',true)}
 lib.remove(id,fixtureFolders);check('Remove preserves copied asset',lib.count()===1&&lib.usage()===1024);
 try{lib.validateFolders([{id:'turn',category:'Asset',purpose:'Artwork'}]);check('Unassigned asset remains valid after purpose change',true)}catch{check('Unassigned asset remains valid after purpose change',false)}
 const linked=assetFolderRead([{id:'w',parentId:null,name:'World',category:'World',color:'#abcdef'},{id:'c',parentId:'w',name:'Character',category:'Character',color:'#abcdef',characterId:'demo-ness'},{id:'a',parentId:'c',name:'Art',category:'Asset',purpose:'Artwork',color:'#abcdef'}]);
 check('Character link survives serialization',assetFolderRead(JSON.stringify(linked))[1].characterId==='demo-ness');
 check('Asset inherits world and character',assetFolderContext(linked,'a').worldFolderId==='w'&&assetFolderContext(linked,'a').characterId==='demo-ness');
 check('Moving to root removes inherited context',assetFolderContext(assetFolderMove(linked,'a',null),'a').characterId===null);
 check('Copied character structure has no explicit link',!assetFolderCopy(linked,'c',()=> 'copy'+(++counter)).find(x=>x.name==='Character (copy)').characterId);
 check('Catalog uses IDs even for duplicate names',assetFolderCharacterChoices([{$id:'x',name:'Same'},{$id:'y',name:'Same'}]).length===2);
 result.textContent=logs.join('\n')
}));

tools.append(action('Test image picker',async()=>{if(app.isBusy())return;const chosen=await assetPickerOpen({load:async()=>({folders:assetFolderRead(memory),entries:assets.model.list(),read:async a=>a.file})});result.textContent=chosen?'Selected: '+chosen.file.name+' · '+folderAssetSize(chosen.file.size)+' — no changes saved.':'Selection cancelled.'}));

tools.append(action('Test suggested images',async()=>{if(app.isBusy())return;try{const chosen=await assetPickerTestContext({load:async()=>({folders:assetFolderRead(memory),entries:assets.model.list(),read:async a=>a.file})});result.textContent=chosen?'Selected: '+chosen.file.name+' — no changes saved.':'Selection cancelled.'}catch(e){result.textContent=e.message}}));
