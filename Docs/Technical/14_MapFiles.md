# js/map/mapFiles.js

## Scopo

La mappa come file: Save, Save as, Open, e la copia che Chrome tiene da solo. Regola: nessuna modifica si perde in silenzio, e se qualcosa va storto la mappa in uso resta.

Il comportamento atteso è in `Docs/GameDesign/09_UI.md`, "File della mappa", e in `Docs/GameDesign/02_Mappa_Risorse.md`, "Salvataggio della mappa".

## Il file

Un file `.json` per mappa, nella cartella scelta (`Maps`). Il nome della mappa è il nome del file, quindi si può rinominare da Windows. È una riga sola:

- **Intestazione**, all'inizio: `format`, `version`, `name`, `saved` (data ISO), `code` (diverso a ogni salvataggio), `check` (impronta del contenuto). L'elenco di Open legge solo questa.
- **`map`**: l'oggetto prodotto da `World.pack` (vedi `10_MapCore.md`).

Un file con l'impronta sbagliata o incompleto è "damaged"; uno con una versione più alta di `MapCore.VERSION` viene rifiutato con un messaggio che chiede di aggiornare il progetto.

## La copia in Chrome

- `localStorage`, chiave `COPY`: `{ file, map }`, scritta poco dopo l'ultima modifica e alla chiusura della pagina. Contiene anche ciò che non è ancora nel file.
- Chiave `FIRST_COPY`: la copia dei batch 0.0.0.1 e 0.0.0.2. Si legge solo se manca quella nuova. **Non si scrive e non si cancella mai.**
- Se la copia non si legge, il testo viene messo da parte in `COPY` + `.unread`.
- Con due schede aperte insieme, resta la copia dell'ultima che scrive.

## Stato

- `file`: `{ name, code, content }`. `code` è il salvataggio da cui la mappa è partita, `content` l'impronta di ciò che conteneva (null: niente con cui confrontare).
- `dirty`: il contenuto è diverso da quello salvato. Si misura con l'impronta, quindi annullare fino allo stato salvato riporta "Saved".
- `checked`: falso finché non si è potuto leggere il file dopo la riapertura ("File not checked").
- `working`, `asking`: un'operazione alla volta. Mentre è in corso, altri clic e Ctrl+Z non fanno nulla.

## Come funziona

- **Cartella**: `pick` la fa scegliere (se si sceglie quella del progetto, usa o crea `Maps` al suo interno); il riferimento resta in IndexedDB. `ready` chiede di nuovo il permesso quando serve: Chrome lo concede solo dopo un clic. Provato il 29/12/2026 nel Chrome di Davide con doppio clic sulla pagina: la cartella è ricordata, il permesso va confermato alla riapertura.
- **Save** (`save`, `saveAs`, `write`): prima di sovrascrivere confronta il `code` nel file con quello di partenza e, se è diverso, chiede. Il file vecchio resta finché quello nuovo non è completo.
- **Open** (`open`, `load`, `take`): il file scelto viene letto e controllato prima di chiedere che fare delle modifiche in sospeso (`leave`).
- **Riapertura** (`restore`, `check`, `reconnect`): la mappa compare subito dalla copia. Se il file è cambiato e non ci sono modifiche, lo carica; se ci sono, chiede quali tenere. Tenendo le proprie, il `code` del file viene accettato: Save lo sovrascrive senza chiedere di nuovo.
- **New map**: `fresh` stacca la mappa dal file e restituisce quello di prima; Annulla lo rimette con `back`. Una mappa nuova senza ritocchi ("Not saved yet") non fa domande.
- **Domande** (`ask`): una finestra `<dialog>`. Esc equivale a Cancel.

## Funzioni pubbliche (`MapFiles`)

- `restore(mondo)` – prima di disegnare. `create({ say, loaded, settle })` – pulsanti, Ctrl+S (Ctrl+Maiusc+S: Save as), controllo del file.
- `changed()` – dopo ogni modifica. `leave()` – la mappa in uso può andare via? `fresh()`, `back(file)`.
- `busy`, `file` – stato. `textOf`, `readText`, `use(cartella)` – per le prove.

## Dipendenze in ingresso

- `index.html` – carica lo script dopo `mapView.js` e prima di `mapEditor.js`; contiene `file` (nome, stato, pulsanti) e la finestra `ask`.
- `js/map/mapMain.js` – `restore`. `js/map/mapEditor.js` – `create`, `changed`, `leave`, `fresh`, `back`, `busy`.

## Dipendenze in uscita

- `js/map/mapCore.js` – `pack`, `unpack`, `VERSION`, `hash`.
- Browser: File System Access (solo Chrome ed Edge; altrove un messaggio lo dice e la copia nel browser continua a funzionare), IndexedDB, `localStorage`.

## Stato globale modificato

- `localStorage`, IndexedDB (`DATABASE`), titolo della pagina, il mondo quando si apre una mappa.

## Note per modifiche

- Per provarlo senza la finestra di Chrome si sostituisce `window.showDirectoryPicker` con una funzione che restituisce una cartella di `navigator.storage.getDirectory()`.
- Se cambia il contenuto salvato, aumentare `VERSION` in `mapCore.js` e tenere la lettura delle versioni precedenti: le mappe di Davide sono in quei file.
- `nextId` non conta nell'impronta: cambia anche con gesti poi annullati.
