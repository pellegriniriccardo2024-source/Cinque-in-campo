"""Prepara la pagina da pubblicare sull'app su Claude (artifact) dopo una modifica al codice:
prende src/app.html e ci mette dentro i dati attuali dell'artifact, senza toccarli.

Uso: python3 _tools/artifact_html.py <index.html scaricato dall'artifact> <file da pubblicare>
"""
import json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PH = '<script id="state" type="application/json">null</script>'

live = open(sys.argv[1], encoding='utf-8').read()
state = json.loads(re.search(r'<script id="state" type="application/json">(.*?)</script>', live, re.S).group(1))
app = open(os.path.join(ROOT, 'src', 'app.html'), encoding='utf-8').read()
assert app.count(PH) == 1, 'segnaposto dei dati non trovato in src/app.html'
data = json.dumps(state, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
out = app.replace(PH, '<script id="state" type="application/json">' + data + '</script>')
open(sys.argv[2], 'w', encoding='utf-8').write(out)
print('ok · rev %s · %d partite · %d caratteri' % (state.get('rev'), len(state.get('m', [])), len(out)))
