# content of Gladiator for the server: student part, teacher part, texts, catalog entry
import json
G='/home/claude/glad/';R='/home/claude/books/books/gladiator/'
d=json.load(open(G+'build/data.json'));T=json.load(open(G+'text/teacher_text.json'));K=json.load(open(R+'kw_ru.json'))
REP=(("Students' own ideas. ","There is no single correct answer. One view: "),(" Keep the answers: the question returns in Chapter 11.",""),("Open question. For:","There is no single correct answer. For:"),("he was once in their place (students will learn this in Chapter 7), and his advice","his advice"),("Students may say that he","Some people would say that he"))
notes={}
for c in d:
    notes[c['id']]=c.pop('notes');c['kw']=[]
    for x in c['secs']:
        for e in x['ex']:
            for i in e['items']:
                if e['t']=='Think first':i['x']=''
                elif e['ty']=='open':
                    for a,b in REP:i['x']=i['x'].replace(a,b)
                    assert 'tudent' not in i['x']
                if x['k']=='before' and e['ty']=='match' and i['l'] not in {w[0] for w in c['words']}:c['kw'].append([i['l'],i['r'],K[i['l']]])
for t in T:
    for x in t['terms']:
        if x['k']=='k':x['ru']=K[x['t']]
AUTO=lambda e:e['ty'] not in('open','talk')
order=['1','2','3','4','R1','5','6','7','8','R2','9','10','11','12','R3','FT']
C={c['id']:c for c in d}
cover='<svg viewBox="0 0 240 120" aria-hidden="true"><path fill="#CF9F3F" d="M12 120V46a24 24 0 0 1 48 0v74zM68 120V46a24 24 0 0 1 48 0v74zM124 120V46a24 24 0 0 1 48 0v74zM180 120V92h48v28z"/><path d="M180.7 120V46a23.3 23.3 0 0 1 46.6 0v74" fill="none" stroke="#CF9F3F" stroke-width="1.5"/></svg>'
meta={'slug':'gladiator','title':'Gladiator','level':'Level 4','position':1,
 'chapters':[{'id':i,'title':C[i]['title'],'auto':sum(AUTO(e) for s in C[i]['secs'] for e in s['ex'])} for i in order],
 'theme':{'p':'#5B2A52','ph':'#45203E','w':'#CF9F3F','ink':'#231A22','g':'#6C616B','r':'#DDD3DC','t':'#F6F2F6','mk':'#F1E6C9','motif':'arches','cover':cover,
  'lead':'Listening, vocabulary, grammar and discussion tasks for the audiobook. Choose a chapter: each arch fills up as you complete the tasks.',
  'credit':'These tasks go with the Penguin Readers edition (Level 4) retold by Annette Keen from the novel by Dewey Gram.'}}
out={'meta':meta,'main':{'order':order,'chapters':d},'teacher':{'notes':notes},'texts':T}
json.dump(out,open(R+'bundle.json','w'),ensure_ascii=False,separators=(',',':'));import os;print(os.path.getsize(R+'bundle.json'))
