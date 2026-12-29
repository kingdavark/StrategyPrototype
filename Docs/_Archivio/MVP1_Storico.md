# Prototipo 1

*Archivio: batch completati, dal MVP1 agli sprint successivi (fino al 12/12/2026 chiamati "milestone"); si aggiorna a fine batch. Stato attuale in `Docs/STATO.md`, pianificazione in `Docs/ROADMAP.md`.*

## Panoramica

Il Prototipo 1 copre l'Era 0 (Nomadismo) e getta le basi tecniche per le ere successive. L'obiettivo è validare il loop di sopravvivenza: esplorare, raccogliere, tornare al campo, sopravvivere.

## Logica di sviluppo

Il prototipo parte implementando le fondamenta trasversali del gioco (mappa continua, pop system, informazione imperfetta, tempo reale) e aggiunge funzionalità in parallelo alla progressione storica simulata. Ogni iterazione sblocca nuove meccaniche quando la civiltà del giocatore raggiunge la soglia tecnologica/sociale corrispondente, o quando le fondamenta precedenti sono state validate. In pratica, l'MVP copre l'Era 0 (nomadismo), e le iterazioni successive attivano le ere successive, aggiungendo strati di complessità al sistema già esistente.

## MVP1 – Raccolta cibo e sopravvivenza base

Obiettivo generale: il giocatore controlla un gruppo di raccoglitori, può spostarli su una mappa continua, raccogliere cibo vegetale, vedere le zone impoverirsi e rigenerarsi, e gestire le scorte che vengono consumate nel tempo. Il loop base è: esplorare, raccogliere, tornare al campo, sopravvivere.

### IMPLEMENTATO

#### Batch 1 – Setup Phaser funzionante

- Installazione di Phaser 3 via CDN.

- Struttura base di index.html, main.js, style.css.

- Canvas visualizzato correttamente nel browser.

- Nessuna meccanica di gioco, solo infrastruttura tecnica.

#### Batch 2 – Griglia spaziale e mappa con zone di cibo

- Implementazione della griglia spaziale nascosta (world.js).

- Layer forageDensity con distribuzione non uniforme:
  
  - Zone ad alta densità (macchie di bacche) rappresentate visivamente con colori più intensi.
  
  - Zone a bassa densità con colori tenui.
  
  - Zone a densità zero senza colore.

- Visualizzazione di debug: ogni cella della griglia è colorata in base alla densità, così il giocatore può vedere dove il cibo è più abbondante.

- Meccanica: il mondo contiene risorse diffuse; il giocatore distingue a colpo d'occhio le aree più ricche e decide dove mandare i raccoglitori.

- La densità di cibo è visualizzata con una scala a 7 colori, con intervalli precisi e non sovrapposti:
  
  - 0.90-1.00: verde scuro
  
  - 0.75-0.89: verde medio
  
  - 0.50-0.74: verde chiaro
  
  - 0.25-0.49: giallo
  
  - 0.05-0.24: arancione
  
  - 0.01-0.04: rosso
  
  - 0.00: nessun colore (sfondo)

#### Batch 3 – Pop e movimento

- Definizione della classe base per entità mobili e della classe Pop (units.js).

- Un pop (gruppo di raccoglitori) appare sulla mappa.

- Click su un punto qualsiasi della mappa: il pop si muove in modo continuo, senza scatti, verso quella posizione.

- Meccanica: interazione diretta con il mondo. Non esistono griglie visibili che vincolano il movimento. Il giocatore sposta fisicamente la sua gente.

#### Batch 4 – Raccolta cibo e riduzione della densità

- Quando il pop arriva su una cella con forageDensity maggiore di zero, inizia automaticamente a raccogliere cibo.

- La quantità di cibo raccolta per secondo è proporzionale alla densità locale: zone ricche rendono di più, zone povere di meno.

- La funzione modifyDensity riduce la densità della cella e di quelle vicine (raggio configurabile), simulando un prelievo localizzato.

- Se la densità arriva a zero, quella zona è temporaneamente esaurita e non produce più cibo.

- Meccanica: il giocatore vede le zone impoverirsi dopo la raccolta. Deve decidere se insistere su una zona ricca rischiando di esaurirla, o spostarsi altrove.

Nota: la logica di riduzione della densità è stata successivamente modificata. La raccolta ora riduce solo la cella esatta (reduceCellDensity), non le celle vicine. La modifica è avvenuta durante l'implementazione del punto 4 (Previsioni e avvisi) per evitare di consumare risorse non effettivamente raccolte.

#### Batch 5 – Rientro al campo, scorta e consumo

- Definizione di un punto base (accampamento) sulla mappa.

- Il giocatore può selezionare il numero di abitanti (in base a quelli disponibili nell'accampamento) da mandare a raccogliere una specifica risorsa.

- Un contatore globale mostra le scorte di cibo della tribù.

- Introduzione del consumo: ogni giorno di gioco, una quantità di cibo viene consumata dalle scorte in base alla popolazione totale (campo + spedizioni).

- Quando l'inventario è pieno o le provviste sono insufficienti per il ritorno, la spedizione torna automaticamente al campo, deposita il cibo nelle scorte globali, e i lavoratori rientrano nel Pop.

- Dopo un breve cooldown, la spedizione riparte automaticamente verso la stessa area, se ci sono ancora lavoratori disponibili.

- Se le scorte arrivano a zero, per ora viene mostrato un avviso; in futuro comporterà la morte dei pop.

- Meccanica: il giocatore deve bilanciare la raccolta con il consumo costante. Non basta accumulare, bisogna mantenere un flusso positivo. Il ritorno al campo diventa una decisione strategica: tornare troppo presto spreca tempo di viaggio, tornare troppo tardi rischia di far esaurire le scorte.

#### Batch 6 – Controlli del tempo (pausa, play, velocità)

##### 6.1 – Time Manager (pausa/play/velocità)

- Implementare time.js con velocità multiple (0x, 0.5x, 1x, 2x, 4x, 8x).

- Modificare update in main.js per usare il gameDelta dal TimeManager.

- Tasti rapidi: spazio per pausa, 0/1/2/3/4 per velocità, + e - per aumentare/diminuire.

##### 6.4 – Selezione e ispezione avanzata delle spedizioni

- Completare l'info panel con il percorso tratteggiato.

- Aggiungere la visualizzazione dell'area di raccolta per le spedizioni automatiche.

##### 6.5 – Cancellazione spedizioni

- Tasto C per cancellare la spedizione selezionata.

- La spedizione torna al campo, deposita il cibo, restituisce i lavoratori al pop.

##### 6.2 – Pannello di debug via console

- Rendere accessibili e modificabili da console le variabili chiave (tasso consumo, velocità raccolta, soglia abbandono, cooldown, raggio).

##### 6.3 – Pannello di debug UI (insieme a 6.2)

- Creare un pannello UI sovrapposto al canvas con input per le variabili.

- Collegarlo alle variabili di gioco.

##### 6.6 – Ribilanciamento e parametri esposti

- Ricalcolare le provviste per spedizione e legare tra di loro variabili sulla base di durata effettiva del giorno e velocità di spostamento.

- Esporre tutti i parametri di gioco nel pannello di debug.

- Testare diverse combinazioni per trovare un bilanciamento iniziale.

##### 6.7 – Revisione sistema raccolta risorse

###### 1. Fix bug spedizioni

- Bug 1 – Blocco in returningToCamp: escludere il controllo delle provviste quando lo stato è già returningToCamp. La spedizione deve andare dritta al campo. Risolto.

- Bug 2 – Spedizione torna nell'area invece del campo: la ripartenza delle spedizioni con area assegnata deve usare findBestCellInArea, non areaCenter. Inoltre, le funzioni di ricerca celle devono escludere sempre la cella del campo. Risolto.

- Bug 3 – Ritorno prima di riempire l'inventario: per le spedizioni di gathering, semplificare il consumo. Niente provviste separate per ora: la spedizione parte, raccoglie, torna quando piena o quando il giocatore ordina il rientro. Parzialmente risolto.

Bug ancora aperto: spedizione non va in una cella all'interno dell'area assegnata, ma nella migliore in generale. Attenzione perché in futuro tutte le celle avranno un certo livello di fertilità, e se le spedizioni vanno semplicemente nella migliore non all'interno della zona assegnata, questo è un problema perché consumano magari fertilità dove il giocatore voleva farla riprendere.

###### 2. Raccolta locale e gestione cittadini

- Aggiungere localGatherers al campo (popolazione non assegnata usata per raccolta locale).

- Assegnazione manuale per cella entro il raggio locale: ogni cella ha assignedWorkers.

- Il giocatore clicca su una cella nel raggio e assegna/rimuove lavoratori con tasti o pannello.

- I lavoratori locali non sono entità mobili: producono cibo direttamente al campo.

- Quando un lavoratore viene assegnato a lavorare come gatherer una cella, esso diventa membro del pop dei gatherers anche se non fa parte di una spedizione gatherers.

###### 3. Raggio locale

- Il raggio locale è definito come una giornata di viaggio dai confini del campo.

- Formula: localGatherRadiusKm = walkingSpeedKmh * 24.

- Convertire in pixel con pixelsPerKm.

- Visualizzare il raggio quando il campo è selezionato.

###### 4. Previsioni e avvisi

- Soglia unica di avviso: cellWarningThreshold = 0.25.

- Quando una cella con lavoratori scende sotto la soglia, mostrare un avviso unico.

- Nella schermata città, riepilogo giornaliero:
  
  - Cibo raccolto oggi (gatheredDaily: valore del giorno precedente).
  
  - Cibo consumato oggi (consumedDaily: valore del giorno precedente).
  
  - Cibo rimanente sfruttabile nell'area locale (fino a soglia 0.25) e teorico (fino a 0).
  
  - Lavoratori per pop (al momento avremo solo gatherers), poi suddivisi in gatherers locali e gatherers in spedizioni.

- Queste informazioni saranno offuscate in futuro.

- Per ogni cella mostrare sopra il numero di cittadini che la stanno lavorando (anche in gamestate).

- Per ogni cella, quando selezionata mostrare:
  
  - Cibo raccolto ad oggi (gatheredDaily).
  
  - Cibo rimanente sfruttabile.
  
  - Giorni al raggiungimento soglia 0.25 con attuale ritmo.
  
  - Giorni al raggiungimento soglia 0 con attuale ritmo.
  
  - Aumento di cibo raccolto al giorno se aggiungo qualcuno a lavorarci.
  
  - Giorni in meno che ci vorranno per raggiungere la soglia 0.25 e 0 se aggiungo un lavoratore (rinominati "Days reduced to X if +1 worker").

### Completati dopo il Batch 6.7

- [x] **Campo proporzionale a popolazione e scala**

- La dimensione del campo (raggio visivo) dipende da popolazione totale e da cellSizeInKm.

- Formula da definire, ma basata su radice quadrata della popolazione.

- [x] **Rimozione spedizioni automatiche**

- Il tasto destro sul campo non crea più spedizioni automatiche.

- Restano solo spedizioni manuali verso aree fuori dal raggio locale.

- [x] **Rivedere le formule di scelta celle per distanze in km**

- Le logiche di scelta cella (per spedizioni e per futuri comportamenti) devono usare km reali, non pixel.

- Introdurre getDistanceKm(pixelDist) basata su pixelsPerKm.

- Il punteggio cella deve considerare densità, distanza in km e costo del viaggio.

### Proseguimento

Il Batch 7 (rigenerazione) e le note di fine MVP1 sono passati in `Docs/ROADMAP.md`.

---

## Sprint 1 (ex M1) – Loop di sopravvivenza chiuso

### Batch 6.8 – Chiusura migrazione a km e raggio delle spedizioni (completato l'08/12/2026)

Obiettivo: chiudere la migrazione da pixel a km e definire il rapporto tra raggio locale (si torna a casa in giornata) e raggio delle spedizioni (si va oltre).

#### Implementato

- `areaRadius` (pixel) sostituito da `areaRadiusHours` (ore di cammino): raggio in km = `walkingSpeedKmh * areaRadiusHours`, calcolato a ogni uso. Il valore iniziale riproduce il raggio precedente.

- Ricerca delle celle con un solo punto (`findBestCell`) e test circolare in km; il riquadro di celle resta solo come ottimizzazione. Chiude B4.

- Cerchio di ricerca: area assegnata fissa su `areaCenter`; automatica centrata sulla spedizione; automatica alla partenza centrata sul settlement e maggiorata del raggio locale effettivo.

- Le spedizioni non scelgono né raccolgono in celle con il centro dentro il raggio locale effettivo. Se la cella corrente diventa locale, la lasciano; se stavano camminando verso una cella diventata locale, la controllano all'arrivo.

- Il bordo esagonale dell'area esclude gli esagoni locali. Il clic destro dentro l'area locale mostra per circa 3 secondi "Area non valida: è dentro l'area locale" (testo semplice, non ancora un banner).

- Pannello debug: unità di misura in inglese in ogni etichetta, parametri raggruppati in sezioni e in ordine alfabetico.

#### Deviazioni dal task

- Eliminate le tolleranze di arrivo in pixel in `Expedition.update`: la spedizione arriva quando la distanza residua rientra nel passo del frame.

- Il costruttore di `Expedition` non riceve più il raggio; raggio locale e raggio della spedizione sono funzioni derivate, senza cache.

- Sezioni e ordine alfabetico del pannello debug non erano nel task: aggiunti su richiesta di Davide.

#### Bug e osservazioni

- Chiusi: B4 (ricerca circolare), B5 (raccolta fuori dall'area assegnata, verificata).
- Osservato: con le scorte a 0 (B2) la spedizione non forzata cicla a ogni frame, perché il riposo dura quasi 0. Assegnato al Batch 8.
- Nuovo D3: le scorte iniziali finiscono in circa un giorno, troppo presto per un playtest di 20-30 minuti. Assegnato al Batch 8.

Decisioni correlate: voci dell'08/12/2026 in `Docs/DECISIONI.md`. Test funzionali 1-10 superati.

### Batch 7 – Rigenerazione base del cibo e ribilanciamento (completato il 12/12/2026)

Obiettivo: far recuperare densità alle celle nel tempo, così che il giocatore ruoti le aree di raccolta invece di esaurirle per sempre, e ribilanciare raccolta, consumo e scorte perché le spedizioni non rientrino subito e il loop possa durare 20-30 minuti.

#### Implementato

- Rigenerazione logistica della densità verso un tetto per cella (uguale alla densità iniziale), con delta time: lenta vicino a zero e vicino al tetto, massima a metà. Nessun cooldown né soglia minima. Agisce anche durante la raccolta e sulle celle delle spedizioni, non su quelle urbanizzate al 100%. Velocità di recupero e tetto si leggono cella per cella, in vista di terreno e clima.

- Ribilanciamento dei valori di raccolta, consumo in raccolta e in viaggio, riduzione di densità per cibo, capacità per lavoratore e scorta iniziale (valori in `config.js`), con pareggio locale e pareggio delle spedizioni distinti. Assorbe D3.

- Nuovi parametri `forageRegenRate` e `alertStepDensity`; eliminato `cellWarningThreshold`.

- Allerte a quattro livelli (giallo, arancione, rosso, nero con contorno bianco) calcolate dal pareggio locale. In modalità mappa il triangolo sul settlement mostra il livello più grave. Messaggio temporaneo per rosso e nero, con conteggio se più celle peggiorano insieme.

- Pannello della cella con previsioni che tengono conto di rigenerazione e urbanizzazione (equilibrio, limite di sfruttamento, resa giornaliera, tendenza, giorni al livello di riferimento, effetto di un lavoratore in più). Riepilogo del settlement con la capacità sostenibile del raggio locale. I calcoli sono funzioni per cella in `world.js`, separate dalla UI e sommabili.

- Liberazione minima dei lavoratori dalle celle totalmente urbanizzate (vedi deviazioni).

- Strumenti nuovi: `tools/dev-server.js` e `.claude/launch.json`, per eseguire i test funzionali nel browser integrato.

- Pipeline: primo batch con test funzionali eseguiti dal Programmatore e test di gameplay di Davide e Designer; introdotti i messaggi di passaggio tra le chat e il modello del task sempre presente nel file.

#### Deviazioni dal task

- Liberazione dei lavoratori da celle totalmente urbanizzate: aggiunta fuori task, approvata da Davide. Mancano il banner e la liberazione per le celle uscite dal raggio locale (backlog, voce 7).

- Le allerte contano solo per celle con lavoratori dentro il raggio locale: fuori raggio non possono esserci lavoratori locali, le celle delle spedizioni non hanno allerta e quelle totalmente urbanizzate nemmeno.

- Il messaggio di allerta compare anche assegnando un lavoratore a una cella già rossa o nera, e i suoi testi sono in inglese.

- Nel Game Design il passo delle allerte si chiamava `alertStep`: riallineato a `alertStepDensity`.

- Il test funzionale 3 (equilibrio con 2 lavoratori) si verifica velocizzando il tempo, perché in gioco la convergenza è molto lenta.

#### Bug e osservazioni

- Chiusi: B6 (urbanizzazione nelle previsioni) e B8 (triangolo che restava senza lavoratori). D3 ribilanciato, da verificare nel playtest M1.
- Nuovo B10: `findBestCell` accetta celle sotto il pareggio delle spedizioni; se restano solo celle povere la spedizione arriva e rientra subito. Osservato nel codice, non provato in gioco. Assegnato al Batch 8 insieme a B2.
- Nuovo D4: i test di gameplay 2 (ritmo di recupero) e 4 (pressione sul territorio, D3) sono stati giudicati prematuri e rimandati al playtest M1. La capacità sostenibile del raggio locale è circa 128 cibo al giorno contro un consumo di 10: con la popolazione iniziale il territorio non crea pressione.
- Da fare nel Batch 8, deciso alla chiusura: previsioni riferite al livello nero (non al rosso) e nuova etichetta per la tendenza al giorno.
- Rientro delle spedizioni al pareggio: verificato forzando le densità, da osservare in gioco.

Decisioni correlate: voci dell'11/12/2026 e del 12/12/2026 in `Docs/DECISIONI.md`. Test funzionali 1-11 superati (Programmatore). Test di gameplay 1, 3 e 5 superati (Davide); 2 e 4 rimandati al playtest M1.

### Batch 8 – Regola minima di fame e crescita (completato il 14/12/2026)

Obiettivo: dare una posta in gioco al loop. Il cibo decide se la tribù cresce o muore, e le spedizioni diventano un costo e un beneficio onesti. È la condizione perché l'obiettivo dello Sprint 1 abbia risposta: con popolazione fissa il raggio locale reggeva circa dieci volte il consumo.

#### Implementato

- La razione giornaliera la mangia solo chi è al settlement, comprese le squadre a riposo; le squadre fuori consumano le proprie riserve (chiude B11, doppio consumo delle spedizioni).

- Fame al settlement: morti proporzionali a chi resta senza razione, con accumulo dei decimali e ordine non assegnati → gatherer disponibili → squadre a riposo → lavoratori locali. Fame in spedizione a riserve zero, con perdita del carico in eccesso.

- Crescita minima legata ai giorni di scorta, nati tra i non assegnati. Game over a popolazione zero con pannello e "Restart".

- Viaggi che consumano prima le provviste e poi il cibo (chiude B1, ritorno gratuito senza provviste).

- Minimo di andata e ritorno per partire, ripiego su esagoni più vicini, attesa al settlement, creazione rifiutata con il clic destro; le forzate partono comunque (chiude B2, spedizioni senza provviste in ciclo continuo).

- Punteggio economico degli esagoni con orizzonte e destinazioni solo sopra il pareggio delle spedizioni; eliminati `cellAbandonThreshold`, `cellScoreDensityWeight`, `cellScoreDistanceWeight` (chiude B7, soglia di abbandono, e B10, celle sotto il pareggio).

- Squadre fisse confermate come regola, senza modifiche al codice (chiude B3).

- Liberazione dei lavoratori dagli esagoni usciti dal raggio locale; tasti + e - che si fermano agli estremi (chiude B9); previsioni "Days to black" ed etichetta "Density trend … pts/day".

- UI: giorni di scorta, "Growing" e "Famine" nella barra in alto; riserva, nati e morti nel riepilogo; "waiting for provisions" e "[STARVING]" nel pannello della spedizione; nuovi messaggi temporanei. Debug: sezione "Population" con i nuovi parametri e gli interruttori Growth e Starvation (la persistenza ora accetta valori dello stesso tipo del default).

- Pipeline: gerarchia Release → Sprint → Batch con obiettivi, applicata ai documenti durante il design del batch.

#### Deviazioni dal task (accettate)

- I gatherer disponibili (squadre sciolte con C) mangiano dalla razione e muoiono subito dopo i non assegnati.

- Clic destro su una spedizione a riposo: il riposo continua, il punto diventa la prossima destinazione. Su una spedizione fuori: sposta solo l'area, senza controllo delle provviste.

- Una spedizione non forzata con solo cibo rientra quando le riserve non bastano per il ritorno (condizione 2).

- Con la fame spenta la barra non mostra "Famine"; le morti delle squadre a riposo durante la fame del settlement compaiono solo in console; il carico in eccesso si perde partendo dal cibo.

- Corretto un bug precedente: il primo riposo di una spedizione appena creata era calcolato su tutto il tempo di gioco trascorso. Le spedizioni si aggiornano su una copia dell'elenco, così una squadra che sparisce non fa saltare il turno alla successiva.

- Nel Game Design il terzo esempio di punteggio (12 km) superava il raggio di ricerca di 5 km: sostituito con un esempio a 1 e 5 km.

#### Bug e osservazioni

- Chiusi: B1, B2, B3, B7, B9, B10, B11.
- Nuovo B12: con `safetyMultiplier` ≤ 1 le spedizioni non forzate non partono mai. Minore, nel backlog (voce 13).
- D3: in simulazione la popolazione è passata da 10 a 68 in circa 100 giorni (circa 17 minuti a 1x), poi è scesa a 28 in 25 giorni; il calo dipende in buona parte dai nuovi nati lasciati non assegnati. Da verificare nel playtest.
- Proposte dai test di Davide: assegnazione rapida dei lavoratori (1 e 5), riga "Needed for balance", ripartenza delle spedizioni automatiche dall'ultimo esagono (backlog, voci 10-12); provviste per i giorni di lavoro con risorse non commestibili (parcheggio).

Decisioni correlate: voci del 12/12/2026 e del 14/12/2026 in `Docs/DECISIONI.md`. Test funzionali 1-14 superati (Programmatore). Test di gameplay 2, 3, 4 e 5 superati (Davide); il test 1 (partita di 20-30 minuti) passa al playtest della retrospettiva dello Sprint 1.

---

## Sprint 0.0.1 – La mappa (ex Sprint 2)

### Batch 0.0.0.1 – Lo strumento entra nel progetto (ex Batch 9, completato il 28/12/2026)

Obiettivo: aprendo il progetto si trova la mappa, bella e comoda almeno quanto la prova fatta in chat; si ritocca, si cambia un numero delle regole e si vede subito l'effetto. Voci del catalogo: INT-05 e INT-06 fatte; MON-01, MON-02, MON-05, STR-03, INT-08 e STR-07 in parte.

#### Implementato

- `index.html` apre la mappa nuova con il suo editor (Phaser 4.3 in copia locale); il gioco di oggi passa in `game.html`, invariato.
- Nucleo separato dal disegno, che gira anche in Node; tutti i numeri della mappa in `js/map/mapConfig.js`.
- Pennelli con larghezza e intensità, Annulla, etichetta sotto il mouse, messaggi, viste, linee di quota, icone delle risorse, impostazioni e regole nel pannello, salvataggio nel browser.
- Corretti i difetti noti della prova. Eliminata la cartella `Prototipi/Mappa/`, con l'ok di Davide.

#### Deviazioni dal task

- Limite del ricalcolo completo 100 millesimi di secondo invece di 50 (Davide). Misurato dal Programmatore: mediana 11, massimo 32-41; con un seme nuovo mediana circa 100, massimo 112-124.
- Quota a fasce di colore, con un'ombra sotto ogni gradino, invece di colori sfumati; tolti dune e sassi disegnati (Davide).
- "Highest peak" nel pannello al posto dell'altitudine massima unica (Davide): il test funzionale 7 è superato da questa richiesta.
- Sorgenti anche in montagna; un fiume disegnato scende sempre dall'estremo più alto.
- Alzare il terreno dentro un lago nato con la mappa non toglie l'acqua fino al Batch 0.0.0.2 "La mappa resta come la vuoi": un messaggio lo dice.

#### Bug e osservazioni

- Nessun bug noto aperto. In due prove il browser integrato si è fermato circa 0,6 secondi, senza causa trovata.
- Aperti: D8 (laghi da pioggia o ghiaccio, Batch 0.0.0.2 "La mappa resta come la vuoi"), D9 (sabbia dipinta e umidità, Batch 0.0.0.4 "I terreni"), D11 (soglie e altezza delle cime, Batch 0.0.0.4 "I terreni"). Chiuso: D10.
- Lower tenuto fermo circa mezzo secondo in pianura crea un lago, e il messaggio avvisa: cambia con la regola dell'acqua del Batch 0.0.0.2 "La mappa resta come la vuoi".

Decisioni correlate: voci del 26/12/2026 e del 28/12/2026 in `Docs/DECISIONI.md`. Test funzionali 1-13 superati (Programmatore), il 7 nella forma nuova; dopo "Highest peak" non sono stati ripetuti i 165 casi dei pennelli. Test di gameplay 1-5 e "Highest peak" superati (Davide); il test 1 ha portato alle fasce di colore.

### Batch 0.0.0.2 – La mappa resta come la vuoi (ex Batch 10, completato il 29/12/2026)

Obiettivo: ciò che si fa sulla mappa resta come lo si è lasciato, acqua compresa; i fiumi si tolgono e si spostano, e quando il terreno cambia l'acqua lo segue. Voce del catalogo: STR-07, in parte.

#### Implementato

- "Remove water": toglie un fiume con i suoi affluenti, o un lago intero, dopo averli evidenziati. "Bend river": sposta un fiume trascinandolo, con anteprima; Esc annulla.
- Laghi con livello e profondità: si restringono, si allargano e si svuotano con il terreno. Fiumi disegnati o spostati che cambiano strada se bloccati.
- Conche che si riempiono solo se arriva abbastanza acqua, con la stessa soglia dei fiumi.
- Tutti i fiumi disegnati, anche corti ("Shortest river" tolto); nessun massimo per "Highest peak" e Raise.
- Profondità con Intensity per River e Lake, tre toni di blu per i laghi, profondità sotto il mouse, messaggi nuovi.
- Documenti: definition of done con checklist in cima, nomi dei thread `Ruolo - numero`.

#### Deviazioni dal task e aggiunte durante i test

- La mappa salvata nel browser prima del batch viene cancellata invece di essere aperta (richiesta di Davide): il test funzionale 15 è cambiato di conseguenza.
- Un fiume disegnato che finisce in mezzo alla terra prosegue fino a un fiume, a un lago o al bordo. Togliendone uno, i fiumi generati che ci entravano tornano al loro percorso. Disegnandone uno sopra un altro, il più vecchio confluisce nel nuovo.
- L'acqua che entra in un fiume disegnato o spostato ci resta.
- "Bend river" taglia le anse che tornano su se stesse e arrotonda gli angoli.
- L'Eraser riporta per intero un fiume tolto o spostato, anche toccandone solo un pezzo.
- Il blu più scuro è riservato alla parte più profonda di ogni lago; i fiumi al bordo si disegnano fin oltre la mappa (richiesta di Davide).
- Messaggi in più: "The lake is back" e quelli sul fondo del lago alzato o abbassato. In legenda anche "deep lake".

#### Bug e osservazioni

- Risolti, trovati da Davide nei test: "Remove water" toglieva anche acqua non evidenziata; dopo uno spostamento nascevano fiumiciattoli; "Bend river" lasciava pieghe a punta. Su 900 trascinamenti casuali restano 2 anse strette, entrambe corte. Nessun bug noto aperto.
- Chiuse: D8 (laghi da pioggia o ghiaccio), D12 (rive a strapiombo). Aperte: D13 (profondità dei fiumi generati, decisa, Batch 0.0.0.3), D14 (roccia poco riconoscibile, Batch 0.0.0.4).
- Tempi del Programmatore: ricalcolo con mediana 29 millesimi di secondo e massimo 53, su 50 gesti misti. La fluidità durante il gesto non è stata misurata.
- Per i prossimi playtest: spostare più volte lo stesso fiume, anche vicino a sorgente e foce, e guardare se la mappa resta fluida mentre si alza il terreno.

Decisioni correlate: voci del 28/12/2026 e del 29/12/2026 in `Docs/DECISIONI.md`. Test funzionali 1-16 superati (Programmatore), con due note: nell'11 il primo punto scelto sul seme 5 per chiudere la valle non era adatto, in una vera valle il lago nasce; nel 12 restano asciutti 47 scavi su 48, l'altro attira un fiume vicino e si riempie. Test di gameplay 1-6 superati (Davide), il test 1 al secondo giro dopo una correzione.

### Batch 0.0.0.3 – Profondità dei fiumi e salvataggio su file (completato il 29/12/2026)

Obiettivo: chiudere e riaprire il progetto e ritrovare la mappa uguale, con tutti i fiumi che seguono le stesse regole. Voce del catalogo: STR-07 (pennello di mappa), in parte.

#### Implementato

- Tutti i fiumi hanno una profondità, legata alla larghezza, che si legge sotto il mouse. I fiumi generati restano fermi quando si ritocca il terreno e cambiano strada solo se sbarrati.
- Fiumi nati da un ritocco: restano fermi e spariscono se si toglie la causa.
- Tre toni di blu con la stessa regola per tutta l'acqua.
- Mappe con un nome nella cartella `Maps`: Save, Save as, Open, stato delle modifiche, domande prima di perdere qualcosa. Script nuovo `js/map/mapFiles.js`.
- Il file contiene anche il terreno generato, quindi la mappa non cambia se cambia il generatore. Chrome tiene da solo una copia dell'ultimo stato.

#### Deviazioni dal task e aggiunte durante i test

- Soglie dei toni di blu: 20 e 40 m invece di 4 e 8, scelte da Davide dopo G3. I fiumi generati sono quindi tutti chiari.
- Legenda "shallow", "deeper", "deepest water". Il colore sfuma dove un fiume tocca un lago, senza quadratini.
- Approvate nel debrief: accanto a una sorgente non nasce un secondo fiume; un fiume nato da un ritocco resta finché ha acqua nel primo tratto; abbassando il letto di un fiume generato la profondità non cambia; i fiumi già spostati tengono 10 m.
- In più: un parametro decide quando un fiume nato da un ritocco si secca, i messaggi lunghi restano visibili di più, stato "Not saved yet" per una mappa nuova senza ritocchi.

#### Bug e osservazioni

- Chiusa: D13 (profondità dei fiumi generati). Aperto: B13 (scatto raro nel ricalcolo della mappa).
- Limite noto: con due schede aperte insieme, la copia in Chrome è quella dell'ultima che scrive.
- Aprendo mappe salvate prima del batch, su 10 mappe 37 fiumi generati cambiano percorso (da 0 a 7 per mappa); i ritocchi restano tutti.
- Provato nel Chrome di Davide, con doppio clic: la cartella è ricordata, il permesso va confermato alla riapertura.
- Per i prossimi playtest: aprire una mappa dall'altro PC, e guardare se con molti ritocchi si nota qualche scatto isolato.

Decisioni correlate: voci del 29/12/2026 in `Docs/DECISIONI.md`. Test funzionali 1-15 superati (Programmatore), il 14 con la riserva di B13; nel 5 un ritocco su 90 ha tolto l'acqua alla sorgente e il fiume si è seccato. Test di gameplay 1-6 superati (Davide), il 3 dopo il cambio delle soglie.
