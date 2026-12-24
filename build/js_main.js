/* ---------- server ---------- */
const SB_URL='https://sbpqwwsnvbpfwqoxfpza.supabase.co',SB_KEY='sb_publishable_H3ue62zAaSeDFN2UGcfcWA_HlMlw2-5';
const sb=window.__SB__||supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'noeon-books-auth'}});
let ME=null,PROF=null,TEACHERS=[],S={},RECOVERY=false;
const ckey=()=>'books-v1:'+BOOK+':'+ME.id,dkey=()=>'books-data:'+BOOK+':'+ME.id;
const save=()=>{if(!ME)return;try{localStorage.setItem(ckey(),JSON.stringify(S))}catch(e){}};
const st=id=>S[id]||(S[id]={v:{},done:false,show:false});
const FT=e=>e.ch=='FT',ftDone=()=>!!C.FT&&C.FT.secs[0].ex.every(e=>S[e.id]&&S[e.id].done);
const nice=e=>{const m=String(e&&e.message||e||'');
 if(/Invalid login/i.test(m))return 'The email or password is not correct.';
 if(/already registered|already been registered/i.test(m))return 'There is already an account with this email. Sign in instead.';
 if(/Password should be|at least 6/i.test(m))return 'The password must be at least 6 characters long.';
 if(/valid email|invalid format|Unable to validate email/i.test(m))return 'Check the email address.';
 if(/INVALID_CODE/.test(m))return 'This teacher code does not exist. Check it with your teacher.';
 if(/fetch|network|Failed to/i.test(m))return 'No connection to the server. Check your internet and try again.';
 if(/rate limit|too many/i.test(m))return 'Too many attempts. Wait a minute and try again.';
 return m||'Something went wrong. Try again.'};
async function pages(build){let out=[],from=0;for(;;){const {data,error}=await build().range(from,from+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out;from+=1000}}

/* ---------- saving ---------- */
let timer=null,busy=false,offline=false;
function syncMsg(t,off){const el=document.getElementById('sync');if(el){el.textContent=t;el.classList.toggle('off',!!off)}}
function mark(id){const s=st(id);s.dirty=(s.dirty||0)+1;save();clearTimeout(timer);timer=setTimeout(flush,1200);syncMsg('Saving…')}
function rowOf(id){const s=S[id],e=E[id],fs=AUTO(e)?fields(e):[],m=AUTO(e)?marks(e,s):{},r=fs.filter(x=>m[x.k]).length;
 return {book:BOOK,ex_id:id,answers:s.v||{},done:!!s.done,shown:!!(s.show||s.peek),score:s.done&&AUTO(e)?r:null,total:AUTO(e)?fs.length:null,
  first_score:s.first?s.first.r:null,first_total:s.first?s.first.t:null,first_at:s.first?s.first.at:null,first_answers:s.first?s.first.v:null,attempts:s.att||0}}
async function flush(){if(!ME||busy)return;const ids=Object.keys(S).filter(k=>S[k].dirty&&E[k]);if(!ids.length){syncMsg(offline?'':'');return}
 busy=true;const snap=Object.fromEntries(ids.map(k=>[k,S[k].dirty]));
 try{const {error}=await sb.from('reader_progress').upsert(ids.map(rowOf),{onConflict:'user_id,book,ex_id'});if(error)throw error;
  ids.forEach(k=>{if(S[k]&&S[k].dirty===snap[k])delete S[k].dirty});save();offline=false;syncMsg('Saved');setTimeout(()=>{if(!busy&&!Object.values(S).some(x=>x.dirty))syncMsg('')},1800)}
 catch(err){offline=true;syncMsg('Not saved yet. Your answers are kept on this device and will be sent when the connection is back.',1)}
 finally{busy=false;if(Object.values(S).some(x=>x.dirty))setTimeout(flush,offline?15000:300)}}
addEventListener('online',flush);addEventListener('pagehide',()=>{save()});document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')flush()});

/* ---------- session ---------- */
async function loadBook(){B=null;BOOKERR='';let meta,main,teach=null;
 try{const [a,b,c,d]=await Promise.all([sb.from('reader_books').select('slug,title,level,chapters,theme').eq('slug',BOOK).maybeSingle(),
   sb.from('reader_data').select('data').eq('book',BOOK).eq('part','main').maybeSingle(),
   sb.from('reader_data').select('data').eq('book',BOOK).eq('part','teacher').maybeSingle(),
   sb.from('reader_access').select('texts,open,opens_at').eq('book',BOOK).eq('student_id',ME.id).maybeSingle()]);
  const e=[a,b,c,d].find(x=>x.error);if(e)throw e.error;meta=a.data;main=b.data&&b.data.data;teach=c.data&&c.data.data;MYTEXTS=d.data?d.data.texts:[];
  if(!meta||!main){try{localStorage.removeItem(dkey())}catch(e){}BOOKERR=meta&&d.data&&d.data.open?`This book opens on ${dstr(d.data.opens_at)}.`:'This book is not open for you. Ask your teacher to open it.';return}
  try{localStorage.setItem(dkey(),JSON.stringify({meta,main,teach}))}catch(e){}}
 catch(e){let k=null;try{k=JSON.parse(localStorage.getItem(dkey())||'null')}catch(_){}if(!k){BOOKERR=nice(e);return}({meta,main,teach}=k);MYTEXTS=[]}
 setBook(meta,main,teach);loadMyWords().then(refreshWords)}
async function startSession(user){ME=user;S={};
 try{S=JSON.parse(localStorage.getItem(ckey()))||{}}catch(e){S={}}
 const [{data:p},rows,t]=await Promise.all([
  sb.from('profiles').select('id,display_name,role,teacher_code').eq('id',ME.id).maybeSingle(),
  BOOK?pages(()=>sb.from('reader_progress').select('*').eq('user_id',ME.id).eq('book',BOOK).order('ex_id')).catch(()=>null):[],
  sb.rpc('reader_my_teachers')]);
 PROF=p||{display_name:(ME.email||'').split('@')[0],role:'student'};TEACHERS=(t&&t.data||[]).map(x=>x.teacher_name);
 if(BOOK)await loadBook();else{try{await loadShelf()}catch(e){BOOKERR=nice(e)}}
 const fresh={};if(rows)rows.forEach(r=>{fresh[r.ex_id]={v:r.answers||{},done:r.done,show:false,peek:r.shown,att:r.attempts||0,
  first:r.first_at?{r:r.first_score,t:r.first_total,at:r.first_at,v:r.first_answers||{}}:undefined}});
 Object.keys(S).forEach(k=>{if(S[k].dirty||!rows)fresh[k]=S[k]});S=fresh;
 save();flush();render()}
function endSession(){document.body.classList.remove('wide','tbar','root');wclose();ME=null;PROF=null;S={};TD=null;LINKS=null;RST={};WHOSEL='';ACC={};SHELF=[];B=null;TEACHERS=[];PENDING='';MODE='in';render()}
async function signOut(){await flush();if(Object.values(S).some(x=>x.dirty)&&!confirm('Some answers have not reached the server yet. Sign out anyway? They will stay on this device.'))return;
 if(!Object.values(S).some(x=>x.dirty))try{localStorage.removeItem(ckey());Object.keys(localStorage).filter(k=>k.endsWith(':'+ME.id)&&(k.startsWith('books-data:')||k.startsWith('books-last:')||k.startsWith('books-who:'))).forEach(k=>localStorage.removeItem(k))}catch(e){}
 await sb.auth.signOut();endSession();history.replaceState(null,'',location.pathname+location.search)}

/* ---------- sign in / sign up ---------- */
let MODE='in';const CODE=(new URLSearchParams(location.search).get('code')||new URLSearchParams(location.search).get('t')||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
if(CODE)MODE='up';
function authHTML(){document.getElementById('top').innerHTML='';
 if(RECOVERY)return `<div class="auth"><h1>Books</h1><p class="lead">Choose a new password.</p><form id="f-new" novalidate>
  <label class="fld"><span>New password</span><input type="password" name="pw" autocomplete="new-password" minlength="6" required><small>At least 6 characters.</small></label>
  <p class="err" id="err" role="alert"></p><button class="btn">Save the new password</button></form></div>`;
 const up=MODE=='up',rs=MODE=='reset';
 return `<div class="auth"><h1>Books</h1><p class="lead">Audiobooks with tasks. Sign in to open your books, save your answers and show your teacher your progress.</p>
 <div class="tabs" role="tablist"><button role="tab" aria-selected="${!up&&!rs}" data-mode="in">Sign in</button><button role="tab" aria-selected="${up}" data-mode="up">Create an account</button></div>
 <form id="f-auth" novalidate>
 ${up?`<label class="fld"><span>Your name</span><input name="name" autocomplete="name" maxlength="60" required><small>Your teacher will see this name.</small></label>`:''}
 <label class="fld"><span>Email</span><input type="email" name="email" autocomplete="email" required></label>
 ${rs?'':`<label class="fld"><span>Password</span><input type="password" name="pw" autocomplete="${up?'new-password':'current-password'}" minlength="6" required>${up?'<small>At least 6 characters.</small>':''}</label>`}
 ${up?`<label class="fld"><span>Teacher code</span><input name="code" value="${q(CODE)}" autocomplete="off" autocapitalize="characters" maxlength="12"><small>Your teacher will give you this code. You can also add it later.</small></label>`:''}
 <p class="err" id="err" role="alert"></p>
 <button class="btn">${up?'Create an account':rs?'Send a link':'Sign in'}</button></form>
 ${rs?`<p class="small">We will email you a link. Open it on this device to choose a new password. <button class="link" data-mode="in">Back to sign in</button></p>`:
  up?`<p class="small">Do you already use NOEON Words? Then you have an account: sign in with the same email and password.</p>`:`<p><button class="link" data-mode="reset">Forgot your password?</button></p><p class="small">If you use NOEON Words, sign in with the same email and password.</p>`}
 </div>`}
async function onAuth(form){const d=Object.fromEntries(new FormData(form)),err=document.getElementById('err'),btn=form.querySelector('.btn');err.textContent='';
 const email=(d.email||'').trim();
 if(form.id=='f-new'){if((d.pw||'').length<6){err.textContent=nice('at least 6');return}
  btn.disabled=true;const {error}=await sb.auth.updateUser({password:d.pw});btn.disabled=false;if(error){err.textContent=nice(error);return}
  RECOVERY=false;const {data}=await sb.auth.getSession();if(data.session)await startSession(data.session.user);return}
 if(!/^\S+@\S+\.\S+$/.test(email)){err.textContent='Check the email address.';return}
 if(MODE=='reset'){btn.disabled=true;const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});btn.disabled=false;
  err.textContent=error?nice(error):'';if(!error){err.style.color='var(--ok)';err.textContent='Done. Check your email (and the spam folder).'};return}
 if((d.pw||'').length<6){err.textContent=nice('at least 6');return}
 if(MODE=='up'&&!(d.name||'').trim()){err.textContent='Write your name.';return}
 btn.disabled=true;btn.textContent='Please wait…';
 try{let r;
  if(MODE=='up'){r=await sb.auth.signUp({email,password:d.pw,options:{data:{display_name:d.name.trim()}}});if(r.error)throw r.error;
   if(!r.data.session){r=await sb.auth.signInWithPassword({email,password:d.pw});if(r.error)throw r.error}
   const code=(d.code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
   if(code){const k=await sb.rpc('link_to_teacher',{_code:code});if(k.error)PENDING=nice(k.error)}}
  else{r=await sb.auth.signInWithPassword({email,password:d.pw});if(r.error)throw r.error}
  await startSession(r.data.session.user)}
 catch(e){err.textContent=nice(e);btn.disabled=false;btn.textContent=MODE=='up'?'Create an account':'Sign in'}}
let PENDING='';
async function addCode(form){const code=new FormData(form).get('code').toUpperCase().replace(/[^A-Z0-9]/g,''),err=form.parentNode.querySelector('.err');
 if(!code){err.textContent='Write the code.';return}
 const {data,error}=await sb.rpc('link_to_teacher',{_code:code});if(error){err.textContent=nice(error);return}
 TEACHERS=[...new Set([...TEACHERS,(data&&data[0]&&data[0].teacher_name)||'your teacher'])];PENDING='';render()}

/* ---------- student pages ---------- */
function marks(e,s){s=s||st(e.id);const m={};fields(e).forEach(x=>{const v=(s.v||{})[x.k];m[x.k]=(v==null||v==='')?null:x.ok(v)});return m}
function prog(c){const a=c.secs.flatMap(s=>s.ex).filter(e=>AUTO(e)&&!STAR(e));return a.filter(e=>S[e.id]&&S[e.id].done).length/a.length}
function bar(){const t=PROF.role=='teacher';
 return `<div class="bar"><a class="link" href="/" style="margin-right:auto">All books</a><span>Signed in as <b>${q(PROF.display_name)}</b></span>${t?'<button class="btn" data-go="t">Teacher area</button>':''}${dnBtn()}<button class="link" data-a="out">Sign out</button></div>`}
function codeBox(){if(PROF.role=='teacher')return '';
 if(TEACHERS.length&&!PENDING)return '';
 return `<div class="note"><b>Add your teacher’s code</b> so that your teacher can see your progress.<form id="f-code"><input name="code" aria-label="Teacher code" maxlength="12" autocomplete="off"><button class="btn">Add</button></form><p class="err" role="alert" style="margin:8px 0 0">${q(PENDING)}</p></div>`}
function home(){const T=B.theme;const row=id=>{const c=C[id],n=/^\d/.test(id),p=Math.round(prog(c)*100);return `<button data-go="${id}"><span class="k">${n?id:''}</span><span>${f(c.title)}${c.grammar?`<small>${f(c.grammar)}</small>`:''}</span><span class="pc">${p?p+'%':''}</span></button>`};
 top_('');return `${bar()}<div class="cover"><h1>${f(B.title)}</h1><p class="lead">${f(T.lead||'Choose a chapter.')}</p></div>
 ${installHint()}${codeBox()}
 ${motif()}
 <div class="list">${ORDER.map(row).join('')}</div>
 <p class="small">For the listening tasks, read the task first, listen once without writing, and then listen again. NS means “not stated”: the chapter does not give this information. Your answers are saved to your account${TEACHERS.length?`, and ${q(TEACHERS.join(', '))} can see them`:''}.</p>
 ${T.credit?`<p class="small">${f(T.credit)}</p>`:''}`}
function top_(id){const c=C[id];document.getElementById('top').innerHTML=c?`<nav class="top"><div><button class="home" data-go="" aria-label="All chapters"><span class="lng">All chapters</span><span class="sht" aria-hidden="true">‹ ${isNum(id)?id:''}</span></button><span class="secs">${secBar(id)}</span>${testOpen(id)?'':dictBtn()}${dnBtn()}</div></nav>`:''}
function testBox(){const es=C.FT.secs[0].ex;if(!ftDone())return '';let r=0,t=0;es.forEach(e=>{const m=marks(e);fields(e).forEach(x=>{t++;if(m[x.k])r++})});const g=r>=t*.9?'Excellent':r>=t*.75?'Good':r>=t*.6?'Satisfactory':'Go back to the reviews and try again';return `<div class="result" id="res"><strong>${r} out of ${t}</strong>${g}. The correct answers are shown below.</div>`}
function chap(id){const c=C[id],n=/^\d/.test(id);top_(id);const k=ORDER.indexOf(id);
 return `<h1>${n?`<span class="num">${id}</span>`:''}${f(c.title)}</h1>${tabsHTML(id,'x')}<p class="intro">${f(c.intro)}</p>${secMap(id)}${listenCard(id)}${WHINT(id)}${id=='FT'?testBox():''}`+c.secs.map(s=>`${s.title?`<h2 id="s-${s.k}"${s.k=='while'&&hasAudio(id)?' class="hw"':''}>${s.title}${s.k=='grammar'?': '+f(c.grammar[0].toLowerCase()+c.grammar.slice(1)):''}${s.k=='while'&&hasAudio(id)?`<button class="btn q sm" data-a="aplay" data-ch="${id}">Play the chapter</button>`:''}${s.k=='star'?STARH:''}</h2>${s.k=='star'?STARP():''}`:''}${s.box?`<div class="gbox"><h4>${f(s.box.t)}</h4><ul>${s.box.i.map(x=>`<li>${f(x)}</li>`).join('')}</ul></div>`:''}${s.ex.map(exHTML).join('')}${s.k=='vocab'?wordsBox(id):''}`).join('')
 +(id=='FT'?`<div class="act" style="padding:0">${ftDone()?'<button class="btn q" data-a="ftreset">Take the test again</button>':'<button class="btn" data-a="finish">Finish the test</button><span class="score" id="warn" role="status"></span>'}</div>`:'')
 +`<div class="nav">${k?`<button class="btn q" data-go="${ORDER[k-1]}">Previous: ${f(C[ORDER[k-1]].title)}</button>`:'<span></span>'}${k<ORDER.length-1?`<button class="btn" data-go="${ORDER[k+1]}">Next: ${f(C[ORDER[k+1]].title)}</button>`:''}</div>`}
function check(id){const e=E[id],s=st(id),fs=fields(e);s.done=true;s.show=false;s.att=(s.att||0)+1;
 if(!s.first){const m=marks(e,s);s.first={r:fs.filter(x=>m[x.k]).length,t:fs.length,at:new Date().toISOString(),v:JSON.parse(JSON.stringify(s.v||{}))}}mark(id);refreshWords();syncSecs()}

/* ---------- routing ---------- */
const app=document.getElementById('app');let LOADING=false;
async function render(){let id=decodeURIComponent(location.hash.slice(1));wclose();
 if(!ME||!PROF){app.innerHTML=authHTML();return}
 if(BOOKERR&&!(BOOK?B:SHELF.length)){top_('');document.body.classList.remove('wide','tbar');app.innerHTML=`<div class="bar">${BOOK?'<a class="link" href="/" style="margin-right:auto">All books</a>':''}<button class="link" data-a="out">Sign out</button></div><h1>Books</h1><p class="lead">${q(BOOKERR)}</p><p><button class="btn" data-a="again">Try again</button></p>`;return}
 if(!BOOK){if(PROF.role=='teacher'&&!id){id='t';history.replaceState(null,'','#t')}
  if(id=='t'||id.startsWith('t/')){if(PROF.role!='teacher'){location.hash='';return}return rRender(id)}
  document.body.classList.remove('wide','tbar','root');document.getElementById('top').innerHTML='';app.innerHTML=catalog();return}
 if(id=='t'||id.startsWith('t/')||id=='l'||id.startsWith('l/')){if(PROF.role!='teacher'){location.hash='';return}const r=route(id);if(r!==id)history.replaceState(null,'','#'+r);return lRender(r)}
 document.body.classList.remove('wide','tbar','root');
 const tx=id.match(/^(\d+)\/text$/);
 if(tx&&C[tx[1]]){top_('');document.getElementById('top').innerHTML='<nav class="top"><div><button class="home" data-go="">All chapters</button>'+dictBtn()+dnBtn()+'</div></nav>';if(!TXT[tx[1]])app.innerHTML='<p class="muted">Loading the chapter…</p>';const h=await sText(tx[1]);if(decodeURIComponent(location.hash.slice(1))!==id)return;app.innerHTML=h;syncCards();return}
 if(C[id])try{localStorage.setItem(lastKey(),JSON.stringify({b:BOOK,c:id}))}catch(e){}
 app.innerHTML=C[id]?chap(id):home();if(C[id])wrapWords(app);syncCards();spy();document.querySelectorAll('[data-bank]').forEach(used)}
function go(id){id=route(id);const cur=location.hash.slice(1),keep=!BOOK&&id.startsWith('t/s/')&&cur.startsWith('t')&&innerWidth>900,same=false;if(cur===id){render()}else{try{history[same?'replaceState':'pushState'](null,'','#'+id)}catch(e){location.hash=id}render()}if(!keep){scrollTo(0,0);app.focus({preventScroll:true})}}
addEventListener('popstate',render);addEventListener('hashchange',render);
function redraw(id){const o=document.getElementById('x'+id);const t=document.createElement('div');t.innerHTML=exHTML(E[id]);wrapWords(t.firstElementChild);o.replaceWith(t.firstElementChild);const n=document.getElementById('x'+id),b=n.querySelector('[data-bank]');if(b)used(b);const a=n.querySelector('[data-a="check"]');if(a)a.focus({preventScroll:true})}
function used(b){const s=b.closest('.ex'),vals=[...s.querySelectorAll('input.gap')].map(i=>norm(i.value));b.querySelectorAll('button').forEach(x=>x.classList.toggle('used',vals.includes(norm(x.dataset.w))))}
let last=null,arm=0;
document.addEventListener('focusin',e=>{if(e.target.matches('input.gap'))last=e.target});
function store(t){const x=t.closest('.ex');if(!x||t.dataset.k==null||!ME)return;const id=x.dataset.e;st(id).v[t.dataset.k]=t.value;mark(id);const b=x.querySelector('[data-bank]');if(b)used(b)}
document.addEventListener('input',e=>store(e.target));document.addEventListener('change',e=>store(e.target));
document.addEventListener('submit',e=>{e.preventDefault();const t=e.target;if(t.id=='f-code')addCode(t);else onAuth(t)});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.matches('input.gap')){e.preventDefault();const a=[...app.querySelectorAll('input.gap')],n=a[a.indexOf(e.target)+1];if(n)n.focus()}
 if(e.key=='Enter'&&e.target.matches('tr.click')){go(e.target.dataset.go)}});
document.addEventListener('click',ev=>{const tr=ev.target.closest('tr.click');if(tr&&!ev.target.closest('button'))return go(tr.dataset.go);
 const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.mode){MODE=b.dataset.mode;render();const i=app.querySelector('input');if(i)i.focus();return}
 if(b.dataset.go!=null)return go(b.dataset.go);
 if(b.dataset.j){(document.getElementById('s-'+b.dataset.j)||document.getElementById(b.dataset.j)).scrollIntoView();return}
 const x=b.closest('.ex');
 if(b.dataset.w){const g=[...x.querySelectorAll('input.gap')],t=last&&x.contains(last)&&(!last.value||document.activeElement===last)?last:g.find(i=>!i.value);if(t){t.value=b.dataset.w;store(t);last=null}return}
 const a=b.dataset.a;if(!a)return;
 if(a=='out')return signOut();
 if(a=='again'){return startSession(ME)}
 if(a=='trefresh'){TD=null;LINKS=null;RST={};return render()}
 if(a=='print'){return window.print()}
 if(a=='aplay'){return aPlay(b.dataset.ch)}
 if(a=='tvclose'||a=='install'||a=='instoff')return;
 const id=x&&x.dataset.e;
 if(a=='check'){check(id);redraw(id)}
 if(a=='show'){st(id).show=true;st(id).peek=true;mark(id);redraw(id)}
 if(a=='reset'){const o=st(id);S[id]={v:{},done:false,show:false,peek:o.peek,first:o.first,att:o.att};mark(id);redraw(id);refreshWords();syncSecs()}
 if(a=='finish'){const es=C.FT.secs[0].ex;let miss=0;es.forEach(e=>Object.values(marks(e)).forEach(v=>v===null&&miss++));if(miss&&!arm){arm=1;document.getElementById('warn').textContent=`${miss} ${miss==1?'answer is':'answers are'} missing. Press again to finish anyway.`;return}arm=0;es.forEach(e=>{check(e.id);S[e.id].show=true;mark(e.id)});render();scrollTo(0,0)}
 if(a=='ftreset'){C.FT.secs[0].ex.forEach(e=>{const o=st(e.id);S[e.id]={v:{},done:false,show:false,peek:o.peek,first:o.first,att:o.att};mark(e.id)});render();scrollTo(0,0)}});

/* ---------- start ---------- */
(async()=>{app.innerHTML='<p class="muted" style="margin-top:20vh;text-align:center">Loading…</p>';
 sb.auth.onAuthStateChange((ev,session)=>{if(ev=='PASSWORD_RECOVERY'){RECOVERY=true;ME=null;render()}if(ev=='SIGNED_OUT'&&ME)endSession()});
 try{const {data}=await sb.auth.getSession();if(data.session&&!RECOVERY)await startSession(data.session.user);else render()}
 catch(e){render()}})();
