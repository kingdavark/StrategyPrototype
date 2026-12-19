# js/world.js

## Scopo

Gestisce la griglia spaziale esagonale (point-top, via plugin rexBoard), i layer di densità delle risorse naturali e le funzioni di query e modifica delle celle. È il modulo che rappresenta la mappa continua a livello di dati.

La griglia non impone vincoli al movimento o alla forma del territorio: i confini delle aree di risorsa emergono dai valori di densità.

## Struttura dati

Il mondo è suddiviso in una griglia di esagoni point-top (vertice in alto), con layout `staggeraxis 'x'`, `staggerindex 'odd'`. La dimensione della cella nel mondo è definita da `GameConfig.hexCenterDistanceKm` (distanza tra centri adiacenti, in km); la dimensione visiva da `GameConfig.pixelsPerKm`.

Ogni cella è un oggetto con le seguenti proprietà:

- `cx`, `cy` – coordinate tile della cella restituite da rexBoard (`cx` = colonna, `cy` = riga). Da verificare: con il layout sfalsato (`staggerindex 'odd'`) sono probabilmente coordinate offset e non assiali (q, r) come indicato nei commenti del codice.
- `entities` – array di entità mobili (pop, branchi) attualmente in questa cella. Attualmente sempre vuoto.
- `forageDensity` – densità di vegetazione raccoglibile (0..1).
- `forageDensityMax` – tetto `T` di `forageDensity` (0..1): densità a cui la cella può rigenerarsi. Fissato in `initializeForageDensity()` uguale alla densità iniziale; con tetto 0 la cella resta a zero. Chi imposta la densità di una cella (futuri strumenti di mappa) deve impostare anche il tetto.
- `assignedWorkers` – numero di lavoratori locali assegnati alla cella.
- `foodGatheredToday` – cibo raccolto da lavoratori locali oggi (accumulato durante il giorno).
- `gatheredDaily` – cibo raccolto da lavoratori locali nel giorno precedente.
- `alertLevel` – livello di allerta della cella: 0 nessuno, 1 giallo, 2 arancione, 3 rosso, 4 nero. Scritto ogni aggiornamento da `updateCellAlerts()` in `main.js` (che usa `getCellAlertLevel`); il valore precedente serve a riconoscere un peggioramento.
- `warningShown` – flag per evitare avvisi ripetuti in console: vero finché la cella resta in allerta.
- `urbanizedFraction` – frazione della cella coperta da un settlement (0..1).

I layer previsti dal Game Design (`forestDensity`, `smallGameDensity`, `fishDensity`, `fertility`) non esistono ancora nella struttura della cella: vedi "Layer di densità" più sotto.

La griglia è memorizzata in un array 2D (`grid`), indicizzato con le coordinate tile `grid[cy][cx]`. Le chiavi stringa `"cx,cy"` sono usate da `main.js` per i testi dei lavoratori e i warning.

## Costanti derivate

Queste costanti sono definite all'avvio dello script e non cambiano durante la sessione. Per applicare modifiche a `hexCenterDistanceKm`, `pixelsPerKm`, `worldWidth` o `worldHeight` è necessario ricaricare la pagina.

- `HEX_RADIUS_PX = getHexRadiusPx()` (distanza vertice-centro)
- `HEX_WIDTH_PX = hexCenterDistanceKm * pixelsPerKm` (lato-a-lato, pari a `hexCenterDistanceKm`)
- `HEX_HEIGHT_PX = 2 * HEX_RADIUS_PX` (vertice-a-vertice)
- `HEX_VERTICAL_SPACING_PX = HEX_HEIGHT_PX * 0.75` (spaziatura tra righe per point-top)
- `GRID_COLS = Math.ceil(worldWidth / HEX_WIDTH_PX) + 1`
- `GRID_ROWS = Math.ceil(worldHeight / HEX_VERTICAL_SPACING_PX) + 1`

## Funzioni principali

### initHexBoard(scene)

Crea la griglia e la board esagonale rexBoard (`scene.rexBoard.add.hexagonGrid(...)` con `size: HEX_RADIUS_PX`, `staggeraxis: 'x'`, `staggerindex: 'odd'`) e la board (`scene.rexBoard.add.board(...)`). Assegna i riferimenti globali `hexGrid` e `hexBoard`. Deve essere chiamata una sola volta, in fase di `create()`.

### worldToCell(worldX, worldY)

Wrapper sopra `hexBoard.worldXYToTileXY`. Converte coordinate mondo (pixel) in coordinate tile esagonali. Restituisce un oggetto `{ cx, cy }` (colonna, riga).

### cellToWorld(cx, cy)

Wrapper sopra `hexBoard.tileXYToWorldXY`. Converte coordinate tile esagonali nel centro (in pixel) della cella. Restituisce un oggetto `{ x, y }`.

### getCell(cx, cy)

Restituisce l'oggetto cella alle coordinate date. Se la cella non esiste, la crea con valori di default (densità 0, nessun lavoratore, nessun flag). Le celle vengono create in modo lazy, ma all'avvio `createGrid()` popola tutte le celle della griglia.

### createGrid(scene)

Chiama `initHexBoard(scene)` e poi popola tutte le celle della griglia chiamando `getCell` per ogni coordinata. Viene chiamata una sola volta in fase di `create()` (dalla scena Phaser in `main.js`).

### initializeForageDensity()

Popola i valori iniziali di `forageDensity` creando alcune patch circolari con densità decrescente dal centro verso il bordo. Usa una funzione interna `setPatch(centerCX, centerCY, radiusCells, peakDensity)` che applica un falloff lineare; la distanza è misurata in pixel tra i centri degli esagoni (via `cellToWorld`). Le patch sono definite direttamente nel codice, con centro in coordinate cella. Le celle fuori dalle patch restano a densità 0. Alla fine imposta, per ogni cella, `forageDensityMax = forageDensity` (il tetto è la densità iniziale). Viene chiamata in fase di `create()`, dopo l'ancoraggio del settlement.

### getEntitiesInRadius(worldX, worldY, radius)

Restituisce le entità mobili entro un raggio da una posizione. Attualmente è uno stub che restituisce sempre un array vuoto e non è chiamata da nessuno script: sarà implementata quando ci saranno entità che occupano celle (branchi, pop locali con posizione).

### reduceCellDensity(cell, amount)

Riduce la densità di una singola cella senza decadimento radiale. Usata dalla raccolta di risorse (sia locale che dalle spedizioni).

- Prende in input un oggetto `cell` (ottenuto da `getCell`) e un `amount` positivo.
- Sottrae `amount` da `cell.forageDensity` e clampa il risultato tra 0 e 1.
- Non tocca altre celle.

Questa funzione è stata scelta al posto di `modifyDensity` per la raccolta puntuale: evita di consumare risorse di celle vicine in modo non voluto. La logica di riduzione puntuale garantisce che il cibo venga prelevato solo dove viene effettivamente raccolto.

### getCellRegenRate(cell)

Restituisce la velocità di recupero `r` della cella (frazione del tetto al giorno). Oggi restituisce il parametro globale `forageRegenRate`; è letta cella per cella perché in futuro terreno e clima la modificheranno.

### updateForageRegeneration(deltaSec)

Rigenerazione logistica verso il tetto, chiamata ogni frame da `update()` in `main.js` (dopo spedizioni e raccolta locale). Per ogni cella con tetto > 0, densità > 0 e `urbanizedFraction < 1` applica `D = min(T, D + r * D * (1 - D/T) * (deltaSec / dayLengthSeconds))`. Il tempo è in giorni di gioco tramite delta time (a velocità 0 non cambia nulla). Nessun cooldown né soglia minima: la densità può tendere a zero senza raggiungerlo. Agisce su tutte le celle, anche mentre vengono raccolte da lavoratori o spedizioni.

### Funzioni di calcolo per cella (sostenibilità e previsioni)

Funzioni pure su `cell` e `GameConfig`, separate dalla visualizzazione (così potranno essere sommate, nascoste o stimate in futuro). Con `w` lavoratori, `r` = velocità di recupero, `T` = tetto, `b = r / T`. Le funzioni che richiedono una cella produttiva restituiscono `null` (o 0 dove indicato) se la cella è tutta urbanizzata o ha tetto 0.

- `isCellProductive(cell)` – vero se tetto > 0 e `urbanizedFraction < 1`.
- `getCellGatherReductionPerDay(cell)` – `e`: riduzione relativa di densità al giorno per ogni lavoratore, scalata per l'area libera.
- `getCellNetRate(cell, workers)` – `a = r - e * w`.
- `getCellEquilibrium(cell, workers)` – densità di equilibrio `D*` (`T * a / r` se `a > 0`, altrimenti 0).
- `getCellExploitLimit(cell)` – limite di sfruttamento `r / e`, in lavoratori.
- `getCellEquilibriumYield(cell, workers)` – resa giornaliera all'equilibrio.
- `getCellDailyTrend(cell, workers)` – variazione netta della densità al giorno (`a*D - b*D²`, in unità di densità; 0 se non produttiva).
- `getCellExtraWorkerYield(cell)` – cibo al giorno guadagnato aggiungendo un lavoratore alla densità attuale (0 se non produttiva).
- `getCellDaysToDensity(cell, workers, level)` – previsione dei giorni per scendere alla densità `level` (`main.js` la chiama con il livello nero, cioè il pareggio locale). Restituisce `{ type, days, equilibrium }` con `type`: `'none'` (nessun lavoratore, cella non produttiva, livello non valido), `'below'` (già a o sotto il livello), `'stabilizes'` (l'equilibrio resta a o sopra il livello, quindi non lo raggiunge), `'days'` (giorni). Formula con logaritmo; per `|a|` quasi zero (costante interna `NET_RATE_EPSILON`) usa la forma `(1/b) * (1/level - 1/D)`.
- `getCellMaxSustainableYield(cell)` – resa sostenibile massima della cella, `T * r * (1 - urbanizedFraction) / (4 * densityReductionPerFood)`. `main.js` somma queste rese sulle celle del raggio locale per la capacità sostenibile.
- `getCellAlertLevel(cell)` – livello di allerta (0..4) confrontando la densità con `getAlertLevelDensities()`. Vale 0 senza lavoratori o per celle non produttive. Non controlla il raggio locale: lo fa `updateCellAlerts` in `main.js`.

### circleCircleOverlapArea(r1, r2, d)

Calcola l'area di sovrapposizione tra due cerchi di raggi `r1` e `r2` con distanza tra i centri `d`, usando la formula standard di intersezione cerchio-cerchio (con clamp degli argomenti di `acos` a [-1,1]).

### circleIntersectionFraction(rSettlement, rHex, d)

Restituisce la frazione di un esagono (trattato come cerchio equivalente di raggio `rHex`) coperta dal cerchio del settlement (raggio `rSettlement`), con distanza tra i centri `d`. Gestisce i quattro casi: esagono completamente coperto (1), nessuna sovrapposizione (0), settlement completamente interno (`area_settlement / area_hex`), sovrapposizione parziale (`overlap / area_hex`).

### updateUrbanizedFractions(population)

Ricalcola `urbanizedFraction` per ogni cella della griglia in base al cerchio del settlement. Riceve la popolazione come parametro (da cui deriva il raggio del settlement con `getSettlementRadiusKm`). Tratta ogni esagono come un cerchio equivalente di raggio `R_hex_eq = HEX_RADIUS_PX / pixelsPerKm * 1.05`. Viene chiamata da `main.js` solo quando cambia la popolazione del settlement.

### modifyDensity(worldX, worldY, layer, amount, impactRadius)

**Funzione attualmente commentata nel codice.** Modifica la densità del layer indicato nelle celle intorno alla posizione, con decadimento radiale lineare. È riservata a futuri effetti ad area (incendi, disboscamento diffuso, fertilizzanti). Non è usata dalla raccolta.

## Layer di densità

Implementato:

- **Vegetazione raccoglibile** (`forageDensity`) – bacche, erbe, radici. Ridotta dalla raccolta, si rigenera verso il tetto `forageDensityMax` (`updateForageRegeneration`).

Previsti dal Game Design, non presenti nel codice:

- **Foresta** (`forestDensity`) – densità di alberi.
- **Piccola fauna terrestre** (`smallGameDensity`).
- **Pesci** (`fishDensity`) – solo celle d'acqua.
- **Fertilità** (`fertility`) – per l'agricoltura.

## Parametri GameConfig usati

- `hexCenterDistanceKm`, `pixelsPerKm` – per calcolare le costanti geometriche dell'esagono (`HEX_RADIUS_PX`, `HEX_WIDTH_PX`, ecc.).
- `worldWidth`, `worldHeight` – per calcolare `GRID_COLS` e `GRID_ROWS`.
- `getHexRadiusPx()` (da `config.js`) – per `HEX_RADIUS_PX`.
- `pixelsPerKm` – anche per calcolare `R_hex_eq` e convertire le distanze in km in `updateUrbanizedFractions`.
- `getSettlementRadiusKm()` (da `config.js`) – per il raggio del settlement; usa indirettamente `settlementMinAreaKm2` e `settlementGrowthPerPerson`.

- `forageRegenRate` – velocità di recupero della rigenerazione (via `getCellRegenRate`).
- `dayLengthSeconds` – per convertire il delta time in giorni di gioco (rigenerazione, `getCellGatherReductionPerDay`).
- `baseGatherRate`, `densityReductionPerFood` – nelle formule di sostenibilità per cella (equilibrio, limite, resa, previsioni). La raccolta vera e propria è in `main.js` e `units.js`.
- `alertStepDensity`, `foodConsumptionPerPersonPerDay` – indirettamente, via `getAlertLevelDensities()`, per `getCellAlertLevel`.

## Stato globale modificato

- `grid`: array 2D di celle.
- `hexGrid`, `hexBoard`: riferimenti rexBoard, assegnati da `initHexBoard`.
- Costanti globali: `HEX_RADIUS_PX`, `HEX_WIDTH_PX`, `HEX_HEIGHT_PX`, `HEX_VERTICAL_SPACING_PX`, `GRID_COLS`, `GRID_ROWS`.
- Proprietà delle celle: `forageDensity` (anche da `units.js` e `main.js` tramite `reduceCellDensity`, e dalla rigenerazione `updateForageRegeneration`), `forageDensityMax` (da `initializeForageDensity`), `urbanizedFraction` (da `updateUrbanizedFractions`); `assignedWorkers`, `foodGatheredToday`, `gatheredDaily`, `alertLevel`, `warningShown` sono modificate da `main.js` e `debug.js`.

## Dipendenze in ingresso

- `index.html` – carica lo script dopo `config.js`.
- `js/units.js` – usa `getCell`, `worldToCell`, `cellToWorld`, `reduceCellDensity`, `HEX_VERTICAL_SPACING_PX`, `GRID_COLS`, `GRID_ROWS` per la raccolta e la ricerca celle delle spedizioni.
- `js/main.js` – usa `getCell`, `cellToWorld`, `worldToCell`, `reduceCellDensity`, `updateUrbanizedFractions`, `hexBoard`, `HEX_WIDTH_PX`, `HEX_HEIGHT_PX`, `GRID_COLS`, `GRID_ROWS` per il rendering, la raccolta locale e le previsioni. Chiama `createGrid(scene)`, `initializeForageDensity()`, `updateUrbanizedFractions()` e `updateForageRegeneration()`; per allerte e pannelli usa `getCellAlertLevel`, `isCellProductive` e le funzioni di calcolo per cella (`getCellEquilibrium`, `getCellDaysToDensity`, `getCellMaxSustainableYield`, ecc.).
- `js/debug.js` – usa `getCell` per l'assegnazione e rimozione dei lavoratori locali.

## Dipendenze in uscita

- `js/config.js` – per `GameConfig` (geometria, mondo e parametri di raccolta/rigenerazione), `getHexRadiusPx()` (usata all'avvio per `HEX_RADIUS_PX`), `getSettlementRadiusKm()` (in `updateUrbanizedFractions`) e `getAlertLevelDensities()` (in `getCellAlertLevel`).
- Plugin rexBoard (caricato da `main.js` nella `preload()`) – per la costruzione di griglia/board e le conversioni di coordinate.
- `Math` nativo.

Nota: `updateUrbanizedFractions` legge la posizione del settlement dalla globale `settlement.x`/`settlement.y` (dato definito in `units.js`), senza chiamare funzioni di `units.js` (la popolazione è passata come parametro), per evitare una dipendenza circolare.

## Note per modifiche

- La creazione delle celle è lazy, ma `createGrid()` le popola tutte all'avvio, quindi la lazy serve solo come sicurezza.
- I valori di densità sono float tra 0 e 1. La funzione `reduceCellDensity` garantisce che non scendano mai sotto 0 né superino 1; la rigenerazione non supera mai il tetto della cella.
- Le funzioni di calcolo per cella non dipendono da `units.js` (evita dipendenze circolari): ciò che richiede il raggio locale (per esempio la capacità sostenibile) si somma in `main.js`.
- La ricerca di celle con densità avviene tramite iterazione sulle coordinate della griglia e test di distanza con `Phaser.Math.Distance.Between`. Il loop può iterare su un rettangolo di celle, ma ogni cella deve essere testata con la distanza circolare dal centro.
- Se si modificano le dimensioni della griglia (`hexCenterDistanceKm`, `pixelsPerKm`, `worldWidth`, `worldHeight`), è necessario ricaricare la pagina.
- Se si aggiungono nuovi layer di densità (es. `forestDensity`), aggiornare la struttura cella in `getCell()` e le funzioni di rendering in `main.js`.
- Se una modifica cambia la firma di una funzione pubblica (`getCell`, `worldToCell`, `cellToWorld`, `reduceCellDensity`, `createGrid`, `initHexBoard`, `initializeForageDensity`), aggiornare i documenti Technical degli script che le usano (`03_Units.md`, `04_Main.md`, `05_Debug.md`).