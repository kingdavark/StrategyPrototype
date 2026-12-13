# Task attuale

# Batch 8 – Regola minima di fame e crescita

- **Sprint**: Sprint 1 (ex M1) – Loop di sopravvivenza chiuso
- **Tipo**: standard
- **Costo stimato**: M (se serve, dividere in due sessioni: prima consumo, fame, crescita e game over; poi spedizioni, punteggio, tasti e previsioni)
- **Modello consigliato per il Programmatore**: Opus a sforzo alto: sistema nuovo che tocca consumo, popolazione, spedizioni e UI insieme, con molti casi limite.

## Contesto

Con popolazione fissa la capacità sostenibile del raggio locale è circa dieci volte il consumo: la fame non scatta mai e dopo pochi minuti non resta nulla da decidere. Il Batch 8 aggiunge fame e una crescita minima, e corregge le spedizioni perché siano la risposta onesta alla pressione: costano il giusto, non consumano due volte e vanno dove conviene. Il design è stato approvato in chat il 12/12/2026 (Step 0, 1.1, 1.2, 1.3); le decisioni sono in `Docs/DECISIONI.md` (voci "Batch 8").

## Obiettivo del batch

Dare una posta in gioco al loop: il cibo decide se la tribù cresce o muore, e le spedizioni diventano un costo e un beneficio onesti. Serve l'obiettivo dello Sprint 1 (decisioni interessanti per 20-30 minuti), che senza fame e crescita non può avere risposta.

## Cosa implementare

1. Consumo giornaliero solo per chi è al settlement (B11, doppio consumo delle spedizioni).
2. Fame al settlement e in spedizione, con interruttore.
3. Crescita minima legata ai giorni di scorta, con interruttore.
4. Game over con "Restart".
5. Viaggi che consumano provviste e poi cibo (B1, ritorno gratuito senza provviste).
6. Minimo di andata e ritorno per partire, ripiego su esagoni più vicini, attesa, creazione rifiutata (B2, spedizioni senza provviste in ciclo continuo).
7. Punteggio economico degli esagoni e destinazioni solo sopra il pareggio delle spedizioni (B7, soglia di abbandono; B10, celle sotto il pareggio).
8. Liberazione dei lavoratori dagli esagoni usciti dal raggio locale.
9. Tasti + e - che non girano più in tondo (B9).
10. Previsioni della cella: giorni al nero ed etichetta della tendenza.
11. UI di fame e crescita (barra in alto, riepilogo, pannello spedizione, messaggi) e pannello debug.

B3 (lavoratori che restano nella spedizione) è deciso come squadre fisse: il codice non cambia.

## Riferimenti

- `Docs/GameDesign/05_Popolazione.md` – consumo, "Fame", "Crescita", squadre fisse
- `Docs/GameDesign/04_Spedizioni.md` – partenza, viaggio, punteggio degli esagoni, ritorno, capacità e perdite, ripartenza, interazione
- `Docs/GameDesign/03_RaccoltaCibo.md` – consumo di cibo, provviste per spedizioni, previsioni, liberazione dei lavoratori
- `Docs/GameDesign/09_UI.md` – barra in alto, pannelli, messaggi, game over, debug, tasti
- `Docs/GameDesign/01_ConcettiTrasversali.md`, `Docs/GameDesign/02_Mappa_Risorse.md` – righe su consumo e liberazione
- Le regole del batch sono segnate "(Batch 8)" nei documenti di Game Design; il segno lo toglie il Designer alla chiusura.
- `Docs/Technical/01_Config.md` – parametri nuovi e tolti, funzioni derivate (provviste, pareggi)
- `Docs/Technical/03_Units.md` – Expedition (consumo, ricerca, punteggio, ripartenza, morti), Pop, settlement
- `Docs/Technical/04_Main.md` – ciclo giornaliero, creazione delle spedizioni con il clic, liberazione dei lavoratori, pannelli, messaggi, tasti
- `Docs/Technical/05_Debug.md` – pannello debug
- `Docs/Technical/06_Time.md` – velocità (B9)
- `Docs/Technical/02_World.md` – previsioni per cella (`getCellDaysToDensity`)
- `Docs/Technical/00_ArchitetturaGenerale.md` – dipendenze tra gli script

## Requisiti di gameplay

- Se la scorta non basta, chi resta senza razione al settlement può morire, nell'ordine non assegnati → squadre a riposo → lavoratori locali; le squadre fuori con riserve non sono toccate.
- Una squadra fuori senza provviste né cibo perde membri e può sparire.
- Con almeno `growthReserveDays` giorni di scorta la tribù cresce lentamente; i nuovi nati sono non assegnati.
- Si muore più in fretta di quanto si cresce.
- Una spedizione non parte se le provviste non coprono andata e ritorno; ripiega su un esagono più vicino se può, altrimenti aspetta. Le forzate partono comunque.
- Le spedizioni scelgono e cambiano esagono in base al cibo netto atteso, tenendo conto del cammino; non vanno mai su esagoni sotto il pareggio.
- Il giocatore capisce dalla barra in alto se la tribù cresce o muore.
- Con gli interruttori di fame e crescita spenti il comportamento della popolazione è quello di oggi (ma senza doppio consumo).

## Logica e formule

### Consumo al settlement (B11)

- Fine giornata: `fabbisogno = popolazioneAlSettlement * foodConsumptionPerPersonPerDay`.
- `popolazioneAlSettlement` = non assegnati + lavoratori locali + membri delle spedizioni in stato `resting` (anche in attesa di provviste). Le spedizioni negli altri stati non contano.
- Conta lo stato della spedizione al momento del controllo giornaliero.
- `settlement.consumedDaily` = consumo effettivo del settlement.

### Fame (interruttore "Starvation")

- Settlement:
  - se `scorta < fabbisogno`: `senzaRazione = (fabbisogno - scorta) / foodConsumptionPerPersonPerDay`, scorta a 0;
  - morti = `senzaRazione * starvationDeathRate`, sommate a un accumulatore del settlement; si rimuove una persona per ogni unità intera, e il resto frazionario resta;
  - se in un giorno non c'è fame, l'accumulatore torna a 0.
- Ordine di rimozione al settlement:
  1. `unassignedPopulation`;
  2. membri delle spedizioni in `resting`, dalla più numerosa (`workerCount` e contatori del Pop aggiornati; una spedizione a 0 viene rimossa);
  3. lavoratori locali dalla cella con `forageDensity` più bassa (aggiornare `cell.assignedWorkers`, `pop.localWorkers`, `pop.totalWorkers`, `settlement.localGatherers`).
- Spedizione:
  - in viaggio (andata, cambio esagono, ritorno) e in raccolta si consumano prima `provisions`, poi `food`;
  - con entrambi a 0 e la spedizione fuori, accumulatore per spedizione `+= workerCount * starvationDeathRate * delta / dayLengthSeconds`; ogni unità intera rimuove un membro (Pop aggiornato).
- Capacità: dopo ogni morte `maxCapacity` si ricalcola; ciò che supera la capacità si perde; se poi l'inventario è pieno, scatta la condizione di ritorno 1. Spedizione a 0 lavoratori: rimossa con il contenuto.
- Interruttore spento: la scorta resta a 0 e nessuno muore, né al settlement né in spedizione.

### Crescita (interruttore "Growth")

- Fine giornata, dopo consumo e fame: `giorniDiScorta = scorta / (popolazioneTotale * foodConsumptionPerPersonPerDay)`, con la popolazione totale come in `getSettlementPopulation()`.
- Se `giorniDiScorta >= growthReserveDays`: accumulatore di crescita `+= popolazioneTotale * growthRatePerDay`; ogni unità intera aggiunge una persona a `unassignedPopulation`.
- Se la condizione non vale, l'accumulatore torna a 0.

### Estinzione

Popolazione totale a 0: pausa, pannello di game over, "Restart" ricarica la pagina; i valori del debug salvati restano.

### Partenza e provviste (B2)

- `minimoPartenza = provvisteNecessarie / safetyMultiplier`, cioè il costo puro di andata e ritorno.
- `provvistePrese = min(provvisteNecessarie, scorta, capacità)`.
- Si parte solo se `provvistePrese > minimoPartenza`.
- Ripartenza (entrambe le modalità): la ricerca degli esagoni considera solo i candidati il cui minimo di partenza, calcolato sulla distanza dal settlement, è minore delle provviste disponibili `min(scorta, capacità)`.
- Se nessun candidato è valido per mancanza di provviste: la spedizione resta in `resting`, in stato "in attesa di provviste" (flag o sottostato a scelta del Programmatore). Messaggio una volta all'entrata in attesa; nuovo tentativo dopo `dayLengthSeconds * restMultiplier`.
- Se la cella migliore non è coperta ma una più vicina sì: si va su quella, con messaggio solo in console.
- Clic destro: se le provviste non coprono il minimo verso il punto cliccato, la spedizione non viene creata (i lavoratori restano dove sono) e compare "Not enough provisions for this destination".
- Le forzate (Shift o tasto F) ignorano il minimo.

### Punteggio degli esagoni (B7, B10)

Tempi in giorni di gioco, `H = cellScoreHorizonHours / 24`.

- `resaNetta = baseGatherRate * density * dayLengthSeconds - gatheringConsumptionMultiplier * foodConsumptionPerPersonPerDay`
- `tempoCammino = distanzaKm(posizione attuale → centro esagono) / walkingSpeedKmh / 24`
- `tempoRitornoExtra = (distanzaKm(centro esagono → settlement) - distanzaKm(posizione attuale → settlement)) / walkingSpeedKmh / 24`
- `costoViaggioGiorno = travelConsumptionMultiplier * foodConsumptionPerPersonPerDay`
- `score = [resaNetta * (H - tempoCammino) - costoViaggioGiorno * tempoCammino - costoViaggioGiorno * tempoRitornoExtra] / H`

Regole:
- Esagono corrente: `score = resaNetta`.
- Candidato valido: le condizioni attuali (cerchio, fuori dal raggio locale, non urbanizzato al 100%), più densità > pareggio delle spedizioni (`getExpeditionBreakEvenDensity()`) e `score > 0`.
- Alla partenza, anche la copertura delle provviste (vedi sopra).
- Cambio di esagono: a ogni `cellEvaluationInterval`, se il miglior candidato ha `score > scoreCorrente * cellSwitchScoreThreshold`.
- Condizione di ritorno 3 (densità corrente sotto il pareggio): prima si cerca un candidato valido; si rientra solo se non c'è. Stesso comportamento per l'esagono esaurito o diventato locale.
- Da eliminare (config, debug, codice): `cellAbandonThreshold`, `cellScoreDensityWeight`, `cellScoreDistanceWeight`.
- Esempi di controllo, con i valori attuali di `config.js` e `cellScoreHorizonHours` = 24 (in `04_Spedizioni.md`):
  - corrente 0,59 contro candidato 0,60 a 1 km: resta;
  - corrente 0,20 contro 0,45 a 3 km, 3 km più lontano da casa: punteggio circa 2,83, si sposta;
  - corrente 0,30 contro 0,35 a 1 km: si sposta; a 12 km: punteggio circa 1,44, resta.

### Liberazione dagli esagoni usciti dal raggio locale

A ogni aggiornamento (come `freeWorkersFromUrbanizedCells`), i lavoratori locali di un esagono il cui centro non è più nel raggio locale effettivo tornano non assegnati. Stesso messaggio temporaneo della liberazione dalle celle urbanizzate, con il motivo diverso, più la console.

### Tasti (B9)

Il + si ferma alla velocità massima; il - si ferma alla pausa. Spazio e tasti 0-4 invariati.

### Previsioni

"Days to red" diventa "Days to black" (soglia `getAlertLevelDensities().black`), anche nella riga con un lavoratore in più, con gli stessi casi già gestiti per il rosso ("stabilizes at…", "already below black level").

### Nuovi parametri (in `GameConfig` e nel debug, con l'unità)

- `starvationDeathRate` (fraction/day): valore iniziale 0,2.
- `growthRatePerDay` (fraction/day): valore iniziale 0,02.
- `growthReserveDays` (days): valore iniziale 5.
- `cellScoreHorizonHours` (h): valore iniziale 24.
- Interruttori "Starvation" e "Growth": accesi di default. Il Programmatore sceglie come salvarli: oggi la persistenza accetta solo numeri.

### Casi limite

- Più spedizioni che ripartono insieme prendono provviste in sequenza dalla stessa scorta.
- Le morti rimpiccioliscono il settlement e il raggio locale: si applica la liberazione dagli esagoni usciti dal raggio.
- La spedizione selezionata che sparisce va deselezionata.
- Una spedizione marcata per lo scioglimento che muore per strada viene rimossa normalmente.

## UI/UX

- Barra in alto:
  - `Food: 45 (4.5 days) | Pop: 12 | Unassigned: 3 | Day: 20`;
  - in coda " | Growing" se i giorni di scorta sono almeno `growthReserveDays` e la crescita è attiva;
  - " | Famine: N unfed" (N arrotondato) nel giorno in cui qualcuno è rimasto senza razione.
- Riepilogo del settlement:
  - "Reserve: X days (growth from Y)";
  - "Yesterday: +N born, −M starved" (morti al settlement e in spedizione);
  - "Consumed daily (settlement)";
  - "Expeditions: N (away A, home H)".
- Pannello spedizione: stato "waiting for provisions" in attesa; "[STARVING]" con riserve a zero fuori dal settlement.
- Messaggi temporanei (meccanismo esistente) più console:
  - "Famine: N starved" (una volta al giorno se ci sono morti);
  - "Expedition X lost N worker(s) to starvation";
  - "Expedition X perished";
  - "Expedition X waiting: not enough provisions" (una volta all'entrata in attesa);
  - "Not enough provisions for this destination";
  - liberazione dagli esagoni usciti dal raggio locale.
  - Nascite e ripieghi: solo console.
- Game over: pannello HTML al centro "The tribe has died out – Day N" con pulsante "Restart". Il clic sul pannello non deve propagarsi alla mappa.
- Pannello cella: "Days to black"; tendenza "Density trend: ↓ −0.80 pts/day".

## Fuori scope

- Banner dismissibile (backlog, voce 7) ed elenco delle spedizioni ferme (backlog, voce 9): bastano messaggi temporanei e console.
- Gestazione, età, sesso, morti naturali, tassi variabili (backlog, voce 1).
- Riassegnazione dei lavoratori delle spedizioni (backlog, voce 2).
- Giorni al deficit (parcheggio).
- Modifiche a `Docs/GameDesign/`, `Docs/DECISIONI.md` e alla pianificazione in `ROADMAP.md`.

## Test funzionali (Programmatore)

Da eseguire nel browser integrato, velocizzando il tempo dove utile. Esito di ognuno: passato, fallito o non verificabile.

1. Consumo (B11): con una spedizione fuori, il consumo giornaliero del settlement esclude i suoi membri; con la spedizione a riposo li include. Atteso: `consumedDaily` = presenti × consumo per persona.
2. Fame al settlement:
   - popolazione 10 tutta al settlement, scorta 0, nessuna raccolta, tasso 0,2: il primo giorno muoiono 2 persone; nei giorni seguenti le morti seguono l'accumulo dei decimali;
   - ordine rispettato: prima i non assegnati, poi le squadre a riposo (dalla più numerosa), poi i lavoratori locali dalla cella meno densa;
   - contatori del Pop e delle celle coerenti.
3. Fame spenta: scorta a 0 per più giorni, nessun morto né al settlement né in spedizione.
4. Fame in spedizione:
   - una spedizione forzata senza provviste verso un punto lontano perde membri durante il viaggio, mostra "[STARVING]" e i messaggi, e se arriva a 0 sparisce;
   - con riserve > 0 nessun morto;
   - le squadre fuori con riserve non muoiono per la fame del settlement.
5. Crescita: con scorta ≥ `growthReserveDays` giorni e popolazione 10, nasce una persona ogni 5 giorni di fila circa (non assegnata); sotto la soglia nessuna nascita e accumulatore a 0; interruttore spento, nessuna nascita.
6. B1: in viaggio con provviste a 0 e cibo > 0 il cibo cala al ritmo del consumo in viaggio, anche al ritorno.
7. B2:
   - scorta sotto il minimo per ogni cella: la spedizione resta in attesa, il messaggio compare una sola volta, ritenta a intervalli, niente cicli a ogni frame;
   - scorta che copre solo celle vicine: la spedizione ripiega (console);
   - clic destro con provviste insufficienti: spedizione non creata, messaggio;
   - Shift + clic: spedizione creata e partita.
8. Punteggio:
   - i tre esempi di controllo dànno gli esiti attesi, verificati con la funzione di punteggio o forzando le densità;
   - nessuna destinazione sotto il pareggio;
   - con la cella corrente sotto il pareggio la spedizione cambia cella se c'è un candidato, altrimenti rientra;
   - i tre parametri eliminati non esistono più in config e debug.
9. Liberazione: riducendo la popolazione (o le ore di cammino dal debug) un esagono con lavoratori esce dal raggio locale; i lavoratori tornano non assegnati con il messaggio.
10. B9: da 8x il + resta a 8x; dalla pausa il - resta in pausa.
11. Previsioni: "Days to black" con gli stessi casi del rosso; etichetta "Density trend … pts/day".
12. Game over: popolazione a 0 → pausa e pannello; "Restart" ricarica e i parametri salvati restano.
13. Debug: nuovi parametri con unità, interruttori funzionanti e salvati con "Apply & Reload"; "Reset to Defaults" ripristina i valori iniziali.
14. `node --check` su tutti gli script modificati; console senza errori in una partita di alcuni minuti a 8x.

## Test di gameplay (Davide e Designer)

1. Partita di 20-30 minuti (1x e 2x), giocando normalmente.
   - Osservare: quando arriva la pressione (il raggio locale non basta più), quante decisioni vere crea (lavoratori vicini o lontani, provviste, forzate) e se la crescita si vede.
   - Conferma: pressione tra il minuto 10 e il 25 e scelte su locali e spedizioni che sembrano significative.
   - Smentisce: nessuna pressione entro 30 minuti, oppure fame inevitabile prima del minuto 5.
2. Carestia provocata: togliere lavoratori o spendere la scorta in provviste fino alla fame.
   - Osservare: si capisce in tempo dalla barra e dai messaggi? Si riesce a recuperare rimettendo lavoratori?
   - Conferma: segnale chiaro e recupero possibile con morti contenute.
   - Smentisce: la tribù è decimata prima di capire cosa succede, o la fame non si nota.
3. Rientro abbondante: una spedizione che porta molto cibo.
   - Osservare: la crescita parte ("Growing")? Dopo si crea il problema di sostenere la popolazione in più?
   - Conferma: boom seguito da una scelta (espandere le spedizioni o accettare il calo).
   - Smentisce: nessun effetto visibile, oppure crollo così rapido da sembrare una punizione.
4. Spedizioni automatiche lasciate lavorare per qualche giorno.
   - Osservare: cambi di esagono sensati, niente avanti e indietro, distanza dal settlement (D2, vagare delle spedizioni automatiche).
   - Conferma: si spostano quando la cella si consuma e restano a una distanza ragionevole.
   - Smentisce: oscillano tra celle vicine o si allontanano senza limite.
5. Scorte scarse con più spedizioni.
   - Osservare: attesa e ripiego si capiscono dai messaggi e dal pannello?
   - Conferma: si capisce perché una spedizione non parte.
   - Smentisce: sembra un bug.

## Dati o stati utili per i test

- Prima di ogni prova: "Reset to Defaults" e ricarica, poi i valori indicati.
- Fame rapida: `startingFoodStock` 0, nessun lavoratore locale, velocità 8x.
- Crescita rapida: `growthRatePerDay` 0,2 e `growthReserveDays` 2, con `startingFoodStock` alto (per esempio 500).
- Ordine delle morti: assegnare 3 lavoratori locali su celle con densità diverse, tenere una spedizione a riposo, poi portare la scorta a 0.
- Spedizione che muore: Shift + clic destro lontano dal settlement con scorta a 0.
- Liberazione: assegnare lavoratori su una cella al bordo del raggio locale, poi abbassare `hoursWalkingRadius` dal debug.
- Pressione sul territorio (test 1): valori di default; per anticiparla, `growthRatePerDay` più alto.

---

<!-- MODELLO. Non modificare né cancellare questa parte. Per scrivere un nuovo task: copiare tutto il testo sotto questa riga in cima al file, al posto del task precedente o della scritta "Nessun batch in corso", e compilare solo la copia in cima. A fine batch, dopo l'archiviazione, togliere la copia compilata e rimettere in cima la scritta "Nessun batch in corso". -->

# Batch <numero> – <titolo>

- **Sprint**: <Sprint 1, Sprint 2, ...>
- **Tipo**: standard / leggero / esperimento
- **Costo stimato**: S / M / L
- **Modello consigliato per il Programmatore**: <modello e livello di sforzo da impostare in Claude Code, con il motivo in una riga>

## Contesto

Breve descrizione del sistema su cui si lavora e del perché.

## Obiettivo del batch

Il risultato che il batch deve raggiungere, chiaro e definitivo, e a quale obiettivo dello sprint serve.

## Cosa implementare

Cosa deve essere implementato, in linguaggio chiaro.

## Riferimenti

- `Docs/GameDesign/XX_Nome.md` – logica di gioco
- `Docs/Technical/YY_Nome.md` – script da modificare
- `Docs/Technical/ZZ_Nome.md` – script collegati (dipendenze)

## Requisiti di gameplay

Cosa deve fare il sistema dal punto di vista del giocatore.

## Logica e formule

Regole, formule, nuovi parametri, casi limite.

## UI/UX

Cosa vede il giocatore, quali input usa, quale feedback riceve.

## Fuori scope

Cosa NON va fatto in questo batch.

## Test funzionali (Programmatore)

Prove che esegue il Programmatore, in automatico dove possibile (anche velocizzando il tempo nel browser), con il risultato atteso. Il Programmatore riporta l'esito di ognuna: passato, fallito o non verificabile da lui.

## Test di gameplay (Davide e Designer)

Focus iniziale dei test di gioco, scritto dal Designer prima di passare il codice. Per ogni test: azioni da compiere, cosa osservare, quale risultato conferma l'ipotesi di design e quale la smentisce. Il Programmatore può suggerire controlli aggiuntivi; il criterio di giudizio dei nuovi test lo definisce il Designer.

## Dati o stati utili per i test

Valori da impostare dal pannello debug, celle o situazioni da usare, passi preliminari (per esempio "Reset to Defaults" e ricarica).
