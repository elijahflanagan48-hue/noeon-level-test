/* ---------- teacher area ---------- */
let TD=null,TVIEW='first',TQ='';
const SKILL={while:'Listening',after:'Understanding',vocab:'Vocabulary',grammar:'Grammar',review:'Reviews',test:'Final test',before:'Before listening',star:'Challenge'};
const SECNAME={before:'Before listening',while:'While listening',after:'After listening',vocab:'Vocabulary',grammar:'Grammar',discuss:'Discussion',star:'Challenge',review:'Review',test:'Final test'};
const TYNAME={gap:'Gap fill',choose:'Choose the word',transform:'Transformation',tfn:'True / false / not stated',class:'Who is it?',mc:'Multiple choice',match:'Matching',order:'Ordering',swap:'Correct the detail',fix:'Error correction',open:'Open questions',talk:'Discussion'};
const chName=id=>id?(/^\d/.test(id)?'Chapter '+id:C[id].title):'';
const chFull=id=>(/^\d/.test(id)?id+'. ':'')+C[id].title;
const FTN=()=>C.FT?C.FT.secs[0].ex.reduce((a,e)=>a+fields(e).length,0):0;
const pct=(a,b)=>b?Math.round(a/b*100):null;
const meter=p=>`<span class="meter"><i style="width:${p||0}%"></i></span>`;
const when=t=>{if(!t)return '';const d=new Date(t),diff=(Date.now()-d)/864e5;return diff<1&&d.getDate()==new Date().getDate()?'today, '+d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):diff<2?'yesterday':d.toLocaleDateString([], {day:'numeric',month:'short'})};
const exName=e=>`${chName(e.ch)}, task ${e.n}`;

async function tload(force){if(TD&&!force&&Date.now()-TD.at<60000)return TD;
 await loadLinks(force||(TD&&TD.at===0));const seen=new Set((await pages(()=>sb.from('reader_progress').select('user_id,ex_id').eq('book',BOOK).neq('user_id',ME.id).order('user_id').order('ex_id'))).map(r=>r.user_id));
 const ids=LINKS.list.filter(s=>seen.has(s.id)||(accOf(s.id,BOOK)&&accOf(s.id,BOOK).open)).map(s=>s.id);let profs=[],rows=[];
 for(let i=0;i<ids.length;i+=150){const part=ids.slice(i,i+150);
  const [p,r]=await Promise.all([pages(()=>sb.from('profiles').select('id,display_name').in('id',part).order('id')),
   pages(()=>sb.from('reader_progress').select('*').eq('book',BOOK).in('user_id',part).order('user_id').order('ex_id'))]);profs=profs.concat(p);rows=rows.concat(r)}
 const st={};profs.forEach(p=>st[p.id]={id:p.id,name:p.display_name||'(no name)',rows:{}});
 rows.forEach(r=>{if(st[r.user_id]&&E[r.ex_id])st[r.user_id].rows[r.ex_id]=r});
 Object.values(st).forEach(sumUp);
 const students=Object.values(st).sort((a,b)=>(b.last||'').localeCompare(a.last||'')||a.name.localeCompare(b.name));
 // per-exercise statistics for the whole group
 const ex={};students.forEach(s=>Object.values(s.rows).forEach(r=>{const x=ex[r.ex_id]=ex[r.ex_id]||{a:0,b:0,n:0,touched:0,peek:0};x.touched++;if(r.shown)x.peek++;if(r.first_at&&r.first_total){x.a+=r.first_score;x.b+=r.first_total;x.n++}}));
 Object.values(ex).forEach(x=>x.p=pct(x.a,x.b));
 return TD={at:Date.now(),students,ex}}
function sumUp(s){const R=Object.values(s.rows);let fr=0,ft=0;const sk={};
 R.forEach(r=>{if(r.first_at&&r.first_total){if(!STAR(E[r.ex_id])){fr+=r.first_score;ft+=r.first_total}const k=SKILL[secOf[r.ex_id]]||'Other';(sk[k]=sk[k]||[0,0])[0]+=r.first_score;sk[k][1]+=r.first_total}});
 s.done=R.filter(r=>r.done&&AUTO(E[r.ex_id])&&!STAR(E[r.ex_id])).length;s.acc=pct(fr,ft);s.skills=sk;
 s.last=R.reduce((a,r)=>r.updated_at>a?r.updated_at:a,'');
 const lastRow=R.find(r=>r.updated_at===s.last);s.lastCh=lastRow?E[lastRow.ex_id].ch:null;
 s.written=R.filter(r=>E[r.ex_id].ty=='open'&&Object.values(r.answers||{}).some(v=>String(v).trim())).length;
 const ft_=C.FT?C.FT.secs[0].ex:[],ev=fn=>ft_.length>0&&ft_.every(fn);s.test=ev(e=>s.rows[e.id]&&s.rows[e.id].done)?ft_.reduce((a,e)=>a+(s.rows[e.id].score||0),0):null;
 s.testFirst=ev(e=>s.rows[e.id]&&s.rows[e.id].first_at)?ft_.reduce((a,e)=>a+(s.rows[e.id].first_score||0),0):null}

/* navigation */
const TICON={t:'<path d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z"/>',
 't/students':'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.2 3.2 0 0 1 0 6.3M18 14.3c1.8.8 3 2.6 3 4.7"/>',
 't/book':'<path d="M9 12l2 2 4-4"/><rect x="4" y="3" width="16" height="18" rx="2"/>',
 't/text':'<path d="M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0z"/><path d="M12 5.5V19"/>',
 't/invite':'<circle cx="10" cy="8" r="3.5"/><path d="M3 20c0-3.6 3-6.5 7-6.5 1.5 0 2.9.4 4 1.1M18 14v6M15 17h6"/>'};
const crumbs=a=>`<p class="crumbs">${a.map(([g,l],i)=>i<a.length-1?`<button class="link" data-go="${g}">${l}</button>`:`<span>${l}</span>`).join(' <span class="muted">/</span> ')}</p>`;
const pctTxt=p=>p==null?'<span class="muted">no answers</span>':meter(p)+p+'%';

/* ---------- 1. overview ---------- */
function tHome(){const T=TD,act=T.students.filter(s=>s.last),idle=T.students.filter(s=>!s.last);
 const week=act.filter(s=>Date.now()-new Date(s.last)<7*864e5).length;
 const quiet=act.filter(s=>Date.now()-new Date(s.last)>=7*864e5);
 const recent=act.flatMap(s=>Object.values(s.rows).map(r=>({s,r}))).sort((a,b)=>b.r.updated_at.localeCompare(a.r.updated_at)).slice(0,10);
 const hard=Object.entries(T.ex).filter(([id,x])=>x.n&&!STAR(E[id])).map(([id,x])=>({id,...x})).sort((a,b)=>a.p-b.p||b.n-a.n).slice(0,6);
 const skills={};act.forEach(s=>Object.entries(s.skills).forEach(([k,v])=>{(skills[k]=skills[k]||[0,0])[0]+=v[0];skills[k][1]+=v[1]}));
 const tests=act.filter(s=>s.test!=null);
 return `<h1>Overview</h1>
 <div class="kpis"><div><strong>${T.students.length}</strong><span>${T.students.length==1?"student has":"students have"} this book</span></div><div><strong>${act.length}</strong><span>have started</span></div><div><strong>${week}</strong><span>active this week</span></div><div><strong>${tests.length}</strong><span>took the final test</span></div></div>
 ${T.students.length?'':`<div class="note">Nobody has this book yet. Open it below, in “Who has this book”.</div>`}
 <div class="cols">
 <section><h2>Latest activity</h2>${recent.length?`<ul class="feed">${recent.map(({s,r})=>{const e=E[r.ex_id];return `<li><button class="link" data-go="t/s/${s.id}/${e.id}">${q(s.name)}</button> ${e.ty=='open'?'wrote answers in':r.done?'checked':'worked on'} <button class="link" data-go="t/ex/${e.id}">${exName(e)}</button>${r.done&&r.score!=null?` <span class="nr">${r.score}/${r.total}</span>`:''} <span class="muted">${when(r.updated_at)}</span></li>`}).join('')}</ul>`:'<p class="muted">Nothing yet.</p>'}</section>
 <section><h2>Needs attention</h2>
 ${hard.length?`<h3>Hardest tasks</h3><ul class="feed">${hard.map(h=>`<li><button class="link" data-go="t/ex/${h.id}">${exName(E[h.id])}: ${f(E[h.id].t)}</button> <span class="nr">${h.p}%</span> <span class="muted">${h.n} ${h.n==1?'student':'students'}</span></li>`).join('')}</ul>`:''}
 ${quiet.length?`<h3>Not active for a week</h3><p>${quiet.map(s=>`<button class="link" data-go="t/s/${s.id}">${q(s.name)}</button> <span class="muted">(${when(s.last)})</span>`).join(', ')}</p>`:''}
 ${idle.length?`<h3>Not started yet</h3><p>${idle.map(s=>`<button class="link" data-go="t/s/${s.id}">${q(s.name)}</button>`).join(', ')}</p>`:''}
 ${!hard.length&&!quiet.length&&!idle.length?'<p class="muted">Nothing to worry about.</p>':''}</section></div>
 ${Object.keys(skills).length?`<h2>First-try accuracy by skill</h2><div class="tw"><table class="tt"><tbody>${['Listening','Understanding','Vocabulary','Grammar','Reviews','Final test','Before listening'].filter(k=>skills[k]).map(k=>`<tr><td>${k}</td><td class="nr">${pctTxt(pct(...skills[k]))}</td></tr>`).join('')}</tbody></table></div>`:''}
 ${tests.length?`<h2>Final test</h2><div class="tw"><table class="tt"><thead><tr><th>Student</th><th>Score</th><th>First try</th></tr></thead><tbody>${tests.sort((a,b)=>b.test-a.test).map(s=>`<tr class="click" data-go="t/s/${s.id}" tabindex="0"><td class="nm">${q(s.name)}</td><td class="nr">${s.test} / ${FTN()}</td><td class="nr">${s.testFirst==null?'':s.testFirst+' / '+FTN()}</td></tr>`).join('')}</tbody></table></div>`:''}
 <p><button class="btn q" data-a="trefresh">Refresh</button> <span class="muted small">Updated ${when(new Date(T.at).toISOString())}</span></p>`}

/* ---------- 2. students ---------- */
function tStudents(){const T=TD,act=T.students.filter(s=>s.last);
 return `${act.length?`<h2>Students</h2><div class="tw"><table class="tt"><thead><tr><th>Student</th><th>Tasks checked</th><th>First try</th><th>Written answers</th><th>Final test</th><th>Last active</th></tr></thead><tbody>
 ${act.map(s=>`<tr class="click" data-go="t/s/${s.id}" tabindex="0"><td class="nm">${q(s.name)}</td><td class="nr">${meter(pct(s.done,AUTOS.length))}${s.done} of ${AUTOS.length}</td><td class="nr">${s.acc==null?'<span class="muted">none</span>':s.acc+'%'}</td><td class="nr">${s.written||'<span class="muted">none</span>'}</td><td class="nr">${s.test==null?'<span class="muted">not taken</span>':s.test+' / '+FTN()}</td><td class="nr">${when(s.last)}<br><span class="muted">${chName(s.lastCh)}</span></td></tr>`).join('')}</tbody></table></div>`:''}`}
function cls(r){if(!r||!r.first_at||!r.first_total)return r&&r.done?'c2':'';const p=r.first_score/r.first_total;return p>=.8?'c3':p>=.5?'c2':'c1'}
const LEGEND=`<div class="legend"><span><i class="cell c3"></i>80% or more on the first try</span><span><i class="cell c2"></i>50 to 79%</span><span><i class="cell c1"></i>under 50%</span><span><i class="cell"></i>not checked</span><span><i class="cell op has"></i>written answer</span><span><i class="cell sx"></i>star task (optional)</span></div>`;
function shown(e,x,v){if(v==null||v==='')return '<span class="muted">empty</span>';const it=e.items[x.i];let t=v;
 if(x.k.includes('.')){const g=it.s[+x.k.split('.')[1]];if(g.o)t=g.o[v]}
 else if(e.ty=='tfn')t=['T','F','NS'][v];else if(e.ty=='class')t=e.opts[v];else if(e.ty=='mc')t=it.o[v];else if(e.ty=='match')t=L[v];
 return f(t==null?v:t)}
function prompt(e,x){const i=x.i,it=e.items[i];if(e.ty=='order')return f(e.items[e.shown[i]].q);if(e.ty=='match')return f(it.l);
 if(it.s){const j=x.k.includes('.')?+x.k.split('.')[1]:-1;return (it.q?f(it.q)+'<br>':'')+it.s.map((g,n)=>typeof g=='string'?f(g):n===j?'<b class="gp">?</b>':'…').join('')}return f(it.q)}
/* ---------- 3. answer keys ---------- */
const ka=a=>`<b class="ka">${a.map(f).join('<span class="alt"> / </span>')}</b>`;
const X=it=>it.x?`<div class="x">${f(it.x)}</div>`:'';
function keySeg(s){return s.map((g,j)=>typeof g=='string'?f(j&&g[0]=='"'?'”'+g.slice(1):g):g.o?g.o.map((o,i)=>i==g.r?ka([o]):`<span class="wo">${f(o)}</span>`).join(' '):ka(g.a)).join('')}
function keyItems(e){const its=e.items;
 const li=(b,it)=>`<li>${b}${X(it)}</li>`;
 switch(e.ty){
  case 'gap':case 'choose':return '<ol>'+its.map(it=>li(keySeg(it.s),it)).join('')+'</ol>';
  case 'transform':return '<ol>'+its.map(it=>li(`${f(it.q)}${it.kw?` <span class="kw">${f(it.kw)}</span>`:''}<div>${keySeg(it.s)}</div>`,it)).join('')+'</ol>';
  case 'swap':return '<ol>'+its.map(it=>li(f(it.q).replace(/<u>(.*?)<\/u>/,'<s class="wo">$1</s>')+' → '+ka(it.a),it)).join('')+'</ol>';
  case 'fix':return '<ol>'+its.map(it=>li(`<s class="wo">${f(it.q)}</s><div>${ka([it.a[0]])}</div>${it.a.length>1?`<div class="x">Also accepted: ${it.a.slice(1).map(f).join('; ')}</div>`:''}`,it)).join('')+'</ol>';
  case 'tfn':return '<ol>'+its.map(it=>li(`<span class="kb">${['T','F','NS'][it.a]}</span> ${f(it.q)}`,it)).join('')+'</ol>';
  case 'class':return '<ol>'+its.map(it=>li(`${f(it.q)} → ${ka([e.opts[it.a]])}`,it)).join('')+'</ol>';
  case 'mc':return '<ol>'+its.map(it=>li(`${f(it.q)}<div class="opts">${it.o.map((o,k)=>k==it.a?`<div>${L[k]}. ${ka([o])}</div>`:`<div class="wo">${L[k]}. ${f(o)}</div>`).join('')}</div>`,it)).join('')+'</ol>';
  case 'match':return '<ol>'+its.map(it=>li(`${f(it.l)} → ${ka([it.r])} <span class="muted">(${L[it.a]})</span>`,it)).join('')+'</ol>';
  case 'order':return `<ol>${its.map(it=>`<li>${f(it.q)}</li>`).join('')}</ol><p class="x">This is the correct order. Students see the events in this order: ${e.shown.map(t=>t+1).join(', ')}.</p>`;
  case 'open':return '<ol>'+its.map(it=>li(f(it.q),{x:it.x?'Sample answer: '+it.x:''})).join('')+'</ol>';
  case 'talk':return '<ol>'+its.map(it=>`<li>${f(it.q)}</li>`).join('')+'</ol>'+(e.useful?`<div class="useful"><b>Useful phrases</b>${e.useful.map(u=>`<i>${f(u)}</i> `).join('')}</div>`:'')}}
function bankLine(e){if(!e.bank)return '';const ans=new Set(e.items.flatMap(it=>(it.s||[]).filter(g=>typeof g!='string'&&g.a).map(g=>norm(g.a[0]))));
 return `<p class="bank">${e.bank.map(w=>ans.has(norm(w))?`<span>${f(w)}</span>`:`<span class="wo" title="Extra word">${f(w)}</span>`).join('')}</p>`}
function statBadge(e){const x=TD&&TD.ex[e.id];if(!x)return `<span class="muted small">no answers yet</span>`;
 return `<span class="small">${x.p!=null?x.p+'% right on the first try, ':''}${x.touched} ${x.touched==1?'student':'students'}</span>`}
function keyBlock(e,link){return `<section class="kx" id="k${e.id}"><div class="kh"><h3><span>${e.n}</span>${f(e.t)}${STAR(e)?STARH:''}</h3>${link?`<button class="btn q sm" data-go="l/${e.ch}/all/task/${e.id}">Group answers</button>`:''}</div>
 <p class="ins">${f(e.ins)} <span class="muted">(${TYNAME[e.ty].toLowerCase()})</span>${link?'<br>'+statBadge(e):''}</p>${e.opts&&e.ty=='class'?`<p class="small muted">Options: ${e.opts.map(f).join(', ')}</p>`:''}${bankLine(e)}${keyItems(e)}</section>`}
function searchText(e){return [e.t,e.ins,...e.items.map(it=>[it.q,it.l,it.r,it.x,...(it.s||[]).map(g=>typeof g=='string'?g:(g.a||g.o||[]).join(' '))].join(' '))].join(' ').toLowerCase()}
function searchRes(){if(!TQ.trim())return '';const w=TQ.toLowerCase().trim().split(/\s+/);const r=EXLIST.filter(e=>w.every(x=>STXT[e.id].includes(x))).slice(0,40);
 return r.length?`<ul class="feed">${r.map(e=>`<li><button class="link" data-go="t/ex/${e.id}">${exName(e)}: ${f(e.t)}</button> <span class="muted">${SECNAME[secOf[e.id]]}, ${TYNAME[e.ty].toLowerCase()}</span></li>`).join('')}</ul>`:'<p class="muted">No tasks match.</p>'}
/* ---------- 4. one task: key + whole group ---------- */
function listenFor(id){const ch=id.split('-')[0];return /^\d+$/.test(ch)&&secOf[id]=='while'?ch:''}
function tTask(id){const e=E[id];if(!e)return '<p>Task not found.</p>';const i=EXLIST.indexOf(e),pv=EXLIST[i-1],nx=EXLIST[i+1];
 const who=TD.students.filter(s=>s.rows[id]),x=TD.ex[id];
 let body='';
 if(e.ty=='talk')body='<p class="muted">Discussion questions are not saved on the site.</p>';
 else if(!who.length)body='<p class="muted">No student has answered this task yet.</p>';
 else if(e.ty=='open')body=e.items.map((it,n)=>`<h3>${n+1}. ${f(it.q)}</h3>${who.map(s=>{const v=(s.rows[id].answers||{})[n];return v&&String(v).trim()?`<div class="wrt"><b>${q(s.name)}</b><br>${q(v)}</div>`:''}).join('')||'<p class="muted">No answers yet.</p>'}`).join('');
 else{const fs=fields(e);
  const stat=fs.map(fl=>{let ok=0,n=0;const wrong={};who.forEach(s=>{const r=s.rows[id];if(!r.first_at)return;n++;const v=(r.first_answers||{})[fl.k];if(v!=null&&v!==''&&fl.ok(v))ok++;else{const t=v==null||v===''?'(empty)':shown(e,fl,v).replace(/<[^>]+>/g,'');const k=norm(t);(wrong[k]=wrong[k]||{t,c:0}).c++}});
   return {fl,ok,n,p:pct(ok,n),wrong:Object.values(wrong).sort((a,b)=>b.c-a.c).slice(0,2)}});
  body=`<h3>Item by item</h3><p class="small" style="margin-top:-6px">First tries only. The most common wrong answers show what to go over in class.</p>
  <div class="tw"><table class="tt"><thead><tr><th>#</th><th>Item</th><th>Key</th><th>Right</th><th>Common wrong answers</th></tr></thead><tbody>${stat.map(s=>`<tr><td class="nr">${s.fl.i+1}</td><td style="max-width:20em">${prompt(e,s.fl)||''}</td><td><b class="ka">${f(s.fl.ans)}</b></td><td class="nr ${s.p==null?'':s.p>=80?'ok':s.p<50?'no':''}">${s.p==null?'':`${s.p}% <span class="muted">(${s.ok}/${s.n})</span>`}</td><td>${s.wrong.map(w=>`${f(w.t)} <span class="muted">×${w.c}</span>`).join('<br>')}</td></tr>`).join('')}</tbody></table></div>
  <div class="kh"><h3>Every student’s answers</h3><div class="seg" role="radiogroup" aria-label="Which answers"><label><input type="radio" name="tview" value="first" ${TVIEW=='first'?'checked':''}><span>First try</span></label><label><input type="radio" name="tview" value="latest" ${TVIEW=='latest'?'checked':''}><span>Latest</span></label></div></div>
  <div class="tw"><table class="tt mx"><thead><tr><th>Student</th><th>Score</th>${fs.map(fl=>`<th class="nr" title="${q(fl.ans)}">${fl.i+1}${fs.filter(y=>y.i==fl.i).length>1?String.fromCharCode(97+fs.filter(y=>y.i==fl.i).indexOf(fl)):''}</th>`).join('')}</tr></thead><tbody>
  ${who.map(s=>{const r=s.rows[id],A=TVIEW=='first'?r.first_answers:r.answers,on=TVIEW=='first'?!!r.first_at:true;
   return `<tr><td><button class="link" data-go="t/s/${s.id}/${id}">${q(s.name)}</button>${r.shown?' <span class="muted small" title="Opened the correct answers">(saw key)</span>':''}</td><td class="nr">${TVIEW=='first'?(r.first_at?r.first_score+'/'+r.first_total:'<span class="muted">not checked</span>'):(r.done?r.score+'/'+r.total:'<span class="muted">not checked</span>')}</td>${fs.map(fl=>{const v=on&&A?A[fl.k]:null,ok=v!=null&&v!==''&&fl.ok(v);return `<td class="${v==null||v===''?'':ok?'ok':'no'}">${on&&A?shown(e,fl,v):''}</td>`}).join('')}</tr>`}).join('')}</tbody></table></div>`}
 return `<p class="crumbs"><button class="link" data-go="l/${e.ch}/all">All tasks of the chapter</button></p><div class="kh"><h2 class="plain">${f(e.t)}</h2><div class="pn">${listenFor(id)?`<button class="btn sm" data-a="aplay" data-ch="${listenFor(id)}" data-l="Play Chapter ${listenFor(id)}">Play Chapter ${listenFor(id)}</button>`:''}${pv?`<button class="btn q sm" data-go="l/${pv.ch}/all/task/${pv.id}" aria-label="Previous task">←</button>`:''}${nx?`<button class="btn q sm" data-go="l/${nx.ch}/all/task/${nx.id}" aria-label="Next task">→</button>`:''}</div></div>
 <p class="muted" style="margin-top:2px">${exName(e)}, ${SECNAME[secOf[id]].toLowerCase()}</p>
 ${e.ty!='talk'?`<div class="kpis"><div><strong>${who.length}</strong><span>${who.length==1?'student has':'students have'} answered</span></div>${AUTO(e)?`<div><strong>${x&&x.p!=null?x.p+'%':'none'}</strong><span>right on the first try</span></div><div><strong>${x?x.peek:0}</strong><span>opened the key</span></div>`:''}</div>`:''}
 <h2>Key</h2>${keyBlock(e,false)}<h2>The group</h2>${body}`}

/* ---------- 5. invite ---------- */
function tInvite(){const code=PROF.teacher_code||'',link=`${location.origin}/?code=${code}`;
 const msg=`Аудиокниги с заданиями: ${link}\nЗарегистрируйся по этой ссылке (код учителя ${code} подставится сам). Если у тебя уже есть аккаунт NOEON Words, просто войди с той же почтой и паролем. Ответы сохраняются автоматически, и я буду видеть твой прогресс.`;
 return `<h1>Invite students</h1>
 <div class="inv"><div><span class="muted">Your teacher code</span><strong>${q(code)||'none'}</strong></div><button class="btn q" data-copy="${q(code)}">Copy the code</button></div>
 <div class="inv"><div><span class="muted">Link with your code</span><code>${q(link)}</code></div><button class="btn" data-copy="${q(link)}">Copy the link</button></div>
 <h2>A message for students</h2><div class="wrt" lang="ru">${q(msg)}</div><p><button class="btn q" data-copy="${q(msg)}">Copy the message</button></p>
 <h2>How it works</h2><ul class="steps"><li>A student opens the link and creates an account. Your code is already filled in.</li><li>Students who use NOEON Words sign in with the same email and password, then add your code on the start page if they are not linked to you yet.</li><li>As soon as a student is linked, they appear in <button class="link" data-go="t">Students</button>. Open a book for them there: until then their page is empty.</li></ul>`}

document.addEventListener('input',e=>{if(e.target.id=='tsearch'){TQ=e.target.value;document.getElementById('tres').innerHTML=searchRes();document.getElementById('tch').hidden=!!TQ.trim()}});
document.addEventListener('change',e=>{if(e.target.name=='tview'){TVIEW=e.target.value;const y=scrollY;lRender(decodeURIComponent(location.hash.slice(1))).then(()=>scrollTo(0,y))}});
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-copy]');if(!b)return;const t=b.dataset.copy,old=b.textContent;
 const done=()=>{b.textContent='Copied';setTimeout(()=>b.textContent=old,1500)};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,()=>{prompt_(t)});else prompt_(t)});
function prompt_(t){window.prompt('Copy this:',t)}
