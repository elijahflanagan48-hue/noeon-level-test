from playwright.sync_api import sync_playwright
U='http://localhost:8766'
m=open('/home/claude/books/test/mock.js').read()
a="reader_books:()=>[B.meta,M2]";assert a in m
m=m.replace(a,"reader_books:()=>[B.meta,...['Victor Frankenstein','Perseus and Andromeda','Jane Eyre','Life Exchange','Count Vlad','The Portrait of Dorian Gray','Orpheus Descending','The Man in the Iron Mask'].map((t,i)=>({...B.meta,slug:'b'+i,title:t,position:i+2}))]")
M='window.__BUNDLE__='+open('/home/claude/books/books/gladiator/bundle.json').read()+';'+m
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n,w,h in(('pc',1440,900),('tl',1024,768),('tp',768,1024),('ph',390,844)):
        x=b.new_context(viewport={'width':w,'height':h},has_touch=n!='pc',is_mobile=n!='pc',service_workers='block');x.add_init_script(M);g=x.new_page()
        g.goto(U+'/');g.wait_for_selector('#f-auth');g.click('[data-mode=in]') if g.locator('[data-mode=in]').count() else 0
        g.fill('[name=email]','teacher@x.com');g.fill('[name=pw]','teach123');g.click('#f-auth .btn');g.wait_for_function('ME&&PROF')
        g.goto(U+'/#t/s/s0/b4');g.wait_for_selector('.pane .ctabs');g.wait_for_timeout(300);g.click('.acl.one .tg');g.wait_for_selector('.chr');g.wait_for_timeout(300);print(n,g.evaluate("[document.documentElement.scrollWidth,innerWidth,document.querySelector('.pane .ctabs').scrollWidth,document.querySelector('.pane .ctabs').clientWidth,getComputedStyle(document.querySelector('.pane .back')||document.body).display]"))
        g.screenshot(path=f'/tmp/dev/nine_{n}.png')
