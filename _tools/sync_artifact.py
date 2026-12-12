"""Solo per il periodo di passaggio: copia i dati dalla versione dell'app su Claude
(artifact) in data/full.json. Si ferma se l'Admin del sito ha gia' pubblicato
(campo "src": "admin"), perche' da quel momento la copia giusta e' data/full.json.

Uso: python3 _tools/sync_artifact.py <index.html scaricato dall'artifact>
Esce con 0 = aggiornato, 1 = nessuna modifica, 2 = fermato (Admin del sito in uso).
"""
import json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FULL = os.path.join(ROOT, 'data', 'full.json')


def fmt(st):
    parts = []
    for k, v in st.items():
        if k == 'm':
            val = '[\n' + ',\n'.join(json.dumps(m, ensure_ascii=False, separators=(',', ':')) for m in v) + '\n]'
        else:
            val = json.dumps(v, ensure_ascii=False, separators=(',', ':'))
        parts.append(json.dumps(k) + ':' + val)
    return '{\n' + ',\n'.join(parts) + '\n}\n'


def main(src):
    html = open(src, encoding='utf-8').read()
    st = json.loads(re.search(r'<script id="state" type="application/json">(.*?)</script>', html, re.S).group(1))
    cur = None
    if os.path.exists(FULL):
        cur = json.load(open(FULL, encoding='utf-8'))
        if cur.get('src') == 'admin':
            print('FERMO: i dati arrivano gia\' dall\'Admin del sito (rev %s). Non copio l\'artifact.' % cur.get('rev'))
            return 2
        if (cur.get('rev') or 0) > (st.get('rev') or 0):
            print('FERMO: data/full.json (rev %s) e\' piu\' nuovo dell\'artifact (rev %s).' % (cur.get('rev'), st.get('rev')))
            return 2
    out = fmt(st)
    if cur is not None and fmt(cur) == out:
        print('nessuna modifica (rev %s)' % st.get('rev'))
        return 1
    open(FULL, 'w', encoding='utf-8').write(out)
    print('aggiornato data/full.json a rev %s' % st.get('rev'))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))
