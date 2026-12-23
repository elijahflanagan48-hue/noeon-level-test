import base64,glob,re
R='/home/claude/books/';G='/home/claude/glad/'
h=open(R+'build/app_head.html').read()
js=''.join(open(R+'build/'+x).read() for x in ['js_helpers.js','js_core.js','js_render_ex.js','js_audio.js','js_app.js','js_teacher.js','js_text.js','js_words.js','js_root.js','js_desk.js','js_main.js'])
h=h.replace('<main id="app"','<div id="sync" class="sync" aria-live="polite"></div><main id="app"')+js+'</script></body></html>\n'
ff=''
for fam,dd,w,st in[('Spectral','spectral',400,'normal'),('Spectral','spectral',400,'italic'),('Spectral','spectral',500,'normal'),('Source Sans','source-sans-3',400,'normal'),('Source Sans','source-sans-3',400,'italic'),('Source Sans','source-sans-3',600,'normal')]:
    p=glob.glob(f'{G}fonts/x_*{dd}*/package/files/{dd}-latin-{w}-{st}.woff2')[0]
    ff+=f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:{st};font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode(open(p,'rb').read()).decode()}) format('woff2')}}\n"
h=h.replace('/*FONTS*/',ff).replace('/*SBJS*/',open(R+'build/vendor/supabase.js').read().replace('</script','<\\/script'))
open(R+'site/index.html','w').write(h);print(len(h)//1024,'KB')
open('/tmp/all.js','w').write(js)
