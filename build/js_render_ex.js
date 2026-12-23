function segc(e,k,opts){const s=st(e.id),ck=s.done?(marks(e)[k]):null;return `<span class="seg ${s.done?(ck?'good':ck===false?'bad':''):''}" role="radiogroup">${opts.map((o,i)=>`<label><input type="radio" name="${e.id}_${k}" data-k="${k}" value="${i}" ${String(s.v[k])===String(i)?'checked':''}><span>${f(o)}</span></label>`).join('')}</span>`}
function inp(e,k,a,full){const s=st(e.id),m=s.done?marks(e)[k]:null,w=Math.min(26,Math.max(7,a[0].length+3));return `<input class="gap ${full?'full':''} ${s.done?(m?'good':'bad'):''}" data-k="${k}" aria-label="Answer ${+k.split('.')[0]+1}" autocomplete="off" autocapitalize="off" spellcheck="false" ${full?'':`style="width:${w}ch"`} value="${q(s.v[k]||'')}">`}
function parts(e,it,i){return it.s.map((g,j)=>typeof g=='string'?f(j&&g[0]=='"'?'”'+g.slice(1):g):g.o?segc(e,i+'.'+j,g.o):inp(e,i+'.'+j,g.a)).join('')}
function fb(e,i){const s=st(e.id);if(!s.done)return'';const m=marks(e),x=fields(e).filter(y=>y.i==i),all=x.every(y=>m[y.k]);const ex=e.items[i].x;
 if(all)return (s.show||FT(e)||1)&&ex&&e.ty!='order'?`<div class="fb"><b>Correct.</b> ${f(ex)}</div>`:'';
 if(s.show)return `<div class="fb n"><b>Answer:</b> ${f(x.map(y=>y.ans).join('; '))}${ex?'. '+f(ex):''}</div>`;return ''}
function exHTML(e,n){const s=st(e.id);let h='';const its=e.items;
 if(e.bank)h+=`<div class="bank" data-bank>${e.bank.map(b=>`<button type="button" data-w="${q(b)}">${f(b)}</button>`).join('')}</div>`;
 const li=(b,i)=>`<li><div>${b}${fb(e,i)}</div></li>`;
 if(e.ty=='open'||e.ty=='talk'){h+='<ol>'+its.map((it,i)=>`<li>${f(it.q)}${e.ty=='open'?`<textarea data-k="${i}" aria-label="Your answer to question ${i+1}">${q(s.v[i]||'')}</textarea>${it.x?`<details><summary>Compare with a sample answer</summary>${f(it.x)}</details>`:''}`:''}</li>`).join('')+'</ol>';if(e.useful)h+=`<div class="useful"><b>Useful phrases</b>${e.useful.map(u=>`<i>${f(u)}</i> `).join('')}</div>`}
 else if(e.ty=='gap'||e.ty=='choose')h+='<ol>'+its.map((it,i)=>li(parts(e,it,i),i)).join('')+'</ol>';
 else if(e.ty=='transform')h+='<ol>'+its.map((it,i)=>li(`${f(it.q)} ${it.kw?`<span class="kw">${f(it.kw)}</span>`:''}<br>${parts(e,it,i)}`,i)).join('')+'</ol>';
 else if(e.ty=='swap')h+='<ol>'+its.map((it,i)=>li(f(it.q)+' '+inp(e,''+i,it.a),i)).join('')+'</ol>';
 else if(e.ty=='fix')h+='<ol>'+its.map((it,i)=>li(f(it.q)+inp(e,''+i,it.a,1),i)).join('')+'</ol>';
 else if(e.ty=='tfn')h+='<ol>'+its.map((it,i)=>`<li><div class="row"><span>${f(it.q)}</span>${segc(e,''+i,['T','F','NS'])}${fb(e,i)}</div></li>`).join('')+'</ol>';
 else if(e.ty=='class')h+='<ol>'+its.map((it,i)=>li(`${f(it.q)}<br>${segc(e,''+i,e.opts)}`,i)).join('')+'</ol>';
 else if(e.ty=='mc')h+='<ol>'+its.map((it,i)=>{const m=s.done?marks(e)[i]:null;return li(`${f(it.q)}<div class="mc ${s.done?(m?'good':m===false?'bad':''):''}" role="radiogroup">${it.o.map((o,j)=>`<label><input type="radio" name="${e.id}_${i}" data-k="${i}" value="${j}" ${String(s.v[i])===String(j)?'checked':''}><span>${f(o)}</span></label>`).join('')}</div>`,i)}).join('')+'</ol>';
 else{const m=s.done?marks(e):{},sel=(i,opts)=>`<select data-k="${i}" class="${s.done?(m[i]?'good':'bad'):''}" aria-label="Choose for item ${i+1}"><option value=""></option>${opts.map(([v,t])=>`<option value="${v}" ${String(s.v[i])===String(v)?'selected':''}>${t}</option>`).join('')}</select>`;
  if(e.ty=='match')h+=`<div class="match"><ol>${its.map((it,i)=>`<li><span>${f(it.l)}</span>${sel(i,its.map((_,j)=>[j,L[j]]))}${fb(e,i)}</li>`).join('')}</ol><ul>${e.right.map((r,j)=>`<li><b>${L[j]}</b>${f(r)}</li>`).join('')}</ul></div>`;
  if(e.ty=='order')h+=`<ol class="ord">${e.shown.map((t,i)=>`<li>${sel(i,its.map((_,j)=>[j+1,j+1]))}<span>${f(its[t].q)}</span>${fb(e,i)}</li>`).join('')}</ol>`}
 let act='';if(AUTO(e)){const fs=fields(e),m=marks(e),r=fs.filter(x=>m[x.k]).length;
  if(!FT(e))act=`<div class="act"><button class="btn" data-a="check">Check answers</button>${s.done&&r<fs.length&&!s.show?'<button class="btn q" data-a="show">Show answers</button>':''}${s.done?'<button class="btn q" data-a="reset">Start again</button>':''}<span class="score" role="status">${s.done?`${r} out of ${fs.length}${r==fs.length?'. Well done!':''}`:''}</span></div>`;
  else if(s.done)act=`<div class="act"><span class="score">${r} out of ${fs.length}</span></div>`}
 return `<section class="ex" id="x${e.id}" data-e="${e.id}"><h3><span>${e.n}</span>${f(e.t)}${STAR(e)?STARH:''}</h3><p class="ins">${f(e.ins)}</p>${h}${act}</section>`}
