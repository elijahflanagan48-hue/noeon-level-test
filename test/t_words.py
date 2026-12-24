"""Words in the tasks: tap, translation on request, add, typed word, words inside answers, final test. Needs test/serve.py running."""
from playwright.sync_api import sync_playwright
import os
os.makedirs('/tmp/shots',exist_ok=True);R='/home/claude/books/';U='http://localhost:8766';bad=0
M='window.__BUNDLE__='+open(R+'books/gladiator/bundle.json').read()+';'+open(R+'test/mock.js').read().replace("reader_access:[]","reader_access:[{book:'gladiator',student_id:'s0',open:true,opens_at:'2020-01-01',texts:[1]}]")
def chk(c,m):
    global bad;bad+=not c;print('OK  ' if c else 'FAIL',m)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n,w,h in(('pc',1200,850),('tab',768,1024),('ph',390,844)):
        x=b.new_context(viewport={'width':w,'height':h},has_touch=n!='pc',is_mobile=n!='pc',service_workers='block');x.set_default_timeout(8000);x.add_init_script(M);g=x.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
        g.goto(U+'/');g.wait_for_selector('#f-auth');g.fill('[name=email]','daria@x.com');g.fill('[name=pw]','daria123');g.click('#f-auth .btn');g.wait_for_selector('.card')
        g.goto(U+'/gladiator#1');g.wait_for_selector('.ex .w');P=lambda:g.inner_text('#wpop');words=lambda:g.evaluate("JSON.parse(localStorage.mockdb).words.filter(x=>x.id!='w1').map(x=>[x.en,x.ru,x.ex])")
        chk(g.evaluate("document.documentElement.scrollWidth<=innerWidth"),n+' no overflow')
        d=g.evaluate("(()=>{const o=[],k=['fontFamily','fontSize','fontWeight','color','borderTopWidth','paddingLeft'];document.querySelectorAll('.ex .w,.gbox .w,.intro .w').forEach(w=>{const a=getComputedStyle(w),b=getComputedStyle(w.parentElement);k.forEach(x=>{if((x=='borderTopWidth'||x=='paddingLeft')?a[x]!='0px':a[x]!=b[x])o.push(x+' '+w.textContent)})});return o.slice(0,5)})()");chk(not d,'words look like the text around them '+str(d))
        g.click('.listen .btn');g.wait_for_timeout(500)
        g.locator('#x1-1 li .w',has_text='Empire').first.click();g.wait_for_timeout(400);t=P();chk('Show translation' in t and 'Add to my words' in t and not any('а'<=c<='я' for c in t),'tap: word without translation');g.screenshot(path=f'/tmp/shots/w_{n}_tap.png')
        chk(g.evaluate("!AU.el.paused"),'audio goes on playing')
        g.click('[data-w-show]');chk(any('а'<=c<='я' for c in P()),'translation on request')
        g.locator('#x1-1 li .w',has_text='facts').first.click();g.wait_for_timeout(400);chk('Show translation' in P(),'next word: hidden again');g.click('[data-w-add]');g.wait_for_timeout(400)
        chk('Added to NOEON Words' in P() and not any('а'<=c<='я' for c in P()),'added without showing the translation');W=words();chk(len(W)==1 and W[0][1]!='' and 'facts' in W[0][2],'saved with translation and sentence '+str(W))
        g.locator('#x1-3 input.gap').first.click();chk(g.locator('#wpop').count()==0,'panel closes when the student goes on with the task')
        # normal choice still works
        lab=g.locator('.ex label:has(.w)').first;lab.scroll_into_view_if_needed();lab.locator('.w').first.click();chk(lab.locator('input').is_checked() and g.locator('#wpop').count()==0,'tap on an answer still chooses it')
        other=g.locator('.ex label:has(.w)').nth(1)
        g.click('[data-w-dict]');g.wait_for_selector('#wq');other.scroll_into_view_if_needed();other.locator('.w').first.click();g.wait_for_timeout(400);chk(not other.locator('input').is_checked() and 'Show translation' in P(),'panel open: word in an answer opens, answer not chosen')
        g.fill('#wq','winter');g.press('#wq','Enter');g.wait_for_timeout(400);chk('winter' in P() and 'зима' not in P(),'typed word');g.screenshot(path=f'/tmp/shots/w_{n}_dict.png');g.click('[data-w-add]');g.wait_for_timeout(400);W=words();chk(W[-1][:2]==['winter','зима'],'typed word saved '+str(W[-1]))
        bk=g.locator('.bank button:has(.w)').first
        if bk.count():
            v=g.evaluate("[...document.querySelectorAll('input.gap')].map(i=>i.value).join('|')");bk.scroll_into_view_if_needed();bk.locator('.w').first.click();g.wait_for_timeout(300);chk(v==g.evaluate("[...document.querySelectorAll('input.gap')].map(i=>i.value).join('|')"),'word in a word bank opens, gap not filled')
        g.fill('#wq','зима');g.click('[data-w-find]');chk('in English' in P(),'Russian input: message')
        g.click('.wf [data-w-close]');chk(g.locator('#wpop').count()==0 and not g.evaluate("document.body.classList.contains('dict')"),'panel closed')
        kw=g.locator('#x1-2 ol .w',has_text='shield').first;kw.click();g.wait_for_timeout(400);g.click('[data-w-add]');g.wait_for_timeout(400);W=words();chk(W[-1][:2]==['a shield','щит'] or W[-1][1].startswith('щит'),'key word with the translation of the book '+str(W[-1]))
        g.locator('#x1-3 [data-a=check]').click();chk(g.locator('#x1-3 .w').count()>5,'words stay after checking')
        g.goto(U+'/gladiator#FT');g.wait_for_selector('.ex');chk(g.locator('.ex .w').count()==0 and g.locator('[data-w-dict]').count()==0,'final test: no dictionary before the end')
        g.click('[data-a=finish]');g.click('[data-a=finish]');g.wait_for_selector('.result');chk(g.locator('.ex .w').count()>50 and g.locator('[data-w-dict]').count()==1,'final test: dictionary after the end')
        g.goto(U+'/gladiator#1/text');g.wait_for_selector('.stx');g.locator('.stx .w',has_text='winter').first.click();g.wait_for_timeout(300);chk('зима' in P(),'chapter text: translation at once, as before')
        r=g.evaluate("""async()=>{const out=[],seen={};for(const id of ORDER){if(id=='FT')continue;location.hash=id;await render();
          for(const w of [...app.querySelectorAll('.ex .w')].filter((_,i)=>i%7==0)){const s=sentence(w);const ty=E[w.closest('.ex').dataset.e].ty;if(/undefined|\\n/.test(s))out.push(s);const k=seen[ty]=seen[ty]||[];if(s&&k.length<4&&!k.includes(s))k.push(s);}
          for(const e of app.querySelectorAll('.ex')){const d=document.createElement('div');d.innerHTML=exHTML(E[e.dataset.e]);if(d.textContent!==e.textContent)out.push('text changed '+e.id)}}return [out.slice(0,5),seen]}""");chk(not r[0],'all chapters: text unchanged, sentences clean '+str(r[0]))
        if n=='pc':[print('  ',k,v) for k,v in r[1].items()]
        chk(not er,n+' no script errors '+str(er[:2]));x.close()
print('FAILED',bad)
