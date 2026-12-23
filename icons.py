# icons of the app from icon.svg (letter b and a play sign, chosen by Elijah on 2026-12-23): python3 icons.py <folder of the site>
import io,sys
from playwright.sync_api import sync_playwright
from PIL import Image
S=open('icon.svg').read()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':512,'height':512},device_scale_factor=2)
    for n,s,z in[('icon-512',1,512),('icon-192',1,192),('apple-touch-icon',1,180),('maskable-512',.78,512),('favicon-48',1.35,48)]:
        g.set_content('<body style="margin:0">'+S.replace('scale(1)',f'scale({s})',1));Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((z,z),Image.LANCZOS).save(f'{sys.argv[1]}/icons/{n}.png')
