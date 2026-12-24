from playwright.sync_api import sync_playwright
import os
os.makedirs('/tmp/dev',exist_ok=True)
U='http://localhost:8766'
M='window.__BUNDLE__='+open('/home/claude/books/books/gladiator/bundle.json').read()+';'+open('/home/claude/books/test/mock.js').read()
A="""()=>{const W=innerWidth,o=[];if(document.documentElement.scrollWidth>W)o.push('OVER '+document.documentElement.scrollWidth);
document.querySelectorAll('main *,header *,#top *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return;if(r.right>W+1&&!e.closest('.tw,.feed,.crumbs,.secs,.ctabs,.lside,.cells,svg')){o.push('OUT '+e.tagName+'.'+e.className+Math.round(r.right))}
if(e.matches('button,a,input:not([type=radio]):not([type=checkbox]),select')&&r.height<(W<1100?32:0)&&!e.closest('.tw,.feed,.crumbs,p'))o.push('SMALL '+e.className+':'+(e.innerText||'').slice(0,14)+Math.round(r.height))});return [...new Set(o)].slice(0,8)}"""
SZ=[('pc',1440,900,0),('pc_s',1180,760,0),('tab_l',1024,768,1),('tab_p',768,1024,1),('tab_xl',1366,1024,1),('tab_s',820,1180,1),('ph',390,844,1),('ph_s',360,740,1),('ph_l',844,390,1)]
S=['/','/gladiator','/gladiator#1','/gladiator#1/text','/gladiator#R1','/gladiator#FT']
T=['/#t','/#t/s/s0','/#t/lib','/#t/invite','/gladiator#l/o/all','/gladiator#l/1/s0','/gladiator#l/1/s0/text','/gladiator#l/1/all/words','/gladiator#l/1/all/notes','/gladiator#l/o/s0','/gladiator#l/1/all/task/1-3']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n,w,h,t in SZ:
        x=b.new_context(viewport={'width':w,'height':h},has_touch=bool(t),is_mobile=bool(t),service_workers='block');x.set_default_timeout(8000);x.add_init_script(M);g=x.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
        def si(a,q):g.wait_for_selector('#f-auth');g.fill('[name=email]',a);g.fill('[name=pw]',q);g.click('#f-auth .btn');g.wait_for_function('ME&&PROF')
        g.goto(U+'/')
        g.click('[data-mode=in]') if g.locator('[data-mode=in]').count() else 0
        si('teacher@x.com','teach123');g.goto(U+'/manifest.webmanifest');g.goto(U+'/#t/s/s0/gladiator');g.wait_for_selector('.acl.one .tg');g.click('.acl.one .tg');g.wait_for_selector('.chr');g.click('.tg[data-txt="1"]');g.wait_for_timeout(300)
        for who,L in(('t',T),('s',S)):
            if who=='s':g.evaluate('signOut()');si('daria@x.com','daria123')
            for i,u in enumerate(L):
                g.goto(U+'/manifest.webmanifest');g.goto(U+u);g.wait_for_selector('main h1',state='attached');g.wait_for_timeout(300)
                r=g.evaluate(A);print(n,u,r) if r else 0
                g.screenshot(path=f'/tmp/dev/{n}_{who}{i}.png')
        print(n,'done errors',er);x.close()
