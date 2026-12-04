'use strict';
function el(tag,value,cls){const node=document.createElement(tag);if(value!==undefined)node.textContent=value;if(cls)node.className=cls;return node}
function action(label,fn){const b=el('button',label,'action');b.type='button';b.addEventListener('click',fn);return b}
function workspaceField(label,control){const wrap=el('label',label,'workspace-field');wrap.append(control);return wrap}
let memory=[];
const store={async load(){return assetFolderRead(memory)},async save(rows){memory=assetFolderRead(rows);return assetFolderRead(memory)}};
const host=document.getElementById('folder-preview'),tools=document.getElementById('preview-tools'),result=document.getElementById('preview-results');
const app=mountAssetFolders(host,store);
tools.append(action('Load sample folders',async()=>{if(!confirm('Replace temporary folder data?'))return;memory=[{id:'world',parentId:null,name:'Paradox',color:'#e19bbd',category:'World',purpose:''},{id:'ness',parentId:'world',name:'Ness',color:'#25dde8',category:'Character',purpose:''},{id:'sprites',parentId:'ness',name:'Relationship Sprites',color:'#e9bd65',category:'Asset',purpose:'Sprites'},{id:'art',parentId:'ness',name:'Artworks',color:'#bca0ff',category:'None',purpose:''}];await app.reload()}),action('Run folder model checks',()=>{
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
 result.textContent=logs.join('\n')
}));
