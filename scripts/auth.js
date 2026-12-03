'use strict';
const creatorLabel='paradoxcreator';
const gate=document.querySelector('#auth-gate'),form=document.querySelector('#login-form'),notice=document.querySelector('#auth-message'),submit=document.querySelector('#sign-in'),connection=document.querySelector('#connection-status'),nav=document.querySelector('.nav'),tools=document.querySelector('.tools'),footer=document.querySelector('.status');
let busy=false;
function lock(message=''){
  authorized=null;stopWorkspacePolling();refreshCreatorAvatar();setUnreadNotificationCount(0);applyPersonalTheme(null);++viewVersion;showcaseTags.clear();showcaseSearch='';showcasePage=0;showcaseArc='1';main.replaceChildren();main.hidden=true;nav.hidden=true;tools.hidden=true;closeMenu();
  if(dialog.open)dialog.close();
  gate.hidden=false;notice.textContent=message;footer.textContent='PARADOX / Private workspace · Sign-in required · Content storage not configured.';
}
function unlock(user){
  authorized=user;applyPersonalTheme(user.prefs?.paradoxAppearance);refreshCreatorAvatar();gate.hidden=true;nav.hidden=false;tools.hidden=false;main.hidden=false;notice.textContent='';
  footer.textContent='PARADOX / Signed in · Characters database connected · Portrait uploads, character tags and Plot categories available · Other sections pending.';show(location.hash.slice(1)||'home');startWorkspacePolling();
}
async function accept(user){
  if(!user||!Array.isArray(user.labels)||!user.labels.includes(creatorLabel)){
    let ended=true;
    try{await request('/account/sessions/current','DELETE')}catch(e){ended=e.status===401}
    if(ended)fallback='';
    lock(ended?'This account has not been authorized by the project owner.':'Access denied. Session could not be ended; please contact the project owner.');
    return false;
  }
  unlock(user);return true;
}
function errorMessage(e){if(e.status===401)return 'Sign-in failed. Check your email and password, and make sure your account was created in Appwrite.';if(e.status===429)return 'Too many attempts. Try again later.';if(e.status===403)return 'Appwrite denied the request. Check the registered website hostname and project settings.';if(e.status===409)return 'An existing session may still be active. Reload the page or contact the project owner.';return 'Could not connect. Check your internet connection, the Appwrite project and its registered hostname.'}
function setBusy(value){busy=value;submit.disabled=value;submit.textContent=value?'Connecting…':'Sign in';}
form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||authorized)return;setBusy(true);notice.textContent='';
  const email=form.elements.email.value.trim(),password=form.elements.password.value;
  form.elements.password.value='';
  try{
    await request('/account/sessions/email','POST',{email,password});
    await accept(await request('/account'));
  }catch(err){lock(errorMessage(err))}
  finally{setBusy(false)}
});
async function logout(){
  if(busy||appearanceSaving)return;setBusy(true);
  try{await request('/account/sessions/current','DELETE');fallback='';form.reset();lock('Signed out.')}
  catch(e){if(e.status===401){fallback='';form.reset();lock('Signed out.')}else{document.querySelector('#dialog-title').textContent='Sign-out failed';document.querySelector('#dialog-text').textContent='The server session could not be ended. Please try again before leaving a shared device.';if(!dialog.open)dialog.showModal()}}
  finally{setBusy(false)}
}
async function initialize(){
  lock();setBusy(true);
  request('/ping').then(()=>{connection.textContent='Appwrite connection available.'}).catch(()=>{connection.textContent='Connection check not confirmed. Sign-in may still work.'});
  try{await accept(await request('/account'))}catch(e){if(e.status!==401)notice.textContent=errorMessage(e)}finally{setBusy(false)}
}
