import sys,re
src,dst=sys.argv[1],sys.argv[2]
t=open(src,encoding='utf8').read()
def rep(o,n):
    global t
    assert t.count(o)==1,o
    t=t.replace(o,n)
head=('<title>Torneo 5 in campo</title>'
 '<meta name="robots" content="noindex, nofollow, noarchive">'
 '<meta name="description" content="Torneo di calcio a 5 del Liceo tecnologico Galileo Galilei: calendario, risultati, classifiche, marcatori e tabellone.">'
 '<meta name="theme-color" content="#1c2f4d">'
 '<link rel="icon" type="image/png" href="/icon-192.png">'
 '<link rel="apple-touch-icon" href="/apple-touch-icon.png">'
 '<link rel="manifest" href="/manifest.webmanifest">'
 '<meta property="og:title" content="Torneo 5 in campo"><meta property="og:image" content="/icon-512.png">')
t=re.sub(r'<title>[^<]*</title>',head,t,count=1)
# versione pubblica: niente Admin (si aggiorna da Claude)
rep("['mvp','MVP'],['admin','Admin']];","['mvp','MVP']];")
rep("grid-template-columns:repeat(5,1fr);gap:4px}","grid-template-columns:repeat(4,1fr);gap:4px}")
open(dst,'w',encoding='utf8').write(t)
print('ok',len(t))
