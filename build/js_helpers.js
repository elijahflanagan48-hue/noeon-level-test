const L='ABCDEFGHIJKLM',AUTO=e=>!['open','talk'].includes(e.ty);
function f(t){t=String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 return t.replace(/__(.+?)__/g,'<u>$1</u>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[^\w])_([^_]+?)_(?!\w)/g,'$1<i>$2</i>')
 .replace(/«/g,'“').replace(/»/g,'”').replace(/(^|[\s(>])"/g,'$1“').replace(/"/g,'”').replace(/(^|[\s(])'/g,'$1‘').replace(/'/g,'’').replace(/\.\.\./g,'…').replace(/\(([A-Z][A-Z, ’]+)\)/g,'<span class="kw">$1</span>')}
const q=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const UK={armour:'armor',honour:'honor',colour:'color',behaviour:'behavior',organisers:'organizers',apologised:'apologized',neighbour:'neighbor',realised:'realized','film':'movie'};
function norm(s){s=String(s).toLowerCase().replace(/[’‘`´]/g,"'").replace(/[“”"]/g,'').replace(/(\d),(?=\d{3})/g,'$1').replace(/\s+/g,' ').trim().replace(/[.,!?;:]+$/,'').replace(/,/g,'');
 s=s.replace(/\bcan't\b/g,'cannot').replace(/\bcan not\b/g,'cannot').replace(/\bwon't\b/g,'will not').replace(/n't\b/g,' not').replace(/\bi'm\b/g,'i am').replace(/'ve\b/g,' have').replace(/'ll\b/g,' will').replace(/'re\b/g,' are');
 return s.split(' ').map(w=>UK[w]||w).join(' ')}
const hit=(v,a)=>v&&a.some(x=>norm(x)===norm(v));
/* each exercise is a list of fields: key, correct test, answer text, item index */
function fields(e){const o=[];e.items.forEach((it,i)=>{
 const add=(k,ok,ans)=>o.push({k,ok,ans,i});
 if(['gap','transform','choose'].includes(e.ty))it.s.forEach((g,j)=>{if(typeof g=='string')return;g.o?add(i+'.'+j,v=>+v===g.r&&v!=='',g.o[g.r]):add(i+'.'+j,v=>hit(v,g.a),g.a.join(' / '))});
 else if(e.ty=='swap'||e.ty=='fix')add(''+i,v=>hit(v,it.a),e.ty=='fix'?it.a[0]:it.a.join(' / '));
 else if(e.ty=='order')add(''+i,v=>+v===e.shown[i]+1,''+(e.shown[i]+1));
 else if(e.ty=='match')add(''+i,v=>v!==''&&v!=null&&+v===it.a,L[it.a]);
 else if(e.ty=='tfn')add(''+i,v=>v!==''&&v!=null&&+v===it.a,['T','F','NS'][it.a]);
 else if(e.ty=='class')add(''+i,v=>v!==''&&v!=null&&+v===it.a,e.opts[it.a]);
 else if(e.ty=='mc')add(''+i,v=>v!==''&&v!=null&&+v===it.a,it.o[it.a]);});return o}
