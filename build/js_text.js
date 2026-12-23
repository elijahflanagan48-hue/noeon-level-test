/* ---------- 5. chapter texts (teacher only, loaded from the server) ---------- */
const TXT={};let TVON=true,TVSEL=null;
async function getText(n){if(TXT[n])return TXT[n];
 const {data,error}=await sb.from('reader_texts').select('ch,data').eq('book',BOOK).eq('ch',+n).maybeSingle();
 if(error)throw error;if(!data)throw new Error('notext');return TXT[n]=data.data}
function segHTML(s,T){return s.map(g=>typeof g=='string'?q(g):`<mark class="tv${T[g[1]].k=='k'?' kw':''}" data-tv="${g[1]}" tabindex="0" role="button" aria-label="${q(g[0])}: ${q(T[g[1]].m)}">${q(g[0])}</mark>`).join('')}
function exLabel(id){const e=E[id];if(!e)return id;const ch=id.split('-')[0];return (/^\d/.test(ch)?'Ch '+ch:C[ch]?{R1:'Review 1',R2:'Review 2',R3:'Review 3',FT:'Final test'}[ch]:ch)+', task '+e.n}
function termHTML(x,i){return `<li id="tv${i}" class="${x.k=='k'?'kw':''}"><button class="tvh" data-tvgo="${i}" aria-label="Show ${q(x.t)} in the text">${q(x.t)}<span class="muted">${x.c?(x.c>1?' ×'+x.c:''):' · not in the text'}</span></button>
 <span class="tvm">${q(x.m)}</span>${x.ru?`<span class="tvr" lang="ru">${q(x.ru)}</span>`:''}${x.x.length?`<span class="tvx">${x.x.map(id=>`<button class="link" data-go="t/ex/${id}">${exLabel(id)}</button>`).join(', ')}</span>`:'<span class="tvx muted">Word list only</span>'}</li>`}
async function tText(n,all){let d;
 try{d=await getText(n)}catch(e){return `<p class="err">${e.message=='notext'?'This text is not available. Your account needs teacher access.':q(nice(e))}</p><p><button class="btn" data-a="trefresh">Try again</button></p>`}
 const T=d.terms,ph=T.map((x,j)=>[x,j]).filter(([x])=>x.k=='p'),kw=T.map((x,j)=>[x,j]).filter(([x])=>x.k=='k');
 return `<div class="tvbar"><label class="sw"><input type="checkbox" id="tvon" ${TVON?'checked':''}> Highlight topic vocabulary</label><span class="muted"><mark class="tv demo">phrase from the word list</mark> <mark class="tv kw demo">key word</mark> · ${d.words.toLocaleString('en')} words · Click a highlight to see its meaning and tasks.</span></div>${all?textAccess(n):''}
 <div class="rd ${TVON?'':'off'}"><article class="txt" lang="en">${d.p.map(p=>p=='♦'?'<p class="orn" aria-hidden="true">♦</p>':`<p>${segHTML(p,T)}</p>`).join('')}
 ${d.notes&&d.notes.length?`<aside class="fn">${d.notes.map(x=>`<p>${q(x)}</p>`).join('')}</aside>`:''}</article>
 <aside class="tvp" aria-label="Topic vocabulary"><h2>Topic vocabulary</h2><ul class="tvl">${ph.map(([x,j])=>termHTML(x,j)).join('')}</ul>${kw.length?`<h3>Key words</h3><ul class="tvl">${kw.map(([x,j])=>termHTML(x,j)).join('')}</ul>`:''}</aside></div>
 <div id="tvpop" class="tvpop" hidden role="dialog" aria-label="Phrase"></div>`}
const TVPOS={};
function tvSelect(i,from){let ms=[...document.querySelectorAll(`.txt mark[data-tv="${i}"]`)];
 if(!ms.length){const h=document.querySelector(`#tv${i} .tvh`),w=h?h.firstChild.textContent.toLowerCase().replace(/^(to|a|an|the) /,'').split(' ')[0].slice(0,5):'';if(w)ms=[...document.querySelectorAll('.txt mark.tv')].filter(m=>m.textContent.toLowerCase().includes(w))}document.querySelectorAll('.tv.on,.tvl li.on').forEach(x=>x.classList.remove('on'));
 ms.forEach(m=>m.classList.add('on'));const li=document.getElementById('tv'+i);if(li){li.classList.add('on');const p=li.closest('.tvp');if(p&&getComputedStyle(p).position=='sticky'){const r=li.getBoundingClientRect(),pr=p.getBoundingClientRect();if(r.top<pr.top||r.bottom>pr.bottom)p.scrollTop+=r.top-pr.top-80}}
 const wide=matchMedia('(min-width:900px)').matches,pop=document.getElementById('tvpop');
 if(from=='mark'&&!wide&&li&&pop){pop.innerHTML=li.innerHTML.replace(/data-tvgo="\d+"/,'disabled')+'<button class="cl" data-a="tvclose" aria-label="Close">✕</button>';pop.hidden=false}
 if(from=='list'&&ms.length){if(pop)pop.hidden=true;const k=TVPOS[i]=((TVPOS[i]??-1)+1)%ms.length;ms[k].scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});ms[k].classList.add('flash');setTimeout(()=>ms[k].classList.remove('flash'),1200)}}
document.addEventListener('click',ev=>{const m=ev.target.closest('mark[data-tv]');if(m&&!m.classList.contains('demo')){tvSelect(m.dataset.tv,'mark');return}
 const g=ev.target.closest('[data-tvgo]');if(g){tvSelect(g.dataset.tvgo,'list');return}
 if(ev.target.closest('[data-a=tvclose]')){document.getElementById('tvpop').hidden=true}});
document.addEventListener('keydown',ev=>{const m=ev.target.closest&&ev.target.closest('mark[data-tv]');if(m&&(ev.key=='Enter'||ev.key==' ')){ev.preventDefault();tvSelect(m.dataset.tv,'mark')}});
document.addEventListener('change',e=>{if(e.target.id=='tvon'){TVON=e.target.checked;document.querySelector('.rd').classList.toggle('off',!TVON)}});
