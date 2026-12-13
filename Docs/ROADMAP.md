# Roadmap

## Come si usa

Il lavoro segue un modello agile a tre livelli. Ogni livello ha un obiettivo chiaro e definitivo, e l'obiettivo di ciascun livello serve a raggiungere quello del livello sopra.

- **Release**: un traguardo che si pubblica su un sito gratuito, dove altri giocatori possono provare il gioco e lasciare feedback. Ne discendono gli sprint.
- **Sprint** (fino al 12/12/2026 chiamato "milestone"): un traguardo giocabile con un obiettivo da verificare, che serve l'obiettivo della release. Si apre con il planning e si chiude con il playtest di Davide e la retrospettiva (revisione completa del progetto e planning dello sprint successivo). Ne discendono i batch.
- **Batch**: un'unità di lavoro implementata in una sessione di Claude Code (anche più funzionalità e correzioni), con un obiettivo che serve quello dello sprint. È descritta in `Docs/TASK_ATTUALE.md`, testata (test funzionali dal Programmatore, test di gameplay da Davide) e chiusa con un commit. La numerazione dei batch prosegue quella di MVP1.
- Il contenuto di un batch o di uno sprint può cambiare nella chat in corso finché l'obiettivo resta valido. Si torna alla retrospettiva (o a una chat straordinaria) solo quando l'obiettivo cambia o diventa obsoleto: per uno sprint sempre, per un batch a seconda della gravità.
- **Backlog**: voci già ordinate per priorità, non ancora assegnate a uno sprint.
- **Parcheggio**: idee non ancora valutate né ordinate.

Chi aggiorna cosa:

- Producer-Designer (chat): tutto il documento.
- Programmatore (Claude Code): solo la spunta del batch completato.

Lo stato del momento (batch in corso, lavori a metà, bug e decisioni aperte) è in `Docs/STATO.md`.

A fine batch, dopo i test, il batch completato passa da questa pagina a `Docs/_Archivio/MVP1_Storico.md` (storico dei batch completati, anche degli sprint successivi). I resoconti delle retrospettive sono in `Docs/Retrospettive/`.

---

## Release 1 (da definire)

**Obiettivo**: da definire alla retrospettiva dello Sprint 1, insieme al sito di pubblicazione (candidati: GitHub Pages sul repository, itch.io per raccogliere feedback) e agli sprint che ne discendono.

---

## Sprint 1 (ex M1) – Loop di sopravvivenza chiuso (in corso)

**Obiettivo (domanda da verificare)**: gestire raccolta locale e spedizioni per non morire di fame crea decisioni interessanti per 20-30 minuti di gioco?

- [ ] **Batch 8 – Regola minima di fame e crescita** – M
  - Obiettivo: dare una posta in gioco al loop. Il cibo decide se la tribù cresce o muore, e le spedizioni diventano un costo e un beneficio onesti. È la condizione perché l'obiettivo dello sprint abbia risposta: con popolazione fissa il raggio locale regge circa dieci volte il consumo e non resta nulla da decidere.
  - Fame al settlement (morti proporzionali a chi resta senza razione, con ordine) e in spedizione (a riserve zero); crescita minima legata ai giorni di scorta; game over con "Restart"; interruttori nel pannello debug.
  - Correzioni: B11 (doppio consumo delle spedizioni), B1 (ritorno gratuito senza provviste), B2 (minimo di andata e ritorno per partire, ripiego su esagoni più vicini, attesa), B3 (squadre fisse, solo documenti), B7 e B10 (punteggio economico degli esagoni, destinazioni sopra il pareggio), B9 (tasti + e -).
  - Liberazione dei lavoratori dagli esagoni usciti dal raggio locale, con messaggio temporaneo.
  - Ritocchi alle previsioni della cella, decisi alla chiusura del Batch 7: giorni al livello nero al posto del rosso ed etichetta "Density trend … pts/day".
  - Verifica di D3 (bilanciamento iniziale): quanto ci mette la tribù a superare la capacità del raggio locale.
  - Test: vedi `Docs/TASK_ATTUALE.md`. Il più economico: con la fame attiva e senza raccogliere la popolazione cala; con gli interruttori spenti il comportamento è quello di oggi.
- [ ] **Retrospettiva Sprint 1**: playtest di Davide (20-30 minuti, con note), revisione completa (Opus al massimo), planning dello Sprint 2 e obiettivo della Release 1.

---

## Sprint 2 (ex M2) – Terreno come base di level design (pianificato)

Da confermare alla retrospettiva dello Sprint 1.

**Obiettivo (domanda da verificare)**: con terreni e mappe disegnate la scelta di dove raccogliere diventa più interessante, e preparare una mappa di test richiede pochi minuti?

- [ ] **Batch 9 – Tipi di terreno e caratteristiche** – M
  - Pianura, collina, montagna, acqua, acqua profonda; caratteristiche foresta ed erba. Livelli di visualizzazione (terreno, cibo).
- [ ] **Batch 10 – Cibo ricavato dal terreno** – S
  - Densità di cibo da una tabella dei terreni; niente generazione procedurale. Il terreno imposta il tetto di densità (massimo 1 per un modificatore del terreno) e, con il clima, la velocità di recupero.
- [ ] **Batch 11 – Pennello di mappa con salvataggio** – M
  - Si dipinge il terreno sulle celle dentro il gioco; "Esporta mappa" salva un file che va nella cartella del progetto ed è caricato all'avvio. Chi imposta la densità di una cella ne imposta anche il tetto.
- [ ] **Batch 12 – Zoom e spostamento della mappa** – S
  - Solo se la mappa disegnata supera lo schermo.
- [ ] **Retrospettiva Sprint 2**: playtest e revisione. Si decide se servono generazione procedurale ed editor più evoluto, oppure se si passa a popolazione e MVP2.

---

## Backlog (in ordine di priorità)

1. **Crescita e morte della popolazione, versione completa** – M – prima candidata per lo Sprint 3. La versione minima (fame e crescita legata alla scorta) è nel Batch 8; restano gestazione, età e sesso, tassi variabili con l'abbondanza, morti naturali. (Lista 1, punto 9)
2. **Riassegnare i lavoratori delle spedizioni** (toglierli dal Pop o usarli per la raccolta locale) – S – dipende dalla decisione su B3. (Lista 1, punto 10)
3. **Scegliere quanti lavoratori mandare in spedizione**, anche con tasti rapidi – S. (Lista 1, punto 8)
4. **Countdown del riposo delle spedizioni** – S. (Lista 1, punto 6)
5. **Terreno e clima modificano tetto e velocità di recupero** – M – richiede lo Sprint 2. La forma della curva di rigenerazione resta quella del Batch 7. (Lista 1, punto 5)
6. **Generazione procedurale di foreste e cibo dal terreno e dai corsi d'acqua** – L – da valutare alla retrospettiva dello Sprint 2. (Lista 1, punto 3)
7. **Banner di notifica** – M – previsti dal Game Design. La liberazione dei lavoratori c'è (celle urbanizzate dal Batch 7, celle uscite dal raggio locale dal Batch 8) con messaggi temporanei; resta il banner dismissibile, che sostituirà i messaggi temporanei.
8. **Creare una spedizione automatica direttamente dal settlement** (senza assegnare prima un'area) – S – priorità da decidere quando si assegna agli sprint; riapre la decisione del Batch 6.6.5, che aveva tolto le spedizioni automatiche create con il clic destro sul campo.
9. **Avvisi ed elenco delle spedizioni ferme** – S – emersa nel Batch 8: il giocatore deve vedere le spedizioni a riposo o in attesa, il motivo per cui non partono (provviste insufficienti, nessun esagono sopra il pareggio) e quando hanno ripiegato su un esagono più vicino, e poterle selezionare per ridistribuire i lavoratori o scegliere una destinazione più vicina. Collegata alle voci 2 e 7.

---

## Parcheggio (idee non ancora valutate)

Riportate testuali dalle note di fine MVP1.

Lista 2 (Magari da introdurre dopo MVP 4 [cioè più fonti di cibo e risorse da usare])

1. Moltiplicatore provisions (dare + o – provisions alle spedizioni).

2. Consumo di cibo, provisions, velocità ed efficacia spedizione in base a chi la compone (uomini, donne ecc.).

3. Calcolo stanchezza e felicità per spedizioni (che non si annulli quando sono eliminate).

4. Campo base che si sposta fisicamente sulla mappa durante le migrazioni o il nomadismo, e conseguente aggiornamento del punto di ritorno per le spedizioni attive.

5. Ragionare sull'acqua come risorsa necessarie per la sopravvivenza come il cibo

6. Migrazione forzata dall'esaurimento del territorio: il giocatore deve valutare se migrare, con il campo base che si sposta (si lega al punto 4). Emersa nel Batch 7: il tempo di recupero lento delle celle serve proprio a creare questa scelta.

Lista 3 (A lungo termine)

1. a ragionare: in che contesto siamo, quale è la narrativa? Che anno di partenza e con che tecnologie? In quanti anni arrivare a creare una città, in modo che il gioco non risulti troppo lento e noioso all'inizio (ma senza nemmeno fare come civilization che dura questa età come una roba da 10 minuti). Vogliamo fare che in realtà è un gruppo di superstiti che riparte e recupera le tecnologie già apprese? In che anni? Vogliamo fare un gioco diverso per era (quindi tipo qui con meccaniche più stilizzate) tipo come fa spore? Vogliamo andare sul lungo termine come civilization 4 cavemen to cosmos e quindi comunque rendere intriganti le meccaniche di sopravvivenza della tribù (e praticamente fare solo un gioco su questo, magari come primo titolo di una serie). **Domanda di visione: da discutere alla retrospettiva dello Sprint 1.** Comprende la scala del tempo demografico (emersa nel Batch 8): i tassi storici di crescita sono annui, il gioco comprime il tempo, quindi va deciso quanto tempo di gioco rappresenta una partita.

2. Alternanza notte giorno (le spedizioni si fermano di notte)?

3. Spedizioni multi-pop con dinamiche di coesione interna (es. conflitti o collaborazioni tra individui di etnie/religioni diverse nello stesso gruppo).

4. Meccaniche di frizione/resistenza al cambio di pop della popolazione (o che si evolve nel tempo e inizialmente la basiamo solo sul sesso, tipo uomini giovani infelici se assegnati a gathering perché disonorevole). Da capire come fare distinzione popolazione per sesso ma soprattutto per età senza dover monitorare ogni singolo abitante.

5. Icone diverse per tipologia di pop con di fianco barre informative (tipo provviste o che).

6. Basare lo sviluppo su: tecnologie cavemen 2 to cosmos con edifici e unità e meccaniche intorno e link di timeline del progresso (wiki e altri link se funzionano).

7. Aggiungere caricamento JSON da Excel per impostare i valori in config.

8. Creare script per simulazioni montecarlo. Da simulare in montecarlo il cambio cella e la quantità di provviste da prendere, ma magari non deve sempre essere perfetto ma dipendere dall'esperienza (dei singoli, della civiltà/città/comunità, del livello tecnologico?).

9. Informazioni sbloccate da tecnologia: capacità sostenibile del territorio, giorni al deficit di cibo (con lo sfruttamento attuale) e giorni alla fame (fine della scorta), come stime anche imprecise legate al sistema di informazione imperfetta (MVP4). Le formule per cella del Batch 7 sono scritte per poter essere sommate.

10. Lande desolate: una cella esaurita può non ripartire, o la ripartenza dipende dalle celle vicine; eventi che forzano la densità a zero. Da riprendere con terreno e stagioni.

11. Con l'arrivo dei terreni, rivedere se le soglie di allerta debbano diventare relative al tetto della cella (oggi sono assolute).

---

## Visione a lungo termine

Direzioni non ancora pianificate, da rivedere a ogni retrospettiva. Quando una direzione viene pianificata, diventa una release o uno sprint con i suoi batch. La visione complessiva è in `Docs/GameDesign/00_Visione_Pilastri.md`.

### MVP2 – Diversificazione delle fonti di cibo (caccia e pesca)

MVP2 introduce i branchi mobili (grandi animali) e la pesca in acque interne. Il giocatore impara a diversificare le fonti di cibo oltre alla raccolta vegetale. La caccia richiede movimento attivo (inseguire il branco), mentre la pesca è stanziale ma limitata alle celle d'acqua.

#### Nuova definizione

- Branchi di grandi animali appaiono sulla mappa come entità mobili. Ogni branco ha una specie, un numero di capi, un habitat preferito e un tasso di riproduzione.

- Il giocatore può assegnare un pop alla caccia: deve avvicinarsi al branco, e ogni ciclo di caccia riduce i capi e produce carne e pelli. Se il branco scende sotto una soglia, si estingue localmente.

- Nelle celle che intersecano fiumi o laghi, il layer fishDensity permette la pesca. Funziona come la raccolta vegetale (riduce densità, si rigenera), ma solo in acqua.

- L'interfaccia mostra le nuove risorse (carne, pesce) accanto al cibo vegetale. Per ora tutte valgono come "cibo", ma vengono registrate separatamente per usi futuri.

- Meccanica: la caccia è più redditizia ma richiede inseguimento ed è pericolosa e può esaurire i branchi. La pesca è stabile ma limitata geograficamente. Il giocatore deve decidere come allocare i pop tra raccolta, caccia e pesca.

- Ogni tipo di spedizione ha quindi un certo livello di rischio e può causare la morte di qualcuno

### MVP3 – Raccolta legna, lavorazione e strumenti

MVP3 introduce il layer forestDensity e la raccolta di legna. Poi la lavorazione (legna → tool) per migliorare la caccia e la raccolta di cibo in generale. L'ordine logico è: risorsa grezza, lavorazione, tool.

#### Da verificare

Controllare e confermare che gli strumenti in legna vennero prima di quelli in pietra.

#### Nuova definizione

- Attivazione del layer forestDensity sulla griglia. Le foreste sono visivamente distinguibili (verde scuro). La raccolta di legna riduce la densità localmente, come per il forage.

- Il giocatore può assegnare pop alla raccolta di legna. La legna grezza viene trasportata all'accampamento.

- Introduzione della lavorazione: la legna grezza può essere trasformata in tool (azione "lavora legna" al campo).

- Costruzione dei tool: consuma legna. I tool possono essere armi per la caccia, la pesca o bastoni/ceste per migliorare la raccolta delle bacche (aumenta efficienza, inventario e riduce rischio).

- Meccanica: la legna diventa la prima risorsa non commestibile. La lavorazione introduce il concetto di catena produttiva. Si gettano le basi per la specializzazione dei pop (raccoglitori, taglialegna, artigiani).

### MVP4 – Informazione imperfetta e report

Le meccaniche di visibilità (certo, proiettato, da report) e di stima delle scorte sono indipendenti dal tipo di risorsa. Quando le implementeremo, applicheremo l'incertezza a tutte le risorse (cibo vegetale, carne, pesce, legna, assi).

#### Meccaniche previste

- Il campo base ha una "riserva di cibo" che non conosci esattamente: vedi una stima arrotondata.

- Per sapere quanta legna hai realmente, devi inviare qualcuno a controllare o aspettare il report di chi torna.

- Raggio visivo del giocatore: dove hai uomini, vedi; il resto è buio o sfocato.

- I report possono essere ritardati o imprecisi in base alla distanza.

#### UI prevista

- Barra del tempo (velocità 1x, 2x, pausa).

- Indicatore di posizione:
  
  - Certa (colore pieno) se nel raggio visivo.
  
  - Proiettata (desaturata con interpolazione) se fuori dal raggio.
  
  - Da report (lampeggiante o con indicatore "R") quando arriva un messaggio.

- Tooltip base per risorse e pop.

### MVP5 – Seconda tribù e territorio

La competizione per le risorse funziona con qualsiasi tipo di layer o branco.

#### Meccaniche previste

- Una seconda tribù vicina condivide la stessa foresta e le stesse zone di cibo.

- Se entrambe raccolgono o cacciano, le risorse si esauriscono prima.

- Possibile scontro se i gruppi si incrociano (combattimento basilare).

- Inizio del concetto di "territorio d'uso": la risorsa è di chi la sta usando.

#### Concetti da recuperare poi

- Deterioramento risorse.


### Oltre MVP5

Le iterazioni successive del prototipo seguiranno la progressione storica (Era 1: stanzialità, agricoltura, prime strutture; Era 2: metalli, scrittura, amministrazione; ecc.), sbloccando funzionalità corrispondenti man mano che le fondamenta tecniche lo permettono. La priorità sarà sempre validare il loop di base prima di aggiungere complessità.

Prima però procederemo a raffinare il loop cacciatore/raccoglitore con lo sviluppo tecnologico della pietra, dei primi edifici e delle prime strutture sociali e progressi culturali.

#### Concetti da recuperare

- Deterioramento risorse.
