# js/map/mapCore.js

## Scopo

Il nucleo della mappa: dati e regole. Non disegna e non sa nulla di Phaser né della pagina. Lo stesso file gira in Node con `require('./js/map/mapCore.js')`.

L'autore disegna le cause (altitudine, acqua, suolo, boschi, pietra) e le regole calcolano gli effetti (fiumi, umidità, fertilità, cibo). Il comportamento atteso è in `Docs/GameDesign/02_Mappa_Risorse.md`.

Espone `MapCore`: `World`, `SOIL`, `WATER`, `VERSION` (del formato salvato), `clamp`, `smooth`, `rng`, `hash` (impronta di un testo).

## Dati del mondo (`World`)

La mappa è una griglia di celle quadrate nascoste. Ogni strato è un array con una voce per cella; l'indice è `riga * W + colonna`.

- **Base generata**, `gen`: un oggetto solo, che non cambia mai dopo la creazione. Contiene `key` e `relief` (a quali impostazioni e a quale rilievo appartiene), `base` (altitudine, m), `rain`, `lakes`, `rivers` (celle, punti e fiume in cui sfociano), i numeri che li hanno decisi (`numbers`), lo scorrimento dell'acqua sul terreno intatto e, cella per cella, quale fiume generato ci passa, quanto è largo e quanto è profondo. `base`, `rain` e `bornLakes` del mondo puntano lì.
- **Ritocchi a mano**, separati dalla base: `dElev` (metri aggiunti o tolti), `soilSet`, `woodSet`, `stoneSet` (con un valore che significa "non toccato").
- **Acqua cambiata a mano**, in quattro elenchi:
  - `drawnWater`: fiumi e laghi disegnati e fiumi spostati, come linee. Ogni punto è `[x, y, mezza larghezza, scavo, profondità]`: un fiume generato e poi spostato tiene la profondità che aveva in ogni punto. Ogni linea ricorda i ritocchi del terreno al momento del gesto (`snap`) e l'altitudine dell'acqua per ogni rilievo (`z`).
  - `removed`: acqua tolta. Contiene le celle che non danno più origine a un fiume o a un lago e, per i fiumi, il vecchio percorso (`course`), che serve all'Eraser. `group` lega un fiume spostato al suo vecchio letto.
  - `lakeStates`: laghi cambiati rispetto alla nascita, con livello, celle coperte e fondo (`bed`, tutte le celle mai coperte).
  - `grown`: fiumi nati da un ritocco, con percorso, punti e terreno del momento in cui sono nati (`snap`). Valgono solo per la base generata con cui sono nati (`key`).
- **Strati calcolati**: `ground` (altitudine prima che l'acqua scavi), `elev` (altitudine finale, fondo dell'acqua compreso), `surf` (come `elev`, ma con la superficie dei laghi: è quella usata da disegno e regole), `topM` (punto più alto), `slope`, `water`, `lakeAt`, `level` e `depth` (laghi), `riverDepth` (profondità di partenza di tutti i fiumi), `riverWas` (metri già aggiunti al terreno quando il fiume è nato), `dist` e `distBig` (km dall'acqua e dall'acqua grande), `moist`, `soil`, `sand`, `rock`, `fert`, `wood`, `stone`, `food`.
- **Risultato dell'acqua**: `rivers` (`{ line, grown, pts, cells, into, blocked, course }`: linea disegnata o null, voce di `grown` o null, punti, celle, fiume in cui sfocia, bloccato o no, punto da cui segue una strada nuova), `lakes` (`{ src, line, born, level, bed, cells, untouched }`; un lago sparito resta nell'elenco con `cells` vuoto), `dryHollows` (conche scavate a mano rimaste asciutte), `pending` (linea in corso di disegno).
- `settings`, `rules`: valori in uso. `time`: durata dell'ultimo ricalcolo (ms).

## Funzioni principali

### Generazione

- `seedFields()` – ciò che dipende solo dal seme. Resta in memoria, così muovere un'impostazione è veloce.
- `generateBase()` – crea `gen`: rilievo, pioggia, laghi e fiumi. Il rilievo si rifà solo se cambiano seme, montagne o cima più alta. Se le impostazioni tornano quelle del file aperto, riprende la base del file.
- `useGen`, `measureGen`, `linkRivers`, `linkLakes` – mettono in uso una base e ne ricavano ciò che non si salva.
- `riverDepthOf(mezzaLarghezza)` – profondità di un fiume generato.
- `generateRelief(f, h)` – fa crescere le montagne e le scava con l'acqua che scende, in più passate, poi converte in metri e adatta le montagne alla cima più alta scelta.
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
3. `measureSpill` – altitudine esatta che l'acqua deve raggiungere per uscire da ogni cella. `gatherWater` – somma la pioggia che scende: `acc` è l'acqua totale, `wet` esclude quella dei fiumi tolti, che allarga i fiumi a valle ma non ne fa nascere. `holdWater` corregge `wet`: l'acqua che entra in un fiume ci resta, quindi non ne nasce un altro dove il pendio la porterebbe fuori dal letto. Solo un fiume che finisce in un lago la restituisce a ciò che esce dal lago.
4. `buildRivers`, in quest'ordine:
   - i fiumi disegnati, dal più recente;
   - i generati (`layGenerated`), sempre lungo il percorso che hanno sul terreno intatto. Si fermano dove incontrano un fiume disegnato o dove il letto è stato alzato più della profondità; più a valle resta solo ciò che ha ancora abbastanza acqua;
   - `finishRiver` porta fino a un fiume, a un lago o al bordo quelli che finiscono in mezzo alla terra o sono bloccati, con `wayOut` (la strada che sale di meno);
   - i fiumi già nati da un ritocco (`livingRivers`, `layGrown`): restano dove sono finché vicino alla sorgente arriva abbastanza acqua e c'è ancora una causa, cioè terreno ritoccato a monte o acqua deviata;
   - i fiumi nuovi (`bornRivers`), dove un ritocco raccoglie abbastanza acqua lontano dagli altri fiumi. `riverBanks` assegna a ogni fiume le celle vicine: l'acqua che passa accanto a un fiume è sua.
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
- `pack` – oggetto semplice con tutto ciò che serve a riavere la stessa mappa: impostazioni, regole cambiate a mano, base generata e ritocchi. Le lunghe file di numeri sono scritte byte per byte (base64), quindi tornano esatte. Suolo, umidità, fertilità, bosco, pietra e cibo si ricalcolano.
- `unpack` – legge anche il formato dei batch 0.0.0.1 e 0.0.0.2 (`unpackOld`: rigenera la base e lascia ai fiumi disegnati e spostati la loro profondità unica). Se l'oggetto non si legge restituisce `false` e la mappa in uso resta com'era.
- Il file su disco e la copia in Chrome sono in `mapFiles.js`.

### Lettura

- `idx(x, y)`, `inside(x, y)`, `soilQuality(cella)`, `waterLevel(cella)`, `waterDepth(cella)` (profondità di adesso), `bedRaised(cella)` (metri aggiunti al letto di un fiume).

## Dipendenze in ingresso

- `index.html` – carica lo script dopo `mapConfig.js`.
- `js/map/mapMain.js` – crea il mondo.
- `js/map/mapView.js` – legge gli strati, `shapeOf`, usa `SOIL`, `clamp`, `rng`.
- `js/map/mapEditor.js` – ritocchi, ricalcolo, impostazioni, Annulla.
- `js/map/mapFiles.js` – `pack`, `unpack`, `VERSION`, `hash`.

## Dipendenze in uscita

- `js/map/mapConfig.js` – tutti i numeri.

## Stato globale modificato

Nessuno: tutto sta nell'oggetto `World`.

## Note per modifiche

- L'umidità mostrata, disegnata e usata per la fertilità è una sola (`moist`): non ricalcolarla altrove.
- La sabbia dipinta a mano trattiene solo una parte dell'umidità della pioggia, quella generata no. Vedi `STATO.md`, D9 – sabbia dipinta e umidità.
- `gen`, `drawnWater`, `removed`, `lakeStates`, `grown` e ciò che contengono si sostituiscono, non si modificano: Annulla tiene un riferimento agli stessi oggetti.
- Lo scavo dei fiumi generati non entra in `elev` e `surf`: pendenza, suolo e fertilità intorno restano quelli del terreno. La profondità serve solo a etichetta, colore e sbarramento.
- Ricalcolare due volte di seguito deve dare la stessa mappa: è il controllo più utile dopo una modifica ai fiumi.
- Un lago nato con la mappa e mai toccato (`untouched`) conta come il terreno su cui è nato, così i fiumi intorno restano quelli di sempre. Alcuni nascono su un pendio: `surf` tiene il terreno originale per non disegnare pareti intorno.
- Le conche naturali troppo piccole per un lago restano asciutte, a meno che vengano scavate o che l'acqua ci salga sopra (`floods`).
- `flow` dà una pendenza minima all'acqua ferma, quindi il suo `fill` non è esatto: per i livelli usare `spill`.
- Uno scavo può abbassare la strada dell'acqua e catturare un fiume che passava vicino: in quel caso si riempie.
- `dElev` non scende sotto il livello zero, calcolato sulla base del momento. I ritocchi sono metri aggiunti o tolti: se poi si cambia "Mountains" o "Highest peak", si sommano alla base nuova.
- I campi del seme usano numeri a doppia precisione: con la precisione singola le mappe cambiano in modo visibile.
- Le mappe devono restare identiche a parità di seme e impostazioni: ogni ottimizzazione va confrontata cella per cella con la versione precedente.
