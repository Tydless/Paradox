'use strict';
/* Private two-creator collaboration workspace. Fixed table IDs; no server keys in browser. */
const workspaceTables={creators:'6b0d8c620015926a812f',tasks:'6b0d8cee000ff1ffa117',messages:'6b0d8d9600137a80df4a'};
const workspacePath=key=>workspaceBase+workspaceTables[key]+'/rows';
const workspaceRow=(key,id)=>workspacePath(key)+'/'+encodeURIComponent(id);
const workspaceStates=['To do','In progress','Needs discussion','Completed'];
const workspaceValidId=id=>typeof id==='string'&&/^[a-zA-Z0-9._-]{1,36}$/.test(id);
function workspaceError(e){return e.status===404?'Workspace table not found. Finish the Appwrite table setup.':e.status===400?(e.appwriteDetail?'Appwrite: '+e.appwriteDetail+(e.appwriteType?' ('+e.appwriteType+')':''):'Appwrite rejected the data. Check table columns and indexes.'):e.status===401||e.status===403?'Access denied. Check creator permissions and sign in again.':'Unable to connect. Please try again.'}
async function workspaceRows(key,{limit=100,cursor='',recipient='',ascending=false}={}){
 const params=new URLSearchParams();
 params.append('queries[]',JSON.stringify({method:ascending?'orderAsc':'orderDesc',attribute:'$createdAt',values:[]}));
 params.append('queries[]',JSON.stringify({method:'limit',values:[limit]}));
 if(cursor)params.append('queries[]',JSON.stringify({method:'cursorAfter',values:[cursor]}));
 if(recipient)params.append('queries[]',JSON.stringify({method:'equal',attribute:'recipientId',values:[recipient]}));
 const result=await request(workspacePath(key)+'?'+params);if(!Array.isArray(result?.rows))throw Error('Invalid response');return result.rows
}
async function workspaceAll(key,max=1000){const out=[];let cursor='';while(out.length<max){const limit=Math.min(100,max-out.length),rows=await workspaceRows(key,{limit,cursor});out.push(...rows);if(rows.length<limit||!rows.at(-1)?.$id||rows.at(-1).$id===cursor)break;cursor=rows.at(-1).$id}return out}
let workspaceRegistration=null;
function syncWorkspaceCreator(){
 if(!authorized)return Promise.reject(Error('Not signed in'));
 const user=authorized.$id;
 if(workspaceRegistration?.user===user)return workspaceRegistration.promise;
 const promise=(async()=>{
  const account=authorized,data={name:String(account.name||'Creator').slice(0,150),avatarId:creatorAvatarId(account)};
  let row;
  try{row=await request(workspaceRow('creators',user))}catch(e){if(e.status!==404)throw e}
  if(authorized?.$id!==user)throw Error('Account changed');
  if(!row){
   try{return await request(workspacePath('creators'),'POST',{rowId:user,data,permissions:['update("user:'+user+'")']})}
   catch(e){if(e.status!==409)throw e;row=await request(workspaceRow('creators',user))}
  }
  if(authorized?.$id!==user)throw Error('Account changed');
  if(row.name!==data.name||(row.avatarId||null)!==data.avatarId)return await request(workspaceRow('creators',user),'PATCH',{data});
  return row
 })();
 workspaceRegistration={user,promise};promise.finally(()=>{if(workspaceRegistration?.promise===promise)workspaceRegistration=null}).catch(()=>{});return promise
}
async function listWorkspaceCreators(){await syncWorkspaceCreator();return (await workspaceAll('creators',100)).filter(c=>workspaceValidId(c.$id)&&typeof c.name==='string')}
function workspaceField(label,control){const wrap=el('label',label,'workspace-field');wrap.append(control);return wrap}
function mountCreatorPronouns(host,view,user){
 host.append(el('h3','Pronouns'));const input=el('input');input.maxLength=100;input.placeholder='e.g. she/her, he/him, they/them';input.disabled=true;
 const status=el('p','Loading…','tag-helper');status.setAttribute('role','status');
 const save=action('Save pronouns',async()=>{if(!alive(view,user))return;save.disabled=input.disabled=true;try{await request(workspaceRow('creators',user),'PATCH',{data:{pronouns:input.value.trim()||null}});if(alive(view,user))status.textContent='Pronouns saved.'}catch(e){if(alive(view,user))status.textContent=workspaceError(e)}finally{if(alive(view,user))save.disabled=input.disabled=false}});
 save.disabled=true;host.append(workspaceField('Optional',input),save,status);
 void syncWorkspaceCreator().then(row=>{if(alive(view,user)){input.value=row.pronouns||'';input.disabled=save.disabled=false;status.textContent=''}}).catch(e=>{if(alive(view,user))status.textContent=workspaceError(e)})
}
function renderTaskPage(view){const user=authorized.$id,body=characterShell('Tasks');body.append(action('← My profile',()=>{location.hash='profile'}));const host=el('section',undefined,'settings-card');body.append(host);return mountTasks(host,view,user,'all')}
async function mountTasks(host,view,user,initial='mine'){
 let mode=initial,rows=[],creators=[],characters=[],busy=false;
 const header=el('div',undefined,'workspace-toolbar'),title=el('h3','Tasks'),filters=el('div',undefined,'workspace-tabs');
 const tabs=[['mine','My tasks'],['all','All tasks'],['completed','Completed']].map(([key,label])=>{const b=action(label,()=>{mode=key;draw()});filters.append(b);return [key,b]});
 const add=action('+ Add task',()=>editTask(null)),refresh=action('Refresh',()=>void load());add.disabled=true;header.append(title,add,refresh);
 const summary=el('p','','tag-helper'),list=el('div',undefined,'workspace-task-list'),status=el('p','','notice');status.hidden=true;status.setAttribute('role','status');
 host.replaceChildren(header,filters,summary,list,status);
 const name=id=>creators.find(c=>c.$id===id)?.name||'Creator';
 function message(t){status.hidden=!t;status.textContent=t}
 function draw(){
  if(!alive(view,user))return;
  for(const [key,b] of tabs){b.classList.toggle('selected',key===mode);b.setAttribute('aria-pressed',String(key===mode))}
  const mine=rows.filter(t=>Array.isArray(t.assigneeIds)&&t.assigneeIds.includes(user));
  summary.textContent=mine.filter(t=>t.status==='Completed').length+' of '+mine.length+' assigned tasks completed';
  const visible=rows.filter(t=>mode==='completed'?t.status==='Completed':t.status!=='Completed'&&(mode==='all'||(t.assigneeIds||[]).includes(user)));
  list.replaceChildren();if(!visible.length)list.append(el('p',mode==='completed'?'No completed tasks yet.':'No tasks here yet.','tag-helper'));
  for(const task of visible){
   const item=el('article',undefined,'workspace-task'),top=el('div',undefined,'workspace-toolbar'),heading=el('h4',task.title),state=el('span',task.status||'To do','workspace-state');
   state.dataset.state=task.status||'To do';top.append(heading,state,action('Edit',()=>editTask(task)));item.append(top);
   if(task.description)item.append(el('p',task.description,'workspace-task-description'));
   item.append(el('p','Assigned to: '+((task.assigneeIds||[]).map(name).join(', ')||'Unassigned')+(task.dueDate?' · Due '+task.dueDate:''),'tag-helper'));
   if(task.characterId){const link=el('a',characters.find(c=>c.$id===task.characterId)?.name||'Linked character','creator-credit-link');link.href='#characters/profile/'+encodeURIComponent(task.characterId);item.append(link)}
   const done=action(task.status==='Completed'?'Reopen':'Mark completed',async()=>{done.disabled=true;try{const current=await request(workspaceRow('tasks',task.$id));if(!alive(view,user))return;if(current.$updatedAt!==task.$updatedAt){await load();message('Task changed elsewhere. Review it before updating.');return}await request(workspaceRow('tasks',task.$id),'PATCH',{data:{status:task.status==='Completed'?'To do':'Completed'}});if(alive(view,user))await load()}catch(e){if(alive(view,user))message(workspaceError(e))}finally{done.disabled=false}});item.append(done);list.append(item)
  }
 }
 async function load(){if(busy||!alive(view,user))return;busy=true;add.disabled=refresh.disabled=true;message('Loading tasks…');try{const result=await Promise.all([listWorkspaceCreators(),workspaceAll('tasks'),listCharacters().catch(()=>[])]);if(!alive(view,user))return;[creators,rows,characters]=result;message('');draw();add.disabled=false}catch(e){if(alive(view,user))message(workspaceError(e))}finally{busy=false;refresh.disabled=false}}
 function editTask(task){
  if(!alive(view,user)||host.querySelector('dialog'))return;
  const dialog=el('dialog',undefined,'workspace-dialog'),form=el('form',undefined,'workspace-form');dialog.setAttribute('aria-label',task?'Edit task':'New task');
  const title=el('input');title.required=true;title.maxLength=200;title.value=task?.title||'';
  const description=el('textarea');description.maxLength=10000;description.rows=4;description.value=task?.description||'';
  const state=el('select');for(const s of workspaceStates)state.append(new Option(s,s));state.value=task?.status||'To do';
  const date=el('input');date.type='date';date.value=task?.dueDate||'';
  const character=el('select');character.append(new Option('No linked character',''));for(const c of characters)character.append(new Option(c.name||'Unnamed',c.$id));if(task?.characterId&&!characters.some(c=>c.$id===task.characterId))character.append(new Option('Existing linked character',task.characterId));character.value=task?.characterId||'';
  const assigned=el('fieldset',undefined,'workspace-assignees');assigned.append(el('legend','Assign to'));const checks=[];
  const existing=new Set(task?.assigneeIds??[user]),options=[...creators];for(const id of existing)if(!options.some(c=>c.$id===id))options.push({$id:id,name:'Existing creator'});
  for(const c of options){const check=el('input');check.type='checkbox';check.checked=existing.has(c.$id);const label=el('label');label.append(check,document.createTextNode(c.name));assigned.append(label);checks.push([c.$id,check])}
  const msg=el('p','','notice');msg.hidden=true;msg.setAttribute('role','status');
  const footer=el('div',undefined,'workspace-toolbar'),save=el('button','Save task','action');save.type='submit';let saving=false,createId=crypto.randomUUID();
  const cancel=action('Cancel',()=>{if(!saving)dialog.close()});footer.append(save,cancel);
  if(task){const remove=action('Delete task',async()=>{if(saving||!confirm('Delete this task for both creators?'))return;saving=true;save.disabled=cancel.disabled=remove.disabled=true;try{const fresh=await request(workspaceRow('tasks',task.$id));if(!alive(view,user))return;if(fresh.$updatedAt!==task.$updatedAt)throw Error('Changed elsewhere');await request(workspaceRow('tasks',task.$id),'DELETE');if(alive(view,user)){dialog.close();await load()}}catch(e){msg.hidden=false;msg.textContent=e.status?workspaceError(e):'Task changed elsewhere. Reopen it before deleting.'}finally{saving=false;save.disabled=cancel.disabled=remove.disabled=false}});footer.append(remove)}
  form.append(el('h3',task?'Edit task':'New task'),workspaceField('Title',title),workspaceField('Description',description),assigned,workspaceField('Status',state),workspaceField('Due date (optional)',date),workspaceField('Linked character (optional)',character),msg,footer);dialog.append(form);host.append(dialog);dialog.addEventListener('cancel',e=>{if(saving)e.preventDefault()});dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  form.addEventListener('submit',async e=>{e.preventDefault();if(saving||!alive(view,user)||!title.value.trim())return;
   saving=true;save.disabled=cancel.disabled=true;msg.hidden=false;msg.textContent='Saving…';
   const data={title:title.value.trim(),description:description.value.trim()||null,status:state.value,assigneeIds:checks.filter(([,c])=>c.checked).map(([id])=>id),dueDate:date.value||null,characterId:character.value||null};
   try{if(task){const fresh=await request(workspaceRow('tasks',task.$id));if(!alive(view,user))return;if(fresh.$updatedAt!==task.$updatedAt){msg.textContent='Task changed elsewhere. Close and reopen it before saving.';return}await request(workspaceRow('tasks',task.$id),'PATCH',{data})}else{data.creatorId=user;await request(workspacePath('tasks'),'POST',{rowId:createId,data,permissions:[]})}if(alive(view,user)){dialog.close();await load()}}catch(e){if(alive(view,user))msg.textContent=workspaceError(e)}finally{saving=false;save.disabled=cancel.disabled=false}
  });dialog.showModal()
 }
 await load()
}
let workspacePoll=null,chatPoll=null,notificationBusy=false;
function stopWorkspacePolling(){clearInterval(workspacePoll);clearInterval(chatPoll);workspacePoll=chatPoll=null}
function workspaceReadKey(user){return 'paradox:lastReadMessage:'+user}
function lastMessageRead(user){try{return localStorage.getItem(workspaceReadKey(user))||''}catch{return ''}}
function markMessagesRead(user,stamp){try{if(stamp>lastMessageRead(user))localStorage.setItem(workspaceReadKey(user),stamp)}catch{}setUnreadNotificationCount(0)}
async function pollWorkspaceUnread(){if(!authorized||document.hidden||notificationBusy||main.dataset.section==='messages')return;const user=authorized.$id;notificationBusy=true;try{const rows=await workspaceRows('messages',{limit:1,recipient:user});if(authorized?.$id===user&&main.dataset.section!=='messages')setUnreadNotificationCount(rows.some(r=>r.$createdAt>lastMessageRead(user))?1:0)}catch{}finally{notificationBusy=false}}
function startWorkspacePolling(){stopWorkspacePolling();void syncWorkspaceCreator().catch(()=>{});void pollWorkspaceUnread();workspacePoll=setInterval(()=>void pollWorkspaceUnread(),60000)}
async function renderDirectMessages(view){
 const user=authorized.$id,body=characterShell('Direct messages'),header=el('div',undefined,'workspace-toolbar'),title=el('h3','Creator chat'),refresh=action('Refresh',()=>void load());header.append(title,refresh);
 const info=el('p','Connecting…','tag-helper'),history=el('div',undefined,'workspace-chat-history'),status=el('p','','notice');status.hidden=true;status.setAttribute('role','status');
 const older=action('Load older messages',()=>void load(true));older.hidden=true;
 const form=el('form',undefined,'workspace-chat-compose'),input=el('textarea');input.rows=3;input.maxLength=5000;input.required=true;input.placeholder='Write a message…';input.setAttribute('aria-label','Message');const send=el('button','Send','action');send.type='submit';send.disabled=input.disabled=true;form.append(input,send);body.append(header,info,older,history,status,form);
 let peer=null,creators=[],messages=new Map(),cursor='',loading=false,sending=false,pending=null;
 function message(t){status.hidden=!t;status.textContent=t}
 function draw(){
  if(!alive(view,user))return;
  const bottom=history.scrollHeight-history.scrollTop-history.clientHeight<80;
  const oldHeight=history.scrollHeight,oldTop=history.scrollTop;
  const rows=[...messages.values()].sort((a,b)=>a.$createdAt.localeCompare(b.$createdAt)||a.$id.localeCompare(b.$id));
  history.replaceChildren();if(!rows.length)history.append(el('p','No messages yet. Say hello!','tag-helper'));
  for(const r of rows){const bubble=el('article',undefined,'workspace-chat-bubble '+(r.senderId===user?'own':'other'));const name=r.senderId===user?'You':creators.find(c=>c.$id===r.senderId)?.name||'Creator';const date=new Date(r.$createdAt);bubble.append(el('small',name+' · '+(Number.isNaN(date.getTime())?'':date.toLocaleString()),'tag-helper'),el('p',r.body));history.append(bubble)}
  if(bottom||oldHeight===0)history.scrollTop=history.scrollHeight;else history.scrollTop=oldTop;
  const latest=rows.filter(r=>r.recipientId===user).at(-1)?.$createdAt;if(latest&&document.visibilityState==='visible')markMessagesRead(user,latest);
 }
 async function load(previous=false){
  if(loading||!alive(view,user)||document.hidden)return;loading=true;refresh.disabled=older.disabled=true;
  const savedHeight=history.scrollHeight,savedTop=history.scrollTop;
  try{
   creators=await listWorkspaceCreators();if(!alive(view,user))return;
   const others=creators.filter(c=>c.$id!==user);
   peer=others.length===1?others[0]:null;info.textContent=peer?'Conversation with '+peer.name:others.length===0?'Your friend must sign in once to join the workspace.':'More than two creator accounts are registered. Chat is disabled until a private conversation system is configured.';
   input.disabled=send.disabled=!peer||sending;
   if(!peer){message('');return}
   const rows=await workspaceRows('messages',{limit:50,cursor:previous?cursor:''});if(!alive(view,user))return;
   for(const r of rows)if((r.senderId===user&&r.recipientId===peer.$id)||(r.recipientId===user&&r.senderId===peer.$id))messages.set(r.$id,r);
   if(previous||!cursor){cursor=rows.at(-1)?.$id||cursor;older.hidden=rows.length<50}
   draw();if(previous)history.scrollTop=savedTop+history.scrollHeight-savedHeight;
   if(!sending)message('')
  }catch(e){if(alive(view,user))message(workspaceError(e))}
  finally{loading=false;refresh.disabled=older.disabled=false}
 }
 form.addEventListener('submit',async e=>{e.preventDefault();const body=input.value.trim();if(sending||!peer||!body||!alive(view,user))return;sending=true;input.disabled=send.disabled=true;message('Sending…');if(!pending||pending.body!==body||pending.peer!==peer.$id)pending={body,peer:peer.$id,id:crypto.randomUUID()};
  try{let row;try{row=await request(workspacePath('messages'),'POST',{rowId:pending.id,data:{senderId:user,recipientId:peer.$id,body},permissions:[]})}catch(e){if(e.status!==409)throw e;row=await request(workspaceRow('messages',pending.id));if(row.senderId!==user||row.recipientId!==peer.$id||row.body!==body)throw e}if(!alive(view,user))return;messages.set(row.$id,row);input.value='';pending=null;message('');draw();history.scrollTop=history.scrollHeight}
  catch(e){if(alive(view,user))message(workspaceError(e))}finally{sending=false;if(alive(view,user))input.disabled=send.disabled=!peer}
 });
 clearInterval(chatPoll);chatPoll=setInterval(()=>{if(!alive(view,user)){clearInterval(chatPoll);chatPoll=null;return}void load()},20000);
 await load()
}
