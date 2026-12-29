# js/map/mapEditor.js

## Scopo

Pennelli, pannelli, Annulla, etichetta sotto il mouse e messaggi. Trasforma i gesti in ritocchi del nucleo e chiede alla vista di ridisegnare. Regola: ogni gesto ha un effetto visibile subito; se cambiano solo i dati, un messaggio lo dice.

Il comportamento atteso è in `Docs/GameDesign/09_UI.md`, "Strumento di mappa (editor)".

## Pennellate

- `beginStroke(x, y)`, `moveStroke(x, y)`, `endStroke()` – inizio, spostamento e fine, in km.
- `tick(secondi)` – una volta per fotogramma: applica il tratto percorso. Raise e Lower usano il tempo reale trascorso, quindi non dipendono dai fotogrammi né dalla velocità del mouse. Un clic breve vale almeno la durata minima (`brushes.minPressSeconds`).
- Durante la pennellata il ricalcolo è parziale; al rilascio di Raise, Lower, River, Lake ed Eraser è completo, e i fiumi trovano il nuovo percorso.
- `effectOf` – il messaggio finale. In ordine: laghi nati, spariti, cresciuti o ridotti; fiume che ha cambiato strada; conca rimasta asciutta; nessun cambiamento; fondo di un lago alzato o abbassato; variazione della fertilità media nella zona toccata; variazione propria del pennello.

## Togliere e spostare l'acqua

- **Remove water**: `target` trova l'acqua sotto il mouse, `pointAtWater` la colora di rosso con gli affluenti, l'etichetta dice cosa sparirà, il clic (`removeAt`) la toglie.
- **Bend river**: il fiume sotto il mouse si evidenzia. Durante il trascinamento si vede solo l'anteprima; il fiume cambia al rilascio. `cancel()` (tasto Esc) lascia tutto com'era e non crea un passo di Annulla.

## Annulla

Un passo per gesto, con una copia dello stato prima del gesto. Trascinare un cursore è un passo solo. Comprende impostazioni, regole e "New map".

## Salvataggio

I ritocchi restano in `localStorage` (chiave `STORAGE_KEY`), con un numero di versione nella chiave; quelle vecchie (`OLD_KEYS`) si cancellano all'avvio. Sono scritti poco dopo l'ultima modifica e alla chiusura della pagina. Se i dati salvati non si leggono, si riparte da una mappa nuova e la console lo segnala.

## Pannelli (`index.html`)

- `btns`, `size`, `intensity` – pennelli, larghezza, intensità. Ogni pennello ricorda la propria. Per River e Lake l'intensità è la profondità in metri.
- `views`, `legend`, `t-contours`, `t-icons`, `t-details`, `t-grid` – viste e interruttori.
- `set-<nome>` – impostazioni della mappa. `rule-<nome>` – regole, costruite dall'elenco `RULES`. `reset-rules`, `new-map`.
- `tip` – etichetta sotto il mouse; sull'acqua mostra altitudine della superficie e profondità (per i fiumi solo se disegnati o spostati). `message` – messaggi, uno alla volta. `timing` – durata dell'ultimo ricalcolo.

Le modifiche a impostazioni e regole si applicano al massimo una volta per fotogramma. Un campo vuoto o fuori limite torna al valore in uso.

## Funzioni pubbliche (`MapEditor`)

`state`, `create`, `restore`, `beginStroke`, `moveStroke`, `endStroke`, `cancel`, `tick`, `undo`, `setTool`, `setView`, `setMouse`, `describe`, `ringRadius`, `say`, `busy` (pennellata in corso), `steps` (passi di Annulla disponibili).

## Dipendenze in ingresso

- `index.html` – carica lo script dopo `mapView.js`; contiene gli elementi dei pannelli.
- `js/map/mapMain.js` – passa mouse e tempo, chiama `restore` e `create`.

## Dipendenze in uscita

- `js/map/mapConfig.js` – sezioni `brushes`, `bend`, `view`, `settings`, limiti, `undoSteps`, `water` (mezza larghezza dei fiumi grandi).
- `js/map/mapCore.js` – ritocchi, ricalcolo, stato. `js/map/mapView.js` – ridisegno e viste.

## Stato globale modificato

- Il mondo creato da `mapMain.js`. `MapView.state`, tramite `MapView.set`. `localStorage`.

## Note per modifiche

- Dopo ogni ricalcolo va chiamata `MapView.upload`, con `true` se possono essere cambiate le linee d'acqua.
- Se cambia il formato salvato, cambiare la versione in `pack` e `unpack` (`mapCore.js`).
- Un pennello nuovo va aggiunto a `TOOLS`, ad `apply` e a `effectOf`; se ha un'intensità, a `brushes.intensity`.
- I testi della pagina sono in inglese.
