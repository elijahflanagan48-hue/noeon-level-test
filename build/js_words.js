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
 const r={base,opts,net:!!j};if(opts.length)TRC[k]=r;return r}

/* ---------- the panel under the text ---------- */
let WP=null,DICT=false;
function wpop(){let p=document.getElementById('wpop');if(!p){p=document.createElement('div');p.id='wpop';p.className='tvpop wpop';p.setAttribute('role','dialog');p.setAttribute('aria-label','Word');p.innerHTML='<div class="wf"></div><div class="wb"></div>';document.body.appendChild(p)}return p}
function wclose(){WP=null;DICT=false;document.body.classList.remove('dict');document.querySelectorAll('[data-w-dict]').forEach(b=>b.setAttribute('aria-expanded','false'));const p=document.getElementById('wpop');if(p)p.remove();document.querySelectorAll('.wsel').forEach(x=>x.classList.remove('wsel'))}
const addBtn=(en,cls)=>LISTED.has(fold(en))?`<span class="inw ${cls||''}">In your words</span>`:`<button class="btn sm ${cls||''}" data-w-add>Add to my words</button>`;
function wdraw(){if(!WP)return;const w=WP,p=wpop().querySelector('.wb');
 p.innerHTML=`<b class="wpt">${q(w.en)}</b>${w.from&&fold(w.from)!=fold(w.en)?` <span class="muted">(${q(w.from)})</span>`:''}${w.m?`<span class="tvm">${q(w.m)}</span>`:''}
 ${w.busy?`<span class="muted" style="display:block">${w.hide?'One moment…':'Translating…'}</span>`:w.hide&&w.opts.length?'':w.opts.length>1?`<div class="wopts" lang="ru" role="group" aria-label="Choose a translation">${w.opts.map((o,i)=>`<button data-w-opt="${i}" aria-pressed="${w.sel.has(i)}">${q(o)}</button>`).join('')}</div>`:w.opts.length?`<span class="tvr" lang="ru">${q(w.opts[0])}</span>`:`<span class="muted" style="display:block">No translation found. ${w.net?'Check the spelling.':'Check your connection and try again.'}</span>`}
 <div class="wact">${w.busy||!w.opts.length?'':addBtn(w.en)+(w.hide?'<button class="btn q sm" data-w-show>Show translation</button>':'')}<span class="small" role="status">${w.msg||''}</span></div>${DICT?'':'<button class="cl" data-w-close aria-label="Close">✕</button>'}`}
/* the sentence around a word; in a task the answer fields become "…" and the controls are left out */
function sentence(el){const x=el.closest('.ex');if(x&&E[x.dataset.e]&&E[x.dataset.e].ty=='fix'&&!el.closest('.ins,.fb'))return '';
 const par=x||el.closest('.gbox,.intro')?el.closest('label,.fb,p,li'):el.closest('p');if(!par||el.closest('.bank,h3,.match ul'))return '';
 const text=(end)=>{const r=document.createRange();r.selectNodeContents(par);if(end)r.setEnd(end,0);const d=document.createElement('div');d.appendChild(r.cloneContents());
  d.querySelectorAll('.mc,select,textarea,details,button,.act,.kw,b.lt'+(par.matches('.fb')?',b':',.fb')).forEach(n=>n.remove());d.querySelectorAll('input.gap,.seg').forEach(n=>n.replaceWith(' … '));d.querySelectorAll('br').forEach(n=>n.replaceWith(' '));return d.textContent};
 const at=text(el).length,t=text();
 let a=0,b=t.length;const re=/[.!?…]+[”’"']?\s+(?=[“‘"'A-Z])/g;let m;while((m=re.exec(t))){const e=m.index+m[0].length;if(m[0][0]=='…'&&x||/\b(Mr|Mrs|Ms|Dr|St|A\.D|B\.C)\.\s*$/.test(t.slice(0,e)))continue;if(e<=at)a=e;else{b=m.index+m[0].trimEnd().length;break}}
 const o=t.slice(a,b).replace(/\s+/g,' ').replace(/ ([.,!?;:])/g,'$1').trim().replace(/([.!?][”’]?) …$/,'$1');return x&&o.split(' ').length<4?'':o}
/* the key words of the open chapter have their own translation in the book */
const bare=x=>fold(x).replace(/^(a|an|the|to) /,'');
function bookWord(...w){const id=decodeURIComponent(location.hash.slice(1)).split('/')[0];return C[id]?chWords(id).find(k=>k[2]&&w.some(x=>bare(x)==bare(k[0]))):null}
async function wfind(w,from,ex){/* tasks: the translation only on request */const hide=!document.querySelector('.stx');if(w.length>1&&w==w.toUpperCase())w=w.toLowerCase();const me=WP={en:w,from,hide,opts:[],sel:new Set([0]),ex,busy:true};wdraw();
 const r=await lookup(w);if(WP!==me)return;const k=bookWord(w,r.base);me.busy=false;me.net=r.net!==false;me.en=k?k[0]:r.base;me.opts=k?[k[2],...r.opts.filter(o=>!k[2].toLowerCase().split(/,\s*/).includes(o.toLowerCase()))].slice(0,8):r.opts;wdraw()}
async function wtap(el){document.querySelectorAll('.wsel').forEach(x=>x.classList.remove('wsel'));el.classList.add('wsel');const ex=sentence(el);
 if(el.dataset.st!=null){const x=TXT[el.closest('[data-text]').dataset.text].terms[+el.dataset.st];WP={en:x.t,from:el.textContent,m:x.m,opts:x.ru?[x.ru]:[],sel:new Set([0]),ex};wdraw();return}
 return wfind(el.textContent.replace(/[’‘]/g,"'").replace(/'s$/i,''),el.textContent.replace(/[’‘]/g,"'"),ex)}

/* ---------- words in the tasks ---------- */
const testOpen=id=>id=='FT'&&!ftDone();
/* every English word in the tasks becomes a word that can be tapped (not in an unfinished final test) */
function wrapWords(root){if(testOpen(decodeURIComponent(location.hash.slice(1))))return;const L_=[],SK='.act,select,textarea,summary,h3>span,.score,.match ul b,.w,svg,.sr,.mw,h2,h4,.smap,.listen,.whint';
 (root.matches('.ex')?[root]:root.querySelectorAll('.ex,.gbox,.intro')).forEach(z=>{const tf=z.matches('.ex')&&E[z.dataset.e].ty=='tfn',t=document.createTreeWalker(z,NodeFilter.SHOW_TEXT);
  while(t.nextNode()){const n=t.currentNode,p=n.parentElement;if(/[A-Za-z]{2}|\b[aI]\b/.test(n.data)&&!p.closest(SK)&&!(tf&&p.closest('.seg')))L_.push(n)}});
 L_.forEach(n=>{const d=document.createElement('span');d.innerHTML=words_(n.data).replace(/<(\/?)span/g,'<$1x-w');/* its own tag: the styles of span in headings and answers must not touch it */n.replaceWith(...d.childNodes)})}
/* the dictionary panel: write a word you hear, or tap a word anywhere, also inside an answer */
const dictBtn=()=>'<button class="dbtn" data-w-dict aria-expanded="false" aria-label="Add a word to NOEON Words" title="Add a word to NOEON Words">+&nbsp;Word</button>';
const WHINT=id=>testOpen(id)?'':'<p class="small whint">A new word? Tap it in any task and add it to NOEON Words. The translation stays hidden until you ask for it. For a word you hear, or a word inside an answer, press <b>+&nbsp;Word</b> at the top of the page.</p>';
function dopen(){wclose();DICT=true;document.body.classList.add('dict');document.querySelectorAll('[data-w-dict]').forEach(b=>b.setAttribute('aria-expanded','true'));
 const p=wpop();p.querySelector('.wf').innerHTML='<label for="wq">Add a word to NOEON Words</label><div><input id="wq" lang="en" maxlength="60" placeholder="Write a word you hear" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button class="btn sm" data-w-find>Find</button></div><p class="small">Or tap any word on the page. While this panel is open, a tap on a word in an answer opens the word and does not choose the answer.</p><button class="cl" data-w-close aria-label="Close">✕</button>';
 if(matchMedia('(hover:hover)').matches)p.querySelector('#wq').focus()}
function dfind(){const i=document.getElementById('wq');if(!i)return;const w=i.value.replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/^[^A-Za-zÀ-ÿ]+|[^A-Za-zÀ-ÿ]+$/g,'');
 if(!w){WP=null;wpop().querySelector('.wb').innerHTML=i.value.trim()?'<span class="muted" role="status">Write the word in English.</span>':'';i.focus();return}
 document.querySelectorAll('.wsel').forEach(x=>x.classList.remove('wsel'));wfind(w,w,'')}
document.addEventListener('click',ev=>{if(!DICT)return;const w=ev.target.closest('.ex .w');if(w&&w.closest('label,button')){ev.preventDefault();ev.stopPropagation();wtap(w)}},true);
document.addEventListener('keydown',ev=>{if(ev.key=='Enter'&&ev.target.id=='wq'){ev.preventDefault();dfind()}});
document.addEventListener('click',async ev=>{const t=ev.target;
 const sw=t.closest('.stx .w,.stx mark,.ex .w,.gbox .w,.intro .w');if(sw&&!sw.closest('label,button')){if(!String(getSelection()).trim())wtap(sw);return}
 if(t.closest('[data-w-dict]')){DICT?wclose():dopen();return}
 if(t.closest('[data-w-find]')){dfind();return}
 if(t.closest('[data-w-show]')){if(WP){WP.hide=false;wdraw()}return}
 if(t.closest('[data-w-close]')){wclose();return}
 const o=t.closest('[data-w-opt]');if(o&&WP){const i=+o.dataset.wOpt;if(WP.sel.has(i)){if(WP.sel.size>1)WP.sel.delete(i)}else WP.sel.add(i);wdraw();const n=document.querySelector(`[data-w-opt="${i}"]`);if(n)n.focus();return}
 const a=t.closest('[data-w-add]');if(a&&WP&&a.closest('#wpop')){const me=WP;a.disabled=true;
  try{const r=await addWord(me.en,[...me.sel].sort((x,y)=>x-y).map(i=>me.opts[i]).join(', '),me.ex);me.msg=r=='have'?'This word was already in NOEON Words.':`Added to NOEON Words, list “${q(B.title)}”.`}catch(e){me.msg=q(nice(e))}if(WP===me)wdraw();refreshWords();return}
 const l=t.closest('[data-w-list]');if(l){const [ch,i]=l.dataset.wList.split('|'),w=chWords(ch)[+i],note=l.closest('li').querySelector('.wst');l.disabled=true;note.textContent='';
  try{const r=await addWord(w[0],w[2],'');refreshWords();if(r=='have'){const n=document.querySelector(`[data-wrow="${ch}|${i}"] .wst`);if(n)n.textContent='It was already in NOEON Words.'}}catch(e){l.disabled=false;note.textContent=nice(e)}return}
 if(WP&&!DICT&&!t.closest('#wpop,#player'))wclose()});
document.addEventListener('keydown',ev=>{if(ev.key=='Escape'&&(WP||DICT))return wclose();const m=ev.target.closest&&ev.target.closest('.stx mark');if(m&&(ev.key=='Enter'||ev.key==' ')){ev.preventDefault();wtap(m)}});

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
