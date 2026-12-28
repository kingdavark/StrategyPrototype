# Dinastia – prototipo (StrategyPrototype)

Prototipo di strategico storico in tempo reale. JavaScript con script globali, Phaser 3 e plugin rexBoard caricati da CDN, nessun build: si apre `index.html` nel browser. Dal Batch 9 `index.html` apre la mappa nuova, con Phaser 4.3 e senza rexBoard; il gioco di oggi resta com'è in una pagina a parte fino allo Sprint 3 (`Docs/DECISIONI.md`, 24 e 26/12/2026).

Questo file viene letto automaticamente da Claude Code all'inizio di ogni sessione. Nel nostro flusso Claude Code fa solo il Programmatore, quindi le istruzioni che seguono sono rivolte a lui. Producer e Designer lavorano in chat e seguono `Docs/Skills/Producer.md` e `Docs/Skills/Designer.md`.

## Chi fa cosa

- **Davide**: l'umano del progetto, project sponsor, game director e decisore finale. Porta la visione e la approva, testa il gioco, esegue commit e push.
- **Producer** (chat su claude.ai, progetto "Strategico"): decide cosa entra nel gioco e quando: release, sprint, priorità del catalogo, retrospettive, roadmap. Skill: `Docs/Skills/Producer.md`.
- **Designer** (chat su claude.ai, progetto "Strategico"): decide come funziona ciò che entra nel gioco: sistemi, documenti di Game Design, voci del catalogo, task. Skill: `Docs/Skills/Designer.md`.
- **Programmatore** (Claude Code, una sessione per batch): implementa il batch descritto nel task. Skill: `Docs/Skills/Programmer.md`, da leggere all'inizio di ogni sessione.

## Struttura del progetto

- `index.html` – pagina del gioco e pannelli HTML (debug, lavoratori locali).
- `css/style.css` – stili.
- `js/` – script del gioco, uno per sistema: `config`, `world`, `units`, `time`, `debug`, `main` (`resources` e `ui` vuoti, per il futuro).
- `tools/dev-server.js` – server statico minimo (Node, senza dipendenze) per provare il gioco nel browser integrato di Claude: `node tools/dev-server.js`, poi `http://localhost:5173`. Non fa parte del gioco.
- `.claude/launch.json` – configurazione che avvia il server sopra dall'app desktop di Claude (`preview_start`, nome `game`).
- `Prototipi/Mappa/` – prova dello strumento di mappa fatta in chat: è la base del Batch 9, che la porta nel gioco e poi la elimina. Istruzioni in `LEGGIMI.md`. Non fa parte del gioco.
- `CLAUDE.md` – questo file.
- `Docs/STATO.md` – cosa è aperto adesso.
- `Docs/TASK_ATTUALE.md` – il batch da implementare.
- `Docs/DECISIONI.md` – registro delle decisioni.
- `Docs/GameDesign/` – la visione e i sistemi di gioco (li aggiorna il Designer; la visione, in `00_Visione_Pilastri.md`, la approva Davide).
- `Docs/Technical/` – un documento per script (li aggiorna il Programmatore).
- `Docs/ROADMAP.md` – pianificazione: release, sprint (fino al 12/12/2026 "milestone"), batch e backlog.
- `Docs/CATALOGO.md` – inventario di tutte le meccaniche e le idee, con ID stabili citati dalla ROADMAP.
- `Docs/Fonti/` – appunti e slide originali della visione, in testo, ed elenchi di riferimento per i contenuti (`Terreni_Realism_Invictus.md`).
- `Docs/_Archivio/` – storico dei batch completati (`MVP1_Storico.md`, aggiornato a fine batch).
- `Docs/Retrospettive/` – resoconti delle retrospettive di sprint (cartella creata alla prima retrospettiva).
- `Docs/Skills/` – istruzioni dei ruoli.
- `Docs/Links.txt` – link di riferimento: fonti storiche da consultare prima di introdurre meccaniche e sistemi nuovi, albero delle tecnologie di Realism Invictus.

Chi crea, sposta o elimina un file aggiorna questa mappa.

## Da dove partire

La sessione parte di norma da un messaggio preparato dal Designer (il modello D1 sta in `Docs/Skills/Designer.md`): rimanda ai documenti qui sotto e indica come sono divisi i test.

1. `Docs/TASK_ATTUALE.md` – il batch da implementare.
2. `Docs/STATO.md` – cosa è aperto adesso: batch in corso, lavori a metà, bug e decisioni aperte. La pianificazione è in `Docs/ROADMAP.md`.
3. `Docs/Technical/` – un documento per script. Leggi quelli degli script da modificare e degli script collegati (sezioni "Dipendenze"). Li aggiorni tu a fine batch; Designer e Producer intervengono solo per riallineamenti, per esempio alla retrospettiva di sprint.
4. `Docs/GameDesign/` – il comportamento atteso del gioco. Lo aggiorna il Designer; per il Programmatore è in sola lettura.

## Regole fisse

- Non modificare mai `Docs/GameDesign/`, `Docs/CATALOGO.md`, `Docs/DECISIONI.md` né la pianificazione in `ROADMAP.md` (puoi solo spuntare il batch completato). Se trovi incoerenze, segnalale a Davide.
- Codice, commenti e nomi in inglese; documenti in italiano.
- Ogni nuovo parametro del gioco va in `GameConfig` e nel pannello debug (checklist in `Programmer.md`). I parametri della mappa vanno invece nel file di configurazione della mappa; nel pannello dell'editor vanno quelli indicati dal task.
- La logica ragiona in km e ore di gioco; i pixel servono solo per disegnare.
- Delta time per tutto ciò che cambia nel tempo.
- Raggi e aree: ogni cella va selezionata con un test di distanza circolare.
- Raccolta puntuale: si riduce solo la densità della cella esatta.
- Game state separati (`map` / `settlement`): non mischiare gli input.
- Documenti Technical: niente valori dei parametri (stanno solo in `config.js`), solo significato, unità e chi li usa.
- Git: solo comandi di lettura (`status`, `diff`, `log`). Commit e push li fa Davide con GitHub Desktop: non dargli comandi git, ma titolo e descrizione del commit ed eventualmente l'elenco dei file da eliminare o spostare.

## A fine batch

1. Aggiorna i documenti Technical degli script toccati.
2. Aggiorna `Docs/STATO.md` (Adesso, lavori a metà, bug trovati) e spunta il batch in `ROADMAP.md`.
3. Esegui tu i test tecnici e funzionali (nel browser integrato con `tools/dev-server.js`, più `node --check`), correggendo e ripetendo se falliscono; elenca poi a Davide i test di gameplay del task, che fa lui con il Designer. Dettagli in `Programmer.md` (Step 4a e 4b). Se Node manca, ricorda a Davide di installarlo.
4. A tutti i test superati, prepara il messaggio per il Designer, pronto da incollare, con il commit proposto nel formato `0.0.<versione> - Batch <numero> <tipo>: <descrizione>` (esempio: `0.0.7 - Batch 7 feat: rigenerazione base del cibo`). Il modello del messaggio è in `Programmer.md` ("Messaggi standard").
