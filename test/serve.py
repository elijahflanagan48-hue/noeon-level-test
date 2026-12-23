import http.server,os,re
R='/home/claude/books/site'
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory=R,**k)
    def log_message(s,*a):pass
    def do_GET(s):
        p=s.path.split('?')[0]
        if p.startswith('/audio/'):s.path='/../test/tone.mp3';d=open('/home/claude/books/test/tone.wav','rb').read();s.send_response(200);s.send_header('content-type','audio/wav');s.send_header('content-length',str(len(d)));s.end_headers();s.wfile.write(d);return
        if re.fullmatch(r'/[a-z0-9-]*',p):s.path='/index.html'
        super().do_GET()
http.server.ThreadingHTTPServer(('',8766),H).serve_forever()
