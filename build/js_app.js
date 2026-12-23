/* ---------- day and night button ---------- */
const dnLabel=()=>NM.mode=='night'?'Day mode':'Night mode';
const dnBtn=()=>`<button class="nite" data-dn aria-label="${dnLabel()}" title="${dnLabel()}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="mo" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/><g class="su"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g></svg></button>`;
document.addEventListener('click',ev=>{if(!ev.target.closest('[data-dn]'))return;NM.toggle();document.querySelectorAll('[data-dn]').forEach(b=>{b.title=dnLabel();b.setAttribute('aria-label',dnLabel())})});
/* ---------- installable app ---------- */
let INSTALL=null;
const STANDALONE=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();INSTALL=e;document.querySelectorAll('.inst').forEach(x=>x.outerHTML=installHint())});
addEventListener('appinstalled',()=>{INSTALL=null;try{localStorage.setItem('books-inst','1')}catch(_){}document.querySelectorAll('.inst').forEach(x=>x.remove())});
if('serviceWorker' in navigator&&(location.protocol=='https:'||location.hostname=='localhost'))addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
function installHint(){if(STANDALONE())return '';let off='';try{off=localStorage.getItem('books-inst')}catch(_){}if(off)return '';
 if(INSTALL)return `<div class="inst"><p><b>Install Books on this device.</b> It opens like an app, full screen, from your home screen.</p><span class="pn"><button class="btn sm" data-a="install">Install</button><button class="btn q sm" data-a="instoff">Not now</button></span></div>`;
 if(IOS)return `<div class="inst"><p><b>Add Books to your home screen.</b> In Safari, tap <span class="shr" aria-label="Share">Share <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg></span>, then <b>Add to Home Screen</b>. It will open like an app.</p><span class="pn"><button class="btn q sm" data-a="instoff">Got it</button></span></div>`;
 return ''}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a=install],[data-a=instoff]');if(!b)return;
 if(b.dataset.a=='install'&&INSTALL){INSTALL.prompt();INSTALL.userChoice.finally(()=>{INSTALL=null;document.querySelectorAll('.inst').forEach(x=>x.remove())});return}
 try{localStorage.setItem('books-inst','1')}catch(_){}document.querySelectorAll('.inst').forEach(x=>x.remove())});
/* no pinch or double-tap zoom on phones (iOS ignores user-scalable=no) */
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener('touchmove',e=>{if(e.touches.length>1||(e.scale&&e.scale!==1))e.preventDefault()},{passive:false});
let LASTTAP=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-LASTTAP<300&&!e.target.closest('input,textarea,select'))e.preventDefault();LASTTAP=n},{passive:false});
