/* ---------- audio player ---------- */
const AU={el:null,ch:null,err:false};
const AKEY='books-audio-'+BOOK+'-';
function hasAudio(id){return isNum(id)}
function tfmt(s){if(!isFinite(s)||s<0)s=0;s=Math.floor(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function listenCard(id){if(!hasAudio(id))return '';const pos=+(localStorage.getItem(AKEY+id)||0),cur=AU.ch==id;
 return `<div class="listen"><button class="btn" data-a="aplay" data-ch="${id}">${cur&&AU.el&&!AU.el.paused?'Pause':pos>5?'Continue listening':'Listen to Chapter '+id}</button><span class="muted">${pos>5&&!cur?'from '+tfmt(pos)+' · ':''}The player stays at the bottom of the screen while you work on the tasks.</span></div>`}
function aBar(){let b=document.getElementById('player');if(b)return b;
 b=document.createElement('div');b.id='player';b.className='player';b.setAttribute('role','region');b.setAttribute('aria-label','Audio player');
 b.innerHTML=`<div class="pin"><button class="pp" data-p="toggle" aria-label="Play">▶</button><button class="sk sb" data-p="back" aria-label="Back 10 seconds">−10</button><button class="sk sf" data-p="fwd" aria-label="Forward 10 seconds">+10</button>
 <span id="ptitle" class="ptl"></span><span id="ptime" class="ptm muted">0:00 / 0:00</span><input id="pseek" type="range" min="0" max="1000" value="0" aria-label="Position in the chapter">
 <button class="spd" data-p="speed" aria-label="Playback speed">1×</button><button class="cl" data-p="close" aria-label="Close the player">✕</button></div><div id="pmsg" class="pmsg" role="status"></div>`;
 document.body.appendChild(b);
 const a=AU.el=new Audio();a.preload='metadata';
 const seek=b.querySelector('#pseek');let drag=false;
 seek.addEventListener('input',()=>{drag=true;if(a.duration)b.querySelector('#ptime').textContent=tfmt(seek.value/1000*a.duration)+' / '+tfmt(a.duration)});
 seek.addEventListener('change',()=>{if(a.duration)a.currentTime=seek.value/1000*a.duration;drag=false});
 const upd=()=>{if(!drag&&a.duration)seek.value=Math.round(a.currentTime/a.duration*1000);b.querySelector('#ptime').textContent=tfmt(a.currentTime)+' / '+tfmt(a.duration);
   if(AU.ch&&a.currentTime>0){if(a.duration&&a.duration-a.currentTime<3)localStorage.removeItem(AKEY+AU.ch);else localStorage.setItem(AKEY+AU.ch,Math.floor(a.currentTime))}};
 a.addEventListener('timeupdate',upd);a.addEventListener('loadedmetadata',upd);
 const st=()=>{const p=b.querySelector('.pp');p.textContent=a.paused?'▶':'❚❚';p.setAttribute('aria-label',a.paused?'Play':'Pause');syncCards()};
 a.addEventListener('play',st);a.addEventListener('pause',st);a.addEventListener('ended',()=>{localStorage.removeItem(AKEY+AU.ch);st()});
 a.addEventListener('waiting',()=>msg('Loading…'));a.addEventListener('playing',()=>msg(''));
 a.addEventListener('error',()=>{if(!AU.ch)return;AU.err=true;msg('The recording for this chapter could not be loaded. Check your connection and press play to try again.');st()});
 b.addEventListener('click',e=>{const t=e.target.closest('[data-p]');if(!t)return;const p=t.dataset.p;
  if(p=='toggle'){if(AU.err){AU.err=false;load(AU.ch,a.currentTime||+(localStorage.getItem(AKEY+AU.ch)||0))}a.paused?a.play().catch(()=>{}):a.pause()}
  if(p=='back')a.currentTime=Math.max(0,a.currentTime-10);
  if(p=='fwd')a.currentTime=Math.min(a.duration||1e9,a.currentTime+10);
  if(p=='speed'){const S=[1,1.1,1.25,0.75,0.9],i=(S.indexOf(a.playbackRate)+1)%S.length;a.playbackRate=S[i];t.textContent=String(S[i]).replace('0.','.')+'×';try{localStorage.setItem(AKEY+'rate',S[i])}catch(_){}}
  if(p=='close'){a.pause();b.classList.remove('on');document.body.classList.remove('hasp');AU.ch=null;syncCards()}});
 const r=+(localStorage.getItem(AKEY+'rate')||1);a.playbackRate=r;a.defaultPlaybackRate=r;b.querySelector('.spd').textContent=String(r).replace('0.','.')+'×';
 if('mediaSession' in navigator){const m=navigator.mediaSession;try{m.setActionHandler('play',()=>a.play());m.setActionHandler('pause',()=>a.pause());m.setActionHandler('seekbackward',()=>a.currentTime-=10);m.setActionHandler('seekforward',()=>a.currentTime+=10)}catch(_){}}
 return b}
function msg(t){const m=document.getElementById('pmsg');if(m)m.textContent=t}
function load(id,from){const a=AU.el;a.src=AUDIO_URL(id);a.load();
 const go=()=>{if(from>0)try{a.currentTime=from}catch(_){}a.removeEventListener('loadedmetadata',go)};a.addEventListener('loadedmetadata',go)}
function aPlay(id){const b=aBar(),a=AU.el;
 if(AU.ch==id&&!AU.err){a.paused?a.play().catch(()=>{}):a.pause();return}
 AU.ch=id;AU.err=false;msg('');b.querySelector('#ptitle').textContent='Chapter '+id+': '+C[id].title.replace(/<[^>]+>/g,'');
 b.classList.add('on');document.body.classList.add('hasp');
 load(id,+(localStorage.getItem(AKEY+id)||0));a.play().catch(()=>{});
 if('mediaSession' in navigator)try{navigator.mediaSession.metadata=new MediaMetadata({title:'Chapter '+id+': '+C[id].title.replace(/<[^>]+>/g,''),artist:B.title,album:'Books'})}catch(_){}}
function syncCards(){document.querySelectorAll('[data-a=aplay]').forEach(x=>{const id=x.dataset.ch,cur=AU.ch==id,play=cur&&AU.el&&!AU.el.paused,pos=+(localStorage.getItem(AKEY+id)||0);
 x.textContent=play?'Pause':x.dataset.l?x.dataset.l:x.classList.contains('sm')?'Play the chapter':pos>5?'Continue listening':'Listen to Chapter '+id;x.classList.toggle('playing',play)})}
