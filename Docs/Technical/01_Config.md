# js/config.js

## Scopo

Definisce `GameConfig`, l'oggetto centralizzato che contiene tutti i parametri di gioco modificabili, e le funzioni derivate che calcolano valori dinamici a partire da essi. È il primo script caricato (dopo Phaser) e non dipende da nessun altro modulo di gioco.

## Funzioni principali

Tutte le funzioni derivano il loro valore da `GameConfig`, così che modificando un parametro base si aggiornino automaticamente tutti i calcoli dipendenti.

Nota: in questo documento «secondo» indica il secondo di tempo simulato, che a velocità 1x coincide con il secondo reale (il `TimeManager` scala il delta in base alla velocità).

### getSecondsPerGameHour()

Restituisce `dayLengthSeconds / 24`, cioè quanti secondi reali corrispondono a un'ora di gioco. Usata internamente da `getExpeditionSpeed()`.

### getBaseConsumptionPerSec()

Restituisce `foodConsumptionPerPersonPerDay / dayLengthSeconds`, cioè il consumo base di cibo per persona per secondo reale. È il punto di partenza per calcolare i consumi delle spedizioni.

### getPixelsPerKm()

Restituisce `GameConfig.pixelsPerKm`, cioè quanti pixel rappresentano un chilometro reale. Serve per convertire distanze in pixel in distanze reali (km) e viceversa.

### getDistanceKm(pixelDist)

Restituisce `pixelDist / pixelsPerKm`, cioè converte una distanza in pixel nella distanza equivalente in chilometri. Usata per calcolare le distanze in km (es. `cellScore`, `getProvisionsNeeded`).

### getHexRadiusPx()

Restituisce `(hexCenterDistanceKm / √3) * pixelsPerKm`, cioè il raggio dell'esagono (distanza vertice-centro) in pixel. È la base geometrica usata da `world.js` per costruire la griglia esagonale.

### getExpeditionSpeed()

Restituisce la velocità di spedizione in pixel al secondo. Formula: `(walkingSpeedKmh * pixelsPerKm) / getSecondsPerGameHour()`. Viene ricalcolata ogni volta perché dipende da parametri modificabili a runtime.

### getTravelConsumptionPerSec()

Restituisce `getBaseConsumptionPerSec() * travelConsumptionMultiplier`, cioè il consumo di provviste per lavoratore per secondo reale durante il viaggio.

### getGatheringConsumptionPerSec()

Restituisce `getBaseConsumptionPerSec() * gatheringConsumptionMultiplier`, cioè il consumo di provviste per lavoratore per secondo reale durante la raccolta. È maggiore del consumo in viaggio perché lo sforzo fisico è superiore.

### getProvisionsNeeded(workerCount, distanceKm)

Restituisce le provviste necessarie per una spedizione con `workerCount` lavoratori e una distanza `distanceKm` (in km, andata). Internamente converte in pixel (`distanceKm * pixelsPerKm`) prima di calcolare il tempo. Formula: `workerCount * getTravelConsumptionPerSec() * (distanceKm * pixelsPerKm / getExpeditionSpeed() * 2) * safetyMultiplier`. Il `* 2` considera andata e ritorno. Il `safetyMultiplier` aggiunge un margine per raccolta e imprevisti.

### getRestDuration(tripDurationSec)

Restituisce `tripDurationSec * restMultiplier`, cioè il tempo di riposo dopo una spedizione durata `tripDurationSec` secondi reali.

### getLocalGatherRadiusKm()

Restituisce il raggio di cammino locale in km: `walkingSpeedKmh * hoursWalkingRadius`. Rappresenta `hoursWalkingRadius` ore di cammino, misurate dal bordo del settlement. Non dipende dalla popolazione. Il raggio effettivo parte dal bordo del settlement ed è calcolato in `units.js`: `getEffectiveLocalGatherRadiusKm()` = `getSettlementRadiusKm(population) + getLocalGatherRadiusKm()`. Come tutte le funzioni derivate, si ricalcola a ogni uso (nessuna cache), perché dipende da parametri modificabili dal debug.

### getExpeditionAreaRadiusKm()

Restituisce il raggio dell'area di raccolta delle spedizioni in km: `walkingSpeedKmh * areaRadiusHours`. Calcolato al momento dell'uso, quindi cambiando velocità o `areaRadiusHours` dal debug l'area cambia subito per tutte le spedizioni.

### getSettlementAreaKm2(population)

Restituisce l'area del settlement in km² per una data popolazione: `max(settlementMinAreaKm2, population * settlementGrowthPerPerson)`.

### getSettlementRadiusKm(population)

Restituisce il raggio del settlement in km: `sqrt(getSettlementAreaKm2(population) / π)`.

### getSettlementRadiusPx(population)

Restituisce il raggio del settlement in pixel: `getSettlementRadiusKm(population) * pixelsPerKm`.

### getLocalBreakEvenDensity()

Restituisce il pareggio locale: `foodConsumptionPerPersonPerDay / (baseGatherRate * dayLengthSeconds)`. È la densità sotto cui un lavoratore al settlement non nutre nemmeno sé stesso. È la base dei livelli di allerta (`getAlertLevelDensities`).

### getExpeditionBreakEvenDensity()

Restituisce il pareggio delle spedizioni: `getGatheringConsumptionPerSec() / baseGatherRate`. È la densità sotto cui raccogliere costa più cibo di quanto ne dà: è il confronto della condizione di ritorno 3 in `units.js`, che però lo calcola per conto proprio (la funzione è un riferimento per bilanciamento e dati).

### getAlertLevelDensities()

Restituisce le soglie assolute di allerta come oggetto `{ black, red, orange, yellow }`: nero = pareggio locale `P`, rosso = `P + alertStepDensity`, arancione = `P + 2 * alertStepDensity`, giallo = `P + 3 * alertStepDensity`. Una cella è sotto un livello se la sua densità è minore della soglia. Cambiando raccolta o consumo, le soglie si spostano da sole. Usata da `getCellAlertLevel` (`world.js`) e dalle previsioni (`main.js`, livello rosso).

## Parametri base in GameConfig

Ogni parametro è modificabile a runtime tramite la console o il pannello di debug. I valori stanno solo in `config.js`: questo documento non li riporta, per evitare che diventino obsoleti. Per ogni parametro sono indicati unità di misura e uso.

### Ciclo giorno

- **`dayLengthSeconds`** (secondi reali)  
  Durata reale di un giorno di gioco. Determina ogni quanto la popolazione consuma cibo (a fine giornata), la durata di un'ora di gioco (`getSecondsPerGameHour`) e quindi la velocità delle spedizioni in pixel al secondo.

- **`foodConsumptionPerPersonPerDay`** (unità di cibo per persona al giorno)  
  Consumo base di cibo. Usato per il consumo giornaliero della popolazione e come base per i consumi delle spedizioni.

### Raccolta

- **`baseGatherRate`** (cibo al secondo per lavoratore, a densità 1.0)  
  A densità più basse il tasso è proporzionalmente ridotto. Parametro chiave per bilanciare la velocità della raccolta.

- **`densityReductionPerFood`** (densità rimossa per unità di cibo raccolta)  
  Determina quanto velocemente le celle si esauriscono. L'inverso è il cibo totale contenuto in una cella a densità 1.0.

- **`forageRegenRate`** (frazione del tetto della cella al giorno di gioco)  
  Velocità di recupero `r` della rigenerazione logistica della densità verso il tetto della cella (`forageDensityMax`). Letta cella per cella tramite `getCellRegenRate(cell)` in `world.js`. Entra anche nelle formule di sostenibilità (equilibrio, limite di sfruttamento, resa massima) e nelle previsioni della cella.

### Geometria griglia (esagonale)

- **`hexCenterDistanceKm`** (km)  
  Distanza tra i centri di esagoni adiacenti, cioè la dimensione della cella nel mondo di gioco. Richiede il reload della pagina.

- **`pixelsPerKm`** (pixel per km)  
  Scala visiva: quanti pixel rappresentano un km. Richiede il reload della pagina. Tutti i raggi di logica sono in km, quindi cambiare la scala non modifica le aree in km, solo il loro disegno.

### Movimento

- **`walkingSpeedKmh`** (km per ora di gioco)  
  Velocità di spostamento a piedi. Determina la velocità delle spedizioni e il raggio locale.

### Consumo spedizioni

- **`travelConsumptionMultiplier`** (moltiplicatore del consumo base)  
  Consumo durante il viaggio rispetto al consumo base.

- **`gatheringConsumptionMultiplier`** (moltiplicatore del consumo base)  
  Consumo durante la raccolta rispetto al consumo base.

### Provviste e riposo

- **`safetyMultiplier`** (moltiplicatore)  
  Margine applicato alle provviste calcolate per andata e ritorno.

- **`restMultiplier`** (frazione della durata del viaggio)  
  Durata del riposo dopo un viaggio, in proporzione alla durata del viaggio stesso. Usato anche per il tempo di attesa quando una spedizione a riposo non trova celle valide (`dayLengthSeconds * restMultiplier`).

### Capacità

- **`maxCapacityPerWorker`** (slot di inventario per lavoratore)  
  La capacità massima di una spedizione è `workerCount * maxCapacityPerWorker` e comprende sia cibo sia provviste.

### Area e cambio cella

- **`areaRadiusHours`** (ore di cammino)  
  Raggio dell'area di raccolta delle spedizioni (assegnata e automatica): raggio in km = `walkingSpeedKmh * areaRadiusHours` (`getExpeditionAreaRadiusKm`). Sostituisce il vecchio `areaRadius` in pixel; un `areaRadius` salvato in `localStorage` viene ignorato, perché il caricamento legge solo le chiavi presenti in `GameConfig`.

- **`cellAbandonThreshold`** (densità 0..1)  
  Densità minima che deve avere una cella perché la spedizione ci si sposti durante la valutazione periodica di cambio cella. Non fa scattare la ricerca: la valutazione avviene comunque ogni `cellEvaluationInterval`.

- **`cellSwitchScoreThreshold`** (moltiplicatore)  
  La nuova cella deve avere un punteggio superiore a `punteggio_corrente * cellSwitchScoreThreshold`.

- **`cellScoreDensityWeight`** (punti per unità di densità)  
  Peso della densità nel punteggio di una cella.

- **`cellScoreDistanceWeight`** (punti per km)  
  Peso della distanza nel punteggio di una cella. La distanza è espressa in km, non in pixel.

- **`cellEvaluationInterval`** (secondi)  
  Intervallo tra le valutazioni di cambio cella durante la raccolta.

### Valori di partenza

- **`startingFoodStock`** (unità di cibo)  
  Cibo iniziale nelle scorte del settlement.

- **`startingUnassignedPopulation`** (persone)  
  Popolazione non assegnata iniziale, da cui vengono prelevati i lavoratori per spedizioni e raccolta locale.

- **`startingExpeditionWorkers`** (persone)  
  Lavoratori prelevati quando si crea una nuova spedizione: prima dai gatherer disponibili, poi dalla popolazione non assegnata.

- **`settlementX`**, **`settlementY`** (pixel)  
  Posizione iniziale del settlement. All'avvio viene spostata al centro della cella che la contiene.

### Crescita settlement

- **`settlementGrowthPerPerson`** (km² per persona)  
  Area del settlement per ogni persona.

- **`settlementMinAreaKm2`** (km²)  
  Area minima del settlement, usata con popolazioni piccole.

- **`settlementMinVisualRadiusPx`** (pixel)  
  Raggio visivo minimo del cerchio del settlement, usato **solo** per disegno e selezione col click (`drawSettlement` e click sinistro in `main.js`). La logica usa il raggio reale.

- **`hoursWalkingRadius`** (ore di gioco)  
  Ore di cammino che definiscono il raggio locale di raccolta, misurato dal bordo del settlement: `walkingSpeedKmh * hoursWalkingRadius` km (`getLocalGatherRadiusKm`).

### Mondo

- **`worldWidth`**, **`worldHeight`** (pixel)  
  Dimensioni del mondo, usate per calcolare il numero di celle della griglia. Richiedono il reload della pagina. Nota: il canvas di Phaser in `main.js` è fisso a 1280x720 e non legge questi parametri.

### Gestione informazioni

- **`alertStepDensity`** (densità 0..1)  
  Passo tra i quattro livelli di allerta delle celle con lavoratori (giallo, arancione, rosso, nero). I livelli sono assoluti e partono dal pareggio locale: vedi `getAlertLevelDensities()`. Sostituisce il vecchio `cellWarningThreshold`, eliminato (un valore salvato in `localStorage` con quella chiave viene ignorato). Il livello rosso è il riferimento delle previsioni nel pannello della cella.

## Dipendenze in ingresso

Nessuna. Questo script viene caricato direttamente da `index.html`.

## Dipendenze in uscita

Nessuna. Questo script non chiama altri moduli.

## Stato globale modificato

- `GameConfig`: oggetto globale con tutti i parametri. All'avvio, gli eventuali valori salvati in `localStorage` (chiave `GAME_CONFIG_STORAGE_KEY`) vengono riapplicati prima che la griglia venga costruita.
- `GameConfigDefaults`: snapshot dei valori di default veri, creato prima di applicare eventuali valori persistiti. Usato da `debug.js` per il reset.
- `GAME_CONFIG_STORAGE_KEY`: costante con la chiave `localStorage` usata per salvare/caricare la configurazione.
- `gameTimeSec`: variabile globale che accumula il tempo di gioco effettivo (inizializzata a 0).

## Note per modifiche

- Ogni nuovo parametro di gioco va aggiunto a `GameConfig` e contestualmente esposto nel pannello di debug (in `index.html` con id `cfg-<nomeParametro>`, gestito da `05_Debug.md`).
- I parametri derivati non vanno mai salvati come costanti: vanno ricalcolati ogni volta che servono.
- I parametri strutturali (`hexCenterDistanceKm`, `pixelsPerKm`, `worldWidth`, `worldHeight`) richiedono il reload della pagina perché la griglia è costruita all'avvio con costanti derivate in `world.js`.
- Modifiche a questo file possono impattare tutti gli altri script, perché tutti leggono da `GameConfig`.
- Quando si aggiunge un parametro che influenza la fisica (es. velocità, consumi), aggiornare la sezione "Parametri GameConfig usati" dei documenti Technical degli script coinvolti.
- La persistenza della configurazione usa `localStorage`: i valori vengono salvati solo al click di "Apply & Reload" (in `debug.js`) e applicati all'avvio. `GameConfigDefaults` non va modificato a runtime.
- I valori salvati nel browser prevalgono sui default di `config.js`: dopo aver cambiato i default (per esempio nel ribilanciamento) bisogna usare "Reset to Defaults" e ricaricare la pagina.