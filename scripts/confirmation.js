'use strict';
/* Reusable themed confirmation. Only an explicit affirmative action resolves true.
   Native dialog top layer works inside other open dialogs and at any scroll position. */
function paradoxConfirm(message,{title='Confirm action',confirmLabel='OK',danger=false,details=[],note='',host=null}={}){
 return new Promise(resolve=>{
  const origin=document.activeElement,owner=host||origin?.closest('dialog')||document.querySelector('#main')||document.body;
  if(!owner.isConnected){resolve(false);return}
  const d=el('dialog',undefined,'paradox-confirm-dialog'),heading=el('h3',title),body=el('div',undefined,'paradox-confirm-content'),bar=el('div',undefined,'paradox-confirm-actions');
  d.setAttribute('aria-label',title);body.append(el('p',message));
  if(details.length){const list=el('ul');for(const line of details)list.append(el('li',line));body.append(list)}
  if(note)body.append(el('p',note,'paradox-confirm-note'));
  let settled=false,observer=null;
  function finish(ok){if(settled)return;settled=true;observer?.disconnect();if(d.open)d.close();d.remove();if(origin?.isConnected&&!origin.disabled)origin.focus({preventScroll:true});resolve(ok)}
  const yes=action(confirmLabel,()=>finish(true)),no=action('Cancel',()=>finish(false));yes.classList.add(danger?'paradox-confirm-danger':'paradox-confirm-accept');no.autofocus=true;
  bar.append(yes,no);d.append(heading,body,bar);owner.append(d);
  d.addEventListener('cancel',e=>{e.preventDefault();finish(false)});d.addEventListener('close',()=>finish(false));
  observer=new MutationObserver(()=>{if(!d.isConnected||!owner.isConnected||owner.tagName==='DIALOG'&&!owner.open)finish(false)});observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
  try{d.showModal();no.focus({preventScroll:true})}catch{finish(false)}
 })
}
