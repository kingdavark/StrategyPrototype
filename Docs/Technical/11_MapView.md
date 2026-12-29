# js/map/mapView.js

## Scopo

Disegna con Phaser 4 ciò che il nucleo ha calcolato. Legge il mondo e non lo modifica mai.

## Come disegna

- **Terreno**: un solo shader (`FRAG`) che legge i dati da quattro piccole texture. Colori dei suoli, fasce di colore per quota con una breve ombra sotto ogni gradino, luce da in alto a sinistra, neve, linee di quota, acqua e griglia nascosta stanno tutti lì.
  - `A`: altitudine su due byte e terra migliore. `B`: sabbia, roccia, bosco. `C`: fertilità, pietra, umidità. `S`, a risoluzione più fine delle celle: distanza dal bordo dell'acqua, tinta dei laghi, acqua evidenziata.
- **Acqua**: i fiumi e i laghi con la forma della propria linea si disegnano come linee larghe; un lago cambiato dal terreno si disegna dalle sue celle, ammorbidite (`splatCells`), e ogni cella troppo piccola riceve una macchia tonda per non sparire. Un fiume che arriva al bordo della mappa si disegna fin oltre il bordo (`throughEdge`), così non finisce con una punta tonda; i dati del fiume non cambiano.
- **Tre toni di blu nei laghi** (`paintDepth`): più scuro dove è più profondo. In un lago profondo il tono più scuro resta alla sua parte più profonda (`view.lakeDark`).
- **Paesaggio**: solo alberi, disegnati dal codice in una texture e posati con un Blitter in punti fissi. Il deserto si riconosce dal colore, la pietra dalle icone.
- **Icone delle risorse**: un simbolo tondo per giacimento di pietra, di dimensione costante sullo schermo.

Tre viste: mappa, fertilità, materiali.

## Funzioni pubbliche (`MapView`)

- `create(scena, mondo)` – crea texture, shader, paesaggio e icone.
- `upload(ancheAcqua)` – riporta i dati nelle texture. Va chiamata dopo ogni ricalcolo; con `true` ridisegna anche l'acqua, che costa di più.
- `addWater(a, b, mezzaLarghezza)` – aggiunge il tratto di un fiume o lago in corso, senza rifare il resto.
- `markWater(fiumi, laghi, colore)` – colora l'acqua indicata da uno strumento; senza elementi la riporta normale.
- `showBend(piano)` – anteprima di un fiume trascinato: percorso vecchio chiaro, nuovo in evidenza. Con null la toglie.
- `shoreDistance(x, y)` – km dal bordo dell'acqua, negativi dentro l'acqua.
- `set(nome, valore)` – cambia una voce di `state` (`view`, `contours`, `resourceIcons`, `grid`).
- `update(dpr)` – a ogni fotogramma: tiene costante la dimensione delle icone.
- `deposits()` – celle in cui va un'icona: ogni zona di pietra dipinta ne ha almeno una, i giacimenti grandi ne hanno più d'una a distanza regolare.
- `PX` – pixel interni per km. `state` – cosa si mostra.

## Dipendenze in ingresso

- `index.html` – carica lo script dopo `mapCore.js`.
- `js/map/mapEditor.js` – `upload`, `addWater`, `markWater`, `showBend`, `set`, `state`, `shoreDistance`.
- `js/map/mapMain.js` – `PX`, `create`, `update`.

## Dipendenze in uscita

- `js/map/mapConfig.js` – sezione `view`. `js/map/mapCore.js` – strati del mondo, `SOIL`, `clamp`, `rng`.
- Phaser 4 (`lib/phaser-4.3.0.min.js`) – shader, texture, Blitter, contenitori.

## Stato globale modificato

Nessuno, oltre a `MapView.state`.

## Note per modifiche

- I gradini di colore usano le stesse quote dei nomi dei luoghi (`view.place`), così colore ed etichetta coincidono. I colori e la quota della neve sono nello shader. Tutto è in metri assoluti e non dipende da `highestPeakM`.
- Se cambiano le tinte dei suoli va aggiornata anche la legenda (`LEGEND` in `mapEditor.js`).
- La texture delle altitudini va da zero al punto più alto della mappa, ricalcolato a ogni `upload`.
- Un Blitter ignora la propria scala: per questo sta dentro un contenitore, che la applica.
- Serve WebGL: senza, `mapMain.js` mostra un avviso.
