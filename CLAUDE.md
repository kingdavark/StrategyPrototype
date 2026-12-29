# Dinastia – prototipo (StrategyPrototype)

Prototipo di strategico storico in tempo reale. JavaScript con script globali, Phaser 3 e plugin rexBoard caricati da CDN, nessun build: si apre la pagina nel browser. Dal Batch 0.0.0.1 "Lo strumento entra nel progetto" `index.html` apre la mappa nuova, con Phaser 4.3 in copia locale e senza rexBoard; il gioco di oggi resta com'è in `game.html` fino allo Sprint 0.0.2 "La raccolta per zone" (`Docs/DECISIONI.md`, 24 e 26/12/2026).

Questo file viene letto automaticamente all'inizio di ogni thread del progetto su claude.ai, qualunque sia il ruolo. "Chi fa cosa", "Come si lavora", "Struttura del progetto" e "Git" valgono per tutti; "Da dove partire", "Regole fisse" e "A fine batch" sono rivolte al Programmatore. Producer e Designer seguono `Docs/Skills/Producer.md` e `Docs/Skills/Designer.md`.

## Chi fa cosa

- **Davide**: l'umano del progetto, project sponsor, game director e decisore finale. Porta la visione e la approva, testa il gioco, dà l'ok a commit e push.
- **Coordinatore** (chat del progetto): avvia i thread, indica a ciascuno il ruolo e passa i messaggi da un ruolo all'altro.
- **Producer** (un thread per ogni retrospettiva con planning o decisione di scope): decide cosa entra nel gioco e quando: release, sprint, versioni dei sistemi, retrospettive, roadmap. Skill: `Docs/Skills/Producer.md`.
- **Designer** (un thread per batch): decide come funziona ciò che entra nel gioco: sistemi, documenti di Game Design, voci del catalogo, task. Skill: `Docs/Skills/Designer.md`.
- **Programmatore** (un thread per batch, sul PC di Davide): implementa il batch descritto nel task. Skill: `Docs/Skills/Programmer.md`, da leggere all'inizio di ogni thread.

## Come si lavora

- Ogni ruolo lavora in un thread proprio. A fine lavoro scrive il messaggio di passaggio (P1, P2, D1, D2, D3), lo mostra per intero a Davide nel proprio thread e lo manda al coordinatore solo dopo il suo ok. Il coordinatore avvia o avvisa il thread giusto e inoltra il messaggio senza cambiarne il contenuto. Davide non copia messaggi.
- **Una approvazione per messaggio**: le approvazioni si chiedono una alla volta, ognuna in un messaggio proprio: prima le modifiche ai documenti, poi il commit, poi il messaggio per un altro ruolo. Si passa alla successiva solo dopo la risposta di Davide e il lavoro che ne segue.
- **Definition of done**: ogni batch ha, in cima al task, una checklist di ciò che deve funzionare, di ciò che non si deve rompere e della chiusura, con i test che provano ogni voce. Sotto, i dettagli: obiettivo, cosa entra, cosa resta fuori e vincoli, test per esteso con risultato atteso. La scrive il Designer; Davide la approva nel thread del Designer prima che parta il Programmatore e la rivede con gli esiti nel thread del Programmatore.
- **Numeri**: release, sprint e batch seguono lo schema `X.R.S.B` (`Docs/ROADMAP.md`, "Numerazione").
- I passaggi non sostituiscono le approvazioni di Davide: design, elenco delle modifiche ai documenti, debrief del Programmatore, test di gameplay, commit e push.
- Nella cartella scrive un solo thread alla volta.
- I thread di ruolo si chiamano `Ruolo - numero` del batch, sprint o release che affrontano, senza la parola "Batch": per esempio `Designer - 0.0.0.2` o `Producer - 0.0.2`. Il titolo lo mette il coordinatore all'avvio.
- La continuità sta nei documenti, non nei thread.

## Git

- Si lavora solo sul ramo `main`.
- Davide usa due PC. Prima di iniziare si controlla che la cartella sia allineata a GitHub e senza modifiche in sospeso di altri; se è solo indietro si scaricano gli aggiornamenti, in ogni altro caso ci si ferma e si chiede.
- Commit e push li fa Claude a fine lavoro: prima mostra a Davide, per intero, file modificati, titolo e descrizione, poi aspetta il suo ok esplicito. Un ok vale solo per quel commit.
- A fine batch il commit lo fa il Designer, dopo i test e l'archiviazione. Il Programmatore lo propone soltanto.
- Se Davide cambia PC con un lavoro a metà, si propone un commit intermedio: ciò che non è su GitHub sull'altro PC non c'è.
- Mai push forzati, né comandi che scartano modifiche o riscrivono la storia senza l'ok esplicito di Davide.

## Struttura del progetto

- `index.html` – la mappa nuova e il suo editor (Phaser 4.3).
- `js/map/` – script della mappa: `mapConfig` (tutti i numeri), `mapCore` (dati e regole, gira anche in Node), `mapView` (disegno), `mapFiles` (salvataggio e apertura delle mappe), `mapEditor` (pennelli e pannelli), `mapMain` (avvio, vista, mouse).
- `Maps/` – le mappe salvate con lo strumento, un file `.json` ciascuna. Il nome del file è il nome della mappa.
- `css/map.css` – stili della pagina della mappa.
- `lib/phaser-4.3.0.min.js` – copia locale di Phaser 4.3, usata solo dalla mappa.
- `game.html` – pagina del gioco di oggi e pannelli HTML (debug, lavoratori locali), con Phaser 3 e rexBoard da CDN.
- `css/style.css` – stili del gioco di oggi.
- `js/` – script del gioco di oggi, uno per sistema: `config`, `world`, `units`, `time`, `debug`, `main` (`resources` e `ui` vuoti, per il futuro).
- `tools/dev-server.js` – server statico minimo (Node, senza dipendenze) per provare il gioco nel browser integrato di Claude: `node tools/dev-server.js`, poi `http://localhost:5173`. Non fa parte del gioco.
- `.claude/launch.json` – configurazione che avvia il server sopra dall'app desktop di Claude (`preview_start`, nome `game`).
- `CLAUDE.md` – questo file.
- `Docs/STATO.md` – cosa è aperto adesso.
- `Docs/TASK_ATTUALE.md` – il batch da implementare.
- `Docs/DECISIONI.md` – registro delle decisioni.
- `Docs/GameDesign/` – la visione e i sistemi di gioco (li aggiorna il Designer; la visione, in `00_Visione_Pilastri.md`, la approva Davide).
- `Docs/Technical/` – un documento per script (li aggiorna il Programmatore).
- `Docs/ROADMAP.md` – pianificazione: release, sprint (fino al 12/12/2026 "milestone"), batch e backlog.
- `Docs/CATALOGO.md` – tutti i sistemi del gioco, ognuno con la prima versione (MVP) e quelle che lo approfondiscono, e le loro voci, con ID stabili citati dalla ROADMAP.
- `Docs/Fonti/` – appunti e slide originali della visione, in testo, ed elenchi di riferimento per i contenuti (`Terreni_Realism_Invictus.md`).
- `Docs/_Archivio/` – storico dei batch completati (`MVP1_Storico.md`, aggiornato a fine batch).
- `Docs/Retrospettive/` – resoconti delle retrospettive di sprint (cartella creata alla prima retrospettiva).
- `Docs/Skills/` – istruzioni dei ruoli.
- `Docs/Links.txt` – link di riferimento: fonti storiche da consultare prima di introdurre meccaniche e sistemi nuovi, albero delle tecnologie di Realism Invictus.

Chi crea, sposta o elimina un file aggiorna questa mappa.

## Da dove partire

Il thread parte di norma da un messaggio preparato dal Designer e passato dal coordinatore (il modello D1 sta in `Docs/Skills/Designer.md`): rimanda ai documenti qui sotto e indica come sono divisi i test.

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
- Git: il Programmatore usa solo comandi di lettura e gli aggiornamenti da GitHub a inizio lavoro. Il commit del batch lo fa il Designer (vedi "Git").

## A fine batch

1. Aggiorna i documenti Technical degli script toccati.
2. Aggiorna `Docs/STATO.md` (Adesso, lavori a metà, bug trovati) e spunta il batch in `ROADMAP.md`.
3. Esegui tu i test tecnici e funzionali (nel browser integrato con `tools/dev-server.js`, più `node --check`), correggendo e ripetendo se falliscono; elenca poi a Davide i test di gameplay del task, che fa lui con il Designer. Dettagli in `Programmer.md` (Step 4a e 4b). Se Node manca, ricorda a Davide di installarlo.
4. Riporta a Davide la checklist della definition of done spuntata, poi l'esito di ogni test, per esteso.
5. A tutti i test superati, mostra a Davide il messaggio per il Designer (D3) e mandalo al coordinatore solo dopo il suo ok. Il commit proposto usa il formato `<numero> - <tipo>: <descrizione>` (esempio: `0.0.0.3 - feat: salvataggio della mappa su file`). Il modello del messaggio è in `Programmer.md` ("Messaggi standard").
