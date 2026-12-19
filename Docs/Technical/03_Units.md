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
- `consumedDaily` – cibo mangiato dalla razione nel giorno precedente, solo da chi era al settlement (aggiornato a fine giornata da `main.js`).
- `starvationAccumulator` – morti frazionarie al settlement riportate al giorno dopo; torna a 0 nei giorni senza fame.
- `growthAccumulator` – nascite frazionarie riportate al giorno dopo; torna a 0 quando la scorta non basta per crescere.
- `unfedToday` – persone rimaste senza razione all'ultimo controllo giornaliero (0 se la fame è spenta); serve alla scritta "Famine: N unfed".
- `starvedToday` – morti di fame nel giorno in corso (settlement e spedizioni); a fine giornata passa in `starvedDaily` e si azzera.
- `starvedDaily`, `bornDaily` – morti e nati dell'ultimo giorno concluso (riga "Yesterday").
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
- `isForced` – se `true`, la spedizione ignora l'esaurimento delle riserve per il ritorno e parte anche senza il minimo di provviste.
- `starvationAccumulator` – morti frazionarie della spedizione fuori senza riserve; torna a 0 quando ha di nuovo riserve o è al settlement.
- `waitingForProvisions` – sottostato di `resting`: la spedizione non parte perché le provviste disponibili non coprono andata e ritorno verso nessuna cella valida (o verso `pendingTarget`). A schermo "waiting for provisions".
- `pendingTarget` – `{ x, y }` scelto con il clic destro mentre la spedizione è a riposo (o in attesa), oppure `null`. Alla fine del riposo la spedizione parte verso quel punto; alla partenza torna `null`.
- `useAssignedArea` – se `true`, la spedizione raccoglie solo all'interno dell'area assegnata; se `false`, vaga liberamente.
- `toBeDisbanded` – se `true`, la spedizione verrà sciolta all'arrivo al campo.
- `tripStartGameTime` – tempo di gioco all'inizio del viaggio, usato per calcolare la durata e quindi il riposo.

Stati:

- `travellingToArea` – in viaggio verso l'area di raccolta (alla creazione verso il punto cliccato, alla ripartenza verso la cella migliore trovata).
- `movingToCell` – in movimento verso una cella specifica.
- `gathering` – sta raccogliendo dalla cella corrente.
- `returningToSettlement` – sta tornando al campo.
- `resting` – a riposo al campo prima di ripartire; comprende l'attesa di provviste (`waitingForProvisions`).

Il gestore del tasto C in `main.js` controlla anche uno stato `idle`, che però non viene mai assegnato.

Una spedizione è "fuori" (`isAway()`) in ogni stato diverso da `resting`: fuori mangia le proprie riserve, a riposo mangia dalla razione del settlement.

## Funzioni e metodi principali

### getSettlementPopulation()

Restituisce la popolazione totale del settlement: `settlement.unassignedPopulation + somma(pop.totalWorkers)` per tutti i Pop. Include lavoratori locali e in spedizione. È la popolazione dei giorni di scorta, della crescita e del game over.

### getSettlementPresentPopulation()

Restituisce chi mangia dalla razione del settlement: non assegnati + gatherer disponibili (`pop.availableWorkers`) + lavoratori locali (`pop.localWorkers`) + membri delle spedizioni in `resting` (anche in attesa). Le spedizioni fuori non contano (chiude B11). Usata dal ciclo giornaliero di `main.js`.

### getReserveDays()

Restituisce i giorni di scorta: `foodStock / (getSettlementPopulation() * foodConsumptionPerPersonPerDay)`, oppure `null` se la popolazione è 0. Usata da `main.js` per crescita e UI.

### notifyPlayer(text)

Messaggio al giocatore: `console.warn` più il messaggio temporaneo `showTempMessage` di `main.js` (se definito). Usata per i messaggi delle spedizioni (fame, morte, attesa).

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

### Expedition.getNetYieldPerDay(density)

Resa netta per lavoratore al giorno raccogliendo alla densità data: `baseGatherRate * density * dayLengthSeconds - gatheringConsumptionMultiplier * foodConsumptionPerPersonPerDay`. È positiva solo sopra il pareggio delle spedizioni. È anche il punteggio della cella in cui la spedizione raccoglie (cammino e ritorno extra nulli).

### Expedition.scoreCell(cx, cy, fromX, fromY)

Punteggio economico della cella (chiude B7 e B10): cibo netto per lavoratore al giorno atteso spostandosi da `(fromX, fromY)` alla cella, sull'orizzonte `H = getCellScoreHorizonDays()`. Tempi in giorni di gioco:

- `walk = distanzaKm(da → centro cella) / (walkingSpeedKmh * 24)`;
- `extraReturn = (distanzaKm(centro cella → settlement) - distanzaKm(da → settlement)) / (walkingSpeedKmh * 24)` (negativo se la cella è più vicina a casa);
- `travelCost = travelConsumptionMultiplier * foodConsumptionPerPersonPerDay`;
- `score = [net * (H - walk) - travelCost * walk - travelCost * extraReturn] / H`, con `net = getNetYieldPerDay(densità)`.

Non controlla la validità della cella: lo fa `findBestCell`. Le distanze sono in km, quindi il risultato non cambia con `pixelsPerKm`.

### Expedition.consumeReserves(amount)

Consuma `amount` dalle riserve: prima le provviste, poi il cibo trasportato. Usato in viaggio (andata, cambio cella e ritorno: chiude B1) e in raccolta.

### Expedition.getReturnCost()

Costo puro del ritorno dalla posizione attuale: `workerCount * getTravelConsumptionPerSec() * (distanza dal settlement in pixel / getExpeditionSpeed())`. È la soglia della condizione di ritorno 2 e del rientro anticipato in viaggio.

### Expedition.removeMembers(n)

Toglie fino a `n` membri (morti di fame) e restituisce quanti ne ha tolti. Aggiorna `pop.totalWorkers` e `pop.assignedWorkers`, ricalcola `maxCapacity` e scarta ciò che supera la nuova capacità (prima il cibo, poi le provviste). A 0 membri la spedizione si toglie da `settlement.expeditions` con il suo contenuto. Usato da `applyStarvation` e dalla fame al settlement (`removeStarvedAtSettlement` in `main.js`).

### Expedition.applyStarvation(delta)

Fame in spedizione. Se la fame è attiva, la spedizione è fuori e provviste e cibo sono a 0: `starvationAccumulator += workerCount * starvationDeathRate * delta / dayLengthSeconds`; ogni unità intera toglie un membro (`removeMembers`), conta in `settlement.starvedToday` e mostra "Expedition X lost N worker(s) to starvation" oppure, a 0 membri, "Expedition X perished". Negli altri casi azzera l'accumulatore. Restituisce `true` se la spedizione è morta (il chiamante deve interrompere l'aggiornamento).

### Expedition.isAway(), Expedition.isStarving()

`isAway()`: stato diverso da `resting`. `isStarving()`: fuori con provviste e cibo a 0 (etichetta "[STARVING]" nel pannello).

### Expedition.getAreaRadiusKm()

Restituisce il raggio dell'area della spedizione in km (`getExpeditionAreaRadiusKm()`), ricalcolato a ogni uso.

### Expedition.getSearchCircle()

Restituisce il cerchio di ricerca `{ x, y, radiusKm }` (centro in pixel, raggio in km) in base alla modalità:

- area assegnata (`useAssignedArea = true`): centro `areaCenter`, raggio della spedizione, fisso;
- automatica in raccolta o in movimento: centro nella posizione della spedizione, raggio della spedizione (il cerchio si sposta con lei);
- automatica alla partenza dal settlement (stato `resting`): centro nel settlement, raggio = raggio locale effettivo + raggio della spedizione.

Usata anche da `main.js` (`drawPops`) per disegnare l'area.

### Expedition.findBestCell(centerX, centerY, radiusKm, fromX, fromY, maxProvisions)

Cerca la cella con il punteggio migliore (`scoreCell` da `(fromX, fromY)`) dentro il cerchio `(centerX, centerY, radiusKm)`. Il ciclo scorre un riquadro di celle solo come ottimizzazione; ogni cella è decisa dal test circolare in km. Una cella è candidata se: centro dentro il cerchio, centro fuori dal raggio locale effettivo (`isInsideLocalRadius`), densità maggiore del pareggio delle spedizioni (`getExpeditionBreakEvenDensity()`), `urbanizedFraction < 1` e punteggio maggiore di 0. Con `maxProvisions` (facoltativo, di default nessun limite) è candidata solo se il minimo di partenza verso la cella, calcolato sulla distanza dal settlement (`getMinDepartureProvisions`), è minore di `maxProvisions`. Restituisce `{ cx, cy, score }`; se non c'è nessun candidato `cx = -1`.

### Expedition.findTargetCell(maxProvisions)

Scorciatoia: `findBestCell` sul cerchio di `getSearchCircle()`, con punteggio misurato dalla posizione della spedizione e limite di provviste facoltativo. È l'unico punto di ricerca usato dalla spedizione (ripartenza, valutazione periodica, cella da lasciare).

### Expedition.tryDepart()

Fine del riposo (o nuovo tentativo dall'attesa). Provviste disponibili = `min(foodStock, maxCapacity)`.

- Destinazione: `pendingTarget` se c'è; altrimenti la cella migliore (`findTargetCell()`). Se non c'è nessuna cella valida riprova dopo `dayLengthSeconds * restMultiplier`, senza messaggio.
- Non forzata, senza `pendingTarget`: cerca anche la cella migliore coperta dalle provviste (`findTargetCell(disponibili)`). Se non ce n'è nessuna entra in attesa; se è diversa dalla migliore ripiega su di lei con un messaggio solo in console.
- Prende `min(getProvisionsNeeded, foodStock, maxCapacity)`; se non è forzata e le provviste prese non superano `getMinDepartureProvisions` verso la destinazione, entra in attesa.
- Partenza: scala le scorte, imposta destinazione e `tripStartGameTime`, azzera `waitingForProvisions` e `pendingTarget`, passa a `travellingToArea`. Le forzate partono sempre, anche con 0 provviste.

Più spedizioni che ripartono nello stesso aggiornamento prendono le provviste in sequenza dalla stessa scorta.

### Expedition.enterWaitingForProvisions()

Attesa di provviste: la spedizione resta `resting`, `waitingForProvisions` diventa vero (con il messaggio "Expedition X waiting: not enough provisions" solo all'entrata) e il nuovo tentativo è dopo `dayLengthSeconds * restMultiplier`.

### Expedition.moveToBestCellOrReturn()

Lascia la cella corrente: va sulla cella migliore (`findTargetCell()`) se c'è, altrimenti rientra al settlement.

### Expedition.update(delta)

Gestisce il comportamento della spedizione in base allo stato corrente. Consuma provviste, si muove, raccoglie, rientra, riposa e riparte. È il cuore della logica delle spedizioni.

- **Movimento**: la spedizione è arrivata quando la distanza residua dal bersaglio è minore o uguale al passo del frame (`speed * delta`): non ci sono tolleranze in pixel.
- **Celle locali**: se la cella dove si trova (o dove arriva) ha il centro dentro il raggio locale effettivo, per la raccolta conta come esaurita (densità 0): la spedizione cerca subito un'altra cella con `findTargetCell()` oppure rientra.
- **Riposo**: al termine del riposo chiama `tryDepart()` (destinazione, provviste, minimo di partenza, ripiego, attesa). La ricerca avviene nell'area assegnata o, in automatica, attorno al settlement con raggio maggiorato del raggio locale. La squadra riparte sempre con gli stessi lavoratori (squadre fisse, B3).
- **Viaggio** (andata, cambio cella, ritorno): consuma prima le provviste e poi il cibo trasportato (`consumeReserves`), anche al ritorno (chiude B1). In andata e nel cambio cella una spedizione non forzata rientra quando provviste + cibo ≤ `getReturnCost()`.
- **Fame**: in viaggio e in raccolta, dopo il consumo, `applyStarvation(delta)`; se la spedizione muore l'aggiornamento si interrompe (si è già tolta dall'elenco).
- **Rientro**: arrivata al campo deposita il cibo nelle scorte, azzera le provviste e `waitingForProvisions`, e passa a `resting` con durata `getRestDuration(durata del viaggio)`. I lavoratori restano nella spedizione; tornano al Pop solo se la spedizione era marcata `toBeDisbanded` (tasto C), nel qual caso viene rimossa dall'elenco.

Durante la raccolta il consumo usa prima le provviste e, quando queste sono esaurite, il cibo raccolto. Poi, in ordine:

- (a) inventario pieno (`provisions + food >= maxCapacity`): rientro;
- (b) riserve insufficienti per il ritorno (`provisions + food <= getReturnCost()`, senza margine), solo se non forzata: rientro;
- (c) cella corrente da lasciare (densità a o sotto il pareggio delle spedizioni, esaurita, totalmente urbanizzata o diventata locale; ricalcolato ogni tick): `moveToBestCellOrReturn()`, cioè prima un'altra cella valida e solo se non c'è il rientro;
- valutazione periodica (ogni `cellEvaluationInterval`): si sposta sulla cella migliore se è diversa dalla corrente e il suo punteggio supera `getNetYieldPerDay(densità corrente) * cellSwitchScoreThreshold`;
- raccolta dalla cella esatta, con la riduzione della densità scalata per l'area libera: `densityReduction = gatherRate * densityReductionPerFood / (1 - urbanizedFraction)`.

Il comportamento progettato per ciascuno stato è descritto nel documento di Game Design `Docs/GameDesign/04_Spedizioni.md`. Dove il codice si comporta diversamente, il documento di Game Design lo segnala.

## Dipendenze in ingresso

- `index.html` – carica lo script dopo `world.js`.
- `js/main.js` – crea le spedizioni (click destro su mappa), imposta `pendingTarget` o la nuova area (clic destro su una spedizione), le richiama (R), le scioglie (C), cambia modalità (F, A), le disegna e chiama `exp.update(delta)` ogni frame (su una copia dell'elenco). Usa `settlement`, `getSettlementPopulation`, `getSettlementPresentPopulation`, `getReserveDays`, `getEffectiveLocalGatherRadiusKm`, `isInsideLocalRadius`, `Expedition.getSearchCircle`, `Expedition.removeMembers`, `Expedition.isAway`, `Expedition.isStarving`, `waitingForProvisions`. Il costruttore di `Expedition` è `(id, popType, workerCount, startX, startY, areaX, areaY, settlementRef)`: il raggio non si passa più.
- `js/debug.js` – modifica Pop e settlement tramite l'assegnazione e la rimozione di lavoratori locali.
- `js/world.js` – legge `settlement.x`/`settlement.y` in `updateUrbanizedFractions`.

## Dipendenze in uscita

- `js/config.js` – per `GameConfig` (tutti i parametri usati dalle spedizioni), `gameTimeSec`, `getExpeditionSpeed()`, `getProvisionsNeeded()`, `getMinDepartureProvisions()`, `getDistanceKm()`, `getRestDuration()`, `getTravelConsumptionPerSec()`, `getGatheringConsumptionPerSec()`, `getExpeditionBreakEvenDensity()`, `getCellScoreHorizonDays()`, `getSettlementRadiusKm()`, `getLocalGatherRadiusKm()` (per `getEffectiveLocalGatherRadiusKm()`), `getExpeditionAreaRadiusKm()`.
- `js/main.js` – `showTempMessage` (tramite `notifyPlayer`, solo se definita), per i messaggi di fame, morte e attesa delle spedizioni. È l'unica chiamata da `units.js` a `main.js`.
- `js/world.js` – per `getCell`, `worldToCell`, `cellToWorld`, `reduceCellDensity`, `HEX_VERTICAL_SPACING_PX`, `GRID_COLS`, `GRID_ROWS`.
- `Phaser.Math.Distance.Between` – per il calcolo delle distanze.

## Parametri GameConfig usati

- `settlementX`, `settlementY` – posizione iniziale del campo.
- `startingFoodStock` – cibo iniziale.
- `startingUnassignedPopulation` – popolazione non assegnata iniziale.
- `maxCapacityPerWorker` – capacità per lavoratore.
- `areaRadiusHours` – raggio dell'area di raccolta, in ore di cammino (indirettamente, via `getExpeditionAreaRadiusKm`).
- `cellSwitchScoreThreshold` – soglia di cambio cella.
- `cellScoreHorizonHours` – orizzonte del punteggio (via `getCellScoreHorizonDays`).
- `cellEvaluationInterval` – intervallo di valutazione cambio cella.
- `baseGatherRate`, `densityReductionPerFood` – per la raccolta; `baseGatherRate` anche per la resa netta del punteggio.
- `walkingSpeedKmh`, `travelConsumptionMultiplier`, `gatheringConsumptionMultiplier`, `foodConsumptionPerPersonPerDay` – direttamente, nel punteggio delle celle.
- `dayLengthSeconds`, `restMultiplier` – direttamente, per l'attesa quando una spedizione a riposo non trova celle valide o provviste, e (`dayLengthSeconds`) per distribuire le morti in spedizione.
- `starvationEnabled`, `starvationDeathRate` – fame in spedizione.

Indirettamente, tramite le funzioni di `config.js`: `dayLengthSeconds`, `walkingSpeedKmh`, `pixelsPerKm`, `hexCenterDistanceKm`, `travelConsumptionMultiplier`, `gatheringConsumptionMultiplier`, `safetyMultiplier`, `restMultiplier`, `settlementGrowthPerPerson`, `settlementMinAreaKm2`, `hoursWalkingRadius` (via `getSettlementRadiusKm` e `getLocalGatherRadiusKm`), `areaRadiusHours` (via `getExpeditionAreaRadiusKm`).

## Stato globale modificato

- `settlement` (oggetto globale) e tutte le sue proprietà (`foodStock` alla partenza e al rientro, `starvedToday` per le morti in spedizione).
- `expeditions` (alias di `settlement.expeditions`): una spedizione si toglie dall'elenco quando viene sciolta all'arrivo o quando arriva a 0 membri.
- Il Pop `gatherer` (`totalWorkers`, `assignedWorkers`) tramite `removeMembers`.
- Le celle della griglia (tramite `reduceCellDensity`).

## Note per modifiche

- Il Pop `gatherer` viene creato la prima volta che serve (assegnazione locale o creazione spedizione) e poi riutilizzato. Non ci sono più Pop con lo stesso `type`.
- Quando un lavoratore viene assegnato a una cella locale, incrementa `localWorkers` e `totalWorkers` del Pop e decrementa `unassignedPopulation`. Viene sempre preso dalla popolazione non assegnata.
- Togliendo un lavoratore da una cella locale (pulsante `-` in `debug.js`) il gatherer torna popolazione non assegnata. I gatherer delle spedizioni sciolte restano invece nel Pop come `availableWorkers`.
- La riduzione della densità durante la raccolta avviene **solo** sulla cella esatta tramite `reduceCellDensity`.
- Le celle sfruttate dalle spedizioni si rigenerano come tutte le altre: `updateForageRegeneration` (`world.js`, chiamata da `main.js`) agisce su tutta la griglia, anche durante la raccolta. `units.js` legge `forageDensity` ma non scrive il tetto (`forageDensityMax`).
- Pareggio delle spedizioni: `getExpeditionBreakEvenDensity()` in `config.js` è l'unico punto di calcolo (destinazioni valide e cella da lasciare). Cambiando i parametri di raccolta o di consumo cambia il pareggio senza toccare il codice.
- Chi rimuove una spedizione dall'elenco durante `update` (scioglimento, morte) conta sul fatto che `main.js` scorre una copia dell'elenco e deseleziona la spedizione selezionata che non esiste più.
- Le allerte di cella (`alertLevel`) riguardano solo i lavoratori locali: le celle sfruttate dalle spedizioni non ricevono allerte.
- Se si modifica la firma di un metodo pubblico di `Pop` o `Expedition`, aggiornare i documenti Technical degli script che li usano (`04_Main.md`, `05_Debug.md`).
- Se si aggiunge una nuova proprietà a `Expedition` o `Pop`, aggiornare le sezioni "Stato globale modificato" e "Parametri GameConfig usati" dei documenti Technical collegati.
- I bug aperti sono elencati in `Docs/STATO.md`.