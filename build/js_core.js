/* ---------- book state: filled from the server after sign-in ---------- */
const BOOK=(location.pathname.match(/^\/([a-z0-9-]{2,40})\/?$/)||[])[1]||'';
const AUDIO_URL=id=>(window.__AUDIO__||'/audio/'+BOOK+'/')+id;
let DATA=[],ORDER=[],C={},E={},B=null,BOOKERR='',MYTEXTS=[],NUMS=[];
let secOf={},AUTOS=[],EXLIST=[];const STXT={};
/* star tasks (section 'star') are optional: they never count towards progress */
const STAR=e=>secOf[e.id]=='star',STARH='<svg class="star" viewBox="0 0 20 20" role="img" aria-label="star task"><path d="M10 1.6l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L10 15l-5.3 2.8 1.1-5.9L1.5 7.8l5.9-.8z"/></svg>',STARP=()=>'<p class="starp">Optional and harder: these tasks are for level '+(/^[ABC][12]\+?$/.test(B.theme.star||'')?B.theme.star:'B2')+'. They do not change the percentage of the chapter.</p>';
const isNum=id=>/^\d+$/.test(id);
function setBook(meta,main,teach){B=meta;DATA=main.chapters;ORDER=main.order;NUMS=ORDER.filter(isNum);
 C=Object.fromEntries(DATA.map(c=>[c.id,c]));E={};secOf={};
 DATA.forEach(c=>{c.notes=teach&&teach.notes[c.id]||[];c.secs.forEach(s=>s.ex.forEach(e=>{E[e.id]=e;e.ch=c.id;secOf[e.id]=s.k}))});
 AUTOS=Object.values(E).filter(e=>AUTO(e)&&!STAR(e));EXLIST=ORDER.flatMap(id=>C[id].secs.flatMap(s=>s.ex));
 EXLIST.forEach(e=>STXT[e.id]=searchText(e));theme(meta.theme,meta.title)}
/* ---------- look of the book ---------- */
const VARS={p:'--p',w:'--w',ink:'--ink',g:'--g',r:'--r',t:'--t',ph:'--ph',mk:'--mk'};
function theme(t,title){t=t||{};const s=document.documentElement.style;Object.entries(VARS).forEach(([k,v])=>{if(/^#[0-9a-f]{6}$/i.test(t[k]||''))s.setProperty(v,t[k])});
 if(t.font&&/^[\w ]+$/.test(t.font.family||'')){(t.font.files||[]).forEach(x=>{const ff=new FontFace(t.font.family,`url(/fonts/${encodeURIComponent(x.f)}) format('woff2')`,{weight:String(x.w||400),style:x.s||'normal',display:'swap'});document.fonts.add(ff)});s.setProperty('--hf',`'${t.font.family}',Spectral,Georgia,serif`)}
 const m=document.querySelector('meta[name=theme-color]');if(m&&t.p)m.content=t.p;document.title=title+': audiobook tasks'}
/* chapter motifs: each takes the numbered chapters and draws one button per chapter, filled by progress */
const MOTIF={
 windows:ids=>`<ul class="wins">${ids.map(id=>{const p=prog(C[id]),n=p>=1?6:Math.min(5,Math.ceil(p*6));return `<li><button class="wn${p>=1?' full':''}" data-go="${id}" aria-label="Chapter ${id}, ${f(C[id].title)}, ${Math.round(p*100)}% done"><b>${id}</b><svg viewBox="0 0 76 104" aria-hidden="true"><rect class="wf" x="8" y="4" width="60" height="88"/>${[0,1,2,3,4,5].map(q=>`<rect class="wp${q<n?' on':''}" x="${13+q%2*26}" y="${9+(2-(q>>1))*27}" width="24" height="25"/>`).join('')}<path class="ws" d="M3 97h70"/></svg></button></li>`}).join('')}</ul>`,
 shields:ids=>`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="shc"><circle cx="50" cy="50" r="36"/></clipPath></svg><ul class="shields">${ids.map(id=>{const p=prog(C[id]),h=p*72;return `<li><button class="shd${p>=1?' full':''}" data-go="${id}" aria-label="Chapter ${id}, ${f(C[id].title)}, ${Math.round(p*100)}% done"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="so" cx="50" cy="50" r="48"/><rect class="sl" x="14" y="${(86-h).toFixed(1)}" width="72" height="${h.toFixed(1)}" clip-path="url(#shc)"/><circle class="sk" cx="50" cy="50" r="42"/><circle class="si" cx="50" cy="50" r="36"/></svg><b>${id}</b></button></li>`}).join('')}</ul>`,
 jars:ids=>`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="jarc"><path d="M27 32v7c0 6-17 8-17 20v53q0 8 8 8h44q8 0 8-8V59c0-12-17-14-17-20v-7z"/></clipPath></svg><ul class="jars">${ids.map(id=>{const p=prog(C[id]),h=p*76;return `<li><button class="jar${p>=1?' full':''}" data-go="${id}" aria-label="Chapter ${id}, ${f(C[id].title)}, ${Math.round(p*100)}% done"><svg viewBox="0 0 80 128" aria-hidden="true"><rect class="jl" x="10" y="${(120-h).toFixed(1)}" width="60" height="${h.toFixed(1)}" clip-path="url(#jarc)"/><path class="jw" d="M40 19v51"/><circle class="jk" cx="40" cy="12" r="7"/><path class="jz" d="M56 2l-7 9h8l-7 10M24 2l7 9h-8l7 10"/><path class="jc" d="M24 24h32v8H24z"/><path class="jg" d="M27 32v7c0 6-17 8-17 20v53q0 8 8 8h44q8 0 8-8V59c0-12-17-14-17-20v-7"/></svg><b>${id}</b></button></li>`}).join('')}</ul>`,
 arches:ids=>`<ul class="arcade">${ids.map(id=>`<li><button class="arch" data-go="${id}" aria-label="Chapter ${id}, ${f(C[id].title)}, ${Math.round(prog(C[id])*100)}% done"><i style="height:${prog(C[id])*100}%"></i><b>${id}</b></button></li>`).join('')}</ul>`
};
const motif=()=>(MOTIF[B.theme.motif]||MOTIF.arches)(NUMS);
