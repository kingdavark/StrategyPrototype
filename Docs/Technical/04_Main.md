# js/main.js

## Scopo

È il modulo principale del prototipo. Inizializza la scena Phaser, gestisce l'input del giocatore, disegna tutti gli elementi sulla mappa (griglia, campo, spedizioni, warning, etichette), implementa la raccolta locale, le previsioni sulle celle e il ciclo giorno. È lo script più grande e più interconnesso del progetto.

## Variabili globali e stato

Variabili di scena (create in `create()`):

- `gameScene` – riferimento alla scena Phaser.
- `gridGraphics` – graphics per griglia e cella selezionata.
- `popGraphics` – graphics per spedizioni.
- `settlementGraphics` – graphics per il campo e il raggio locale.
- `warningGraphics` – graphics per i triangoli di warning (depth 300).
- `infoText` – pannello info in alto a destra (`Phaser.Text`).
- `settlementText` – riepilogo campo in basso a sinistra. Nota: non è dichiarata con `let`, quindi è una variabile globale implicita.
- `speedText` – indicatore di velocità in alto a sinistra.
- `settlementLabel` – etichetta testuale "SETTLEMENT", creata una sola volta (evita accumulo di oggetti ogni frame).
- `tempMessageText` – testo del messaggio temporaneo a schermo (in alto al centro, depth 400), creato in `create()` e nascosto finché non serve. `tempMessageTimer` – chiamata ritardata che lo nasconde.

Costanti e variabili di modulo:

- `config` – configurazione dell'istanza Phaser (canvas fisso 1280x720, non legato a `worldWidth`/`worldHeight`).
- `game` – istanza `Phaser.Game`.

Variabili di stato globali:

- `gameState` – `'map'` o `'settlement'`. Determina il significato dei click.
- `settlementSelected` – `true` se il campo è selezionato (sempre `true` in `gameState === 'settlement'`).
- `selectedExpedition` – spedizione selezionata, o `null`.
- `selectedLocalCell` – cella locale selezionata (in modalità settlement), o `null`.
- `cellWorkerTexts` – mappa `"cx,cy"` → `Phaser.Text` con il numero di lavoratori sopra le celle.
- `warningCells` – array di oggetti `{ cx, cy, level }` con le celle in allerta (livello 1 giallo, 2 arancione, 3 rosso, 4 nero). Ricostruito a ogni aggiornamento da `updateCellAlerts()`.
- `worstAlertLevel` – livello di allerta più grave tra `warningCells` (0 se nessuna), usato per il triangolo sul settlement in modalità mappa.
- `dayAccumulator` – accumula delta per il ciclo giorno.
- `gameDay` – contatore dei giorni di gioco.
- `gameTimeSec` – tempo di gioco effettivo (da `config.js`).
- `lastSettlementPopulation` – popolazione del settlement all'ultimo ricalcolo delle frazioni urbanizzate. Usato per ricalcolare `urbanizedFraction` solo quando la popolazione cambia.
- `gameOver` – vero quando la popolazione totale arriva a 0: `update()` non fa più nulla, clic e tasti sono ignorati, resta solo il pannello HTML con "Restart".

## Funzioni principali

### preload()

Carica il plugin rexBoard (griglia esagonale) via `this.load.scenePlugin(...)` da CDN.

### create()

Inizializza la scena:

1. Chiama `createGrid(this)` (che inizializza la board esagonale rexBoard). Ancora il settlement alla cella che lo contiene: calcola la cella con `worldToCell(settlement.x, settlement.y)`, ne ricava il centro con `cellToWorld`, assegna `settlement.x/y` al centro e imposta `settlement.cell = { cx, cy }`. Poi chiama `initializeForageDensity()`, inizializza `lastSettlementPopulation` e calcola una prima volta `updateUrbanizedFractions(population)`.
2. Crea `gridGraphics` e `settlementGraphics`.
3. Aggiunge il testo di debug in alto a sinistra.
4. Chiama `enableDebugClick(this)` per attivare i listener di input.
5. Salva `gameScene = this`.
6. Crea i testi UI: `infoText`, `settlementText` (e lo aggiorna con `updateSettlementText()`), `speedText`.
7. Crea `popGraphics` e `warningGraphics` (depth 300).
8. Chiama `drawGrid()`, `drawPops()` e `drawSettlement()`.

### update(time, delta)

Chiamata ogni frame da Phaser. È il game loop.

0. Se `gameOver` è vero esce subito.
1. Converte `delta` in secondi reali.
2. Chiama `TimeManager.getGameDelta(realDeltaSec)` per ottenere `deltaSec`.
3. Accumula `gameTimeSec += deltaSec`.
4. Ricalcola le frazioni urbanizzate se la popolazione è cambiata: confronta `getSettlementPopulation()` con `lastSettlementPopulation` e, se diversa, chiama `updateUrbanizedFractions(population)`.
5. Aggiorna tutte le spedizioni scorrendo una copia dell'elenco (`[...expeditions]`): una spedizione può togliersi dall'elenco durante il proprio aggiornamento (sciolta o morta) senza far saltare la successiva.
6. Chiama in ordine `freeWorkersFromInvalidCells()`, `updateLocalGathering(deltaSec)`, `updateForageRegeneration(deltaSec)` (in `world.js`, tutte le celle) e `updateCellAlerts()`, così le allerte riflettono le densità appena aggiornate.
7. Gestisce il ciclo giorno: quando `dayAccumulator >= dayLengthSeconds`, incrementa `gameDay`, chiama `runDailyFoodCycle()` e poi aggiorna `gatheredDaily` e azzera i contatori giornalieri di raccolta (settlement e celle).
8. Deseleziona la spedizione selezionata se non è più nell'elenco; se la popolazione totale è 0 chiama `triggerGameOver()` ed esce.
9. Aggiorna i pannelli: `updateInfoText()`, `updateSpeedText()`, `updateSettlementText()`, `updateLocalWorkerPanel()`.
10. Ridisegna: `drawGrid()`, `drawSelectedCell()`, `drawPops()`, `drawSettlement()`, `updateWarningIndicators()`.

### runDailyFoodCycle()

Controllo di fine giornata, in quest'ordine:

1. **Razione** (chiude B11): `fabbisogno = getSettlementPresentPopulation() * foodConsumptionPerPersonPerDay` (chi è al settlement, anche le squadre a riposo o in attesa; non le spedizioni fuori). Se la scorta basta la scala; altrimenti la porta a 0 e `senzaRazione = (fabbisogno - scorta) / foodConsumptionPerPersonPerDay`. `settlement.consumedDaily` = cibo effettivamente mangiato.
2. **Fame** (se `starvationEnabled`): `settlement.unfedToday = senzaRazione`; `starvationAccumulator += senzaRazione * starvationDeathRate`; le unità intere vengono tolte con `removeStarvedAtSettlement`. Senza fame (o con l'interruttore spento) accumulatore e `unfedToday` tornano a 0.
3. **Crescita** (se `growthEnabled`): se `getReserveDays() >= growthReserveDays`, `growthAccumulator += popolazioneTotale * growthRatePerDay`; le unità intere diventano non assegnati (messaggio solo in console). Altrimenti l'accumulatore torna a 0.
4. **Contatori**: `starvedDaily` = morti al settlement più quelle delle spedizioni nel giorno (`starvedToday`, poi azzerato); `bornDaily` = nati.
5. **Messaggio**: "Famine: N starved" (temporaneo e console) se al settlement è morto qualcuno.

### removeStarvedAtSettlement(count)

Toglie fino a `count` persone tra i presenti al settlement, in quest'ordine: non assegnati → gatherer disponibili (`pop.availableWorkers`, `pop.totalWorkers`) → squadre a riposo o in attesa, dalla più numerosa, svuotandone una prima di passare alla successiva (`Expedition.removeMembers`; una squadra a 0 sparisce) → lavoratori locali dalla cella con `forageDensity` più bassa (`cell.assignedWorkers`, `pop.localWorkers`, `pop.totalWorkers`, `settlement.localGatherers`, poi `updateCellWorkerLabels`). Restituisce quante persone ha tolto. Le spedizioni fuori non sono toccate.

### triggerGameOver()

Imposta `gameOver`, mette in pausa (`TimeManager.setSpeedIndex(0)`), aggiorna i testi e mostra il pannello HTML `game-over-panel` con "The tribe has died out – Day N". I clic sul pannello non si propagano; "Restart" ricarica la pagina (restano i valori del debug salvati con "Apply & Reload").

### isGrowing()

Vero se la crescita è attiva e i giorni di scorta (`getReserveDays()`) sono almeno `growthReserveDays`. Usata dalla riga di stato ("Growing").

### isGameInputBlocked()

Vero se c'è il game over o se un input HTML ha il focus (`isInputFocused()`). Usata da tutte le scorciatoie da tastiera.

### enableDebugClick(scene)

Attiva i listener di input sulla scena e disattiva il menu contestuale del browser. Gestisce click sinistro (selezione) e click destro (creazione/modifica spedizioni), oltre alle scorciatoie da tastiera.

**Click sinistro** (in ordine di priorità):

1. Se Shift premuto: ispezione cella (tooltip di 2 secondi con coordinate, densità e tetto, più log in console).
2. Se clicca su una spedizione: la seleziona, entra in `gameState = 'map'`.
3. Se clicca sul campo (entro un raggio di tolleranza pari al raggio visivo del settlement `max(getSettlementRadiusPx(population), settlementMinVisualRadiusPx)`): toggle tra `gameState = 'map'` e `gameState = 'settlement'`.
4. Se in `gameState === 'settlement'` e clicca su una cella entro il raggio locale: la seleziona. Se clicca sulla cella già selezionata, la deseleziona e mostra di nuovo l'info del settlement.
5. Se in `gameState === 'settlement'` e clicca fuori dal raggio: esce dalla modalità settlement.
6. Altrimenti: deseleziona tutto.

**Click destro**:

1. Ignorato se non sono selezionati né il campo né una spedizione.
2. Se il punto cliccato è dentro il raggio locale effettivo (`isInsideLocalRadius`, test in km, riservato alla raccolta locale): non cambia nulla e mostra per circa 3 secondi il messaggio "Area non valida: è dentro l'area locale".
3. Se c'è una spedizione selezionata: sposta il centro della sua area sul punto cliccato. Se è a riposo (o in attesa) il riposo non si interrompe: il punto diventa `pendingTarget` e la partenza la gestisce `Expedition.tryDepart()` con il controllo del minimo di provviste. Se è fuori la rimanda subito in `travellingToArea` verso quel punto con le riserve che ha, senza controllo del minimo.
4. Altrimenti (campo selezionato): crea una nuova spedizione verso il punto cliccato, con `startingExpeditionWorkers` lavoratori prelevati prima dai gatherer disponibili (`pop.availableWorkers`) e, se non bastano, dalla popolazione non assegnata (convertita in gatherer). Prima di prelevare chiunque controlla: se nessun lavoratore è disponibile non crea nulla; se la spedizione non è forzata e `min(getProvisionsNeeded, scorte, capacità)` non supera `getMinDepartureProvisions` verso il punto cliccato, non crea nulla e mostra "Not enough provisions for this destination" (nessun lavoratore spostato). Con Shift premuto la spedizione è forzata e parte comunque, anche con 0 provviste. Imposta `tripStartGameTime` alla creazione (prima restava `null` e il primo riposo veniva calcolato su tutto il tempo di gioco). Il raggio dell'area non è passato al costruttore: lo ricava la spedizione da `areaRadiusHours` e dalla velocità di cammino.

Entrambi i gestori sono ignorati dopo il game over.

**Scorciatoie da tastiera**:

- `R` – richiama la spedizione selezionata (se non è già in rientro o a riposo).
- `F` – toggle modalità forzata.
- `A` – toggle modalità automatica (`useAssignedArea`).
- `C` – scioglie la spedizione selezionata: subito se è a riposo, altrimenti la fa rientrare e la scioglie all'arrivo.
- `Spazio` – pausa/ripresa all'ultima velocità usata.
- `0` = 0.5x, `1` = 1x, `2` = 2x, `3` = 4x, `4` = 8x.
- `+` / `-` (tastiera e tastierino) – velocità successiva/precedente, senza giro (chiude B9): `+` si ferma a 8x, `-` si ferma alla pausa.

Tutti i comandi sono ignorati se un input HTML ha il focus o dopo il game over (`isGameInputBlocked()`).

### showTempMessage(text, durationMs)

Mostra `text` nel messaggio temporaneo in alto al centro per `durationMs` millisecondi reali (circa 3 secondi se omesso). Una nuova chiamata sostituisce il messaggio e riavvia il timer. Usata dal clic destro dentro il raggio locale e con provviste insufficienti, dagli avvisi di allerta rossa/nera (`updateCellAlerts`), dalla liberazione dei lavoratori (`freeWorkersFromInvalidCells`), dalla fame al settlement (`runDailyFoodCycle`) e, tramite `notifyPlayer` di `units.js`, dai messaggi delle spedizioni. C'è un solo messaggio a schermo: se due eventi cadono nello stesso aggiornamento resta visibile l'ultimo (in console ci sono tutti).

### isInputFocused()

Restituisce `true` se il focus è su un campo di input HTML (`INPUT`, `TEXTAREA`, `contentEditable`). Usata per evitare che le scorciatoie del gioco si attivino mentre si scrive nel pannello debug.

### drawGrid()

Ridisegna tutti gli esagoni della griglia in base a `forageDensity`. Viene chiamata ogni frame.

Per ogni cella, sceglie un colore con scala a 7 intervalli:

- `>= 0.90` – verde scuro (`0x1a4d0a`)
- `>= 0.75` – verde medio (`0x2d6b14`)
- `>= 0.50` – verde chiaro (`0x4a8c1f`)
- `>= 0.25` – giallo (`0xc4a80b`)
- `>= 0.05` – arancione (`0xc46e0b`)
- `> 0.00` – rosso (`0x8b1a0a`)
- `0.00` – nessun colore (sfondo)

Ogni esagono è disegnato con `hexBoard.getGridPoints(cx, cy)` (6 vertici) e `fillPoints(points, true)`. Applica culling: disegna solo le celle il cui centro è entro `worldWidth` x `worldHeight` (con un margine pari alle dimensioni dell'esagono).

### drawSelectedCell()

Disegna un bordo giallo esagonale attorno alla cella selezionata (`selectedLocalCell`) usando `hexBoard.getGridPoints` e `strokePoints(points, true)`. Viene chiamata ogni frame dopo `drawGrid()`. Se `selectedLocalCell` è `null`, non fa nulla.

### drawPops()

Disegna tutte le spedizioni come cerchi colorati in base allo stato:

- `gathering` – verde (`0x00ff00`)
- `returningToSettlement` – arancione (`0xff8800`)
- `resting` – grigio (`0x888888`)
- altri – bianco (`0xffffff`)

Se `isForced`, disegna un bordo rosso. Se `!useAssignedArea`, un bordo blu semitrasparente. Se selezionata, un bordo giallo e un percorso tratteggiato dal campo alla posizione corrente (modalità automatica) o al centro dell'area (area assegnata). Per ogni spedizione in `travellingToArea` o `returningToSettlement` disegna anche una linea bianca verso il target. Per la spedizione selezionata, l'area di raccolta è mostrata come **bordo esterno esagonale** delle celle incluse (via `computeHexAreaBorder` con `excludeLocal`, quindi senza gli esagoni del raggio locale), sul cerchio di `exp.getSearchCircle()`: attorno alla posizione corrente in auto mode (attorno al settlement, maggiorato del raggio locale, se la spedizione è a riposo), attorno ad `areaCenter` in manual mode. Viene chiamata ogni frame.

### drawDashedLine(graphics, x1, y1, x2, y2, dashLength, gapLength)

Utility per disegnare una linea tratteggiata. Usata per il percorso delle spedizioni selezionate.

### edgeKey(a, b)

Restituisce una chiave canonica (ordine-indipendente) per un lato di esagono, arrotondando le coordinate per evitare mismatch di floating point tra celle adiacenti che condividono lo stesso lato.

### computeHexAreaBorder(centerX, centerY, radiusKm, excludeLocal)

Calcola il bordo esterno (solo i lati rivolti verso l'esterno) dell'insieme di celle il cui centro cade entro l'area circolare con centro `(centerX, centerY)` in pixel e raggio `radiusKm` in km (test circolare in km). Con `excludeLocal` vero toglie dall'insieme le celle il cui centro è dentro il raggio locale effettivo. Costruisce l'insieme delle celle incluse, conta quante celle rivendicano ogni lato (via `hexBoard.getGridPoints`) e restituisce solo i lati con conteggio 1 (esterni). Se nessuna cella è inclusa, restituisce `[]` (culling). Con una sola cella restituisce l'esagono completo. Restituisce un array di segmenti `{ x1, y1, x2, y2 }`.

### drawSettlement()

Disegna il campo come cerchio marrone pieno (raggio `max(getSettlementRadiusPx(population), settlementMinVisualRadiusPx)`) con bordo e, se `settlementSelected`, un anello di selezione giallo e il raggio locale effettivo come **bordo esterno esagonale** delle celle incluse (via `computeHexAreaBorder`). Il cerchio, la label, l'anello di selezione e il bordo sono centrati su `settlement.x`/`settlement.y`. L'etichetta "SETTLEMENT" è creata una sola volta (`settlementLabel`). Viene chiamata ogni frame.

### updateWarningIndicators()

Disegna i triangoli persistenti di allerta, nel colore del livello (giallo, arancione, rosso, nero; il nero ha un contorno bianco per restare leggibile) tramite `drawAlertTriangle`. Viene chiamata ogni frame alla fine di `drawPops()` e di nuovo alla fine di `update()`.

- In `gameState === 'settlement'`: triangolo sopra ogni cella in `warningCells`, del colore del suo livello.
- In `gameState === 'map'`: triangolo sopra il campo (posizionato su `settlement.x`/`settlement.y`) con il livello più grave (`worstAlertLevel`), se maggiore di 0.

### updateCellAlerts()

Ricalcola ogni aggiornamento il `alertLevel` di tutte le celle della griglia (non solo di quelle con lavoratori). Una cella ha un livello solo se ha almeno un lavoratore assegnato, il suo centro è dentro il raggio locale effettivo (`isInsideLocalRadius`) e `getCellAlertLevel` (`world.js`) la trova sotto un livello; altrimenti torna a 0. Quindi l'allerta sparisce subito se i lavoratori vengono tolti o se la cella si riprende (chiude B8). Ricostruisce `warningCells` e `worstAlertLevel`, logga in console la prima entrata in allerta (`warningShown`) e, se una cella peggiora fino a rosso o nero (livello 3 o 4 e superiore al precedente, anche dal livello 0 per un lavoratore appena assegnato), mostra il messaggio temporaneo: per una sola cella "Cell (cx, cy) in red/black alert", per più celle nello stesso aggiornamento "N cells in alert". Non ricompare finché il livello non peggiora di nuovo, né quando la cella migliora.

### freeWorkersFromInvalidCells()

Versione minima della liberazione automatica dei lavoratori (sostituisce `freeWorkersFromUrbanizedCells`). Per ogni cella con `assignedWorkers > 0` che è totalmente urbanizzata (`urbanizedFraction >= 1`) oppure ha il centro fuori dal raggio locale effettivo (`isInsideLocalRadius`: il settlement si è ristretto o sono cambiate velocità o ore di cammino) riporta i lavoratori alla popolazione non assegnata, con la stessa contabilità del pulsante `-` di `debug.js` (`cell.assignedWorkers = 0`, `settlement.unassignedPopulation`, `settlement.localGatherers`, `pop.totalWorkers`, `pop.localWorkers`), logga in console, aggiorna le etichette (`updateCellWorkerLabels`) e mostra un messaggio temporaneo con il motivo ("fully urbanized" oppure "outside local area"). Non c'è ancora il banner di notifica (vedi `STATO.md`).

### getLocalSustainableCapacity()

Restituisce la capacità sostenibile del raggio locale in cibo al giorno: somma di `getCellMaxSustainableYield` (`world.js`) sulle celle il cui centro è dentro il raggio locale effettivo. Sta qui perché richiede `isInsideLocalRadius` (`units.js`). È un massimo teorico, da confrontare con il consumo giornaliero; non dipende dai lavoratori assegnati.

### updateCellWorkerLabels()

Gestisce i testi sopra le celle con lavoratori assegnati. Viene chiamata solo quando cambia l'assegnazione (dai pulsanti `+` e `-` in `debug.js`), non ogni frame.

- Per ogni cella con `assignedWorkers > 0`, crea o aggiorna un `Phaser.Text` con il numero.
- Se `assignedWorkers` diventa 0, distrugge il testo.
- I testi sono memorizzati in `cellWorkerTexts` con chiave `"cx,cy"`.

### updateLocalGathering(deltaSec)

Esegue la raccolta locale ogni frame.

1. Itera su tutte le celle della griglia.
2. Per ogni cella con `assignedWorkers > 0` e centro dentro il raggio locale effettivo (`isInsideLocalRadius`, test in km):
   - Se `urbanizedFraction >= 1`: non raccoglie (i lavoratori sono già stati liberati da `freeWorkersFromInvalidCells`).
   - Se `density > 0`, raccoglie: `gathered = assignedWorkers * baseGatherRate * density * deltaSec` (il raccolto non è scalato per l'area libera). Aggiorna `settlement.foodStock`, `settlement.foodGatheredToday`, `cell.foodGatheredToday`, chiama `reduceCellDensity` con `reduction = gathered * densityReductionPerFood / (1 - urbanizedFraction)`.
4. Le celle con lavoratori ma fuori dal raggio effettivo non raccolgono: i loro lavoratori vengono liberati da `freeWorkersFromInvalidCells`, chiamata subito prima. Le allerte non sono più calcolate qui ma in `updateCellAlerts()`.

La riduzione avviene **solo sulla cella esatta**, non sulle celle vicine.

### updateSettlementText()

Aggiorna la riga di stato in basso a sinistra (la "barra" del Game Design), su una riga: `Food: 45 (4.5 days) | Pop: 12 | Unassigned: 3 | Day: 20`, con i giorni di scorta da `getReserveDays()` e la popolazione totale. In coda " | Growing" se `isGrowing()`, e " | Famine: N unfed" (N arrotondato, almeno 1) finché `settlement.unfedToday > 0`, cioè fino al controllo giornaliero successivo.

### updateSpeedText()

Aggiorna il testo in alto a sinistra con la velocità corrente, letta da `TimeManager.getSpeedLabel()`.

### updateInfoText()

Aggiorna il pannello info in alto a destra. Contenuto in base alla selezione:

- **Spedizione selezionata** – id, workerCount, stato ("waiting for provisions" se è a riposo con `waitingForProvisions`), provviste, cibo, capacità, flag `[STARVING]` (fuori con riserve a 0), `[FORCED]` e `[AUTO]`.
- **Cella locale selezionata (in modalità settlement)** – coordinate, densità con il tetto, lavoratori, frazione urbanizzata, cibo raccolto nel giorno precedente. Se la cella è tutta urbanizzata o ha tetto 0, solo una riga di spiegazione e nessuna previsione. Altrimenti, calcolate da `world.js` e solo formattate qui:
  - tendenza al giorno: "Density trend: ↓ −0.80 pts/day" (freccia su/giù, "=" a equilibrio assoluto, variazione in punti percentuali di densità al giorno, con il segno meno tipografico);
  - livello di allerta (solo se presente);
  - densità di equilibrio (o "depletes") e limite di sfruttamento;
  - resa giornaliera all'equilibrio;
  - "Days to black": giorni al livello nero (`getAlertLevelDensities().black`, il pareggio locale), oppure "stabilizes at X%", "already below black level" o un trattino senza lavoratori;
  - con un lavoratore in più: raccolta aggiuntiva al giorno, nuovo equilibrio, giorni al nero.
  Le funzioni di formattazione (`formatPercent`, `formatNumber`, `formatCellTrend`, `formatCellEquilibrium`, `formatForecast`) non fanno calcoli.
- **Campo selezionato (in modalità settlement)** – cibo, "Reserve: X days (growth from Y)" (giorni di scorta e `growthReserveDays`), non assegnati, `gatheredDaily`, "Consumed daily (settlement)" (`consumedDaily`), "Yesterday: +N born, −M starved" (`bornDaily`, `starvedDaily`), capacità sostenibile del raggio locale (`getLocalSustainableCapacity()`), "Expeditions: N (away A, home H)" (fuori = `isAway()`, a casa = a riposo o in attesa), statistiche dei gatherer (locali = `pop.localWorkers`, spedizioni = `pop.assignedWorkers`, disponibili = `pop.availableWorkers`).
- **Altrimenti** – stringa vuota.

Alla fine chiama `updateLocalWorkerPanel()` per aggiornare la visibilità del pannello lavoratori locali.

### updateLocalWorkerPanel()

Mostra o nasconde il pannello `local-worker-panel` in base a `selectedLocalCell` e `gameState === 'settlement'`. Aggiorna il testo con coordinate e numero di lavoratori. È definita in `debug.js`, ma viene chiamata anche da `main.js`.

## Dipendenze in ingresso

- `index.html` – carica lo script dopo `time.js`.
- Phaser – chiama `preload`, `create`, `update`.
- `js/debug.js` – chiama `updateInfoText`, `updateSettlementText`, `updateCellWorkerLabels` e legge `gameState`, `selectedLocalCell`.

## Dipendenze in uscita

- `js/config.js` – per `GameConfig` (tutti i parametri usati dal rendering, dalla raccolta e dal ciclo giornaliero), `gameTimeSec`, `getSettlementRadiusPx()`, `getDistanceKm()`, `getProvisionsNeeded()`, `getMinDepartureProvisions()`, `getAlertLevelDensities()` (livello nero delle previsioni).
- `js/world.js` – per `createGrid`, `initializeForageDensity`, `getCell`, `worldToCell`, `cellToWorld`, `reduceCellDensity`, `updateUrbanizedFractions`, `updateForageRegeneration`, `getCellAlertLevel`, `isCellProductive`, le funzioni di calcolo per cella (`getCellEquilibrium`, `getCellExploitLimit`, `getCellEquilibriumYield`, `getCellDailyTrend`, `getCellExtraWorkerYield`, `getCellDaysToDensity`, `getCellNetRate`, `getCellMaxSustainableYield`), `hexBoard`, `HEX_WIDTH_PX`, `HEX_HEIGHT_PX`, `GRID_COLS`, `GRID_ROWS`.
- `js/units.js` – per `settlement`, `expeditions`, `Pop`, `Expedition`, `getSettlementPopulation`, `getSettlementPresentPopulation`, `getReserveDays`, `getEffectiveLocalGatherRadiusKm`, `isInsideLocalRadius`, `Expedition.getSearchCircle`, `Expedition.removeMembers`, `Expedition.isAway`, `Expedition.isStarving`.
- `index.html` – pannello `game-over-panel` (con `game-over-text` e `game-over-restart`), usato da `triggerGameOver`.
- `js/time.js` – per `TimeManager` (delta, velocità, pausa).
- `js/debug.js` – per `updateLocalWorkerPanel`.
- `Phaser.Math.Distance.Between` – per calcolo distanze.

## Parametri GameConfig usati

- `baseGatherRate`, `densityReductionPerFood` – per la raccolta locale.
- `alertStepDensity`, `forageRegenRate`, `foodConsumptionPerPersonPerDay` – indirettamente, tramite le funzioni di `config.js` e `world.js` usate da allerte, previsioni e capacità sostenibile.
- `dayLengthSeconds` – per il ciclo giorno.
- `foodConsumptionPerPersonPerDay` – per la razione e i giorni di scorta.
- `starvationEnabled`, `starvationDeathRate` – fame al settlement.
- `growthEnabled`, `growthRatePerDay`, `growthReserveDays` – crescita e UI ("Growing", "growth from Y").
- `maxCapacityPerWorker` – capacità della spedizione da creare, per il controllo del minimo di provviste.
- `settlementMinVisualRadiusPx` – per il raggio visivo minimo del cerchio del settlement e per la selezione col click.
- `startingExpeditionWorkers` – lavoratori di una nuova spedizione.
- `worldWidth`, `worldHeight` – per il culling in `drawGrid`.
- Indirettamente via `getSettlementRadiusPx`/`getLocalGatherRadiusKm`: `settlementGrowthPerPerson`, `settlementMinAreaKm2`, `hoursWalkingRadius`. Via `getExpeditionAreaRadiusKm` (disegno dell'area): `areaRadiusHours`.
- Altri parametri indirettamente tramite funzioni di `config.js`.

## Stato globale modificato

- `gameState`, `settlementSelected`, `selectedExpedition`, `selectedLocalCell`, `dayAccumulator`, `gameDay`, `gameOver`.
- `warningCells`, `worstAlertLevel`, `cellWorkerTexts`.
- `settlement` (tramite `create`, `updateLocalGathering`, `freeWorkersFromInvalidCells`, `runDailyFoodCycle`, `removeStarvedAtSettlement` e `update`).
- Il Pop `gatherer` (`removeStarvedAtSettlement`, `freeWorkersFromInvalidCells`, creazione delle spedizioni).
- `expeditions` (creazione e rimozione; `pendingTarget` e area con il clic destro).
- Le celle della griglia (tramite `reduceCellDensity`; `alertLevel`, `warningShown` e `assignedWorkers` da `updateCellAlerts`, `freeWorkersFromInvalidCells` e `removeStarvedAtSettlement`).
- `TimeManager` (pausa al game over).

## Note per modifiche

- La logica di rendering è mista a quella di gioco in questo file. In futuro potrà essere separata (`ui.js`).
- Il pannello info viene aggiornato ogni frame: possibile ottimizzazione futura.
- La griglia viene ridisegnata completamente ogni frame: collo di bottiglia su mappe grandi.
- Le allerte e i triangoli sono persistenti e ricalcolati/ridisegnati ogni frame; i controlli scorrono tutta la griglia (costo accettabile alla dimensione attuale).
- Se si modifica la logica di input, verificare che non ci siano conflitti con i game state (`map` vs `settlement`).
- Se si modifica una funzione pubblica usata da altri script (es. `updateInfoText`, `updateCellWorkerLabels`, `updateLocalWorkerPanel`), aggiornare i documenti Technical collegati (`05_Debug.md`).
- Se si aggiunge una variabile globale, dichiararla in cima al file e documentarla in "Variabili globali e stato".
- Se si modifica la logica di raccolta locale, verificare che `updateLocalGathering` continui a ridurre solo la cella esatta (non le vicine).