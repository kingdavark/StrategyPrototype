# Raccolta del Cibo

## Scopo

Questo documento descrive come funziona la raccolta di cibo vegetale, sia tramite lavoratori locali assegnati agli esagoni attorno al settlement, sia tramite spedizioni che si spostano sulla mappa. Include formule, consumo, provviste, previsioni e avvisi.

Nota sul codice attuale: le regole segnate con "(Batch 8)" sono decise ma non ancora implementate; il segno si toglie alla chiusura del batch.

## Tipi di raccolta

### Raccolta locale

- Il raggio locale è definito come il percorso che un pendolare può fare in mezza giornata di lavoro:
  - `localGatherRadiusKm = walkingSpeedKmh * hoursWalkingRadius`
  - `hoursWalkingRadius`: ore di cammino (parametro configurabile, valore in `config.js`)
  - Convertito in pixel con `pixelsPerKm`
- Il raggio parte dal bordo dell'area occupata dal settlement, non dal centro: un esagono è valido se la distanza tra il suo centro e il centro del settlement è `<= settlementRadiusPx + localGatherRadiusPx`

### Spedizioni di raccolta

- Gruppi mobili di lavoratori che si spostano sulla mappa per raccogliere cibo fuori dal raggio locale.
- Possono avere un'area di raccolta assegnata oppure cercare liberamente entro un raggio mobile; in entrambi i casi non lavorano negli esagoni del raggio locale (vedi `04_Spedizioni.md`).
- Le spedizioni consumano provviste durante il viaggio e la raccolta, e riportano il cibo al settlement.

---

## Formule di raccolta

Tasso di raccolta per esagono (al secondo):

`gatherRate = baseGatherRate * density * workers`

dove `density` è la densità attuale dell'esagono e `workers` il numero di lavoratori.

Riduzione della densità (al secondo):

`densityReduction = gatherRate * densityReductionPerFood / (1 - urbanizedFraction)`

La densità segue un decadimento esponenziale:

`d(t) = d0 * exp(-k * t)`
`k = workers * baseGatherRate * densityReductionPerFood / (1 - urbanizedFraction)`

La riduzione della densità avviene solo sull'esagono esatto su cui lavorano i lavoratori (riduzione puntuale).

Se `urbanizedFraction = 1`, l'esagono è interamente coperto dal settlement: la raccolta è impossibile e i lavoratori eventualmente assegnati vengono liberati automaticamente con un avviso. Nota sul codice attuale: i lavoratori vengono liberati subito, con un messaggio temporaneo e uno in console, ma senza banner (vedi "Avvisi per liberazione automatica dei lavoratori").

---

## Rigenerazione e sostenibilità

La regola di rigenerazione è in `02_Mappa_Risorse.md`.

Raccolta e rigenerazione agiscono insieme sulla stessa cella. Con `w` lavoratori, velocità di recupero `r` e tetto `T`:

- Riduzione relativa di densità al giorno per lavoratore: `e = baseGatherRate * dayLengthSeconds * densityReductionPerFood / (1 - urbanizedFraction)`.
- Velocità netta: `a = r - e * w`. La densità segue `dD/dt = a * D - (r/T) * D^2` (tempo in giorni).
- Densità di equilibrio: `D* = T * a / r = T * (1 - e * w / r)`, se `a > 0`. Se `a <= 0` la cella tende a zero.
- Limite di sfruttamento: `r / e` lavoratori. Oltre questo numero la cella si esaurisce.
- Resa giornaliera all'equilibrio: `baseGatherRate * dayLengthSeconds * w * D*`.
- Resa sostenibile massima di una cella (raggiunta con `r / (2e)` lavoratori): `T * r * (1 - urbanizedFraction) / (4 * densityReductionPerFood)`.
- Capacità sostenibile del raggio locale: somma della resa sostenibile massima delle celle del raggio locale. Va confrontata con il consumo giornaliero. È un massimo teorico: richiede lavoratori distribuiti in modo ottimale. Se scende sotto il consumo, il territorio non basta più, qualunque sia la distribuzione dei lavoratori.
- Pareggio locale: `foodConsumptionPerPersonPerDay / (baseGatherRate * dayLengthSeconds)`. È la densità sotto cui un lavoratore non nutre nemmeno sé stesso.
- Pareggio delle spedizioni: `gatheringConsumptionPerSec / baseGatherRate` (vedi `04_Spedizioni.md`). Rispetto al pareggio locale è più alto, perché in raccolta una spedizione consuma più di una persona al settlement (`gatheringConsumptionMultiplier`).

Questi valori sono dati di gioco calcolati dal sistema, non per forza mostrati al giocatore: in futuro potranno essere nascosti, stimati o sbloccati da tecnologia (vedi `09_UI.md`).

---

## Consumo di cibo

Popolazione al settlement: consuma una razione giornaliera fissa, calcolata a fine giornata per chi si trova al settlement (Batch 8, chiude B11):

`dailyConsumption = popolazioneAlSettlement * foodConsumptionPerPersonPerDay`

dove `popolazioneAlSettlement` comprende non assegnati, lavoratori locali e squadre a riposo o in attesa. Le squadre fuori (in viaggio, in raccolta, al rientro) non mangiano dalla razione: consumano in continuo le proprie riserve. Chi è in spedizione non deve consumare cibo due volte. Conta dove si trova la squadra al momento del controllo giornaliero: chi rientra poco prima mangia sia in viaggio sia a casa per quella frazione di giornata, un'approssimazione accettata. Cosa succede se la razione non basta è in `05_Popolazione.md` ("Fame").

Nota sul codice attuale: la razione conta l'intera popolazione, comprese le squadre fuori, che quindi consumano due volte (B11). Da correggere nel Batch 8.

Spedizioni in viaggio: consumano provviste in modo continuo, proporzionalmente al tempo trascorso e con un moltiplicatore maggiore rispetto al riposo:

`travelConsumptionPerSec = baseConsumptionPerSec * travelConsumptionMultiplier`

Spedizioni durante la raccolta: consumano ancora di più:

`gatheringConsumptionPerSec = baseConsumptionPerSec * gatheringConsumptionMultiplier`

`baseConsumptionPerSec` deriva da:

`baseConsumptionPerSec = foodConsumptionPerPersonPerDay / dayLengthSeconds`

---

## Provviste per spedizioni

Le provviste assegnate a una spedizione non sono un numero fisso, ma vengono calcolate alla partenza e a ogni ripartenza. Il calcolo considera:

- Distanza da percorrere (andata e ritorno), in km
- Velocità di cammino
- Numero di lavoratori
- Margine di sicurezza per imprevisti

Formula:

`provisionsNeeded = workerCount * travelConsumptionPerSec * tempoAndataRitorno * safetyMultiplier`

dove `tempoAndataRitorno` è il tempo necessario a percorrere due volte la distanza (in km) alla velocità di cammino.

Le provviste vengono prese dalle scorte del settlement. La spedizione prende il più piccolo di tre numeri: le provviste calcolate (con margine), le scorte del settlement e la propria capacità di carico. Esempio: vorrebbe 12, la scorta ne ha 8, può portarne 25: prende 8, parte con meno provviste e tornerà prima.

Minimo per partire (Batch 8, chiude B2): se le provviste prese non superano il costo puro di andata e ritorno (`workerCount * travelConsumptionPerSec * tempoAndataRitorno`, senza margine), la spedizione non parte. Alla ripartenza cerca un esagono più vicino coperto dalle provviste disponibili e, se non lo trova, resta in attesa al settlement; alla creazione con il clic destro non viene creata. Le spedizioni forzate partono comunque. Dettagli in `04_Spedizioni.md` ("Ripartenza" e "Interazione del giocatore"). Con le scorte basse nasce una scelta: le provviste date a una spedizione tolgono razioni a chi resta.

Nota: il `safetyMultiplier` si applica SOLO al budget iniziale di partenza, non alla soglia di ritorno. Durante la raccolta, la spedizione può consumare anche il cibo raccolto come riserva (vedi `04_Spedizioni.md`, sezione "Ritorno"). La soglia di ritorno è calcolata sul costo puro del viaggio, senza margine di sicurezza.

Nota sul codice attuale: con le scorte a zero una spedizione non forzata parte senza provviste, rientra subito e ripete il ciclo a ogni riposo (B2). Da correggere nel Batch 8.

---

## Riposo dopo la spedizione

Dopo una spedizione, i lavoratori devono riposare. Il tempo di riposo è proporzionale alla durata della spedizione appena conclusa:

`restDuration = tripDurationSec * restMultiplier`

Spedizioni lunghe richiedono riposi più lunghi.

---

## Previsioni sugli esagoni

Per ogni esagono selezionato (in modalità settlement) con `w` lavoratori si usano `e`, `a` e `D*` della sezione precedente, `b = r / T` e `L` = livello nero di allerta (il pareggio locale `P`). Vengono calcolati:

- Densità di equilibrio con i lavoratori attuali (`D*`). Se `a <= 0` la previsione dice che la cella si esaurisce.
- Limite di sfruttamento della cella, in lavoratori (`r / e`).
- Resa giornaliera all'equilibrio.
- Giorni al livello nero, se `D > L` e ci sono lavoratori: `t = (1/a) * ln[ L * (a - b*D) / (D * (a - b*L)) ]`. Se `a = 0`: `t = (1/b) * (1/L - 1/D)`. Se l'equilibrio sta sopra `L`, il livello nero non viene raggiunto e la previsione dice "si stabilizza a X%". Senza lavoratori non c'è previsione. Il riferimento è il livello nero e non il rosso perché deriva dalle regole (sotto il pareggio locale un lavoratore raccoglie meno di quanto consuma) e non da un parametro di taratura.
- Aumento di raccolta al giorno aggiungendo un lavoratore: `baseGatherRate * dayLengthSeconds * D`.
- Con un lavoratore in più: nuova densità di equilibrio e nuovi giorni al livello nero.
- Tendenza al giorno: variazione netta della densità, `a * D - b * D^2`, espressa sulla stessa scala percentuale con cui si mostra la densità (per esempio da 50% a 49,5% vale -0,5). L'etichetta a schermo deve rendere chiaro che riguarda la densità: la sigla "pp/day" non è abbastanza chiara.

Le vecchie previsioni "cibo rimanente fino alla soglia", "cibo totale rimanente" e "giorni risparmiati con un lavoratore in più" sono eliminate: con la rigenerazione perdono significato.

Regole di visualizzazione: le celle con tetto zero o totalmente urbanizzate non hanno previsioni. Senza lavoratori i giorni al livello nero sono un trattino. Se la densità è già sotto il livello nero, la previsione lo dice. La freccia "uguale" compare solo se la tendenza è praticamente nulla.

Testi a schermo (Batch 8): "Days to black" al posto di "Days to red", anche nella riga con un lavoratore in più, con gli stessi casi già gestiti per il rosso ("stabilizes at…", "already below black level"); la tendenza diventa "Density trend: ↓ −0.80 pts/day" (punti percentuali di densità al giorno).

Nota sul codice attuale: le previsioni usano ancora il livello rosso come riferimento e la tendenza ha l'etichetta "pp/day". Da correggere nel Batch 8.

---

## Avvisi di soglia

Sostituisce la soglia unica `cellWarningThreshold`, eliminata.

- Quattro livelli sulla densità assoluta della cella, calcolati dal pareggio locale `P` (vedi "Rigenerazione e sostenibilità") e da un passo (`alertStepDensity`, in densità): nero sotto `P`, rosso sotto `P + passo`, arancione sotto `P + 2 * passo`, giallo sotto `P + 3 * passo`. Se cambiano raccolta o consumo, i livelli si spostano da soli.
- Valgono solo per i lavoratori locali: una cella è in allerta se ha almeno un lavoratore e la densità è sotto uno dei livelli. Le celle totalmente urbanizzate e quelle fuori dal raggio locale (dove non ci sono lavoratori locali, comprese quelle delle spedizioni) non hanno allerta. Il controllo gira su tutte le celle, non solo su quelle con lavoratori. Se i lavoratori vengono tolti o la cella si riprende, l'allerta sparisce da sola (chiude B8).
- Indicatore persistente: triangolo del colore del livello.
  - In modalità settlement: sopra l'esagono.
  - In modalità mappa: sopra il settlement, con il livello più grave tra le celle in allerta.
- Messaggio temporaneo a schermo (stesso meccanismo del messaggio per il click nell'area locale, circa 3 secondi) quando una cella con lavoratori peggiora fino al livello rosso o nero. Se più celle peggiorano insieme, il messaggio è un conteggio (per esempio "3 celle in allerta"). Non ricompare finché il livello non peggiora di nuovo, e non compare quando la cella si riprende. Compare anche quando si assegna un lavoratore a una cella già in rosso o nero; per giallo e arancione non compare mai. Il messaggio in console alla prima entrata in allerta resta come strumento di debug.
- Le soglie sono assolute: una cella con tetto basso (per esempio un deserto) con lavoratori sta di fatto sempre in allerta. Con l'arrivo dei terreni si potrà valutare se renderle relative al tetto.
- Il riferimento delle previsioni è il livello nero (il pareggio locale), non il rosso: il rosso resta un avviso con margine.

Nota sul codice attuale: i testi dei messaggi di allerta sono in inglese ("Cell (cx, cy) in red alert", "N cells in alert").

### Avvisi per liberazione automatica dei lavoratori

Quando i lavoratori vengono liberati automaticamente (es. esagono totalmente urbanizzato, esagono uscito dal raggio locale perché il settlement si è ristretto o sono cambiate velocità o ore di cammino), viene mostrato un banner in alto a destra, sotto eventuali menu. Il banner è dismissibile con click destro.

Liberazione dagli esagoni usciti dal raggio locale (Batch 8): con fame e crescita il raggio locale cambia più spesso. I lavoratori di un esagono uscito dal raggio tornano subito non assegnati, con lo stesso messaggio temporaneo della liberazione dagli esagoni urbanizzati e il motivo diverso.

Nota sul codice attuale (Batch 7): c'è solo una liberazione minima. I lavoratori di un esagono totalmente urbanizzato tornano subito non assegnati, con un messaggio temporaneo (lo stesso del clic destro nell'area locale) e uno in console. Mancano il banner dismissibile (backlog) e la liberazione per gli esagoni usciti dal raggio locale (Batch 8): quei lavoratori restano assegnati e fermi, senza avvisi.

---

## Dati giornalieri

Durante il giorno vengono accumulati:

- `settlement.foodGatheredToday`: cibo raccolto oggi da lavoratori locali.
- `hex.foodGatheredToday`: cibo raccolto oggi da uno specifico esagono.

A fine giornata:

- `settlement.gatheredDaily = settlement.foodGatheredToday`
- `settlement.consumedDaily = consumoGiornalieroDelSettlement` (dal Batch 8, solo chi mangia dalla razione)
- `hex.gatheredDaily = hex.foodGatheredToday`
- I contatori `foodGatheredToday` vengono azzerati.

Nel riepilogo del settlement e nelle info esagono vengono mostrati i valori daily (del giorno precedente), non quelli in tempo reale.

---

## Interazioni con altri sistemi

- Popolazione: i lavoratori locali appartengono al Pop `gatherer` (se non esiste, viene creato al momento dell'assegnazione).
- Mappa: la raccolta locale è limitata agli esagoni entro il raggio locale. Le spedizioni possono andare oltre.
- Rigenerazione: tutte le celle recuperano densità nel tempo verso il proprio tetto (vedi `02_Mappa_Risorse.md`), anche mentre vengono sfruttate.
- Tempo: il consumo giornaliero avviene a fine giornata; le spedizioni consumano in continuo.
- Informazione: in futuro i dati su scorte e raccolto saranno offuscati o mediati da report.

---

## UI/UX collegata

- In modalità settlement, cliccando su un esagono entro il raggio locale si seleziona l'esagono e si mostra il pannello info con i dettagli e le previsioni.
- Bottoni `+` e `-` nel pannello `local-worker-panel` per assegnare/rimuovere lavoratori.
- Sopra ogni esagono con lavoratori appare il numero di lavoratori.
- Il raggio locale è visualizzato come bordo esterno giallo degli esagoni al confine (solo il lato esterno, per formare un unico poligono).
- Triangoli persistenti (giallo, arancione, rosso, nero) indicano esagoni con lavoratori sotto i livelli di allerta.
- Banner di notifica in alto a destra per la liberazione automatica dei lavoratori. *Da implementare.*