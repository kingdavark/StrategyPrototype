# js/map/mapCore.js

## Scopo

Il nucleo della mappa: dati e regole. Non disegna e non sa nulla di Phaser né della pagina. Lo stesso file gira in Node con `require('./js/map/mapCore.js')`.

L'autore disegna le cause (altitudine, acqua, suolo, boschi, pietra) e le regole calcolano gli effetti (fiumi, umidità, fertilità, cibo). Il comportamento atteso è in `Docs/GameDesign/02_Mappa_Risorse.md`.

Espone `MapCore`: `World`, `SOIL`, `WATER`, `clamp`, `smooth`, `rng`.

## Dati del mondo (`World`)

La mappa è una griglia di celle quadrate nascoste. Ogni strato è un array con una voce per cella; l'indice è `riga * W + colonna`.

- **Base generata**: `base` (altitudine, m), `rain`, `bornLakes` (laghi nati con la mappa).
- **Ritocchi a mano**, separati dalla base: `dElev` (metri aggiunti o tolti), `soilSet`, `woodSet`, `stoneSet` (con un valore che significa "non toccato"), `drawnWater` (fiumi e laghi disegnati, come linee con larghezza).
- **Strati calcolati**: `ground` (altitudine prima che i fiumi disegnati scavino), `elev` (altitudine finale), `slope`, `water`, `dist` e `distBig` (km dall'acqua e dall'acqua grande), `moist`, `soil`, `sand`, `rock`, `fert`, `wood`, `stone`, `food`.
- **Linee d'acqua**: `genLines` (fiumi generati e laghi non disegnati), `lines` (tutta l'acqua, compresa quella disegnata).
- `settings`, `rules`: valori in uso. `time`: durata dell'ultimo ricalcolo (ms).

## Funzioni principali

### Generazione

- `seedFields()` – ciò che dipende solo dal seme. Resta in memoria, così muovere un'impostazione è veloce.
- `generateBase()` – rilievo, pioggia e laghi. Il rilievo si rifà solo se cambiano seme, montagne o cima più alta.
- `generateRelief(f)` – fa crescere le montagne e le scava con l'acqua che scende, in più passate, poi converte in metri e adatta le montagne alla cima più alta scelta. `maxAltitudeM` del mondo è la stessa impostazione e limita anche i ritocchi.
- `chooseLakes()` – sceglie i laghi sul terreno intatto, da seme e impostazioni: laghi lungo i fiumi e conche già presenti. I ritocchi non li spostano.

### Ricalcolo: `recompute(what)`

- `'all'` (predefinito): altitudini, fiumi, acqua e regole.
- `'altitude'`: altitudini e regole; i fiumi restano dove sono. Si usa durante una pennellata.
- `'water'`: linee d'acqua e regole.
- `'rules'`: solo le regole.

Passaggi: `applyAltitudes` (base più ritocchi, valli sotto i fiumi disegnati), `traceRivers` (`gatherWater`, `riverLines`, `hollows`), `rasterizeWater` (dalle linee alle celle, con `distance`), `applyRules` (suolo, umidità, fertilità, bosco, pietra, cibo). Una conca nuova abbastanza profonda e larga si riempie d'acqua.

In montagna a una sorgente basta meno acqua (`riverLines`, secondo parametro). La scelta dei laghi non usa questa regola, quindi i laghi non cambiano. Un fiume disegnato si percorre sempre dall'estremo più alto, qualunque sia il verso del gesto.

### Impostazioni e regole

- `setSetting(nome, valore)`, `setRule(nome, valore)` – riportano al limite i valori fuori limite, rifiutano ciò che non è un numero, ricalcolano. Restituiscono `false` se non cambia nulla.
- `resetRules()` – regole ai valori di partenza. `newMap(seme)` – mappa nuova, senza ritocchi.

### Ritocchi

Cambiano solo i ritocchi: dopo va chiamato `recompute`.

- `brush`, `along` – celle di un cerchio (test di distanza circolare) e segni distribuiti lungo un tratto.
- `paintAltitude(a, b, raggio, metri)` – distribuisce i metri lungo il percorso, più forti al centro.
- `paintSoil`, `clearForest`, `erase`.
- `beginAmount(strato)` e `paintAmount(...)` – bosco e pietra verso la quantità scelta. Ogni pennellata ricorda i valori di partenza: conta dove passa il pennello, non per quanto tempo.
- `beginWater`, `extendWater` – fiumi e laghi disegnati. `clearEdits` – toglie tutti i ritocchi.

### Salvataggio

- `saveState`, `loadState`, `sameState` – copie veloci per Annulla.
- `pack`, `unpack` – oggetto semplice con le sole celle ritoccate, a valori esatti, con un numero di versione.

### Lettura

- `idx(x, y)`, `inside(x, y)`, `soilQuality(cella)`.

## Dipendenze in ingresso

- `index.html` – carica lo script dopo `mapConfig.js`.
- `js/map/mapMain.js` – crea il mondo.
- `js/map/mapView.js` – legge gli strati, usa `SOIL`, `clamp`, `rng`.
- `js/map/mapEditor.js` – ritocchi, ricalcolo, impostazioni, salvataggio.

## Dipendenze in uscita

- `js/map/mapConfig.js` – tutti i numeri.

## Stato globale modificato

Nessuno: tutto sta nell'oggetto `World`.

## Note per modifiche

- L'umidità mostrata, disegnata e usata per la fertilità è una sola (`moist`): non ricalcolarla altrove.
- La sabbia dipinta a mano trattiene solo una parte dell'umidità della pioggia, quella generata no. Vedi `STATO.md`, D9 – sabbia dipinta e umidità.
- Una conca si riempie anche se non le arriva acqua da un fiume. Vedi `STATO.md`, D8 – conche riempite dalla pioggia o dal ghiaccio.
- Alzare il terreno dentro un lago nato con la mappa non toglie l'acqua, fino al Batch 0.0.0.2 "La mappa resta come la vuoi".
- `dElev` è limitato usando la base del momento. I ritocchi sono metri aggiunti o tolti: se poi si cambia "Mountains" o "Highest peak", si sommano alla base nuova.
- I campi del seme usano numeri a doppia precisione: con la precisione singola le mappe cambiano in modo visibile.
- Le mappe devono restare identiche a parità di seme e impostazioni: ogni ottimizzazione va confrontata cella per cella con la versione precedente.
