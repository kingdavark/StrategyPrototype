# js/map/mapMain.js

## Scopo

Avvia Phaser per la pagina della mappa, muove la vista e passa mouse e tempo all'editor.

## Vista

- `fit(lento)` – mostra tutta la mappa nello spazio lasciato libero dai pannelli.
- `zoomAt(px, py, k)` – zoom che tiene fermo il punto sotto il mouse, entro i limiti di `view.zoom`.
- `lookAt(x, y)` – centra la vista. Il centro non esce mai dalla mappa.
- `resize()` – al ridimensionamento della finestra zoom e posizione restano.
- `kmAt(p)` – dai pixel dello schermo ai km della mappa.

## Mouse

- Tasto sinistro: pennello, oppure spostamento con lo strumento Move. Tasto destro o centrale: spostamento, con qualsiasi pennello. Rotella: zoom. Due dita: zoom.
- `release()` chiude la pennellata o lo spostamento. Viene chiamata anche se il tasto si rilascia fuori dalla finestra, se la finestra perde il fuoco o se il mouse torna senza tasti premuti.
- `elapsed()` – secondi reali dall'ultima chiamata. Riparte all'inizio di ogni pennellata, e il rilascio conta anche l'ultimo tratto di tempo. Non si usa il delta di Phaser, che è smussato: con fotogrammi lenti il terreno salirebbe meno del dovuto.

- Tasto Esc: `MapEditor.cancel`, abbandona lo spostamento di un fiume.

## Ciclo

- `create` – recupera la mappa dalla copia in Chrome (`MapFiles.restore`), poi crea vista, anello del pennello ed editor.
- `update` – `MapEditor.tick`, dimensione delle icone, barra della scala, anello attorno al mouse.

## Funzioni pubbliche (`MapMain`)

`world`, `game`, `fit`, `zoomAt`, `kmAt`, `dpr`, `scene`. Servono soprattutto per le prove dalla console.

## Dipendenze in ingresso

- `index.html` – carica lo script per ultimo.

## Dipendenze in uscita

- Phaser 4 (`lib/phaser-4.3.0.min.js`).
- `js/map/mapConfig.js` (sezione `view`), `mapCore.js` (`World`, `clamp`), `mapView.js`, `mapFiles.js` (`restore`), `mapEditor.js`.
- `index.html` – elementi `game`, `scale`, `wait`, `no-webgl`, `zoom-in`, `zoom-out`, `zoom-all`, `box-settings`, `box-rules`, e i pannelli per calcolarne l'ingombro.

## Stato globale modificato

Nessuno, oltre a `MapMain`.

## Note per modifiche

- La camera lavora in pixel reali dello schermo (`dpr`), i pannelli in pixel della pagina: convertire quando si passa dall'una agli altri.
- Il tempo delle pennellate è tempo reale, non tempo di gioco: la mappa non ha ancora un orologio.
