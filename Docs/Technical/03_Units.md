# js/units.js

## Scopo

Definisce le entità principali del gioco: il campo (`settlement`), i Pop (gruppi di lavoratori) e le spedizioni (`Expedition`). Contiene anche l'alias globale `expeditions` che punta all'array delle spedizioni attive del campo.

## Struttura dati

### settlement

L'accampamento è il punto di riferimento della tribù. È un oggetto globale definito in questo file.

Proprietà:

- `x`, `y` – posizione in pixel sulla mappa. Inizializzati da `GameConfig.settlementX` e `GameConfig.settlementY`.
- `foodStock` – scorte globali di cibo. Inizializzato da `GameConfig.startingFoodStock`.
- `unassignedPopulation` – numero di individui non ancora assegnati a nessun Pop. Inizializzato da `GameConfig.startingUnassignedPopulation`.
- `pops` – array di oggetti Pop presenti al campo. All'inizio è vuoto.
- `expeditions` – array di spedizioni attive. Alias globale: `expeditions`.
- `localGatherers` – numero totale di lavoratori assegnati a celle locali (somma di `assignedWorkers` di tutte le celle). Aggiornato da `debug.js`; i pannelli di `main.js` usano invece `pop.localWorkers`.
- `foodGatheredToday` – cibo raccolto localmente oggi (accumulato durante il giorno).
- `foodConsumedToday` – dichiarato ma non usato da nessuno script.
- `gatheredDaily` – cibo raccolto localmente nel giorno precedente (aggiornato a fine giornata).
- `consumedDaily` – cibo consumato dalla popolazione nel giorno precedente (aggiornato a fine giornata).
- `cell` – cella della griglia occupata dal settlement (`{ cx, cy }`). Inizialmente `null`, valorizzata in `create()` (in `main.js`). È solo informativa: il calcolo di `urbanizedFraction` usa `settlement.x`/`settlement.y` come centro, non `settlement.cell`.

### Pop

Un Pop rappresenta un insieme di individui con le stesse caratteristiche (occupazione, cultura, religione, status, etnia). Nel prototipo attuale esiste solo il Pop `gatherer`.

Proprietà:

- `type` – tipo di Pop (es. `gatherer`).
- `totalWorkers` – numero totale di individui appartenenti a questo Pop.
- `availableWorkers` – gatherer liberi, prelevabili per nuove spedizioni. Nota: l'assegnazione locale (`debug.js`) non li usa, preleva solo dalla popolazione non assegnata.
- `assignedWorkers` – lavoratori appartenenti a spedizioni, comprese quelle a riposo al campo.
- `localWorkers` – lavoratori assegnati a celle locali di raccolta attorno al campo.

Metodi:

- `addWorkers(count)` – incrementa `totalWorkers` e `availableWorkers` di `count`. Usato quando si converte popolazione non assegnata in gatherer.
- `takeWorkers(count)` – preleva fino a `count` lavoratori da `availableWorkers`, li sposta in `assignedWorkers` e restituisce il numero effettivamente prelevato. Se `availableWorkers` è minore di `count`, preleva solo quelli disponibili.
- `returnWorkers(count)` – sposta `count` lavoratori da `assignedWorkers` a `availableWorkers`. Usato solo quando una spedizione viene sciolta (tasto C).

### Expedition

Una spedizione è un'entità mobile sulla mappa, creata prelevando `n` lavoratori da un Pop (o dalla popolazione non assegnata, creando il Pop al volo).

Proprietà:

- `id` – identificativo univoco (formato `exp_<timestamp>`).
- `popType` – tipo di Pop da cui proviene (es. `gatherer`).
- `workerCount` – numero di individui in questa spedizione.
- `x`, `y` – posizione corrente in pixel.
- `targetX`, `targetY` – destinazione corrente.
- `speed` – velocità in pixel al secondo, calcolata dinamicamente con `getExpeditionSpeed()`.
- `state` – stato attuale (vedi sotto).
- `maxCapacity` – capacità massima di carico, calcolata come `workerCount * GameConfig.maxCapacityPerWorker`.
- `inventory` – oggetto con `provisions` (provviste rimanenti) e `food` (cibo raccolto).
- `areaCenter` – `{ x, y }` centro dell'area di raccolta assegnata (pixel). Il raggio non è salvato nella spedizione: si ricava con `getAreaRadiusKm()`.
- `settlementRef` – riferimento all'oggetto `settlement`.
- `cooldownRemaining` – secondi di riposo rimanenti.
- `lastCellEvaluation` – tempo trascorso dall'ultima valutazione di cambio cella.
- `isForced` – se `true`, la spedizione ignora l'esaurimento delle provviste per il ritorno.
- `useAssignedArea` – se `true`, la spedizione raccoglie solo all'interno dell'area assegnata; se `false`, vaga liberamente.
- `toBeDisbanded` – se `true`, la spedizione verrà sciolta all'arrivo al campo.
- `tripStartGameTime` – tempo di gioco all'inizio del viaggio, usato per calcolare la durata e quindi il riposo.

Stati:

- `travellingToArea` – in viaggio verso l'area di raccolta (alla creazione verso il punto cliccato, alla ripartenza verso la cella migliore trovata).
- `movingToCell` – in movimento verso una cella specifica.
- `gathering` – sta raccogliendo dalla cella corrente.
- `returningToSettlement` – sta tornando al campo.
- `resting` – a riposo al campo prima di ripartire.

Il gestore del tasto C in `main.js` controlla anche uno stato `idle`, che però non viene mai assegnato.

## Funzioni e metodi principali

### getSettlementPopulation()

Restituisce la popolazione totale del settlement: `settlement.unassignedPopulation + somma(pop.totalWorkers)` per tutti i Pop. Include lavoratori locali e in spedizione.

### getEffectiveLocalGatherRadiusKm()

Restituisce il raggio locale effettivo in km: `getSettlementRadiusKm(getSettlementPopulation()) + getLocalGatherRadiusKm()`. Il raggio parte dal bordo del settlement (`hoursWalkingRadius` ore di cammino). Ricalcolato a ogni uso.

### isInsideLocalRadius(x, y)

Restituisce `true` se il punto del mondo `(x, y)` (pixel) è dentro il raggio locale effettivo: distanza dal settlement convertita in km con `getDistanceKm` e confrontata con `getEffectiveLocalGatherRadiusKm()` (test circolare). Usata da `Expedition` e da `main.js` per ogni test "dentro il raggio locale".

### Pop.addWorkers(count)

Incrementa `totalWorkers` e `availableWorkers` di `count`. Usato quando si converte popolazione non assegnata in gatherer. Non restituisce nulla.

### Pop.takeWorkers(count)

Preleva fino a `count` lavoratori da `availableWorkers`, li sposta in `assignedWorkers` e restituisce il numero effettivamente prelevato. Se `availableWorkers` è minore di `count`, preleva solo quelli disponibili. Restituisce un intero.

### Pop.returnWorkers(count)

Sposta `count` lavoratori da `assignedWorkers` a `availableWorkers`. Usato solo allo scioglimento di una spedizione (tasto C): al rientro normale i lavoratori restano nella spedizione. Non restituisce nulla.

### Expedition.cellScore(cx, cy)

Calcola il punteggio di una cella in base a densità e distanza dalla posizione corrente della spedizione. Formula: `density * cellScoreDensityWeight - distanceKm * cellScoreDistanceWeight`, dove `distanceKm = getDistanceKm(distanza in pixel dalla posizione corrente al centro della cella)`. Restituisce `-Infinity` se la densità è 0, se la cella è totalmente urbanizzata (`urbanizedFraction >= 1`) o se il suo centro è dentro il raggio locale effettivo. Usato per il punteggio della cella corrente nella valutazione periodica.

### Expedition.getAreaRadiusKm()

Restituisce il raggio dell'area della spedizione in km (`getExpeditionAreaRadiusKm()`), ricalcolato a ogni uso.

### Expedition.getSearchCircle()

Restituisce il cerchio di ricerca `{ x, y, radiusKm }` (centro in pixel, raggio in km) in base alla modalità:

- area assegnata (`useAssignedArea = true`): centro `areaCenter`, raggio della spedizione, fisso;
- automatica in raccolta o in movimento: centro nella posizione della spedizione, raggio della spedizione (il cerchio si sposta con lei);
- automatica alla partenza dal settlement (stato `resting`): centro nel settlement, raggio = raggio locale effettivo + raggio della spedizione.

Usata anche da `main.js` (`drawPops`) per disegnare l'area.

### Expedition.findBestCell(centerX, centerY, radiusKm, fromX, fromY)

Cerca la cella con il punteggio migliore dentro il cerchio `(centerX, centerY, radiusKm)`, con la distanza del punteggio misurata da `(fromX, fromY)`. Il ciclo scorre un riquadro di celle solo come ottimizzazione; ogni cella è decisa dal test circolare in km. Una cella è candidata se: centro dentro il cerchio, centro fuori dal raggio locale effettivo (`isInsideLocalRadius`), densità maggiore di 0, `urbanizedFraction < 1`. Restituisce `{ cx, cy, score }`; se non c'è nessun candidato `cx = -1`. Sostituisce `findBetterCell` e `findBestCellInArea` (chiude B4).

### Expedition.findTargetCell()

Scorciatoia: `findBestCell` sul cerchio di `getSearchCircle()`, con punteggio misurato dalla posizione della spedizione. È l'unico punto di ricerca usato da `update()` (partenza dal riposo, valutazione periodica, cella esaurita).

### Expedition.update(delta)

Gestisce il comportamento della spedizione in base allo stato corrente. Consuma provviste, si muove, raccoglie, rientra, riposa e riparte. È il cuore della logica delle spedizioni.

- **Movimento**: la spedizione è arrivata quando la distanza residua dal bersaglio è minore o uguale al passo del frame (`speed * delta`): non ci sono tolleranze in pixel.
- **Celle locali**: se la cella dove si trova (o dove arriva) ha il centro dentro il raggio locale effettivo, per la raccolta conta come esaurita (densità 0): la spedizione cerca subito un'altra cella con `findTargetCell()` oppure rientra.
- **Riposo**: al termine del riposo cerca la cella migliore (`findTargetCell()`: nell'area assegnata o, in automatica, attorno al settlement con raggio maggiorato del raggio locale), preleva dalle scorte del settlement le provviste per andata e ritorno (`min(fabbisogno, scorte, capacità)`) e riparte con gli stessi lavoratori. Se non trova celle valide, riprova dopo `dayLengthSeconds * restMultiplier`.
- **Viaggio** (andata, cambio cella, ritorno): consuma solo le provviste, mai il cibo trasportato. Se le provviste finiscono durante l'andata o un cambio cella, la spedizione non forzata rientra. Se finiscono durante il ritorno, il viaggio prosegue senza ulteriori consumi.
- **Rientro**: arrivata al campo deposita il cibo nelle scorte, azzera le provviste e passa a `resting` con durata `getRestDuration(durata del viaggio)`. I lavoratori restano nella spedizione; tornano al Pop solo se la spedizione era marcata `toBeDisbanded` (tasto C), nel qual caso viene rimossa dall'elenco.
- **Provviste a zero**: se le scorte del settlement sono a 0, una spedizione non forzata parte senza provviste e rientra subito, ripetendo il ciclo a ogni riposo.

Durante la raccolta il consumo usa prima le provviste e, quando queste sono esaurite, il cibo raccolto. La spedizione rientra se una di queste condizioni è vera: (a) inventario pieno (`provisions + food >= maxCapacity`); (b) riserve insufficienti per il viaggio di ritorno (`provisions + food <= sogliaRitorno`, dove `sogliaRitorno = workerCount * travelConsumptionPerSec * (distanza attuale dal settlement / getExpeditionSpeed())`, senza margine di sicurezza); (c) tasso netto non conveniente (`baseGatherRate * density <= getGatheringConsumptionPerSec()`, ricalcolato ogni tick). Se la cella corrente è totalmente urbanizzata (`urbanizedFraction >= 1`) la spedizione non raccoglie e cerca un'altra cella (o rientra); la riduzione della densità è scalata per l'area libera: `densityReduction = gatherRate * densityReductionPerFood / (1 - urbanizedFraction)`.

Il comportamento progettato per ciascuno stato è descritto nel documento di Game Design `Docs/GameDesign/04_Spedizioni.md`. Dove il codice si comporta diversamente, il documento di Game Design lo segnala.

## Dipendenze in ingresso

- `index.html` – carica lo script dopo `world.js`.
- `js/main.js` – crea le spedizioni (click destro su mappa), le richiama (R), le scioglie (C), cambia modalità (F, A), le disegna e chiama `exp.update(delta)` ogni frame. Usa `settlement`, `getSettlementPopulation`, `getEffectiveLocalGatherRadiusKm`, `isInsideLocalRadius`, `Expedition.getSearchCircle`. Il costruttore di `Expedition` è `(id, popType, workerCount, startX, startY, areaX, areaY, settlementRef)`: il raggio non si passa più.
- `js/debug.js` – modifica Pop e settlement tramite l'assegnazione e la rimozione di lavoratori locali.
- `js/world.js` – legge `settlement.x`/`settlement.y` in `updateUrbanizedFractions`.

## Dipendenze in uscita

- `js/config.js` – per `GameConfig` (tutti i parametri usati dalle spedizioni), `gameTimeSec`, `getExpeditionSpeed()`, `getProvisionsNeeded()`, `getDistanceKm()`, `getRestDuration()`, `getTravelConsumptionPerSec()`, `getGatheringConsumptionPerSec()`, `getSettlementRadiusKm()`, `getLocalGatherRadiusKm()` (per `getEffectiveLocalGatherRadiusKm()`), `getExpeditionAreaRadiusKm()`.
- `js/world.js` – per `getCell`, `worldToCell`, `cellToWorld`, `reduceCellDensity`, `HEX_VERTICAL_SPACING_PX`, `GRID_COLS`, `GRID_ROWS`.
- `Phaser.Math.Distance.Between` – per il calcolo delle distanze.

## Parametri GameConfig usati

- `settlementX`, `settlementY` – posizione iniziale del campo.
- `startingFoodStock` – cibo iniziale.
- `startingUnassignedPopulation` – popolazione non assegnata iniziale.
- `maxCapacityPerWorker` – capacità per lavoratore.
- `areaRadiusHours` – raggio dell'area di raccolta, in ore di cammino (indirettamente, via `getExpeditionAreaRadiusKm`).
- `cellAbandonThreshold` – soglia di densità per abbandonare una cella.
- `cellSwitchScoreThreshold` – soglia di cambio cella.
- `cellScoreDensityWeight`, `cellScoreDistanceWeight` – pesi del punteggio cella (`cellScoreDistanceWeight` è in punti/km).
- `cellEvaluationInterval` – intervallo di valutazione cambio cella.
- `baseGatherRate`, `densityReductionPerFood` – per la raccolta.
- `dayLengthSeconds`, `restMultiplier` – direttamente, per l'attesa quando una spedizione a riposo non trova celle valide.

Indirettamente, tramite le funzioni di `config.js`: `dayLengthSeconds`, `walkingSpeedKmh`, `pixelsPerKm`, `hexCenterDistanceKm`, `travelConsumptionMultiplier`, `gatheringConsumptionMultiplier`, `safetyMultiplier`, `restMultiplier`, `settlementGrowthPerPerson`, `settlementMinAreaKm2`, `hoursWalkingRadius` (via `getSettlementRadiusKm` e `getLocalGatherRadiusKm`), `areaRadiusHours` (via `getExpeditionAreaRadiusKm`).

## Stato globale modificato

- `settlement` (oggetto globale) e tutte le sue proprietà.
- `expeditions` (alias di `settlement.expeditions`).
- Le celle della griglia (tramite `reduceCellDensity`).

## Note per modifiche

- Il Pop `gatherer` viene creato la prima volta che serve (assegnazione locale o creazione spedizione) e poi riutilizzato. Non ci sono più Pop con lo stesso `type`.
- Quando un lavoratore viene assegnato a una cella locale, incrementa `localWorkers` e `totalWorkers` del Pop e decrementa `unassignedPopulation`. Viene sempre preso dalla popolazione non assegnata.
- Togliendo un lavoratore da una cella locale (pulsante `-` in `debug.js`) il gatherer torna popolazione non assegnata. I gatherer delle spedizioni sciolte restano invece nel Pop come `availableWorkers`.
- La riduzione della densità durante la raccolta avviene **solo** sulla cella esatta tramite `reduceCellDensity`.
- Le celle sfruttate dalle spedizioni si rigenerano come tutte le altre: `updateForageRegeneration` (`world.js`, chiamata da `main.js`) agisce su tutta la griglia, anche durante la raccolta. `units.js` legge `forageDensity` ma non scrive il tetto (`forageDensityMax`).
- Condizione di ritorno 3 (raccolta non conveniente): la densità di pareggio è `getGatheringConsumptionPerSec() / baseGatherRate` (riferimento anche in `getExpeditionBreakEvenDensity()` in `config.js`). Il confronto resta calcolato in `units.js`; cambiando i parametri di raccolta o di consumo in `config.js` cambia il pareggio senza toccare il codice.
- Le allerte di cella (`alertLevel`) riguardano solo i lavoratori locali: le celle sfruttate dalle spedizioni non ricevono allerte.
- Se si modifica la firma di un metodo pubblico di `Pop` o `Expedition`, aggiornare i documenti Technical degli script che li usano (`04_Main.md`, `05_Debug.md`).
- Se si aggiunge una nuova proprietà a `Expedition` o `Pop`, aggiornare le sezioni "Stato globale modificato" e "Parametri GameConfig usati" dei documenti Technical collegati.
- I bug aperti sono elencati in `Docs/STATO.md`.