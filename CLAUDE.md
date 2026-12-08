# Dinastia – prototipo (StrategyPrototype)

Prototipo di strategico 4X in tempo reale. JavaScript con script globali, Phaser 3 e plugin rexBoard caricati da CDN, nessun build: si apre `index.html` nel browser.

Questo file viene letto automaticamente da Claude Code all'inizio di ogni sessione. Nel nostro flusso Claude Code fa solo il Programmatore, quindi le istruzioni che seguono sono rivolte a lui. Il Producer-Designer lavora in chat e segue `Docs/Skills/ProducerDesigner.md`.

## Chi fa cosa

- **Davide**: l'umano del progetto, project sponsor e decisore finale. Approva, testa il gioco, esegue commit e push.
- **Producer-Designer** (chat su claude.ai, progetto "Strategico"): design dei sistemi, priorità, milestone, documenti di Game Design, roadmap, task. Skill: `Docs/Skills/ProducerDesigner.md`.
- **Programmatore** (Claude Code, una sessione per batch): implementa il batch descritto nel task. Skill: `Docs/Skills/Programmer.md`, da leggere all'inizio di ogni sessione.

## Struttura del progetto

- `index.html` – pagina del gioco e pannelli HTML (debug, lavoratori locali).
- `css/style.css` – stili.
- `js/` – script del gioco, uno per sistema: `config`, `world`, `units`, `time`, `debug`, `main` (`resources` e `ui` vuoti, per il futuro).
- `CLAUDE.md` – questo file.
- `Docs/STATO.md` – cosa è aperto adesso.
- `Docs/TASK_ATTUALE.md` – il batch da implementare.
- `Docs/DECISIONI.md` – registro delle decisioni.
- `Docs/GameDesign/` – i sistemi di gioco (li aggiorna il Producer-Designer).
- `Docs/Technical/` – un documento per script (li aggiorna il Programmatore).
- `Docs/ROADMAP.md` – pianificazione: milestone, batch, backlog, parcheggio, visione.
- `Docs/_Archivio/` – storico dei batch completati (`MVP1_Storico.md`, aggiornato a fine batch).
- `Docs/Revisioni/` – resoconti delle revisioni di milestone.
- `Docs/Skills/` – istruzioni dei ruoli.
- `Docs/Links.txt` – link di riferimento.

Chi crea, sposta o elimina un file aggiorna questa mappa.

## Da dove partire

1. `Docs/TASK_ATTUALE.md` – il batch da implementare.
2. `Docs/STATO.md` – cosa è aperto adesso: batch in corso, lavori a metà, bug e decisioni aperte. La pianificazione è in `Docs/ROADMAP.md`.
3. `Docs/Technical/` – un documento per script. Leggi quelli degli script da modificare e degli script collegati (sezioni "Dipendenze"). Li aggiorni tu a fine batch; il Producer-Designer interviene solo per riallineamenti, per esempio alla revisione di milestone.
4. `Docs/GameDesign/` – il comportamento atteso del gioco. Lo aggiorna il Producer-Designer; per il Programmatore è in sola lettura.

## Regole fisse

- Non modificare mai `Docs/GameDesign/`, `Docs/DECISIONI.md` né la pianificazione in `ROADMAP.md` (puoi solo spuntare il batch completato). Se trovi incoerenze, segnalale a Davide.
- Codice, commenti e nomi in inglese; documenti in italiano.
- Ogni nuovo parametro va in `GameConfig` e nel pannello debug (checklist in `Programmer.md`).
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
3. Elenca i test funzionali da fare sul gioco.
4. Proponi titolo e descrizione del commit nel formato `0.0.<versione> - Batch <numero> <tipo>: <descrizione>` (esempio: `0.0.7 - Batch 7 feat: rigenerazione base del cibo`).
