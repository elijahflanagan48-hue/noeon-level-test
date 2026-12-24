/* ---------- one teacher area for all books: students -> a student's chapters -> the lesson page ---------- */
let WHOSEL='',RST={},SQ='';
const whoKey=()=>'books-who:'+ME.id;
const setWho=u=>{WHOSEL=u;try{localStorage.setItem(whoKey(),u)}catch(e){}};
const getWho=()=>{if(!WHOSEL)try{WHOSEL=localStorage.getItem(whoKey())||''}catch(e){}return WHOSEL};
const link_=u=>(LINKS?LINKS.list:[]).find(s=>s.id==u);
const hasBook=(u,b)=>{const a=accOf(u,b);return !!(a&&a.open)};

/* the same bar on every teacher page */
function gnav(cur,right){document.body.classList.add('wide','tbar','root');
 const it=[['t','Students','t/students'],['t/lib','Library','t/text'],['t/invite','Invite','t/invite']],el=(g,c,h)=>BOOK?`<a class="${c}" href="/#${g}" ${cur==g?'aria-current="page"':''}>${h}</a>`:`<button class="${c}" data-go="${g}" ${cur==g?'aria-current="page"':''}>${h}</button>`;
 document.getElementById('top').innerHTML=`<nav class="top tnav" aria-label="Teacher"><div><span class="tbrand on">Books</span>${it.map(([g,l])=>el(g,'ti',l)).join('')}<span class="sp"></span>${right||''}${dnBtn()}<button data-go="${BOOK?'':'shelf'}">Student view</button><button data-a="out">Sign out</button></div></nav>
 <nav class="tabbar" aria-label="Teacher sections">${it.map(([g,l,i])=>el(g,'',`<svg viewBox="0 0 24 24" aria-hidden="true">${TICON[i]}</svg><span>${l}</span>`)).join('')}</nav>`}

/* ---------- students: list on the left, one student on the right ---------- */
async function loadRows(u){if(RST[u]&&Date.now()-RST[u].at<60000)return RST[u].rows;
 const rows=await pages(()=>sb.from('reader_progress').select('book,ex_id,done,score,first_score,first_total,first_at,updated_at').eq('user_id',u).order('book').order('ex_id'));RST[u]={at:Date.now(),rows};return rows}
/* results per chapter, counted from the catalog entry of the book (star tasks left out) */
function chStat(b,rows){const o={};b.chapters.forEach(c=>o[c.id]={d:0,a:0,b:0,t:'',s:0});rows.forEach(r=>{if(r.book!=b.slug)return;const [,c,k]=r.ex_id.match(/^(.*)-(\d+)$/)||[],m=b.chapters.find(x=>x.id==c);if(!m)return;const x=o[c];if(r.updated_at>x.t)x.t=r.updated_at;if(m.last&&+k>m.last)return;if(r.done){x.d++;x.s+=r.score||0}if(r.first_at&&r.first_total){x.a+=r.first_score;x.b+=r.first_total}});return o}
const chShort=c=>isNum(c.id)?'Chapter '+c.id:f(c.title);
function lastPlace(s){if(!s.last)return SHELF.some(b=>hasBook(s.id,b.slug))?'Not started':'No books yet';const b=SHELF.find(x=>x.slug==s.last.book),c=b&&b.chapters.find(x=>s.last.ex_id&&s.last.ex_id.replace(/-\d+$/,'')==x.id);return f(btitle(s.last.book))+(c?', '+chShort(c):'')}
const byActive=L=>[...L].sort((a,b)=>((b.last||{}).updated_at||'').localeCompare((a.last||{}).updated_at||'')||a.name.localeCompare(b.name,'ru'));
/* how many books are open for this student now */
function nOpen(u){const n=SHELF.filter(b=>isOpen(accOf(u,b.slug))).length;return n?`<em class="nb" title="${plural(n,'open book')}"><i aria-hidden="true">${n}</i><span class="sr">${plural(n,'open book')}</span></em>`:''}
function rList(u){const L=byActive(LINKS.list);return `<aside class="side stl" aria-label="Students"><h1 class="sth">Students</h1>${L.length>7?`<label><span class="sr">Find a student</span><input id="ssearch" type="search" placeholder="Find a student" value="${q(SQ)}" autocomplete="off"></label>`:''}<div class="sl">${L.map(s=>`<button data-go="t/s/${s.id}" data-n="${q(s.name.toLowerCase())}" ${s.id==u?'aria-current="page"':''}><b>${q(s.name)}</b>${nOpen(s.id)}<span>${lastPlace(s)}</span></button>`).join('')}</div></aside>`}
async function rPane(u,slug){const s=link_(u);if(!s)return '<p>This student is not linked to you.</p>';const rows=await loadRows(u);
 const b=SHELF.find(x=>x.slug==slug)||(s.last&&SHELF.find(x=>x.slug==s.last.book&&hasBook(u,x.slug)))||SHELF.find(x=>hasBook(u,x.slug))||SHELF[0];if(!b)return `<h1>${q(s.name)}</h1><p>There are no books in the library yet.</p>`;
 const a=accOf(u,b.slug),on=hasBook(u,b.slug),X=chStat(b,rows),tx=a?a.texts:[],mine=rows.some(r=>r.book==b.slug);let d=0,t=0,fa=0,fb=0,lc=null;
 b.chapters.forEach(c=>{const x=X[c.id];d+=x.d;t+=c.auto;fa+=x.a;fb+=x.b;if(x.t&&(!lc||x.t>X[lc.id].t))lc=c});
 const ft=b.chapters.find(c=>c.id=='FT'),fd=ft&&X.FT.d>=ft.auto;
 return `<h1>${q(s.name)}</h1><nav class="ctabs bks" aria-label="Books">${SHELF.map(x=>`<button data-go="t/s/${u}/${x.slug}" ${x==b?'aria-current="page"':''} ${hasBook(u,x.slug)?'':'class="cl"'}>${hasBook(u,x.slug)?TICK:''}${f(x.title)}${hasBook(u,x.slug)?'<span class="sr"> (open)</span>':'<span class="sr"> (closed)</span>'}</button>`).join('')}</nav>
 <ul class="acl one">${accRow(u,b.slug,accHead(b.title,s,a),`Open ${b.title} for ${s.name}`)}</ul>
 ${on||mine?`<div class="stline"><span>${mine?`<b>${d} of ${t}</b> tasks checked${fb?`, <b>${pct(fa,fb)}%</b> right on the first try`:''}${fd?`, final test: <b>${X.FT.s}</b> points`:''}. Last active ${when(s.last&&s.last.updated_at)}.`:'Not started yet.'}</span><a class="btn" href="/${b.slug}#l/${lc?lc.id:b.chapters[0].id}/${u}">${lc?`Continue: ${chShort(lc)}`:'Start with Chapter 1'}</a></div>
 <div class="chl" role="table" aria-label="Chapters"><div class="chh" role="row"><span role="columnheader">Chapter</span><span role="columnheader">Checked</span><span role="columnheader">First try</span><span role="columnheader">Text for the student</span></div>${b.chapters.map(c=>{const x=X[c.id],o=tx.includes(+c.id);
  return `<div class="chr" role="row" data-u="${u}" data-b="${b.slug}"><span role="cell" class="cn"><a href="/${b.slug}#l/${c.id}/${u}"><span class="num">${isNum(c.id)?c.id:''}</span>${f(c.title)}</a></span><span role="cell" class="cd">${x.d?`${x.d} of ${c.auto}`:'<span class="muted">–</span>'}</span><span role="cell" class="cf">${x.b?pct(x.a,x.b)+'%':'<span class="muted">–</span>'}</span><span role="cell" class="ct">${isNum(c.id)?`${tg(o,`Text of chapter ${c.id} for ${s.name}`,`data-txt="${c.id}"`)}<span class="muted">${o?'Open':'Closed'}</span>`:''}</span></div>`}).join('')}</div>
 <p class="small">The audio of every chapter is always open. The student sees a chapter text only after you open it.</p>`:`<p class="ins">Open the book, and ${q(s.name)} will see it in the catalog.</p>`}`}
const accHead=(t,s,a)=>`<b>${f(t)} ${isOpen(a)?'is open':a&&a.open?'opens on '+dstr(a.opens_at):'is closed'} for ${q(s.name)}</b>`;
async function rStudentsPage(u,slug){const L=LINKS.list;if(!L.length)return '<h1>Students</h1>'+installHint()+'<div class="note">No students are linked to you yet. Open Invite to send them your link.</div>';
 const pick=u||(link_(getWho())?getWho():byActive(L)[0].id);if(u&&link_(u))setWho(u);
 return `${installHint()}<div class="desk ${u?'has':'nosel'}">${rList(pick)}<section class="pane">${u?'<button class="link back" data-go="t">All students</button>':''}${await rPane(pick,slug)}</section></div>`}
document.addEventListener('input',e=>{if(e.target.id!='ssearch')return;SQ=e.target.value;filterSt()});
function filterSt(){const w=SQ.trim().toLowerCase();document.querySelectorAll('.sl [data-n]').forEach(b=>b.hidden=!!w&&!b.dataset.n.includes(w))}

/* ---------- the lesson page: a chapter, with one student or with everybody ---------- */
/* old addresses (#t/...) still work */
function route(id){if(!BOOK||!(id=='t'||id.startsWith('t/')))return id;const p=id.split('/'),w=p[1]=='text'||p[1]=='book'||p[1]=='ex'?curWho():'all';
 if(p[1]=='s')return p[3]&&E[p[3]]?`l/${E[p[3]].ch}/${p[2]}/tasks/${p[3]}`:`l/o/${p[2]}`;
 if(p[1]=='ex'&&E[p[2]])return w=='all'?`l/${E[p[2]].ch}/all/task/${p[2]}`:`l/${E[p[2]].ch}/${w}/tasks/${p[2]}`;
 if(p[1]=='book'&&C[p[2]])return `l/${p[2]}/${w}`;if(p[1]=='text')return `l/${C[p[2]]?p[2]:NUMS[0]}/${w}/text`;return 'l/o/all'}
const curWho=()=>{const p=decodeURIComponent(location.hash.slice(1)).split('/');return p[0]=='l'&&p[2]?p[2]:'all'};
function stu(u){let s=TD.students.find(x=>x.id==u);if(!s){const l=link_(u);if(!l)return null;s={id:u,name:l.name,rows:{}};sumUp(s)}return s}
function whoSel(who){const L=LINKS.list,o=s=>`<option value="${s.id}" ${s.id==who?'selected':''}>${q(s.name)}</option>`,h=L.filter(s=>hasBook(s.id,BOOK)),r=L.filter(s=>!hasBook(s.id,BOOK));
 return `<label class="whos"><span>Lesson with</span><select data-who><option value="all" ${who=='all'?'selected':''}>All students</option>${h.length?`<optgroup label="Have this book">${h.map(o).join('')}</optgroup>`:''}${r.length?`<optgroup label="The book is closed">${r.map(o).join('')}</optgroup>`:''}</select></label>`}
const autoOf=id=>C[id].secs.flatMap(s=>s.ex).filter(e=>AUTO(e)&&!STAR(e));
const donePct=(s,id)=>{const a=autoOf(id);return pct(a.filter(e=>s.rows[e.id]&&s.rows[e.id].done).length,a.length)};
function lSide(ch,who,s){const over=s?'Results':'Overview';
 return `<aside class="side" aria-label="Chapters"><p class="bk">${f(B.title)}</p>${s?`<a class="link sback" href="/#t/s/${s.id}/${BOOK}">${q(s.name)}: books and texts</a>`:''}
 <div class="sl"><button data-go="l/o/${who}" ${ch=='o'?'aria-current="page"':''}><span class="cn">${over}</span></button>${ORDER.map(id=>{const p=s?donePct(s,id):0;return `<button data-go="l/${id}/${who}" ${ch==id?'aria-current="page"':''}><span class="n">${isNum(id)?id:''}</span><span class="cn">${f(C[id].title)}</span>${p?`<span class="p">${p}%</span>`:''}</button>`}).join('')}</div>
 <div class="mob">${whoSel(who)}<label class="whos"><span>Chapter</span><select data-ch><option value="o" ${ch=='o'?'selected':''}>${over}</option>${ORDER.map(id=>`<option value="${id}" ${ch==id?'selected':''}>${f(chFull(id))}</option>`).join('')}</select></label></div></aside>`}
const chipsOf=c=>c.secs.filter(s=>s.ex.length&&s.title).length>1?`<nav class="chips stick" aria-label="Sections">${c.secs.filter(s=>s.ex.length).map(s=>`<button data-j="${s.k}">${SECNAME[s.k]}</button>`).join('')}</nav>`:'';
function lTasks(id,s){const c=C[id];return chipsOf(c)+c.secs.map(x=>`${x.title?`<h2 id="s-${x.k}">${SECNAME[x.k]}${x.k=='grammar'?': '+f(c.grammar[0].toLowerCase()+c.grammar.slice(1)):''}${x.k=='star'?STARH:''}</h2>`:''}${x.box?`<details class="gb"><summary>${f(x.box.t)}</summary><ul>${x.box.i.map(y=>`<li>${f(y)}</li>`).join('')}</ul></details>`:''}${x.ex.map(e=>s?sTask(s,e):keyBlock(e,true)).join('')}`).join('')}
/* a task with the key and one student's answers side by side */
function sTask(s,e){const r=s.rows[e.id],head=(st,x)=>`<section class="kx" id="k${e.id}"><div class="kh"><h3><span>${e.n}</span>${f(e.t)}${STAR(e)?STARH:''}</h3>${st?`<span class="res ${x||''}">${st}</span>`:''}</div><p class="ins">${f(e.ins)}</p>`;
 if(e.ty=='talk')return head()+keyItems(e)+'</section>';
 if(e.ty=='open'){const w=i=>r&&(r.answers||{})[i]&&String(r.answers[i]).trim();return head(e.items.some((_,i)=>w(i))?'Written answer':'')+'<ol>'+e.items.map((it,i)=>`<li>${f(it.q)}${w(i)?`<div class="wrt">${q(r.answers[i])}</div>`:''}${it.x?`<details><summary>Sample answer</summary>${f(it.x)}</details>`:''}</li>`).join('')+'</ol></section>'}
 if(!r||!r.first_at)return head(r?'Started, not checked':'Not started','muted')+bankLine(e)+keyItems(e)+'</section>';
 const fs=fields(e),A=r.first_answers||{},Z=r.answers||{},again=r.attempts>1||fs.some(x=>String(A[x.k]??'')!==String(Z[x.k]??'')),good=(x,v)=>v!=null&&v!==''&&x.ok(v),p=pct(r.first_score,r.first_total);
 return head(`${r.first_score} of ${r.first_total} on the first try`,p>=80?'ok':p<50?'no':'')+`<div class="tw"><table class="tt ans"><thead><tr><th>#</th><th>Item</th><th>Key</th><th>First try</th>${again?'<th>Now</th>':''}</tr></thead><tbody>${fs.map(x=>`<tr><td class="nr">${x.i+1}</td><td class="it">${prompt(e,x)||''}</td><td><b class="ka">${f(x.ans)}</b></td><td class="${good(x,A[x.k])?'ok':'no'}">${good(x,A[x.k])?'✓ ':'✗ '}${shown(e,x,A[x.k])}</td>${again?`<td class="${good(x,Z[x.k])?'ok':'no'}">${shown(e,x,Z[x.k])}</td>`:''}</tr>`).join('')}</tbody></table></div>${r.shown?'<p class="small">The student has opened the correct answers.</p>':''}<details><summary>The whole task with explanations</summary>${bankLine(e)}${keyItems(e)}</details></section>`}
function lWords(id){const w=chWords(id);return w.length?`<div class="tw"><table class="tt wl"><thead><tr><th>Word or phrase</th><th>Meaning</th><th>Russian</th></tr></thead><tbody>${w.map(([a,b,r])=>`<tr><td><b>${f(a)}</b></td><td>${f(b)}</td><td lang="ru">${f(r)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">There is no word list here.</p>'}
function lStudent(s){const sk=['Listening','Understanding','Vocabulary','Grammar','Reviews','Final test'].filter(k=>s.skills[k]);
 return `<h1>${q(s.name)}</h1><div class="kpis"><div><strong>${s.done}</strong><span>of ${AUTOS.length} tasks checked</span></div><div><strong>${s.acc==null?'none':s.acc+'%'}</strong><span>right on the first try</span></div><div><strong>${s.written}</strong><span>written answers</span></div><div><strong>${s.test==null?'none':s.test+' / '+FTN()}</strong><span>final test${s.testFirst!=null&&s.testFirst!==s.test?` (first try: ${s.testFirst})`:''}</span></div><div><strong style="font-size:24px">${s.last?when(s.last):'never'}</strong><span>last active</span></div></div>
 ${sk.length?`<div class="tw"><table class="tt"><tbody>${sk.map(k=>`<tr><td>${k}</td><td class="nr">${pctTxt(pct(...s.skills[k]))}</td></tr>`).join('')}</tbody></table></div>`:''}
 <h2>Tasks</h2><p class="small" style="margin-top:-8px">Choose a task to see the answers next to the key.</p>${LEGEND}
 <div class="tw"><table class="tt grid"><tbody>${ORDER.map(id=>`<tr><td style="width:12em"><button class="link" data-go="l/${id}/${s.id}">${f(chFull(id))}</button></td><td><div class="cells">${C[id].secs.flatMap(x=>x.ex).filter(e=>e.ty!='talk').map(e=>{const r=s.rows[e.id],op=e.ty=='open',has=op&&r&&Object.values(r.answers||{}).some(v=>String(v).trim()),lab=op?(has?'written answer':'no written answer'):r&&r.first_at?`first try ${r.first_score} of ${r.first_total}`:'not checked';
  return `<button class="cell ${op?'op'+(has?' has':''):cls(r)}${STAR(e)?' sx':''}" data-go="l/${id}/${s.id}/tasks/${e.id}" title="${q(e.t)}: ${lab}" aria-label="Task ${e.n}, ${q(e.t)}: ${lab}">${e.n}</button>`}).join('')}</div></td></tr>`).join('')}</tbody></table></div>`}
function lAll(){return `<label class="search"><span class="sr">Search all tasks</span><input id="tsearch" type="search" placeholder="Search all tasks: a word, a phrase, a task name" value="${q(TQ)}" autocomplete="off"></label><div id="tres">${searchRes()}</div>
 <div id="tch" ${TQ.trim()?'hidden':''}>${tHome()}${tStudents()}<details class="who" ${WHO?'open':''}><summary>Who has this book</summary><ul class="acl">${LINKS.list.map(s=>{const a=accOf(s.id,BOOK),n=a?a.texts.length:0;return accRow(s.id,BOOK,`<button class="link" data-go="l/o/${s.id}">${q(s.name)}</button>`,`Open ${B.title} for ${s.name}`,n?`, ${plural(n,'text')} open`:'')}).join('')}</ul></details></div>`}
async function lRender(id){const p=id.split('/'),ch=C[p[1]]?p[1]:'o';let who=p[2]||'all',tab=p[3]||'tasks';
 if(!TD||!TD.at){if(!TD){gnav('');app.innerHTML='<p class="muted">Loading your students…</p>'}try{await tload()}catch(e){app.innerHTML=`<p class="err">${q(nice(e))}</p><p><button class="btn" data-a="trefresh">Try again</button></p>`;return}}
 if(decodeURIComponent(location.hash.slice(1))!==id)return;
 const s=who=='all'?null:stu(who);if(!s)who='all';else setWho(who);
 const c=C[ch],num=isNum(ch),k=ORDER.indexOf(ch);let body='',head='';
 if(ch=='o')body=s?lStudent(s):lAll();
 else{if(tab=='text'&&!num)tab='tasks';if(tab=='notes'&&!c.notes.length)tab='tasks';
  const a=s&&accOf(s.id,BOOK),o=!!(a&&a.texts.includes(+ch)),T=[['tasks',s?'Tasks and answers':'Tasks and keys'],num&&['text','Text'],chWords(ch).length&&['words','Words'],c.notes.length&&['notes','Teaching notes']].filter(Boolean);
  head=`<h1>${num?`<span class="num">${ch}</span>`:''}${f(c.title)}</h1><div class="lact">${num?`<button class="btn" data-a="aplay" data-ch="${ch}">Listen to Chapter ${ch}</button>`:''}${s&&num&&hasBook(s.id,BOOK)?`<span class="tsw" data-u="${s.id}" data-b="${BOOK}">${tg(o,`Text of chapter ${ch} for ${s.name}`,`data-txt="${ch}"`)}<span>Text is ${o?'open':'closed'} for ${q(s.name)}</span></span>`:''}<button class="btn q" data-a="print">Print</button></div>
  ${s&&!hasBook(s.id,BOOK)?`<ul class="acl one">${accRow(s.id,BOOK,accHead(B.title,s,a),`Open ${B.title} for ${s.name}`)}</ul>`:''}
  <nav class="ctabs" aria-label="Chapter">${T.map(([t,l])=>`<button data-go="l/${ch}/${who}/${t}" ${t==tab||(t=='tasks'&&tab=='task')?'aria-current="page"':''}>${l}</button>`).join('')}</nav>`;
  if(tab=='text'){if(!TXT[ch]){gnav('',whoSel(who));app.innerHTML=`<div class="desk les">${lSide(ch,who,s)}<section class="pane">${head}<p class="muted">Loading the chapter…</p></section></div>`}body=await tText(ch,!s);if(decodeURIComponent(location.hash.slice(1))!==id)return}
  else if(tab=='words')body=lWords(ch);else if(tab=='notes')body=`<ul class="tn">${c.notes.map(n=>`<li>${f(n)}</li>`).join('')}</ul>`;
  else if(tab=='task'&&E[p[4]])body=tTask(p[4]);else body=lTasks(ch,s);
  const keep=tab=='task'?'tasks':tab;body+=`<div class="nav">${k?`<button class="btn q" data-go="l/${ORDER[k-1]}/${who}/${keep}">Previous: ${f(C[ORDER[k-1]].title)}</button>`:'<span></span>'}${k<ORDER.length-1?`<button class="btn" data-go="l/${ORDER[k+1]}/${who}/${keep}">Next: ${f(C[ORDER[k+1]].title)}</button>`:''}</div>`}
 gnav('',whoSel(who));app.innerHTML=`<div class="desk les">${lSide(ch,who,s)}<section class="pane">${head}${body}</section></div>`;syncCards();
 const cur=document.querySelector('.side .sl [aria-current]');if(cur&&cur.offsetParent){const b=cur.closest('.side');b.scrollTop=cur.offsetTop-b.clientHeight/2}
 if(tab=='tasks'&&p[4]){const x=document.getElementById('k'+p[4]);if(x)requestAnimationFrame(()=>x.scrollIntoView())}}
document.addEventListener('change',e=>{const t=e.target;if(!t.matches('[data-who],[data-ch]')||t.tagName!='SELECT')return;const p=decodeURIComponent(location.hash.slice(1)).split('/');
 if(t.matches('[data-ch]')){go(`l/${t.value}/${p[2]||'all'}${p[3]&&p[3]!='task'?'/'+p[3]:''}`);return}
 const y=scrollY,tab=p[3]=='task'?'/tasks/'+p[4]:p[3]?'/'+p[3]:'';history.pushState(null,'',`#l/${p[1]||'o'}/${t.value}${tab}`);render().then(()=>{if(p[3]!='task')scrollTo(0,y)})});

/* ---------- student: jump to a section of the chapter ---------- */
const SHORT={before:'Before',while:'While listening',after:'After',vocab:'Vocabulary',mw:'Words',grammar:'Grammar',discuss:'Discussion',star:'Challenge'};
function secList(id){const o=[];C[id].secs.forEach(s=>{if(!s.title)return;const a=s.ex.filter(AUTO);o.push({k:s.k,t:s.title,n:a.length,d:a.filter(e=>S[e.id]&&S[e.id].done).length});if(s.k=='vocab'&&chWords(id).length)o.push({k:'mw',t:'Words of this chapter',n:0,d:0})});return o}
const secNote=x=>x.k=='mw'?'For NOEON Words':x.k=='discuss'?'For your lesson':x.d>=x.n?'Done':`${x.d} of ${x.n} checked`;
const isDone=x=>x.n>0&&x.d>=x.n;
const TICK='<svg class="tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5"/></svg>';
function secMap(id){const L=secList(id);if(L.length<2)return '';const next=autoOf(id).find(e=>!(S[e.id]&&S[e.id].done)),any=autoOf(id).some(e=>S[e.id]&&S[e.id].done);
 return `<nav class="smap" id="smap" aria-label="Sections of this chapter"><div>${L.map(x=>`<button data-j="${x.k}" class="${isDone(x)?'dn':''}"><b>${f(x.t)}</b><span>${isDone(x)?TICK:''}${secNote(x)}</span></button>`).join('')}</div>${next&&any?`<button class="btn" data-x="${next.id}">Continue: task ${next.n}</button>`:''}</nav>`}
const secBar=id=>secList(id).map(x=>`<button data-j="${x.k}" class="${isDone(x)?'dn':''}">${SHORT[x.k]||f(x.t)}${isDone(x)?TICK+'<span class="sr">done</span>':''}</button>`).join('');
function syncSecs(){const m=document.getElementById('smap'),b=document.querySelector('.secs');const id=decodeURIComponent(location.hash.slice(1));if(!C[id])return;if(m)m.outerHTML=secMap(id);if(b){const x=b.scrollLeft;b.innerHTML=secBar(id);b.scrollLeft=x;spy()}}
let spyT=0;function spy(){spyT=0;const b=document.querySelector('.secs,.chips.stick');if(!b)return;let cur='';b.querySelectorAll('[data-j]').forEach(x=>{const h=document.getElementById('s-'+x.dataset.j)||document.getElementById(x.dataset.j);if(h&&h.getBoundingClientRect().top<150)cur=x.dataset.j});
 b.querySelectorAll('[data-j]').forEach(x=>{const on=x.dataset.j==cur;if(on!=(x.getAttribute('aria-current')=='true')){if(on){x.setAttribute('aria-current','true');b.scrollLeft=x.offsetLeft-b.offsetLeft-(b.clientWidth-x.offsetWidth)/2}else x.removeAttribute('aria-current')}})}
addEventListener('scroll',()=>{if(!spyT)spyT=requestAnimationFrame(spy)},{passive:true});
document.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(b){const x=document.getElementById('x'+b.dataset.x);if(x)x.scrollIntoView()}});
