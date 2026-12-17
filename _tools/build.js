/* Build del sito "5 in Campo".
 * Legge src/app.html (l'app) e data/full.json (i dati copiati dall'app su Claude) e crea public/index.html:
 * il sito per tutti, senza Admin, senza orari non ancora sbloccati, senza codice admin;
 * con "Solo classi" attivo anche senza nomi dei giocatori.
 * (Il codice dell'app sa anche fare da pagina Admin che salva su GitHub, data-mode="admin":
 *  non viene pubblicata perche' Marco usa l'Admin dell'app su Claude.)
 * Uso: node _tools/build.js            (Vercel lo esegue a ogni modifica del progetto)
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public');
const app = fs.readFileSync(path.join(ROOT, 'src', 'app.html'), 'utf8');
const full = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'full.json'), 'utf8'));

function fail(msg) { console.error('ERRORE: ' + msg); process.exit(1); }
const played = (m) => !!(m.r && m.r.sa != null && m.r.sb != null);

/* ---- controlli sui dati ---- */
if (!Array.isArray(full.m) || !full.m.length) fail('data/full.json senza partite');
const ids = new Set();
for (const m of full.m) {
  if (!m.id || ids.has(m.id)) fail('partita senza id o con id doppio: ' + JSON.stringify(m));
  ids.add(m.id);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m.d || '')) fail('data non valida in ' + m.id);
}

/* ---- orari non sbloccati: fuori dal sito ---- */
function timeHidden(S, m) {
  return !played(m) && (S.tv || []).indexOf(m.d) < 0 && (S.tvm || []).indexOf(m.id) < 0;
}

/* ---- Solo classi: via i nomi dei giocatori ---- */
function anonymize(S) {
  const names = new Set();
  const take = (n) => { n = String(n || '').trim(); if (n) names.add(n); };
  const strip = (r) => {
    if (!r) return;
    for (const q of r.goals || []) {
      if (q.n && !/^autogol$/i.test(String(q.n).trim())) { take(q.n); q.n = '·'; }
    }
    if (r.mvp && r.mvp.n) { take(r.mvp.n); r.mvp.n = '·'; }
  };
  for (const m of S.m) strip(m.r);
  for (const r of (S.mini && S.mini.res) || []) strip(r);
  for (const id of Object.keys((S.br && S.br.r) || {})) strip(S.br.r[id]);
  for (const k of ['g', 'm']) for (const e of (S.b && S.b[k]) || []) { if (e[0]) { take(e[0]); e[0] = '·'; } }
  if (S.br && S.br.gk && S.br.gk.n) { take(S.br.gk.n); S.br.gk.n = ''; }
  for (const k of Object.keys(S.gkp || {})) { if (S.gkp[k]) { take(S.gkp[k]); S.gkp[k] = '·'; } }
  const list = [...names].filter((n) => n.length > 1).sort((a, b) => b.length - a.length);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const fix = (txt) => {
    let t = String(txt || '');
    for (const n of list) {
      t = t.replace(new RegExp('(^|[^\\p{L}])' + esc(n) + '\\s*\\((\\d+ª[^)\\s]+)\\)', 'gu'), (all, pre, c) => pre + 'un giocatore della ' + c);
      t = t.replace(new RegExp('(^|[^\\p{L}])' + esc(n) + '(?![\\p{L}])', 'gu'), (all, pre) => pre + 'un giocatore');
    }
    return t.replace(/(^|[.!?]\s+)un giocatore/g, (all, pre) => pre + 'Un giocatore');
  };
  if (S.wk && Array.isArray(S.wk.items)) for (const it of S.wk.items) { it.k = fix(it.k); it.v = fix(it.v); }
  return list;
}

function publicState(src) {
  const S = JSON.parse(JSON.stringify(src));
  let hidden = 0;
  for (const m of S.m) if (timeHidden(S, m) && m.t) { m.t = ''; hidden++; }
  delete S.salt; delete S.h; delete S.nx;
  const names = S.anon ? anonymize(S) : [];
  return { S, hidden, names };
}

/* ---- pagine ---- */
function page(mode, S) {
  const title = mode === 'admin' ? 'Admin · Torneo 5 in campo' : 'Torneo 5 in campo';
  const head = '<title>' + title + '</title>'
    + '<meta name="robots" content="noindex, nofollow, noarchive">'
    + '<meta name="description" content="Torneo di calcio a 5 del Liceo tecnologico Galileo Galilei: calendario, risultati, classifiche, marcatori e tabellone.">'
    + '<meta name="theme-color" content="#1c2f4d">'
    + '<link rel="icon" type="image/png" href="/icon-192.png">'
    + '<link rel="apple-touch-icon" href="/apple-touch-icon.png">'
    + '<link rel="manifest" href="/manifest.webmanifest">'
    + '<meta property="og:title" content="Torneo 5 in campo"><meta property="og:image" content="/icon-512.png">';
  let t = app;
  /* sostituisce la prima occorrenza, che deve stare prima del codice (nel codice ci sono copie dentro buildHtml) */
  const swap = (a, b) => {
    const i = t.indexOf(a);
    if (i < 0 || i > t.indexOf('<script id="code">')) fail('segnaposto non trovato: ' + a);
    t = t.slice(0, i) + b + t.slice(i + a.length);
  };
  swap('<html lang="it">', '<html lang="it" data-mode="' + mode + '">');
  swap('<title>Torneo 5 in campo</title>', head);
  swap('<script id="state" type="application/json">null</script>',
    '<script id="state" type="application/json">' + JSON.stringify(S).replace(/</g, '\\u003c') + '</script>');
  return t;
}

const { S: pub, hidden, names } = publicState(full);

/* ---- controlli sul risultato ---- */
for (const m of full.m) {
  const p = pub.m.find((x) => x.id === m.id);
  if (timeHidden(full, m) && p.t) fail('orario nascosto finito nel sito: ' + m.id);
}
if ('h' in pub || 'salt' in pub) fail('codice admin finito nel sito');
if (full.anon) {
  const json = JSON.stringify(pub);
  for (const n of names) if (n.length > 2 && json.includes('"' + n + '"')) fail('nome rimasto nel sito: ' + n);
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), page('public', pub));
for (const f of fs.readdirSync(path.join(ROOT, 'static'))) fs.copyFileSync(path.join(ROOT, 'static', f), path.join(OUT, f));

console.log('ok · rev ' + full.rev + ' · ' + full.m.length + ' partite · orari nascosti tolti dal sito: ' + hidden
  + (full.anon ? ' · Solo classi: ' + names.length + ' nomi tolti' : ''));
