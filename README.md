# Torneo 5 in campo

Sito del torneo di calcio a 5 "5 in Campo 2026/27" del Liceo tecnologico Galileo Galilei:
calendario, risultati, classifiche, marcatori, MVP e tabellone della fase finale.

- Sito per tutti: https://cinque-in-campo.vercel.app
- Admin: dentro l'app su Claude (artifact `fd7fbf79-5060-4d65-aaa9-c7089679ee20`, "Torneo 5 in campo"), scheda Admin

## Come è fatto

| Cartella o file | A cosa serve |
|---|---|
| `src/app.html` | L'app, una sola pagina con stile e codice. È lo stesso codice per l'app su Claude e per il sito. |
| `data/full.json` | Copia dei dati dell'app su Claude, da cui si costruisce il sito. |
| `_tools/build.js` | Vercel lo esegue a ogni modifica e crea `public/index.html`, il sito per tutti. |
| `_tools/sync_artifact.py` | Copia i dati dall'app su Claude in `data/full.json`. |
| `_tools/artifact_html.py` | Prepara la pagina da pubblicare sull'app su Claude dopo una modifica al codice, con i dati attuali. |
| `static/` | Icone, manifest per l'icona sul telefono, `robots.txt`. |

Grafica: tema «notte da stadio» (scuro se il telefono è in modalità scura, chiaro altrimenti; la stampa resta bianca),
carattere Barlow Condensed incorporato nella pagina (SIL Open Font License), maglie delle classi disegnate nel codice
(colore del girone, disegno diverso per ogni classe), badge 🔥 (3 vittorie di fila) e 🧱 (nessun gol subito nelle ultime 2).

Il sito per tutti **non contiene** gli orari non ancora sbloccati né il codice admin.
Con "Solo classi" acceso non contiene nemmeno i nomi dei giocatori: la build lo controlla e si ferma se ne trova uno.
Il sito è escluso dai motori di ricerca (meta robots, `robots.txt`, intestazione `X-Robots-Tag`).

Il progetto su GitHub resta pubblico perché con il piano gratuito di Vercel un progetto privato
accetta solo le modifiche fatte dal proprietario: quelle di Claude verrebbero bloccate.

## Come si aggiorna

**Marco** lavora nell'Admin dell'app su Claude e preme **Pubblica**: da lì i dati sono subito giusti nell'app su Claude.

**Il sito per tutti** si aggiorna quando Claude copia i dati: ogni giorno alle 15:02, 17:02 e 20:02
(attività programmata che si riprogramma da sola) e ogni volta che Marco lo chiede.
1. Scarica la versione online dell'artifact (`read_file`, `index.html`).
2. `python3 _tools/sync_artifact.py <file scaricato>` (0 = aggiornato, 1 = nessuna modifica).
3. `node _tools/build.js` deve finire con `ok`; poi commit e push su `main`.
4. Controlla che lo stato "Vercel" del commit diventi `success`
   (`gh api repos/pellegriniriccardo2024-source/cinque-in-campo/commits/<sha>/status`).

**Dati dettati da Marco** (risultati, marcatori, orari): si modificano **sull'artifact**, mai direttamente in `data/full.json`,
poi si copia sul sito come sopra.

**Modifiche al codice**: si cambia `src/app.html`, si prova, poi
`python3 _tools/artifact_html.py <artifact scaricato> <file>` e si pubblica quel file sull'artifact
(con `base_version` della versione online, `shared_live: public`, titolo "Torneo 5 in campo"); infine push su GitHub.
Se l'artifact è cambiato nel frattempo (Marco ha pubblicato), si riscarica e si rifà.

Il codice sa fare anche da pagina Admin sul sito che salva su GitHub (`data-mode="admin"`), ma non viene pubblicata:
Marco preferisce l'Admin dell'app su Claude.

## Regole di Marco, da rispettare sempre

- Le partite già giocate non si rigiocano mai. Niente partite doppie.
- Classifiche marcatori e MVP (`b`): si toccano solo se Marco lo chiede esplicitamente.
- Orari: i lettori li vedono solo quando Marco li sblocca (`tv` per giorno, `tvm` per singola partita).
- Codice admin e codice d'accesso GitHub non si scrivono mai: né in chat né nel progetto.
- Nomi degli studenti, quasi tutti minorenni: sito escluso dai motori di ricerca; nell'Admin c'è l'interruttore "Solo classi".
- Cognomi dettati a voce: se un nome è nuovo o somiglia a uno già presente, chiedere conferma prima di inserirlo.
- Niente file zip: file singoli.
- Fair play: si decide dai cartellini gialli e rossi della sola fase finale.
- Fasi (date cambiate da Marco il 16/12/2026): gironi dal 2 novembre al 29 gennaio; mini-girone a 5 lunedì 1 febbraio, orario da definire (10 partite da 6 minuti, passano 2), con gli eventuali spareggi la mattina prima; fase finale a 16 squadre dal 2 al 5 febbraio.
- Durate (cambiate da Marco il 17/12/2026): gironi 2 tempi da 10; ottavi e quarti 2 tempi da 12; semifinali 3 tempi da 10; finale 3°/4° posto 2 tempi da 15; finale 4 tempi da 10.
- Miglior portiere (deciso da Marco il 17/12/2026): solo fase finale a 16, voto da 0 a 10 a partita (mezzi punti ammessi), vince la media più alta con almeno 2 partite; a pari media più partite, poi voto singolo più alto. Fino a 2 portieri per squadra: nomi in `gkp` (chiave `anno|classe`, lista `[primo, secondo]`), voti in `br.r[id].gk` = `{a, a2, b, b2}`; `am`, `a2m`, `bm`, `b2m` = malus −1 se il portiere è stato sostituito da un giocatore (non per infortunio o malessere, decidono gli organizzatori). Con due portieri ognuno ha voti e media suoi. Scheda «Portiere» nella barra; pubblica dal 2 febbraio (o dalla data degli ottavi in `br.d.r16`). Nel regolamento la sezione è segnata «Novità».
- Fascia «Novità» gialla e nera in cima alla Home (chiesta da Marco il 17/12/2026): solo per le modifiche sostanziali (regole, date, fasi); per risultati e simili bastano i pallini rossi. Si cambia dai dati con `nov` = `{k, t, s, go}`: una chiave `k` nuova la fa ricomparire a tutti; sparisce su ogni telefono dopo aver aperto la pagina `go` (di solito `regole`).
- Pallini rossi sui tasti in basso (Partite, Classifiche, Marcatori, MVP, Portiere): ogni telefono ricorda in `localStorage` (`cic-visti`) cosa ha già visto; alla prima visita nessun pallino; in Admin mai.
- Tabellone prima del mini-girone (chiesto da Marco il 20/12/2026): niente squadre ipotizzate; i 2 posti del mini-girone si chiamano X e Y (contro una prima di girone, mai tra loro; non entrano tra i portieri). Nella simulazione l'Admin tiene premuta una squadra degli ottavi, anche X o Y, e la trascina su un'altra per scambiarle: la prova resta solo su quel dispositivo (`localStorage`, `cic-sim`), non tocca `br.p`, non si pubblica e i lettori non la vedono mai. Se cambiano le qualificate, la nuova prende il posto di quella uscita (stessa età se possibile) con un avviso; «Torna agli accoppiamenti automatici» la cancella. Con le 2 vincenti del mini-girone note, trascinare fissa davvero gli accoppiamenti (`br.p`), come prima. Solo in Admin, accanto a ogni squadra del tabellone: (1) prima del girone, (2m) migliore seconda, (2) seconda (la seconda delle terze; dopo il mini-girone anche le sue vincenti), (3) terza; i lettori non le vedono.
- Gironi da 7 squadre: la sesta partita di una squadra vale solo per l'avversaria (campo `x`).
- Pari punti nello stesso girone (deciso da Marco il 14/12/2026): tra prima e seconda decide lo scontro diretto, poi la differenza reti (mai spareggio). Tra seconda e terza (nella 3ª, girone unico, anche tra terza e quarta) decide lo scontro diretto; se non si sono mai affrontate, o lo scontro diretto è finito pari, spareggio. Seconde di gironi diversi a pari punti: spareggio. Al mini-girone va sempre la peggiore seconda (niente ripescaggio delle terze). Caso raro da guardare a mano a fine gironi: tre o più squadre a pari punti in testa, quando prima e seconda non si sono mai affrontate (l'app usa la classifica avulsa, Marco vuole la differenza reti).
- 4ªI: mai il mercoledì dalle 10:50 alle 11:50. Ogni uscita dalla classe dura 40 minuti, autorizzati dalla Dirigente.
- "La settimana in campo": ogni venerdì alle 14:45, otto voci (Giocatore, Squadra, Partita, Difesa d'acciaio, Attacco, Sorpresa, In striscia, Nuova capolista), pubblicata solo dopo l'ok di Marco. Dopo le vacanze di Natale si riprende l'8 gennaio.
- Con Marco: risposte in italiano, brevi, leggibili sul telefono.

## I dati (`data/full.json`)

- `m`: partite `{id, d, t, f, g, a, b, r, c, x}`: data, ora, campo, anno, le due classi;
  `r` = `{sa, sb, goals: [{n, t: 'a'|'b', g}], mvp: {n, t}}` oppure `null`;
  `c: 0` = non conta in classifica; `x: 'a'|'b'` = non vale in classifica per quella squadra.
- `b`: aggiunte a mano a marcatori (`g`) e MVP (`m`): `[nome, anno, classe, numero]`.
- `tv`: giorni con orari visibili. `tvm`: partite con orario visibile.
- `mini`: mini-girone `{d, t, min, teams, res}`: giorno, ora, minuti; `teams` = le 5 squadre fissate (`"anno|classe"`, nell'ordine A–E);
  `res` = le 10 partite nell'ordine del programma: `{a, b, sa, sb, goals, mvp}`.
- `br`: tabellone: `w` vincenti del mini-girone scelte a mano (se vuoto valgono le prime 2 della classifica del mini-girone),
  `p` accoppiamenti fissati, `r` partite (`w` chi passa, `s` risultato scritto, `c` cartellini, `a`/`b` squadre, `goals`, `mvp`),
  `d` giorni, `gk` miglior portiere, `fp` punti fair play, `av` coppie da evitare.
- Marcatori e MVP sono una sola classifica per tutto il torneo: gironi, mini-girone e fase finale, senza azzerare.
- `wk`: "La settimana in campo". `nx`: nomi simili già controllati e diversi. `anon`: Solo classi.
- `salt`, `h`: impronta del codice admin (mai il codice). `rev`, `upd`: versione e ora.
