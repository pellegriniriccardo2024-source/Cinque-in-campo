# Torneo 5 in campo

Sito del torneo di calcio a 5 "5 in Campo 2026/27" del Liceo tecnologico Galileo Galilei:
calendario, risultati, classifiche, marcatori, MVP e tabellone della fase finale.

- Sito per tutti: https://cinque-in-campo.vercel.app
- Admin: https://cinque-in-campo.vercel.app/admin

## Come è fatto

| Cartella o file | A cosa serve |
|---|---|
| `data/full.json` | Tutti i dati del torneo. È **l'unica copia**: chi la modifica aggiorna il sito. |
| `src/app.html` | L'app, una sola pagina con stile e codice. |
| `_tools/build.js` | Vercel lo esegue a ogni modifica e crea `public/index.html` (sito per tutti) e `public/admin.html` (Admin). |
| `static/` | Icone, manifest per l'icona sul telefono, `robots.txt`. |
| `_tools/sync_artifact.py` | Solo per il passaggio dalla vecchia versione dell'app su Claude: copia i dati in `data/full.json` e si ferma da solo quando l'Admin del sito è in uso. |

Il sito per tutti **non contiene** gli orari non ancora sbloccati né il codice admin.
Con "Solo classi" acceso non contiene nemmeno i nomi dei giocatori: la build lo controlla e si ferma se ne trova uno.
Il sito è escluso dai motori di ricerca (meta robots, `robots.txt`, intestazione `X-Robots-Tag`).

Il progetto su GitHub resta pubblico perché con il piano gratuito di Vercel un progetto privato
accetta solo le modifiche fatte dal proprietario: quelle di Claude verrebbero bloccate.

## Come si aggiorna

**Marco**: apre l'Admin, al primo uso incolla il suo codice d'accesso GitHub (resta solo sul suo telefono),
entra con il codice admin, modifica e preme **Pubblica**. Il sito si aggiorna in circa un minuto.

**Claude**:
1. `git pull` prima di tutto: Marco potrebbe aver pubblicato dall'Admin.
2. Modifica `data/full.json` (dati) o `src/app.html` (app). Per i dati: `rev` + 1 e `upd` con data e ora attuali; una partita per riga, come scrive l'Admin.
3. Prova: `node _tools/build.js` deve finire con `ok`.
4. Commit e push su `main`. Poi controlla che lo stato "Vercel" del commit sia `success`
   (`gh api repos/pellegriniriccardo2024-source/cinque-in-campo/commits/<sha>/status`).

Se Marco ha la pagina Admin aperta con dati vecchi e pubblica dopo una modifica di Claude,
l'Admin se ne accorge, ricarica l'ultima versione e gli chiede di rifare la modifica: nessun dato si perde.

## Regole di Marco, da rispettare sempre

- Le partite già giocate non si rigiocano mai. Niente partite doppie.
- Classifiche marcatori e MVP (`b`): si toccano solo se Marco lo chiede esplicitamente.
- Orari: i lettori li vedono solo quando Marco li sblocca (`tv` per giorno, `tvm` per singola partita).
- Codice admin e codice d'accesso GitHub non si scrivono mai: né in chat né nel progetto.
- Nomi degli studenti, quasi tutti minorenni: sito escluso dai motori di ricerca; nell'Admin c'è l'interruttore "Solo classi".
- Cognomi dettati a voce: se un nome è nuovo o somiglia a uno già presente, chiedere conferma prima di inserirlo.
- Niente file zip: file singoli.
- Fasi: gironi dal 2 novembre al 2 febbraio; mini-girone a 5 in un giorno tra il 3 e il 5 febbraio (10 partite da 6 minuti, passano 2); fase finale a 16 squadre dall'8 al 12 febbraio.
- Gironi da 7 squadre: la sesta partita di una squadra vale solo per l'avversaria (campo `x`).
- 4ªI: mai il mercoledì dalle 10:50 alle 11:50. Ogni uscita dalla classe dura 40 minuti, autorizzati dalla Dirigente.
- "La settimana in campo": ogni venerdì alle 14:45, otto voci (Giocatore, Squadra, Partita, Difesa d'acciaio, Attacco, Sorpresa, In striscia, Nuova capolista), pubblicata solo dopo l'ok di Marco. Dopo le vacanze di Natale si riprende l'8 gennaio.
- Con Marco: risposte in italiano, brevi, leggibili sul telefono.

## I dati (`data/full.json`)

- `m`: partite `{id, d, t, f, g, a, b, r, c, x}`: data, ora, campo, anno, le due classi;
  `r` = `{sa, sb, goals: [{n, t: 'a'|'b', g}], mvp: {n, t}}` oppure `null`;
  `c: 0` = non conta in classifica; `x: 'a'|'b'` = non vale in classifica per quella squadra.
- `b`: aggiunte a mano a marcatori (`g`) e MVP (`m`): `[nome, anno, classe, numero]`.
- `tv`: giorni con orari visibili. `tvm`: partite con orario visibile.
- `mini`: mini-girone `{d, t, min}`.
- `br`: tabellone: `w` vincenti del mini-girone, `p` accoppiamenti fissati, `r` risultati e cartellini, `d` giorni, `gk` miglior portiere, `fp` punti fair play, `av` coppie da evitare.
- `wk`: "La settimana in campo". `nx`: nomi simili già controllati e diversi. `anon`: Solo classi.
- `salt`, `h`: impronta del codice admin (mai il codice). `rev`, `upd`: versione e ora. `src: "admin"`: dati salvati dall'Admin del sito.
