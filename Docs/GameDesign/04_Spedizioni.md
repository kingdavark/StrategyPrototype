# Spedizioni

## Scopo

Questo documento descrive il funzionamento delle spedizioni: gruppi mobili di lavoratori che si allontanano dal settlement per raccogliere cibo o svolgere altri compiti futuri.

## Definizione

Una spedizione è un'entità mobile sulla mappa, creata prelevando un certo numero di lavoratori da un Pop (inizialmente solo il Pop `gatherer`). La spedizione si muove, raccoglie risorse e torna al settlement per scaricarle.

## Proprietà di una spedizione

- `id`: identificativo univoco
- `popType`: tipo di Pop da cui proviene (es. `gatherer`)
- `workerCount`: numero di individui nella spedizione
- `x`, `y`: posizione continua in pixel
- `targetX`, `targetY`: destinazione corrente
- `speed`: velocità in pixel al secondo (derivata)
- `state`: stato attuale (vedi sotto)
- `maxCapacity`: capacità massima di carico (cibo + provviste)
- `inventory`: oggetto con `provisions` e `food` trasportati
- `areaCenter`: centro dell'area di raccolta assegnata
- `areaRadius`: raggio dell'area di raccolta, in km (velocità di cammino per `areaRadiusHours`)
- `settlementRef`: riferimento al settlement per il ritorno
- `cooldownRemaining`: secondi di riposo rimanenti
- `lastCellEvaluation`: tempo trascorso dall'ultima valutazione esagono
- `isForced`: se true, la spedizione ignora l'esaurimento delle provviste per il ritorno
- `useAssignedArea`: se true, la spedizione raccoglie solo all'interno dell'area assegnata; se false, cerca liberamente entro un raggio mobile centrato su di sé
- `toBeDisbanded`: se true, la spedizione verrà sciolta all'arrivo al settlement
- `tripStartGameTime`: tempo di gioco all'inizio del viaggio (per calcolare il riposo)

---

## Stati di una spedizione

- `travellingToArea`: in viaggio verso l'area di raccolta
- `movingToCell`: in movimento verso un esagono specifico migliore all'interno dell'area
- `gathering`: sta raccogliendo dall'esagono corrente
- `returningToSettlement`: sta tornando al settlement
- `resting`: a riposo al settlement prima di ripartire

---

## Comportamento automatico

### Partenza

- La spedizione riceve provviste dalle scorte del settlement.
- La quantità di provviste è calcolata dinamicamente in base a distanza, velocità, numero di lavoratori e margine di sicurezza.
- Se le provviste calcolate superano la capacità massima, la spedizione parte con meno provviste e tornerà prima.
- Il settlement scala le proprie scorte di cibo della quantità data.

### Viaggio di andata

- La spedizione si muove in linea retta verso il centro dell'area assegnata o verso l'esagono migliore trovato.
- Durante il viaggio consuma provviste in modo continuo:

`consumoViaggio = workers * travelConsumptionPerSec * deltaSec`

### Raccolta

- Arrivata a destinazione, la spedizione inizia a raccogliere dall'esagono in cui si trova: alla creazione è quello del punto cliccato, alle ripartenze è l'esagono migliore dell'area.

- Ogni `cellEvaluationInterval` valuta se spostarsi su un esagono migliore, secondo le regole di "Scelta dell'esagono migliore".

- Se l'esagono corrente è esaurito (densità 0), cerca subito un altro esagono; se non ne trova, rientra.

- Se l'esagono corrente entra nel raggio locale (perché il settlement cresce), per la spedizione è come se fosse esaurito: cerca subito un altro esagono candidato e, se non ne trova, rientra. Se stava camminando verso un esagono diventato locale, lo controlla all'arrivo e riparte.

- Se non trova esagoni migliori, resta su quello corrente finché scatta una condizione di ritorno.

- Durante la raccolta consuma riserve. La priorità di consumo è:
  
  1. Prima le provviste (`provisions`).
  2. Quando le provviste sono esaurite, il cibo raccolto (`food`).
     Il consumo totale per tick è:
  
  `consumoRaccolta = workers * gatheringConsumptionPerSec * deltaSec`
  
  Il cibo raccolto è quindi utilizzabile come riserva durante la spedizione: la spedizione può sostenersi sul posto anche dopo aver esaurito le provviste iniziali.

- Se l'esagono ha `urbanizedFraction = 1`, la spedizione non può raccogliere lì e cerca un altro esagono.

### Ritorno

La spedizione torna al settlement quando UNA di queste condizioni è vera:

1. **Inventario pieno**: `inventory.provisions + inventory.food >= maxCapacity`.

2. **Riserve insufficienti per tornare**: `inventory.provisions + inventory.food <= sogliaRitorno`, dove `sogliaRitorno` è il costo puro del viaggio di ritorno dalla posizione ATTUALE della spedizione al settlement:
   
   `sogliaRitorno = workers * travelConsumptionPerSec * (distanzaAttualeAlSettlement / expeditionSpeed)`
   
   Nessun `safetyMultiplier` in questa soglia: il costo di tornare è noto e deterministico.

3. **Tasso netto di raccolta non conveniente**: `baseGatherRate * density <= gatheringConsumptionPerSec`. La spedizione consuma più di quanto raccoglie, quindi non ha senso restare. Nota: `workers` si semplifica, la condizione dipende solo dalla densità e dai parametri di consumo. La densità di pareggio è `gatheringConsumptionPerSec / baseGatherRate`: sotto quella densità raccogliere costa più cibo di quanto ne dà. Le celle fuori dal raggio locale si rigenerano anche mentre la spedizione le sfrutta (vedi `02_Mappa_Risorse.md`).

4. **Richiamo manuale** (tasto R).

5. **Cancellazione** (tasto C).

Il budget iniziale di provviste (`getProvisionsNeeded`) resta calcolato come in `03_RaccoltaCibo.md`, con `safetyMultiplier`: il margine di sicurezza serve al momento della partenza per coprire imprevisti, non sulla soglia di ritorno.

Nota sul codice attuale: durante i viaggi viene consumato solo il contenuto delle provviste. Quando sono finite, il viaggio di ritorno non consuma il cibo trasportato e risulta gratuito, anche se la soglia di ritorno (condizione 2) ne conta il costo. Da correggere o decidere.

### Scarico e riposo

- Al ritorno al settlement, la spedizione deposita il cibo raccolto in `settlement.foodStock`.
- I lavoratori rientrano nel Pop di origine (`availableWorkers`).
- La spedizione entra in stato `resting` con durata proporzionale alla durata del viaggio appena concluso.
- Se la spedizione era marcata per lo scioglimento (`toBeDisbanded`), viene rimossa.

Nota sul codice attuale: i lavoratori non rientrano nel Pop al ritorno. Restano nella spedizione, che riparte sempre con gli stessi; tornano al Pop (`availableWorkers`) solo sciogliendola (tasto C). Comportamento da decidere.

### Ripartenza

- Terminato il riposo, se ci sono ancora lavoratori disponibili nel Pop e l'area non è stata disattivata, la spedizione riparte automaticamente.
- Le provviste vengono ricalcolate come alla partenza iniziale.
- Se non trova esagoni validi, riprova dopo un intervallo (`dayLengthSeconds * restMultiplier`).

Nota sul codice attuale: la spedizione riparte sempre con i propri lavoratori (vedi nota sopra) e il concetto di "area disattivata" non esiste.

---

## Scelta dell'esagono migliore

- Periodicamente (ogni `cellEvaluationInterval`), la spedizione valuta se spostarsi su un esagono migliore.
- Il punteggio di un esagono è dato da:

`score = density * cellScoreDensityWeight - distance_km * cellScoreDistanceWeight`

- `distance_km` è la distanza tra la posizione attuale della spedizione e il centro dell'esagono, espressa in chilometri reali.

- Il peso `cellScoreDistanceWeight` è calibrato in punti per km, non in punti per pixel: il comportamento della spedizione resta invariato al variare di `pixelsPerKm`.

- Si passa a un nuovo esagono se il punteggio è maggiore del punteggio corrente moltiplicato per `cellSwitchScoreThreshold`.

- Il nuovo esagono deve avere densità >= `cellAbandonThreshold`. Questa soglia non fa partire la ricerca: la valutazione avviene comunque a ogni intervallo.

- Le spedizioni non lavorano mai negli esagoni del raggio locale (raggio dell'area occupata dal settlement più raggio locale): quell'area è riservata alla raccolta locale. L'esclusione vale in entrambe le modalità e comprende anche l'esagono del settlement.

### Geometria dell'area di raccolta

Il raggio della spedizione si misura in ore di cammino, come il raggio locale: `raggioKm = walkingSpeedKmh * areaRadiusHours`. Rappresenta la capacità del gruppo di perlustrare la zona e trovare occasioni migliori in un tempo ragionevole. Se cambiano la velocità di cammino o `areaRadiusHours` cambia l'area; se cambia `pixelsPerKm` (solo scala visiva) l'area in km resta uguale.

Un esagono è candidato se:

- il suo centro è dentro il cerchio di ricerca (distanza euclidea, test circolare);
- il suo centro è fuori dal raggio locale effettivo (raggio dell'area occupata dal settlement più raggio locale);
- ha densità maggiore di 0 e non è del tutto urbanizzato.

Il cerchio di ricerca dipende dal caso:

- **Area assegnata**: centro in `areaCenter`, raggio `raggioKm`, fisso. Vale sia alla partenza sia durante la raccolta.
- **Modalità automatica, durante la raccolta**: centro nella posizione corrente della spedizione, raggio `raggioKm`. Il cerchio segue la spedizione.
- **Modalità automatica, alla partenza dal settlement**: centro nel settlement, raggio = raggio locale effettivo + `raggioKm`. Con il raggio normale il cerchio cadrebbe tutto dentro il raggio locale e non ci sarebbero candidati.

Punteggio, soglia di cambio e `cellAbandonThreshold` non cambiano.

---

## Modalità operative

### Area assegnata (`useAssignedArea = true`)

- La spedizione raccoglie solo all'interno del cerchio definito da `areaCenter` e dal raggio della spedizione, esclusi gli esagoni del raggio locale. Gli esagoni più fertili fuori dall'area non vengono usati, anche se convenienti.
- La scelta iniziale e i cambi esagono avvengono tramite `findBestCellInArea`.

### Modalità automatica (`useAssignedArea = false`)

- La spedizione cerca da sola l'esagono migliore dentro un cerchio centrato sulla propria posizione corrente (`findBetterCell`), fuori dal raggio locale.
- Non ha un'area prestabilita: il cerchio si sposta con la spedizione. Procede a tappe: sceglie un esagono, ci cammina, raccoglie e da lì ne sceglie un altro entro il raggio. Le tappe si possono concatenare e allontanare la spedizione dal settlement senza un limite geografico; la limitano solo le condizioni di ritorno (vedi B1, B2 e D2 in `STATO.md`).
- Da non confondere con le "spedizioni automatiche" create con il tasto destro sul campo, rimosse in MVP1.

### Modalità forzata (`isForced = true`)

- La spedizione non torna al settlement per esaurimento provviste.
- Continua a raccogliere finché l'inventario non è pieno, il tasso netto di raccolta non diventa sconveniente o il giocatore ordina il ritorno.

---

## Interazione del giocatore

- **Click destro su mappa** (con settlement selezionato o spedizione selezionata), **fuori dal raggio di raccolta locale**: crea una nuova spedizione di raccolta o aggiorna l'area di una esistente.

- **Click destro dentro il raggio di raccolta locale**: non crea spedizioni né aggiorna aree, e mostra un messaggio temporaneo ("Area non valida"). Quell'area è riservata alla raccolta locale.

- **Shift + click destro** (fuori dal raggio locale): crea una spedizione forzata.

- **Tasto R**: richiama la spedizione selezionata al settlement.

- **Tasto F**: attiva/disattiva la modalità forzata.

- **Tasto A**: attiva/disattiva la modalità automatica (area assegnata vs libera).

- **Tasto C**: cancella la spedizione selezionata. Se è al settlement, viene sciolta immediatamente; altrimenti torna al settlement e poi viene rimossa.

- **Click su una spedizione**: la seleziona e mostra le informazioni. Quando una spedizione è selezionata, la sua area di raccolta è visualizzata con lo stesso criterio del raggio locale del settlement: **bordo esterno esagonale** delle celle incluse (quelle il cui centro cade entro il raggio della spedizione e fuori dal raggio locale: gli esagoni del raggio locale non fanno parte dell'area), formando un unico contorno. Nessun lato interno tra due celle incluse viene disegnato.

---

## Priorità di assegnazione lavoratori

Quando viene creata una spedizione, i lavoratori vengono presi in questo ordine:

1. Dai lavoratori disponibili del Pop gatherer (`availableWorkers`).
2. Dalla popolazione non assegnata (`settlement.unassignedPopulation`) → vengono spostati nel Pop gatherer e poi prelevati.

Se non ci sono lavoratori disponibili in nessuno dei due pool, la spedizione non viene creata.

In futuro il giocatore potrà scegliere da quale pool pescare; fino ad allora l'ordine sopra è il default.

---

## Note a lungo termine

- In futuro, le spedizioni potranno essere composte da individui di Pop diversi (es. un gatherer cristiano e uno musulmano).
- Il settlement potrà spostarsi fisicamente durante le migrazioni o il nomadismo; tutte le spedizioni attive aggiorneranno il punto di ritorno alla nuova posizione.
- Le spedizioni potranno trasportare risorse diverse (legna, carne, pesce, assi) con inventari differenziati.

---

## Interazioni con altri sistemi

- Popolazione: le spedizioni prelevano e restituiscono lavoratori al Pop di origine.
- Risorse: riducono la densità degli esagoni di raccolta e portano cibo al settlement.
- Tempo: consumano provviste in tempo reale.
- UI: mostrano stato, inventario e percorsi quando selezionate.

---

## Formule di riferimento

Le formule per consumo, provviste e riposo sono descritte in `03_RaccoltaCibo.md`. Qui si richiamano solo quelle specifiche:

- Consumo viaggio: `workers * travelConsumptionPerSec * deltaSec`
- Consumo raccolta: `workers * gatheringConsumptionPerSec * deltaSec`
- Provviste necessarie: vedi `03_RaccoltaCibo.md`
- Riposo: `tripDuration * restMultiplier`