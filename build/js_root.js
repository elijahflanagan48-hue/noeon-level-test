/* ---------- access: which books and texts a student has ---------- */
let ACC={},SHELF=[],LINKS=null;
const accOf=(u,b)=>(ACC[u]||{})[b];
const isOpen=a=>!!(a&&a.open&&new Date(a.opens_at)<=new Date());
const dstr=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'long'});
const accText=a=>!a||!a.open?'Closed':isOpen(a)?'Open':'Opens '+dstr(a.opens_at);
async function setAcc(u,b,patch){const old=accOf(u,b),row={book:b,student_id:u,open:!!(old&&old.open),opens_at:old?old.opens_at:new Date().toISOString(),texts:old?old.texts:[],...patch};
 (ACC[u]=ACC[u]||{})[b]=row;const {error}=await sb.from('reader_access').upsert([{book:row.book,student_id:row.student_id,open:row.open,opens_at:row.opens_at,texts:row.texts}],{onConflict:'book,student_id'});
 if(error){if(old)ACC[u][b]=old;else delete ACC[u][b];throw error}}
async function loadAcc(){ACC={};(await pages(()=>sb.from('reader_access').select('*').order('book').order('student_id'))).forEach(a=>{(ACC[a.student_id]=ACC[a.student_id]||{})[a.book]=a})}
const tg=(on,label,data)=>`<button class="tg" role="switch" aria-checked="${!!on}" aria-label="${q(label)}" ${data}><i></i></button>`;
const dayVal=a=>{if(!a||!a.open||isOpen(a))return '';const d=new Date(a.opens_at);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const accRow=(u,b,name,label,extra)=>{const a=accOf(u,b);return `<li data-u="${u}" data-b="${b}"><span class="an">${name}<span class="muted as">${accText(a)}${extra||''}</span></span>${isOpen(a)?'':`<label class="ad"><span>Open from</span><input type="date" data-day value="${dayVal(a)}"></label>`}${tg(a&&a.open,label,'data-acc')}</li>`};
document.addEventListener('click',async ev=>{const t=ev.target.closest('.tg');if(!t||t.disabled)return;t.disabled=true;const li=t.closest('[data-u]'),u=li.dataset.u,b=li.dataset.b,on=t.getAttribute('aria-checked')!='true';
 try{if(t.dataset.txt){const a=accOf(u,b),n=+t.dataset.txt,s=new Set(a?a.texts:[]);on?s.add(n):s.delete(n);await setAcc(u,b,{texts:[...s].sort((x,y)=>x-y)})}
  else await setAcc(u,b,on?{open:true,opens_at:new Date().toISOString()}:{open:false})}
 catch(e){alert(nice(e))}if(TD)TD.at=0;const y=scrollY;await render();scrollTo(0,y)});
document.addEventListener('change',async ev=>{const t=ev.target;if(!t.matches('[data-day]')||!t.value)return;const li=t.closest('[data-u]');
 try{await setAcc(li.dataset.u,li.dataset.b,{open:true,opens_at:new Date(t.value+'T00:00:00').toISOString()})}catch(e){alert(nice(e))}if(TD)TD.at=0;const y=scrollY;await render();scrollTo(0,y)});

/* ---------- catalog ---------- */
const lastKey=()=>'books-last:'+ME.id;
async function loadShelf(){const {data,error}=await sb.from('reader_books').select('slug,title,level,position,chapters,theme').order('position');if(error)throw error;SHELF=data||[];
 if(PROF.role!='teacher')await loadAcc();
 SHELF.forEach(b=>b.done=0);const rows=await pages(()=>sb.from('reader_progress').select('book,ex_id,done').eq('user_id',ME.id).eq('done',true).order('book').order('ex_id'));
 SHELF.forEach(b=>{const n={};rows.forEach(r=>{if(r.book==b.slug){const [,c,k]=r.ex_id.match(/^(.*)-(\d+)$/)||[],m=b.chapters.find(x=>x.id==c);if(m&&!(m.last&&+k>m.last))n[c]=(n[c]||0)+1}});b.done=b.chapters.filter(c=>isNum(c.id)&&c.auto&&(n[c.id]||0)>=c.auto).length})}
const nch=b=>b.chapters.filter(c=>isNum(c.id)).length;
const plural=(n,w)=>n+' '+w+(n==1?'':'s');
function card(b,sub,href){const t=b.theme,in_=`<div class="cov" style="background:${q(t.p)}"><span style="font-family:${t.font?`'${q(t.font.family)}',`:''}Spectral,Georgia,serif">${f(b.title)}</span>${t.cover||''}</div><b>${f(b.title)}</b><span class="muted">${f(b.level)}, ${plural(nch(b),'chapter')}</span><span class="cs">${sub}</span>`;
 return href?`<a class="card" href="${href}">${in_}</a>`:`<div class="card shut">${in_}</div>`}
function catalog(){let last=null;try{last=JSON.parse(localStorage.getItem(lastKey())||'null')}catch(e){}
 const T=PROF.role=='teacher',ok=b=>T||isOpen(accOf(ME.id,b.slug)),lb=last&&SHELF.find(b=>b.slug==last.b&&ok(b)),lc=lb&&lb.chapters.find(c=>c.id==last.c);
 return `<div class="bar"><span>Signed in as <b>${q(PROF.display_name)}</b></span>${T?'<button class="btn" data-go="t">Teacher area</button>':''}${dnBtn()}<button class="link" data-a="out">Sign out</button></div><h1 class="big">Books</h1><p class="lead">Listen to a chapter, then do the tasks.</p>${installHint()}${codeBox()}
 ${lc?`<a class="cont" href="/${lb.slug}#${lc.id}"><span><span class="muted">Continue where you stopped</span><b>${f(lb.title)}${isNum(lc.id)?', Chapter '+lc.id:''}: ${f(lc.title)}</b></span><span class="btn">Continue</span></a>`:''}
 ${SHELF.length?`<div class="shelf">${SHELF.map(b=>card(b,ok(b)?(b.done?plural(b.done,'chapter')+' done':'Not started'):accText(accOf(ME.id,b.slug)),ok(b)?'/'+b.slug:'')).join('')}</div>`:`<div class="note"><b>No books yet.</b> ${TEACHERS.length?q(TEACHERS.join(', '))+' has not opened a book for you yet. When a book is open, it will appear here.':'Add your teacher’s code first. Then your teacher can open books for you.'}</div>`}`}

/* ---------- teacher: students, library, invite ---------- */
async function loadLinks(force){if(LINKS&&!force&&Date.now()-LINKS.at<60000)return LINKS;
 const ids=(await pages(()=>sb.from('links').select('student_id').eq('teacher_id',ME.id).order('student_id'))).map(x=>x.student_id);let ps=[],last={};
 for(let i=0;i<ids.length;i+=150){const part=ids.slice(i,i+150),[p,r]=await Promise.all([pages(()=>sb.from('profiles').select('id,display_name').in('id',part).order('id')),pages(()=>sb.from('reader_progress').select('user_id,book,ex_id,updated_at').in('user_id',part).order('user_id').order('book').order('ex_id'))]);
  ps=ps.concat(p);r.forEach(x=>{if(!last[x.user_id]||x.updated_at>last[x.user_id].updated_at)last[x.user_id]=x})}
 await loadAcc();
 return LINKS={at:Date.now(),list:ps.map(p=>({id:p.id,name:p.display_name||'(no name)',last:last[p.id]})).sort((a,b)=>a.name.localeCompare(b.name,'ru'))}}
const btitle=s=>(SHELF.find(b=>b.slug==s)||{title:s}).title;
function rLib(){return `<h1>Library</h1><p class="ins">Choose a book to see its keys, texts and results without a student.</p><div class="shelf">${SHELF.map(b=>card(b,plural(LINKS.list.filter(s=>accOf(s.id,b.slug)&&accOf(s.id,b.slug).open).length,'student'),'/'+b.slug+'#l/o/all')).join('')}</div>`}
async function rRender(id){const p=id.split('/');gnav('t');if(!LINKS)app.innerHTML='<p class="muted">Loading your students…</p>';let sec='t',h;
 try{await loadLinks();if(decodeURIComponent(location.hash.slice(1)||'t')!==id)return;
  if(p[1]=='lib'){sec='t/lib';h=rLib()}else if(p[1]=='invite'){sec='t/invite';h=tInvite()}else h=await rStudentsPage(p[1]=='s'?p[2]:'',p[3])}
 catch(e){app.innerHTML=`<p class="err">${q(nice(e))}</p><p><button class="btn" data-a="trefresh">Try again</button></p>`;return}
 if(decodeURIComponent(location.hash.slice(1)||'t')!==id)return;gnav(sec);const y=(document.querySelector('.stl .sl')||{}).scrollTop||0;app.innerHTML=h;filterSt();const l=document.querySelector('.stl .sl');if(l)l.scrollTop=y;const k=document.querySelector('.bks [aria-current]');if(k)k.parentNode.scrollLeft=k.offsetLeft-k.parentNode.offsetLeft-16}

/* ---------- inside a book: who can read a text ---------- */
let WHO=false;document.addEventListener('toggle',e=>{if(e.target.matches&&e.target.matches('.who'))WHO=e.target.open},true);
function textAccess(n){const L=(LINKS?LINKS.list:[]).filter(s=>accOf(s.id,BOOK)&&accOf(s.id,BOOK).open);
 return `<details class="who" ${WHO?'open':''}><summary>Who can read this text</summary>${L.length?`<ul class="acl">${L.map(s=>{const on=accOf(s.id,BOOK).texts.includes(+n);return `<li data-u="${s.id}" data-b="${BOOK}"><span class="an">${q(s.name)}</span><span class="muted as">${on?'Text open':'Text closed'}</span>${tg(on,`Text of chapter ${n} for ${s.name}`,`data-txt="${n}"`)}</li>`}).join('')}</ul>`:'<p class="muted">Nobody has this book yet. Open it for a student in Overview.</p>'}</details>`}
