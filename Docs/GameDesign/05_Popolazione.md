# Popolazione e Demografia

## Scopo

Questo documento descrive il sistema di popolazione simulata (pop system), la demografia, il consumo di cibo, la gestione dei lavoratori e la futura crescita demografica. Include tutte le regole attuali e le evoluzioni previste.

Nota sul codice attuale: le regole segnate con "(Batch 8)" sono decise ma non ancora implementate; il segno si toglie alla chiusura del batch.

## Pop system

La popolazione è suddivisa in **gruppi (pop)** con attributi condivisi: occupazione, età, cultura, religione, status sociale, etnia.
Per il prototipo attuale esiste un solo Pop: `gatherer` (raccoglitori).
Ogni Pop ha:

- `type`: tipo di Pop (es. `gatherer`)
- `totalWorkers`: numero totale di individui appartenenti al Pop
- `availableWorkers`: lavoratori disponibili al settlement, pronti per essere assegnati a nuove spedizioni
- `assignedWorkers`: lavoratori che fanno parte di una spedizione, anche mentre questa riposa al settlement
- `localWorkers`: lavoratori assegnati alla raccolta locale nelle celle attorno al campo

---

## Popolazione non assegnata

Oltre ai Pop specializzati, esiste un pool di popolazione non assegnata:

- `settlement.unassignedPopulation`
  Questo pool rappresenta individui generici che non hanno ancora un'occupazione specifica. Possono essere convertiti in lavoratori di un Pop quando necessario (es. assegnazione a una cella locale o creazione di una spedizione).
  Quando un lavoratore viene assegnato a una cella locale, smette di far parte della popolazione non assegnata e diventa membro del Pop `gatherer`. Anche se non parte in spedizione, appartiene comunque al Pop gatherer come lavoratore locale.

---

## Consumo di cibo

Il cibo è l'unica risorsa vitale nel prototipo. Il consumo si divide in base al contesto:

- Popolazione al campo: consuma una razione giornaliera fissa, calcolata a fine giornata per chi si trova al settlement.

- Spedizioni in viaggio: consumano provviste in modo continuo, proporzionalmente al tempo trascorso e con un moltiplicatore maggiore rispetto al riposo.

- Spedizioni durante la raccolta: consumano ancora di più, perché lo sforzo fisico è superiore.
  Il consumo giornaliero della popolazione al campo è:
  
  ```text
  dailyConsumption = popolazioneAlSettlement * foodConsumptionPerPersonPerDay
  ```

dove `popolazioneAlSettlement` comprende la popolazione non assegnata, i lavoratori locali e i membri delle squadre al settlement (a riposo o in attesa di provviste). Le squadre fuori non mangiano dalla razione: chi è in spedizione non deve consumare cibo due volte (Batch 8, chiude B11). Conta dove si trova la squadra al momento del controllo giornaliero.

Nota sul codice attuale: `totalPopulation` comprende anche i lavoratori in spedizione, che consumano sia la razione sia le provviste (B11). Se le scorte arrivano a zero non succede nulla: restano a 0 senza avvisi. Da correggere nel Batch 8 (vedi "Fame").

---

## Fame (Batch 8)

Regola minima dello Sprint 1. Si attiva e disattiva con un interruttore nel pannello debug ("Starvation"); spenta, la scorta resta a zero e non muore nessuno.

### Al settlement

- A fine giornata, se la scorta non copre il fabbisogno (`dailyConsumption`), la scorta va a zero e restano senza razione `(dailyConsumption - scorta) / foodConsumptionPerPersonPerDay` persone (numero anche frazionario).
- Morti del giorno: `senzaRazione * starvationDeathRate`, dove `starvationDeathRate` è la frazione al giorno di chi resta senza razione che muore. Il tasso è fisso, senza periodo di tolleranza: non essendoci morti naturali, una tolleranza permetterebbe di riprendersi senza conseguenze.
- I decimali si accumulano: quando l'accumulo supera 1 muore una persona. Se in un giorno non c'è fame, l'accumulo si azzera.
- Muoiono solo i presenti al settlement, in quest'ordine, così si salva prima chi produce e la carestia non diventa subito una spirale:
  1. popolazione non assegnata;
  2. membri delle squadre al settlement (a riposo o in attesa), a partire dalla più numerosa; una squadra che arriva a zero sparisce;
  3. lavoratori locali, a partire dall'esagono con densità più bassa (quello che rende meno).
- Le squadre fuori che hanno ancora provviste o cibo non sono toccate dalla fame del settlement.

### In spedizione

- Una squadra fuori consuma prima le provviste, poi il cibo trasportato, sia in viaggio sia in raccolta (vedi `04_Spedizioni.md`).
- Con provviste e cibo a zero i membri muoiono con lo stesso tasso `starvationDeathRate`, distribuito nel tempo di gioco (non a fine giornata), con lo stesso accumulo dei decimali.
- Quando muoiono dei membri la capacità della squadra si riduce e ciò che supera la nuova capacità si perde (vedi `04_Spedizioni.md`, "Ritorno").
- Una squadra che arriva a zero sparisce con quello che trasporta.
- In pratica capita soprattutto alle spedizioni forzate e nei viaggi: in raccolta, sopra il pareggio, il cibo raccolto sfama la squadra.

### Estinzione

Se la popolazione totale arriva a zero è game over: il gioco va in pausa e compare un pannello "The tribe has died out – Day N" con il pulsante "Restart", che ricarica la partita mantenendo i valori del pannello debug salvati (vedi `09_UI.md`).

---

## Assegnazione dei lavoratori

### Priorità di prelievo per le spedizioni

Quando viene creata una spedizione, i lavoratori vengono presi in questo ordine:

1. Dai lavoratori disponibili del Pop `gatherer` (`availableWorkers`).

2. Dalla popolazione non assegnata (`settlement.unassignedPopulation`), che viene prima convertita nel Pop `gatherer` e poi assegnata alla spedizione.

Se non ci sono lavoratori disponibili in nessuno dei due pool, la spedizione non viene creata.

### Assegnazione locale

- I lavoratori locali vengono assegnati manualmente a celle specifiche entro il raggio locale.

- Non sono entità mobili e producono cibo direttamente al campo.

- Quando un lavoratore viene assegnato a una cella locale, diventa membro del Pop `gatherer` e incrementa sia `pop.localWorkers` sia `cell.assignedWorkers`.

- Il lavoratore assegnato viene sempre preso dalla popolazione non assegnata, non dai gatherer disponibili. Togliendolo dalla cella (pulsante `-`) torna popolazione non assegnata.

---

## Riposo dei lavoratori

Dopo una spedizione, i lavoratori devono riposare. Il tempo di riposo è proporzionale alla durata della spedizione appena conclusa:

`restDuration = tripDurationSec * restMultiplier`

Il riposo si applica alla spedizione, non ai singoli lavoratori. Terminato il riposo, la spedizione può ripartire se ci sono ancora lavoratori disponibili nel Pop.

Squadre fisse (deciso nel Batch 8, chiude B3): la spedizione riparte sempre con i propri lavoratori, che restano nella spedizione e tornano al Pop solo sciogliendola (tasto C). Così una spedizione che rientra riparte sempre. A riposo la squadra mangia dalla razione del settlement.

---

## Crescita (Batch 8)

Versione minima dello Sprint 1, speculare alla fame. Si attiva e disattiva con un interruttore separato nel pannello debug ("Growth").

- A fine giornata, dopo il consumo: `giorniDiScorta = scorta / (popolazioneTotale * foodConsumptionPerPersonPerDay)`, sulla popolazione totale (comprese le squadre fuori).
- Se `giorniDiScorta >= growthReserveDays`, nascite del giorno = `popolazioneTotale * growthRatePerDay`.
- I decimali si accumulano come per i morti e si azzerano quando la condizione non vale più: con pochi abitanti servono alcuni giorni di fila di abbondanza.
- I nuovi nati entrano nella popolazione non assegnata: il giocatore deve dar loro un lavoro.
- La crescita dipende dalla scorta accumulata, non dall'attivo giornaliero: chi vede abbondanza, anche non sostenibile, tende a consumarla e se ne accorge quando cala. Il rientro di una spedizione fortunata porta ottimismo e fa crescere la tribù anche senza produzione; poi bisogna sostenerla. Scartato l'attivo giornaliero (raccolto maggiore del consumo): con i rientri a blocchi delle spedizioni salterebbe da un giorno all'altro.
- Asimmetria: si muore più in fretta di quanto si cresce (con i valori di partenza circa dieci volte), così la carestia è una minaccia vera.
- Taratura di `growthRatePerDay`: i valori storici (raccoglitori contemporanei intorno all'1% l'anno) non si possono usare direttamente, perché il gioco comprime il tempo. Dalla storia si prendono la forma (crescita veloce alternata a crolli) e l'asimmetria; il valore si ricava dall'obiettivo di gioco: `ln(capacitàSostenibileLocale / popolazioneIniziale) / giorniEntroCuiArrivaLaPressione`. Con il tasso di partenza la pressione sul raggio locale arriva verso i 20 minuti di gioco nel caso migliore.
- Nel modello la persona in più mangia subito, senza gestazione né infanzia: i cicli di crescita e calo sono più rapidi e bruschi del vero. Diventeranno più realistici con gestazione, età e sesso.

Evoluzioni future: gestazione, età e sesso, tassi variabili con l'abbondanza, deterioramento del cibo che limita gli accumuli (parcheggio), scala del tempo demografico (parcheggio, domanda di visione).

---

## Distinzione per età e sesso (futura)

Dovremo introdurre una distinzione della popolazione per sesso ed età senza dover monitorare ogni singolo abitante. Questo sarà necessario per applicare meccaniche di frizione/resistenza al cambio di occupazione (es. uomini giovani infelici se assegnati alla raccolta perché disonorevole).

L'approccio esatto deve ancora essere definito, ma l'idea è di usare categorie demografiche aggregate piuttosto che individui singoli.

---

## Fedeltà e fazioni (future)

In futuro i Pop potranno avere:

- Cultura e religione diverse

- Fedeltà verso il giocatore o verso altre fazioni

- Rischio di tradimento in base a composizione etnica, culturale e religiosa

Queste meccaniche non sono implementate nel prototipo attuale.

---

## Interazioni con altri sistemi

- Raccolta cibo: i lavoratori locali e le spedizioni sono prelevati dai Pop.

- Spedizioni: le spedizioni prelevano lavoratori dal Pop di origine e li restituiscono quando vengono sciolte; le squadre possono perdere membri per fame.

- Consumo: la popolazione al settlement determina il consumo giornaliero di cibo; la popolazione totale determina i giorni di scorta e la crescita.

- Settlement e raccolta locale: l'area del settlement cresce e cala con la popolazione, quindi crescita e morti cambiano urbanizzazione e raggio locale effettivo; i lavoratori degli esagoni usciti dal raggio vengono liberati (vedi `03_RaccoltaCibo.md`).

- Governo e amministrazione: future forme di governo potranno influenzare la gestione della popolazione.

- Mondo simulato: migrazioni e malattie (future) influenzeranno la demografia.

---

## UI/UX collegata

- Nel riepilogo del campo vengono mostrati i dati sulla popolazione (non assegnata, lavoratori locali, in spedizione, disponibili).

- Fame, crescita e game over: barra in alto, riepilogo, messaggi e pannello di game over sono descritti in `09_UI.md` (Batch 8).

- Nel pannello info della cella selezionata viene mostrato il numero di lavoratori assegnati.

- Sopra ogni cella con lavoratori compare il numero di lavoratori.

- I bottoni `+` e `-` nel pannello `local-worker-panel` permettono di assegnare o rimuovere lavoratori dalla cella selezionata.

---

## Note tecniche (per il programmatore)

- La popolazione non assegnata è un numero intero.

- I Pop hanno contatori separati per lavoratori disponibili, in spedizione e locali.

- L'assegnazione a una cella locale non crea un nuovo Pop: se il Pop gatherer esiste già, viene usato quello.