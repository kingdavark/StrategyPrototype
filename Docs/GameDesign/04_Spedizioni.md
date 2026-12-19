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
- In attesa di provviste: variante del riposo. La spedizione è al settlement e non parte perché le provviste disponibili non coprono andata e ritorno verso nessuna cella valida (vedi "Ripartenza"). A schermo: "waiting for provisions".

---

## Comportamento automatico

### Partenza

- La spedizione riceve provviste dalle scorte del settlement.
- La quantità di provviste è calcolata dinamicamente in base a distanza, velocità, numero di lavoratori e margine di sicurezza (vedi `03_RaccoltaCibo.md`, "Provviste per spedizioni").
- Se le provviste calcolate superano la capacità massima, o le scorte non bastano, la spedizione parte con meno provviste e tornerà prima.
- Minimo per partire: le provviste devono superare il costo puro di andata e ritorno verso la destinazione, senza margine di sicurezza. Sotto il minimo la spedizione non parte (vedi "Ripartenza"); con il clic destro non viene creata. Le spedizioni forzate partono comunque.
- Il settlement scala le proprie scorte di cibo della quantità data.

### Viaggio di andata

- La spedizione si muove in linea retta verso il centro dell'area assegnata o verso l'esagono migliore trovato.
- Durante il viaggio consuma riserve in modo continuo, con la stessa priorità della raccolta: prima le provviste, poi il cibo trasportato (Batch 8, chiude B1):

`consumoViaggio = workers * travelConsumptionPerSec * deltaSec`

- Vale anche per il viaggio di ritorno: finite le provviste, il ritorno consuma il cibo raccolto.

### Raccolta

- Arrivata a destinazione, la spedizione inizia a raccogliere dall'esagono in cui si trova: alla creazione è quello del punto cliccato, alle ripartenze è l'esagono migliore dell'area.

- Ogni `cellEvaluationInterval` valuta se spostarsi su un esagono migliore, secondo le regole di "Scelta dell'esagono migliore".

- Se l'esagono corrente è esaurito (densità 0) o scende sotto il pareggio delle spedizioni, cerca subito un altro esagono valido; se non ne trova, rientra.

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

3. **Tasso netto di raccolta non conveniente**: `baseGatherRate * density <= gatheringConsumptionPerSec`. La spedizione consuma più di quanto raccoglie, quindi non ha senso restare. Dal Batch 8 prima cerca un altro esagono valido nel cerchio di ricerca e rientra solo se non lo trova. Nota: `workers` si semplifica, la condizione dipende solo dalla densità e dai parametri di consumo. La densità di pareggio è `gatheringConsumptionPerSec / baseGatherRate`: sotto quella densità raccogliere costa più cibo di quanto ne dà. Le celle fuori dal raggio locale si rigenerano anche mentre la spedizione le sfrutta (vedi `02_Mappa_Risorse.md`).

4. **Richiamo manuale** (tasto R).

5. **Cancellazione** (tasto C).

Il budget iniziale di provviste (`getProvisionsNeeded`) resta calcolato come in `03_RaccoltaCibo.md`, con `safetyMultiplier`: il margine di sicurezza serve al momento della partenza per coprire imprevisti, non sulla soglia di ritorno.

Capacità e perdite: la capacità è `maxCapacityPerWorker` per il numero di lavoratori. Se muoiono dei membri la capacità si riduce e ciò che supera la nuova capacità si perde, partendo dal cibo e poi dalle provviste; se poi l'inventario è pieno, scatta la condizione 1. Con il solo cibo non capita (in spedizione si muore solo a riserve zero), ma la regola vale per i materiali futuri.

### Scarico e riposo

- Al ritorno al settlement, la spedizione deposita il cibo raccolto in `settlement.foodStock`.
- Squadre fisse (deciso nel Batch 8, chiude B3): i lavoratori restano nella spedizione, che riposa e riparte sempre con la stessa squadra. Tornano al Pop (`availableWorkers`) solo sciogliendola (tasto C). Così una spedizione che rientra riparte sempre.
- La spedizione entra in stato `resting` con durata proporzionale alla durata del viaggio appena concluso.
- A riposo o in attesa la squadra mangia dalla razione del settlement e può morire di fame con i cittadini (vedi `05_Popolazione.md`).
- Se la spedizione era marcata per lo scioglimento (`toBeDisbanded`), viene rimossa.

### Ripartenza

- Terminato il riposo, se l'area non è stata disattivata, la spedizione riparte automaticamente con la sua squadra.
- Le provviste vengono ricalcolate come alla partenza iniziale.
- Ricerca con provviste scarse (Batch 8, chiude B2): sia in modalità automatica sia nell'area assegnata, la ricerca considera solo gli esagoni il cui costo puro di andata e ritorno è coperto dalle provviste disponibili (le minori tra scorte e capacità). Se le scorte non bastano per l'esagono migliore, la spedizione ripiega su uno più vicino.
- Se non trova esagoni validi, o nessuno è coperto dalle provviste, resta al settlement (in attesa di provviste nel secondo caso, con un messaggio la prima volta) e riprova dopo un intervallo (`dayLengthSeconds * restMultiplier`).
- In futuro il giocatore vedrà le spedizioni ferme, il motivo e gli eventuali ripieghi in un elenco, con avvisi (backlog).


Nota sul codice attuale: il concetto di "area disattivata" non esiste.

---

## Scelta dell'esagono migliore

- Periodicamente (ogni `cellEvaluationInterval`), la spedizione valuta se spostarsi su un esagono migliore.

### Punteggio (Batch 8, chiude B7 e B10)

Il punteggio stima il cibo netto per lavoratore al giorno che la spedizione otterrebbe spostandosi sull'esagono, su un orizzonte di tempo `cellScoreHorizonHours` (ore di gioco). L'orizzonte è il periodo su cui si fa il confronto: il cammino si paga una volta sola, il guadagno dura finché si resta. Più l'orizzonte è corto, più la distanza pesa e le spedizioni diventano stanziali. Tutti i tempi sono in giorni di gioco.

`resaNetta = baseGatherRate * density * dayLengthSeconds - gatheringConsumptionMultiplier * foodConsumptionPerPersonPerDay` (cibo per lavoratore al giorno)

`tempoCammino = distanzaKm / walkingSpeedKmh / 24`

`tempoRitornoExtra = (distanzaDalSettlementEsagono - distanzaDalSettlementAttuale) / walkingSpeedKmh / 24`

`costoViaggioGiorno = travelConsumptionMultiplier * foodConsumptionPerPersonPerDay`

`score = [ resaNetta * (H - tempoCammino) - costoViaggioGiorno * tempoCammino - costoViaggioGiorno * tempoRitornoExtra ] / H`, con `H = cellScoreHorizonHours / 24`

- `distanzaKm` è la distanza tra la posizione attuale della spedizione e il centro dell'esagono, in km reali: il comportamento non cambia al variare di `pixelsPerKm`.
- Il primo termine è il raccolto atteso: mentre cammina la spedizione non raccoglie. Il secondo è il cibo mangiato camminando.
- Il terzo è il costo del ritorno in più: alla fine la spedizione torna al settlement, e un esagono più lontano da casa allunga quel viaggio (costo), uno più vicino lo accorcia (vantaggio). Ha un valore basso sulle distanze brevi e da solo non può causare uno spostamento.
- Per l'esagono in cui si trova la spedizione, cammino e ritorno extra valgono zero: il punteggio è la sua resa netta.
- Si passa a un nuovo esagono se il suo punteggio è maggiore del punteggio corrente moltiplicato per `cellSwitchScoreThreshold`. Man mano che l'esagono corrente si consuma, spostarsi diventa più facile.
- Un esagono è valido come destinazione solo se la densità supera il pareggio delle spedizioni e il punteggio è positivo.
- Eliminati: `cellScoreDensityWeight`, `cellScoreDistanceWeight` (pesi fissi non legati al consumo) e `cellAbandonThreshold` (vietava solo le destinazioni sotto una soglia, senza avviare la ricerca; il pareggio delle spedizioni ne prende il posto).

Esempi con i valori di partenza (raccolta 10 al giorno a densità 1, consumo 1,5 in raccolta e 1,25 in viaggio, 1 km = 1/96 di giorno, orizzonte 1 giorno, margine di cambio 10%). I numeri servono solo a spiegare la formula: i valori veri stanno in `config.js`.

- Densità simili: esagono corrente a 0,59 (punteggio 4,40); candidato a 0,60 a 1 km, alla stessa distanza da casa: 4,50 × 0,99 − 0,01 = 4,44. Serve 4,84: resta.
- Esagono consumato: corrente a 0,20 (0,50); candidato a 0,45 a 3 km, 3 km più lontano da casa: 3,00 × 0,97 − 0,04 − 0,04 = 2,83. Serve 0,55: si sposta.
- Peso della distanza: corrente a 0,30 (1,50, serve 1,65); candidato a 0,32 a 1 km, 1 km più lontano da casa: 1,70 × 0,99 − 0,01 − 0,01 = 1,66, si sposta; lo stesso candidato a 5 km, 5 km più lontano da casa: 1,70 × 0,95 − 0,07 − 0,07 = 1,48, resta.

Conseguenza: dentro il raggio di ricerca (pochi km) la distanza pesa solo sui guadagni piccoli; a impedire gli spostamenti inutili è soprattutto il margine `cellSwitchScoreThreshold`.

- Le spedizioni non lavorano mai negli esagoni del raggio locale (raggio dell'area occupata dal settlement più raggio locale): quell'area è riservata alla raccolta locale. L'esclusione vale in entrambe le modalità e comprende anche l'esagono del settlement.

### Geometria dell'area di raccolta

Il raggio della spedizione si misura in ore di cammino, come il raggio locale: `raggioKm = walkingSpeedKmh * areaRadiusHours`. Rappresenta la capacità del gruppo di perlustrare la zona e trovare occasioni migliori in un tempo ragionevole. Se cambiano la velocità di cammino o `areaRadiusHours` cambia l'area; se cambia `pixelsPerKm` (solo scala visiva) l'area in km resta uguale.

Un esagono è candidato se:

- il suo centro è dentro il cerchio di ricerca (distanza euclidea, test circolare);
- il suo centro è fuori dal raggio locale effettivo (raggio dell'area occupata dal settlement più raggio locale);
- ha densità maggiore del pareggio delle spedizioni (Batch 8; prima bastava maggiore di 0) e non è del tutto urbanizzato;
- alla partenza dal settlement: il costo puro di andata e ritorno è coperto dalle provviste disponibili, cioè dalle minori tra scorte e capacità (vedi "Ripartenza").

Il cerchio di ricerca dipende dal caso:

- **Area assegnata**: centro in `areaCenter`, raggio `raggioKm`, fisso. Vale sia alla partenza sia durante la raccolta.
- **Modalità automatica, durante la raccolta**: centro nella posizione corrente della spedizione, raggio `raggioKm`. Il cerchio segue la spedizione.
- **Modalità automatica, alla partenza dal settlement**: centro nel settlement, raggio = raggio locale effettivo + `raggioKm`. Con il raggio normale il cerchio cadrebbe tutto dentro il raggio locale e non ci sarebbero candidati.

Punteggio e soglia di cambio non cambiano.

---

## Modalità operative

### Area assegnata (`useAssignedArea = true`)

- La spedizione raccoglie solo all'interno del cerchio definito da `areaCenter` e dal raggio della spedizione, esclusi gli esagoni del raggio locale. Gli esagoni più fertili fuori dall'area non vengono usati, anche se convenienti.
- La scelta iniziale e i cambi esagono avvengono tramite `findBestCellInArea`.

### Modalità automatica (`useAssignedArea = false`)

- La spedizione cerca da sola l'esagono migliore dentro un cerchio centrato sulla propria posizione corrente (`findBetterCell`), fuori dal raggio locale.
- Non ha un'area prestabilita: il cerchio si sposta con la spedizione. Procede a tappe: sceglie un esagono, ci cammina, raccoglie e da lì ne sceglie un altro entro il raggio. Le tappe si possono concatenare e allontanare la spedizione dal settlement senza un limite geografico; la limitano le condizioni di ritorno, il costo del ritorno (che dal Batch 8 consuma cibo) e, in misura minima, il costo del ritorno in più nel punteggio (vedi D2 in `STATO.md`).
- Da non confondere con le "spedizioni automatiche" create con il tasto destro sul campo, rimosse in MVP1.

### Modalità forzata (`isForced = true`)

- La spedizione non torna al settlement per esaurimento provviste.
- Continua a raccogliere finché l'inventario non è pieno, il tasso netto di raccolta non diventa sconveniente o il giocatore ordina il ritorno.
- Parte anche se le provviste non coprono andata e ritorno. Senza provviste né cibo i membri muoiono di fame (vedi `05_Popolazione.md`, "Fame"): è un azzardo del giocatore.

---

## Interazione del giocatore

- **Click destro su mappa** (con settlement selezionato o spedizione selezionata), **fuori dal raggio di raccolta locale**: crea una nuova spedizione di raccolta o aggiorna l'area di una esistente. Su una spedizione a riposo il riposo continua: il punto cliccato diventa la prossima destinazione e la partenza segue la regola delle provviste. Su una spedizione fuori sposta solo l'area, senza controllo delle provviste (in viaggio restano attive le condizioni di ritorno).

- **Click destro dentro il raggio di raccolta locale**: non crea spedizioni né aggiorna aree, e mostra un messaggio temporaneo ("Area non valida"). Quell'area è riservata alla raccolta locale.

- **Shift + click destro** (fuori dal raggio locale): crea una spedizione forzata, anche senza provviste sufficienti.

- **Provviste insufficienti**: se le provviste disponibili non coprono andata e ritorno verso il punto cliccato, la spedizione non viene creata e compare il messaggio temporaneo "Not enough provisions for this destination".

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

- Popolazione: le spedizioni prelevano lavoratori dal Pop di origine e li restituiscono quando vengono sciolte. Fame e morti delle squadre sono in `05_Popolazione.md`.
- Risorse: riducono la densità degli esagoni di raccolta e portano cibo al settlement.
- Tempo: consumano provviste in tempo reale.
- UI: mostrano stato, inventario e percorsi quando selezionate.

---

## Formule di riferimento

Le formule per consumo, provviste e riposo sono descritte in `03_RaccoltaCibo.md`. Qui si richiamano solo quelle specifiche:

- Consumo viaggio: `workers * travelConsumptionPerSec * deltaSec`
- Consumo raccolta: `workers * gatheringConsumptionPerSec * deltaSec`
- Minimo per partire: `workers * travelConsumptionPerSec * tempoAndataRitorno` (senza margine)
- Punteggio degli esagoni: vedi "Scelta dell'esagono migliore"
- Provviste necessarie: vedi `03_RaccoltaCibo.md`
- Riposo: `tripDuration * restMultiplier`