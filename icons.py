from playwright.sync_api import sync_playwright
from PIL import Image
def svg(s):return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><rect width="512" height="512" fill="#22313F"/><g transform="translate(256 256) scale({s}) translate(-256 -256)">
<path d="M96 396V176a40 40 0 0 1 80 0v220z" fill="#CF9F3F"/><rect x="192" y="110" width="76" height="286" fill="#F4F1EA"/><rect x="192" y="160" width="76" height="16" fill="#22313F"/><rect x="192" y="330" width="76" height="16" fill="#22313F"/>
<g transform="rotate(-14 330 396)"><rect x="306" y="150" width="80" height="246" fill="#F08A6C"/><circle cx="346" cy="196" r="14" fill="#22313F"/></g><rect x="76" y="396" width="360" height="18" fill="#F4F1EA"/></g></svg>'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':512,'height':512})
    for n,s,z in[('icon-512',1,512),('icon-192',1,192),('apple-touch-icon',.94,180),('maskable-512',.74,512),('favicon-48',1.15,48)]:
        g.set_content('<body style="margin:0">'+svg(s));g.screenshot(path='/tmp/i.png');Image.open('/tmp/i.png').convert('RGB').resize((z,z),Image.LANCZOS).save(f'/home/claude/books/site/icons/{n}.png')
