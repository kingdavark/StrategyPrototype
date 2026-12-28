# js/map/mapEditor.js

## Scopo

Pennelli, pannelli, Annulla, etichetta sotto il mouse e messaggi. Trasforma i gesti in ritocchi del nucleo e chiede alla vista di ridisegnare. Regola: ogni gesto ha un effetto visibile subito; se cambiano solo i dati, un messaggio lo dice.

Il comportamento atteso è in `Docs/GameDesign/09_UI.md`, "Strumento di mappa (editor)".

## Pennellate

- `beginStroke(x, y)`, `moveStroke(x, y)`, `endStroke()` – inizio, spostamento e fine, in km.
- `tick(secondi)` – una volta per fotogramma: applica il tratto percorso. Raise e Lower usano il tempo reale trascorso, quindi non dipendono dai fotogrammi né dalla velocità del mouse. Un clic breve vale almeno la durata minima (`brushes.minPressSeconds`).
- Durante la pennellata il ricalcolo è parziale; al rilascio di Raise, Lower, River, Lake ed Eraser è completo, e i fiumi trovano il nuovo percorso.
- `effectOf` – il messaggio finale. In ordine: laghi nati, cresciuti, ridotti o spariti; lago che resta; nessun cambiamento; variazione della fertilità media nella zona toccata; variazione propria del pennello.

## Annulla

Un passo per gesto, con una copia dello stato prima del gesto. Trascinare un cursore è un passo solo. Comprende impostazioni, regole e "New map".

## Salvataggio

I ritocchi restano in `localStorage` (chiave `STORAGE_KEY`), scritti poco dopo l'ultima modifica e alla chiusura della pagina. Se i dati salvati non si leggono, si riparte da una mappa nuova e la console lo segnala.

## Pannelli (`index.html`)

- `btns`, `size`, `intensity` – pennelli, larghezza, intensità. Ogni pennello ricorda la propria.
- `views`, `legend`, `t-contours`, `t-icons`, `t-details`, `t-grid` – viste e interruttori.
- `set-<nome>` – impostazioni della mappa. `rule-<nome>` – regole, costruite dall'elenco `RULES`. `reset-rules`, `new-map`.
- `tip` – etichetta sotto il mouse. `message` – messaggi, uno alla volta. `timing` – durata dell'ultimo ricalcolo.

Le modifiche a impostazioni e regole si applicano al massimo una volta per fotogramma. Un campo vuoto o fuori limite torna al valore in uso.

## Funzioni pubbliche (`MapEditor`)

`state`, `create`, `restore`, `beginStroke`, `moveStroke`, `endStroke`, `tick`, `undo`, `setTool`, `setView`, `setMouse`, `describe`, `ringRadius`, `say`, `busy` (pennellata in corso), `steps` (passi di Annulla disponibili).

## Dipendenze in ingresso

- `index.html` – carica lo script dopo `mapView.js`; contiene gli elementi dei pannelli.
- `js/map/mapMain.js` – passa mouse e tempo, chiama `restore` e `create`.

## Dipendenze in uscita

- `js/map/mapConfig.js` – sezioni `brushes`, `view`, `settings`, limiti, `undoSteps`, `water` (mezza larghezza dei fiumi grandi).
- `js/map/mapCore.js` – ritocchi, ricalcolo, stato. `js/map/mapView.js` – ridisegno e viste.

## Stato globale modificato

- Il mondo creato da `mapMain.js`. `MapView.state`, tramite `MapView.set`. `localStorage`.

## Note per modifiche

- Dopo ogni ricalcolo va chiamata `MapView.upload`, con `true` se possono essere cambiate le linee d'acqua.
- Se cambia il formato salvato, cambiare la versione in `pack` e `unpack` (`mapCore.js`).
- Un pennello nuovo va aggiunto a `TOOLS`, ad `apply` e a `effectOf`; se ha un'intensità, a `brushes.intensity`.
- I testi della pagina sono in inglese.
