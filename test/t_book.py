"""Checks one book on the platform page with a mocked server: python3 test/t_book.py <slug>. Needs books/*/bundle.json and test/serve.py running."""
from playwright.sync_api import sync_playwright
import json,re,sys,os
R='/home/claude/books/';U='http://localhost:8766';SLUG=sys.argv[1];os.makedirs('/tmp/shots',exist_ok=True)
G=json.load(open(R+'books/gladiator/bundle.json'));O=[json.load(open(R+f'books/{b}/bundle.json')) for b in sorted(d for d in os.listdir(R+'books') if d!='gladiator')]
m=open(R+'test/mock.js').read()
m=re.sub(r"const M2=.*?;\n","const OB=window.__OB__;\n",m,count=1,flags=re.S)
def rep(a,b):
    global m;assert a in m,a;m=m.replace(a,b)
rep("[B.meta,M2]","[B.meta,...OB.map(b=>b.book)]")
rep("{book:'gladiator',part:'teacher',data:B.teacher}]","{book:'gladiator',part:'teacher',data:B.teacher},...OB.flatMap(b=>[{book:b.book.slug,part:'main',data:b.main},{book:b.book.slug,part:'teacher',data:b.teacher}])]")
rep("reader_texts:()=>B.texts.map(t=>({book:'gladiator',ch:t.n,data:t}))","reader_texts:()=>[...B.texts.map(t=>({book:'gladiator',ch:t.n,data:t})),...OB.flatMap(b=>b.texts)]")
rep("reader_access:[]","reader_access:['gladiator','frankenstein','perseus','jane-eyre','life-exchange','count-vlad','dorian-gray','orpheus','iron-mask'].map(b=>({book:b,student_id:'s0',open:true,opens_at:'2026-01-01T00:00:00Z',texts:[1,2]}))")
DEEP=r'''()=>{let n=0,alts=0,r=[];for(const e of Object.values(E)){if(!AUTO(e))continue;
      const fs=fields(e);n+=fs.length;
      fs.forEach(x=>{const it=e.items[x.i];const g=it.s&&it.s[+x.k.split('.')[1]];
        const acc=g?(g.o?null:g.a):(['swap','fix'].includes(e.ty)?it.a:null);
        if(acc){acc.forEach(a=>{alts++;[a,a.toUpperCase(),' '+a+' ',a.replace(/'/g,'’')].forEach(v=>{if(!x.ok(v))r.push(['reject',e.id,x.k,v])})});
          ['','zzz','the','not'].forEach(v=>{if(x.ok(v))r.push(['accept',e.id,x.k,v])});
          if(e.bank)e.bank.forEach(w=>{if(x.ok(w)&&!acc.some(a=>norm(a)==norm(w)))r.push(['bank',e.id,w])});
          if(e.ty=='fix'&&x.ok(it.q))r.push(['orig accepted',e.id]);
          if(e.ty=='swap'&&x.ok(it.q.match(/__(.+?)__/)[1]))r.push(['orig',e.id]);
        }else{const N=g?g.o.length:e.ty=='mc'?3:e.ty=='tfn'?3:e.ty=='class'?e.opts.length:e.items.length,b=e.ty=='order'?1:0;let ok=0;for(let v=b;v<N+b;v++)if(x.ok(''+v))ok++;if(ok!=1)r.push(['count',e.id,x.k,ok]);if(x.ok('')||x.ok(undefined))r.push(['blank ok',e.id])}
      });
      if(e.bank){const u=new Set(e.bank.map(norm));if(u.size!=e.bank.length)r.push(['dup bank',e.id]);}
      if(e.right&&new Set(e.right).size!=e.right.length)r.push(['dup right',e.id]);
    }return JSON.stringify({exercises:Object.values(E).length,answers:n,alts,problems:r})}'''
ses=lambda w:"if(!localStorage.getItem('who')){localStorage.setItem('who',%r)};"%w
def init(w): return 'window.__BUNDLE__='+json.dumps(G)+';window.__OB__='+json.dumps(O)+';'+m.replace("session:null}","session:{user:{id:%r,email:'x@x.com'}}}"%w)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);er=[]
    def page(w,**k):
        c=b.new_context(service_workers='block',**k);c.set_default_timeout(8000);c.add_init_script(init(w));g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:300]));g.on('console',lambda x:x.type=='error' and 'accounts' not in x.text and er.append(x.text[:200]));return g
    g=page('s0',viewport={'width':1100,'height':900})
    for s in ['gladiator']+[b['book']['slug'] for b in O if b['book']['slug']!=SLUG]+[SLUG]:
        g.goto(U+'/'+s);g.wait_for_selector('.list');print(s,g.evaluate("[AUTOS.length,EXLIST.length,B.theme.motif]"))
    r=g.evaluate("""()=>{let n=0,bad=[],wr=0;EXLIST.filter(AUTO).forEach(e=>{const s=st(e.id);fields(e).forEach(x=>{const it=e.items[x.i],g=it.s&&it.s[+x.k.split('.')[1]];const c=g&&g.a?g.a:['swap','fix'].includes(e.ty)?it.a:null;
      if(c){c.forEach(v=>{n++;if(!x.ok(v))bad.push(e.id+' '+v)});if(x.ok('zzz'))wr++;s.v[x.k]=c[0]}else{let ks=[];for(let k=0;k<14;k++)if(x.ok(''+k))ks.push(''+k);n++;if(ks.length!=1)bad.push(e.id+' '+x.k+' '+ks);s.v[x.k]=ks[0]}})});return [n,bad,wr]}""");print('answers checked, problems, wrong accepted:',r)
    print('deep:',g.evaluate(DEEP))
    print('progress without star tasks / with:',g.evaluate("""()=>{const o=[];const c=C['1'];const A=c.secs.flatMap(s=>s.ex).filter(AUTO);A.filter(STAR).forEach(e=>check(e.id));o.push(prog(c));A.filter(e=>!STAR(e)).forEach(e=>check(e.id));o.push(prog(c));C['2'].secs.flatMap(s=>s.ex).filter(AUTO).slice(0,7).forEach(e=>check(e.id));C['3'].secs.flatMap(s=>s.ex).filter(AUTO).slice(0,3).forEach(e=>check(e.id));return o}"""))
    g.wait_for_timeout(1500);g.evaluate("go('')");g.wait_for_timeout(400);g.screenshot(path='/tmp/shots/home.png',full_page=True)
    g.evaluate("go('4')");g.wait_for_timeout(300);g.screenshot(path='/tmp/shots/ch4.png',full_page=True)
    g.evaluate("go('2/text')");g.wait_for_timeout(500);g.screenshot(path='/tmp/shots/text.png')
    g.goto(U+'/');g.wait_for_selector('.card');g.wait_for_timeout(400);g.screenshot(path='/tmp/shots/cat.png')
    t=page('t1',viewport={'width':1200,'height':900});t.goto(U+'/'+SLUG+'#l/1/all/tasks');t.wait_for_timeout(1500);t.screenshot(path='/tmp/shots/t1.png')
    for h in ('l/3/s0/tasks','l/3/s0/text','l/3/s0/words','l/3/all/notes','l/o/all'):
        t.evaluate("h=>go(h)",h);t.wait_for_timeout(500);print(h,len(t.inner_text('body')))
    t.evaluate("go('l/3/s0/text')");t.wait_for_timeout(500);t.screenshot(path='/tmp/shots/t2.png')
    q=page('s0',viewport={'width':390,'height':844},is_mobile=True,has_touch=True);q.goto(U+'/'+SLUG);q.wait_for_selector('.list');q.wait_for_timeout(400);q.screenshot(path='/tmp/shots/m.png')
    for i in q.evaluate('ORDER'):
        q.evaluate('i=>go(i)',i);q.wait_for_timeout(60);w=q.evaluate("document.documentElement.scrollWidth");
        if w>390:print('overflow',i,w)
    print('errors',er);b.close()
