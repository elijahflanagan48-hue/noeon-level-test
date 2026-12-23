/* ---------- NOEON Words: translation and the student's own dictionary (same account, same database) ---------- */
const LISTED=new Set();let MYSET=null;
const fold=x=>String(x==null?'':x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const newId=()=>{const a=crypto.getRandomValues(new Uint8Array(11));return [...a].map(x=>(x%36).toString(36)).join('')};
async function loadMyWords(){MYSET=null;LISTED.clear();try{
  const {data}=await sb.from('sets').select('id').eq('owner_id',ME.id).eq('name',B.title).eq('lang','en').eq('deleted',false).limit(1);
  if(data&&data[0]){MYSET=data[0].id;(await pages(()=>sb.from('words').select('en').eq('owner_id',ME.id).eq('set_id',MYSET).eq('deleted',false).order('id'))).forEach(w=>LISTED.add(fold(w.en)))}}catch(e){}}
async function addWord(en,ru,ex){en=en.trim().slice(0,200);ru=(ru||'').trim().slice(0,300);
 const {data:have,error:e0}=await sb.from('words').select('id').eq('owner_id',ME.id).eq('deleted',false).ilike('en',en.replace(/[\\%_]/g,'\\$&')).limit(1);
 if(e0)throw e0;if(have&&have.length){LISTED.add(fold(en));return 'have'}
 const now=new Date().toISOString(),pos=-Math.floor(Date.now()/1000);
 if(!MYSET){const {data,error}=await sb.from('sets').select('id').eq('owner_id',ME.id).eq('name',B.title).eq('lang','en').eq('deleted',false).limit(1);if(error)throw error;
  if(data&&data[0])MYSET=data[0].id;else{const id=newId(),r=await sb.from('sets').insert({id,owner_id:ME.id,name:B.title,lang:'en',position:0,deleted:false,updated_at:now});if(r.error)throw r.error;MYSET=id}}
 const put=()=>sb.from('words').insert({id:newId(),set_id:MYSET,owner_id:ME.id,en,ru,ex:(ex||'').slice(0,400),box:0,arch:false,ok:0,bad:0,position:pos,deleted:false,updated_at:now});
 const r=await put();if(r.error)throw r.error;LISTED.add(fold(en));return 'added'}

/* translation: the teacher's own corrections first, then the dictionary NOEON Words uses */
const TRC={};
async function lookup(w){const k=fold(w);if(TRC[k])return TRC[k];
 const q_=encodeURIComponent(w),g='https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ru&dt=t&dt=bd&q='+q_;let j=null;
 for(const u of [g,SB_URL+'/functions/v1/tr?sl=en&tl=ru&q='+q_]){const c=new AbortController(),t=setTimeout(()=>c.abort(),5000);
  try{const r=await fetch(u,{signal:c.signal});if(r.ok){const x=await r.json();if(Array.isArray(x)&&Array.isArray(x[0])){j=x;break}}}catch(e){}finally{clearTimeout(t)}}
 const bd=j&&Array.isArray(j[1])?j[1]:[],direct=j?j[0].map(x=>x&&x[0]||'').join('').trim():'';
 let base=w;const b0=bd[0]&&typeof bd[0][3]=='string'?bd[0][3]:'';if(b0&&/^[a-z' -]+$/i.test(b0))base=b0;
 let opts=[];bd.forEach(x=>(x[1]||[]).slice(0,bd.length>1?4:7).forEach(r=>opts.push(r)));
 if(fold(base)==k||!bd.length)opts.unshift(direct);
 opts=[...new Set(opts.map(x=>String(x).trim()).filter(x=>/[а-яё]/i.test(x)))].slice(0,8);
 let own='';try{const {data}=await sb.from('tr_memory').select('ru').eq('lang','en').in('en_key',[...new Set([fold(base),k])]).limit(1);if(data&&data[0])own=data[0].ru}catch(e){}
 if(own)opts=[own,...opts.filter(x=>x.toLowerCase()!=own.toLowerCase())].slice(0,8);
 const r={base,opts};if(opts.length)TRC[k]=r;return r}

/* ---------- the panel under the text ---------- */
let WP=null;
function wpop(){let p=document.getElementById('wpop');if(!p){p=document.createElement('div');p.id='wpop';p.className='tvpop wpop';p.setAttribute('role','dialog');p.setAttribute('aria-label','Word');document.body.appendChild(p)}return p}
function wclose(){WP=null;const p=document.getElementById('wpop');if(p)p.remove();document.querySelectorAll('.wsel').forEach(x=>x.classList.remove('wsel'))}
const addBtn=(en,cls)=>LISTED.has(fold(en))?`<span class="inw ${cls||''}">In your words</span>`:`<button class="btn sm ${cls||''}" data-w-add>Add to my words</button>`;
function wdraw(){if(!WP)return;const w=WP,p=wpop();
 p.innerHTML=`<b class="wpt">${q(w.en)}</b>${w.from&&fold(w.from)!=fold(w.en)?` <span class="muted">(${q(w.from)})</span>`:''}${w.m?`<span class="tvm">${q(w.m)}</span>`:''}
 ${w.busy?'<span class="muted" style="display:block">Translating…</span>':w.opts.length>1?`<div class="wopts" lang="ru" role="group" aria-label="Choose a translation">${w.opts.map((o,i)=>`<button data-w-opt="${i}" aria-pressed="${w.sel.has(i)}">${q(o)}</button>`).join('')}</div>`:w.opts.length?`<span class="tvr" lang="ru">${q(w.opts[0])}</span>`:'<span class="muted" style="display:block">No translation found. Check your connection and tap the word again.</span>'}
 <div class="wact">${w.busy||!w.opts.length?'':addBtn(w.en)}<span class="small" role="status">${w.msg||''}</span></div><button class="cl" data-w-close aria-label="Close">✕</button>`}
function sentence(el){const par=el.closest('p');if(!par)return '';const r=document.createRange();r.setStart(par,0);r.setEnd(el,0);const at=r.toString().length,t=par.textContent;
 let a=0,b=t.length;const re=/[.!?…]+[”’"']?\s+(?=[“‘"'A-Z])/g;let m;while((m=re.exec(t))){const e=m.index+m[0].length;if(/\b(Mr|Mrs|Ms|Dr|St|A\.D|B\.C)\.\s*$/.test(t.slice(0,e)))continue;if(e<=at)a=e;else{b=m.index+m[0].trimEnd().length;break}}
 return t.slice(a,b).trim()}
async function wtap(el){document.querySelectorAll('.wsel').forEach(x=>x.classList.remove('wsel'));el.classList.add('wsel');const ex=sentence(el);
 if(el.dataset.st!=null){const x=TXT[el.closest('[data-text]').dataset.text].terms[+el.dataset.st];WP={en:x.t,from:el.textContent,m:x.m,opts:x.ru?[x.ru]:[],sel:new Set([0]),ex};wdraw();return}
 const w=el.textContent.replace(/[’‘]/g,"'").replace(/'s$/i,''),me=WP={en:w,from:el.textContent.replace(/[’‘]/g,"'"),opts:[],sel:new Set([0]),ex,busy:true};wdraw();
 const r=await lookup(w);if(WP!==me)return;me.busy=false;me.en=r.base;me.opts=r.opts;wdraw()}
document.addEventListener('click',async ev=>{const t=ev.target;
 const sw=t.closest('.stx .w,.stx mark');if(sw){wtap(sw);return}
 if(t.closest('[data-w-close]')){wclose();return}
 const o=t.closest('[data-w-opt]');if(o&&WP){const i=+o.dataset.wOpt;if(WP.sel.has(i)){if(WP.sel.size>1)WP.sel.delete(i)}else WP.sel.add(i);wdraw();const n=document.querySelector(`[data-w-opt="${i}"]`);if(n)n.focus();return}
 const a=t.closest('[data-w-add]');if(a&&WP&&a.closest('#wpop')){const me=WP;a.disabled=true;
  try{const r=await addWord(me.en,[...me.sel].sort((x,y)=>x-y).map(i=>me.opts[i]).join(', '),me.ex);me.msg=r=='have'?'This word was already in NOEON Words.':`Added to NOEON Words, list “${q(B.title)}”.`}catch(e){me.msg=q(nice(e))}if(WP===me)wdraw();refreshWords();return}
 const l=t.closest('[data-w-list]');if(l){const [ch,i]=l.dataset.wList.split('|'),w=chWords(ch)[+i],note=l.closest('li').querySelector('.wst');l.disabled=true;note.textContent='';
  try{const r=await addWord(w[0],w[2],'');refreshWords();if(r=='have'){const n=document.querySelector(`[data-wrow="${ch}|${i}"] .wst`);if(n)n.textContent='It was already in NOEON Words.'}}catch(e){l.disabled=false;note.textContent=nice(e)}return}
 if(WP&&!t.closest('#wpop,#player'))wclose()});
document.addEventListener('keydown',ev=>{if(ev.key=='Escape'&&WP)return wclose();const m=ev.target.closest&&ev.target.closest('.stx mark');if(m&&(ev.key=='Enter'||ev.key==' ')){ev.preventDefault();wtap(m)}});

/* ---------- words of the chapter: added one by one ---------- */
const chWords=id=>[...(C[id].kw||[]),...(C[id].words||[])];
const wordTasks=id=>C[id].secs.flatMap(s=>s.k=='vocab'?s.ex.filter(AUTO):s.k=='before'?s.ex.filter(e=>e.ty=='match'):[]);
function wordsBox(id){const ws=chWords(id);if(!ws.length)return '';const left=wordTasks(id).filter(e=>!(S[e.id]&&S[e.id].done));
 return `<section class="mw" id="mw" data-ch="${id}"><h3>Words of this chapter</h3>${left.length?`<p class="ins">The list opens when you have checked ${left.map(e=>`task ${e.n}`).join(', ').replace(/, ([^,]*)$/,' and $1')}. Then you can add the words you need to NOEON Words.</p>`:
 `<p class="ins">Add the words you want to learn to your NOEON Words. They will be in the list “${f(B.title)}”.</p><ul class="mwl">${ws.map((w,i)=>`<li data-wrow="${id}|${i}"><span><b>${f(w[0])}</b><span class="tvm">${f(w[1])}</span><span class="tvr" lang="ru">${f(w[2])}</span><span class="wst small" role="status"></span></span>${LISTED.has(fold(w[0]))?'<span class="inw">In your words</span>':`<button class="btn q sm" data-w-list="${id}|${i}" aria-label="Add ${q(w[0])} to my words">Add</button>`}</li>`).join('')}</ul>`}</section>`}
function refreshWords(){const o=document.getElementById('mw');if(!o)return;const t=document.createElement('div');t.innerHTML=wordsBox(o.dataset.ch);o.replaceWith(t.firstElementChild)}

/* ---------- the chapter text for a student ---------- */
const canText=id=>isNum(id)&&(PROF.role=='teacher'||MYTEXTS.includes(+id));
const words_=t=>q(t).replace(/(&[a-z]+;)|([A-Za-zÀ-ÿ]+(?:[’'‘-][A-Za-zÀ-ÿ]+)*)/g,(m,e,w)=>e?e:`<span class="w">${w}</span>`);
const tabsHTML=(id,cur)=>canText(id)?`<nav class="ctabs" aria-label="Chapter"><button data-go="${id}" ${cur=='x'?'aria-current="page"':''}>Tasks</button><button data-go="${id}/text" ${cur=='t'?'aria-current="page"':''}>Text</button></nav>`:'';
async function sText(id){const c=C[id];let d;const head=`<h1><span class="num">${id}</span>${f(c.title)}</h1>`+tabsHTML(id,'t');
 try{d=await getText(id)}catch(e){return head+`<p class="err">${e.message=='notext'?'This text is not open for you. Ask your teacher.':q(nice(e))}</p>`}
 return head+listenCard(id)+`<p class="ins">Tap any word to see its translation. The highlighted words and phrases appear in the tasks.</p>
 <article class="txt stx" lang="en" data-text="${id}">${d.p.map(p=>p=='♦'?'<p class="orn" aria-hidden="true">♦</p>':`<p>${p.map(g=>typeof g=='string'?words_(g):`<mark class="tv" data-st="${g[1]}" tabindex="0" role="button">${q(g[0])}</mark>`).join('')}</p>`).join('')}
 ${d.notes&&d.notes.length?`<aside class="fn">${d.notes.map(x=>`<p>${q(x)}</p>`).join('')}</aside>`:''}</article>`}
