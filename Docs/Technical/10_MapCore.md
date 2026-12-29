# js/map/mapCore.js

## Scopo

Il nucleo della mappa: dati e regole. Non disegna e non sa nulla di Phaser né della pagina. Lo stesso file gira in Node con `require('./js/map/mapCore.js')`.

L'autore disegna le cause (altitudine, acqua, suolo, boschi, pietra) e le regole calcolano gli effetti (fiumi, umidità, fertilità, cibo). Il comportamento atteso è in `Docs/GameDesign/02_Mappa_Risorse.md`.

Espone `MapCore`: `World`, `SOIL`, `WATER`, `clamp`, `smooth`, `rng`.

## Dati del mondo (`World`)

La mappa è una griglia di celle quadrate nascoste. Ogni strato è un array con una voce per cella; l'indice è `riga * W + colonna`.

- **Base generata**: `base` (altitudine, m), `rain`, `bornLakes` (laghi nati con la mappa).
- **Ritocchi a mano**, separati dalla base: `dElev` (metri aggiunti o tolti), `soilSet`, `woodSet`, `stoneSet` (con un valore che significa "non toccato").
- **Acqua cambiata a mano**, in tre elenchi:
  - `drawnWater`: fiumi e laghi disegnati e fiumi spostati, come linee con larghezza e profondità. Ognuna ricorda i ritocchi del terreno al momento del gesto (`snap`) e l'altitudine dell'acqua per ogni rilievo (`z`).
  - `removed`: acqua tolta. Contiene le celle che non danno più origine a un fiume o a un lago e, per i fiumi, il vecchio percorso (`course`), che serve all'Eraser. `group` lega un fiume spostato al suo vecchio letto.
  - `lakeStates`: laghi cambiati rispetto alla nascita, con livello, celle coperte e fondo (`bed`, tutte le celle mai coperte).
- **Strati calcolati**: `ground` (altitudine prima che l'acqua scavi), `elev` (altitudine finale, fondo dell'acqua compreso), `surf` (come `elev`, ma con la superficie dei laghi: è quella usata da disegno e regole), `topM` (punto più alto), `slope`, `water`, `lakeAt`, `level` e `depth` (laghi), `riverDepth` (fiumi disegnati e spostati), `dist` e `distBig` (km dall'acqua e dall'acqua grande), `moist`, `soil`, `sand`, `rock`, `fert`, `wood`, `stone`, `food`.
- **Risultato dell'acqua**: `rivers` (`{ line, pts, cells, into, blocked }`: linea disegnata o null, punti, celle, fiume in cui sfocia, bloccato o no), `lakes` (`{ src, line, born, level, bed, cells, untouched }`; un lago sparito resta nell'elenco con `cells` vuoto), `dryHollows` (conche scavate a mano rimaste asciutte), `pending` (linea in corso di disegno).
- `settings`, `rules`: valori in uso. `time`: durata dell'ultimo ricalcolo (ms).

## Funzioni principali

### Generazione

- `seedFields()` – ciò che dipende solo dal seme. Resta in memoria, così muovere un'impostazione è veloce.
- `generateBase()` – rilievo, pioggia e laghi. Il rilievo si rifà solo se cambiano seme, montagne o cima più alta.
- `generateRelief(f)` – fa crescere le montagne e le scava con l'acqua che scende, in più passate, poi converte in metri e adatta le montagne alla cima più alta scelta.
- `chooseLakes()` – sceglie i laghi sul terreno intatto, da seme e impostazioni: laghi lungo i fiumi e conche già presenti. I ritocchi non li spostano. Calcola anche livello e forma del fondo.

### Ricalcolo: `recompute(what)`

- `'all'` (predefinito): altitudini, fiumi, acqua e regole.
- `'altitude'`: altitudini e regole; l'acqua resta dov'è. Si usa durante una pennellata.
- `'water'`: celle d'acqua e regole, compresa la linea in corso.
- `'rules'`: solo le regole.

Passaggi: `settle` (acqua), `applyAltitudes`, `rasterizeWater` (dalle linee alle celle, con `distance`), `applyRules` (suolo, umidità, fertilità, bosco, pietra, cibo).

### Acqua: `settle()`

Fiumi e laghi dipendono gli uni dagli altri, quindi si ripete finché non cambia più nulla, entro un numero massimo di passate:

1. `listLakes` – laghi del momento: nati con la mappa, disegnati, conche riempite.
2. `digWater` – scavo dei fiumi e dei laghi disegnati. La forma di ogni linea (`shapeOf`) si calcola una volta sola, sul terreno com'era quando è stata disegnata. `blockedAt` trova il punto in cui il letto è stato alzato più della profondità.
3. `measureSpill` – altitudine esatta che l'acqua deve raggiungere per uscire da ogni cella. `gatherWater` – somma la pioggia che scende: `acc` è l'acqua totale, `wet` esclude quella dei fiumi tolti, che allarga i fiumi a valle ma non ne fa nascere. Se ci sono fiumi disegnati o spostati, `keepInRivers` corregge `wet` prima di tracciare quelli generati: l'acqua che entra in un fiume disegnato ci resta, quindi non ne nasce un altro dove il pendio la porterebbe fuori dalla valle. Solo un fiume che finisce in un lago la restituisce a ciò che esce dal lago.
4. `buildRivers` – prima i fiumi disegnati, dal più recente; poi i generati (`traceRivers`), che si fermano dove li incontrano. `finishRiver` porta fino a un fiume, a un lago o al bordo quelli disegnati che finiscono in mezzo alla terra o sono bloccati, con `wayOut` (la strada che sale di meno).
5. `settleLakes` – il livello scende se la riva ha un varco e sale solo se il lago è alimentato da un fiume e il punto più basso della riva si è alzato. Una conca scavata a mano si riempie se la tocca un fiume o se raccoglie abbastanza acqua per farne nascere uno.

In montagna a una sorgente basta meno acqua (`riverTest`). La scelta dei laghi non usa questa regola, quindi i laghi non cambiano. Un fiume disegnato si percorre sempre dall'estremo più alto, qualunque sia il verso del gesto.

### Impostazioni e regole

- `setSetting(nome, valore)`, `setRule(nome, valore)` – riportano al limite i valori fuori limite, rifiutano ciò che non è un numero, ricalcolano. Restituiscono `false` se non cambia nulla.
- `resetRules()` – regole ai valori di partenza. `newMap(seme)` – mappa nuova, senza ritocchi.

### Ritocchi

Cambiano solo i ritocchi: dopo va chiamato `recompute`.

- `brush`, `along` – celle di un cerchio (test di distanza circolare) e segni distribuiti lungo un tratto.
- `paintAltitude(a, b, raggio, metri)` – distribuisce i metri lungo il percorso, più forti al centro.
- `paintSoil`, `clearForest`, `erase`.
- `beginAmount(strato)` e `paintAmount(...)` – bosco e pietra verso la quantità scelta. Ogni pennellata ricorda i valori di partenza: conta dove passa il pennello, non per quanto tempo.
- `beginWater(x, y, lago, mezzaLarghezza, profondità)`, `extendWater`, `endWater` – fiumi e laghi disegnati. La linea entra tra i ritocchi solo con `endWater`.
- `erase` – toglie i ritocchi sotto il pennello. L'acqua tolta o spostata torna per intero, anche se il pennello ne tocca solo una parte.
- `clearEdits` – toglie tutti i ritocchi.

### Togliere e spostare l'acqua

- `waterNear(x, y, km, soloFiumi)` – il lago o il fiume sotto un punto, oppure null.
- `withTributaries(fiume)` – tutto ciò che sparirebbe togliendolo, lui compreso.
- `removeWater(bersaglio)` – toglie il lago, o il fiume con gli affluenti (`withTributaries`, gli stessi evidenziati dall'editor). L'area che smette di dare acqua si ferma agli altri fiumi, che restano come sono. Ricalcola da sola.
- `planBend(fiume, s, dx, dy)` – percorso nuovo del fiume e degli affluenti trascinati. Non cambia nulla: serve anche per l'anteprima. Nel tratto mosso `withoutSpikes` taglia le anse che tornano accanto a se stesse e arrotonda gli angoli; il resto del fiume non cambia. `bendRiver(piano)` lo applica; dopo va chiamato `recompute`.

### Salvataggio

- `saveState`, `loadState`, `sameState` – copie veloci per Annulla. Gli elenchi dell'acqua sono condivisi, non copiati.
- `pack`, `unpack` – oggetto semplice con le sole celle ritoccate, a valori esatti, con un numero di versione. `unpack` restituisce `false` se la versione è diversa.

### Lettura

- `idx(x, y)`, `inside(x, y)`, `soilQuality(cella)`, `waterLevel(cella)`, `waterDepth(cella)`.

## Dipendenze in ingresso

- `index.html` – carica lo script dopo `mapConfig.js`.
- `js/map/mapMain.js` – crea il mondo.
- `js/map/mapView.js` – legge gli strati, `shapeOf`, usa `SOIL`, `clamp`, `rng`.
- `js/map/mapEditor.js` – ritocchi, ricalcolo, impostazioni, salvataggio.

## Dipendenze in uscita

- `js/map/mapConfig.js` – tutti i numeri.

## Stato globale modificato

Nessuno: tutto sta nell'oggetto `World`.

## Note per modifiche

- L'umidità mostrata, disegnata e usata per la fertilità è una sola (`moist`): non ricalcolarla altrove.
- La sabbia dipinta a mano trattiene solo una parte dell'umidità della pioggia, quella generata no. Vedi `STATO.md`, D9 – sabbia dipinta e umidità.
- `drawnWater`, `removed`, `lakeStates` e ciò che contengono si sostituiscono, non si modificano: Annulla tiene un riferimento agli stessi elenchi.
- Un lago nato con la mappa e mai toccato (`untouched`) conta come il terreno su cui è nato, così i fiumi intorno restano quelli di sempre. Alcuni nascono su un pendio: `surf` tiene il terreno originale per non disegnare pareti intorno.
- Le conche naturali troppo piccole per un lago restano asciutte, a meno che vengano scavate o che l'acqua ci salga sopra (`floods`).
- `flow` dà una pendenza minima all'acqua ferma, quindi il suo `fill` non è esatto: per i livelli usare `spill`.
- Uno scavo può abbassare la strada dell'acqua e catturare un fiume che passava vicino: in quel caso si riempie.
- `dElev` non scende sotto il livello zero, calcolato sulla base del momento. I ritocchi sono metri aggiunti o tolti: se poi si cambia "Mountains" o "Highest peak", si sommano alla base nuova.
- I campi del seme usano numeri a doppia precisione: con la precisione singola le mappe cambiano in modo visibile.
- Le mappe devono restare identiche a parità di seme e impostazioni: ogni ottimizzazione va confrontata cella per cella con la versione precedente.
