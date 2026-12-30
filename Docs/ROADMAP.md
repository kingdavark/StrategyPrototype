# Roadmap

## Come si usa

Il lavoro segue un modello agile a tre livelli. Ogni livello ha un obiettivo chiaro e definitivo, e l'obiettivo di ciascun livello serve a raggiungere quello del livello sopra.

- **Release**: un traguardo che si pubblica su un sito gratuito, dove altri giocatori possono provare il gioco e lasciare feedback. Ne discendono gli sprint.
- **Sprint** (fino al 12/12/2026 chiamato "milestone"): un traguardo giocabile con un obiettivo da verificare, che serve l'obiettivo della release (può essere tecnico, come lo Sprint 0.0.1 "La mappa", se serve a quelli dopo). Si apre con il planning e si chiude con il playtest di Davide e la retrospettiva (revisione completa del progetto e planning dello sprint successivo). Ne discendono i batch.
- **Da cosa sono fatte**: una release sceglie dal catalogo quali sistemi portare avanti e fino a quale versione, guardando le tecnologie da introdurre e ciò che ogni versione richiede. Ogni sprint completa una o più versioni intere, mai un pezzo: una versione troppo grande per uno sprint si divide in due versioni. All'inizio di ogni release e di ogni sprint si rivedono con Davide sistemi, versioni e voci: le voci non necessarie passano a una versione successiva. Dentro lo sprint, ogni batch realizza una o più voci. Una versione scelta per una release si completa in quella release; se non ci sta, si sposta o si divide.
- **Batch**: un'unità di lavoro implementata in un thread del Programmatore (anche più funzionalità e correzioni), con un obiettivo che serve quello dello sprint. È descritta in `Docs/TASK_ATTUALE.md`, testata (test funzionali dal Programmatore, test di gameplay da Davide) e chiusa con un commit.
- **Numeri**: release, sprint e batch hanno un numero di versione (vedi "Numerazione").
- **Quanti batch e quanti sprint**: quelli che servono per dividere in modo sensato il lavoro. Cinque è il numero di riferimento, per i batch di uno sprint e per gli sprint di una release: se sono molti di meno (per esempio due) forse si può aggiungere qualcosa, se sono molti di più (per esempio dieci) forse conviene dividere. A tenere piccolo uno sprint è l'obiettivo: una frase, con una sola domanda.
- **Schede**: ogni release e ogni sprint ha un obiettivo in una frase, un'ipotesi con ciò che la smentisce, i pilastri, cosa c'è dentro e cosa resta fuori (modello in `Docs/Skills/Producer.md`).
- Si pianifica per numero di sprint, non per date.
- Il contenuto di un batch o di uno sprint può cambiare nel thread in corso finché l'obiettivo resta valido. Si torna alla retrospettiva (o a un thread straordinario) solo quando l'obiettivo cambia o diventa obsoleto: per uno sprint sempre, per un batch a seconda della gravità.
- **Backlog**: voci già ordinate per priorità, non ancora assegnate a uno sprint, ognuna con il suo ID del catalogo.
- **Catalogo** (`Docs/CATALOGO.md`): tutti i sistemi del gioco, ognuno con la prima versione (MVP) e quelle che lo approfondiscono, e dentro ogni versione le sue voci, con ID stabili. Questa pagina le cita con ID, nome e una riga di descrizione; i dettagli stanno nel catalogo. Quali sistemi e versioni entrano in ogni release è scritto qui, in "Le release".

Chi aggiorna cosa:

- Producer: tutto il documento, tranne quanto segue.
- Designer: descrizione, costo e stato dei batch dello sprint in corso; a fine batch li sposta nell'archivio.
- Programmatore: solo la spunta del batch completato.

Lo stato del momento (batch in corso, lavori a metà, bug e decisioni aperte) è in `Docs/STATO.md`.

A fine batch, dopo i test, il batch completato passa da questa pagina a `Docs/_Archivio/MVP1_Storico.md` (storico dei batch completati, anche degli sprint successivi). I resoconti delle retrospettive sono in `Docs/Retrospettive/`.

### Numerazione

Ogni lavoro ha un numero `X.R.S.B`, che indica la versione raggiunta quando è finito. Accanto al numero si scrive il titolo; nelle tabelle basta il numero.

- **X**: versione ufficiale. Resta 0 fino alla fine dell'accesso anticipato.
- **R**: release. **S**: sprint della release. **B**: batch dello sprint.
- Esempio: i batch dello sprint in corso sono 0.0.0.1, 0.0.0.2 e così via; finito lo sprint la versione è 0.0.1; il primo batch dello sprint dopo è 0.0.1.1. Con la Release 1 si pubblica la 0.1.
- Il numero è definitivo quando il lavoro inizia. Se si inserisce uno sprint o un batch in mezzo, quelli successivi non ancora iniziati scalano.
- I fix sono batch dello sprint in corso e prendono il primo numero libero.

Nomi usati fino al 28/12/2026, che si trovano ancora nelle voci vecchie di `DECISIONI.md`, nei resoconti e in qualche commento del codice:

| Nome vecchio | Numero | Titolo |
| --- | --- | --- |
| Batch 9 | 0.0.0.1 | Lo strumento entra nel progetto |
| Batch 10 | 0.0.0.2 | La mappa resta come la vuoi |
| – (nuovo) | 0.0.0.3 | Profondità dei fiumi e salvataggio su file |
| Batch 11 | 0.0.0.4 | I terreni |
| Batch 12 | 0.0.0.5 | Come interagiscono i terreni |
| Sprint 2 | 0.0.1 | La mappa |
| Sprint 3 | 0.0.2 | La raccolta per zone |
| Sprint 4 | 0.0.3 | Gli attrezzi |
| Sprint 5 | 0.0.4 | Caccia e pesca |
| Sprint 6 | 0.0.5 | Il campo si sposta |
| Sprint 7 | 0.0.6 | Pronti per i tester |
| Release 1-7 | 0.1-0.7 | vedi "Le release" |

Lo Sprint 1 e i batch fino all'8 tengono il nome vecchio. L'ultimo sprint della Release 1 (0.0.6) si chiude con la pubblicazione della 0.1.

---

## Le release

Dalla tribù alla nascita di Roma, un passo alla volta:

- ogni release parte da alcune tecnologie o idee dell'albero di Realism Invictus (PRO-09, riferimento per i contenuti), con uno o due sistemi intorno e un pilastro che cresce; prima di scegliere i sistemi si guardano le fonti storiche adatte al tema (`Docs/Links.txt`), e ciò che se ne ricava si scrive nella scheda della release;
- entra solo ciò che serve ancora quando nasce Roma: le squadre diventano carovane ed eserciti, spostare il campo diventa fondare villaggi, le famiglie della tribù diventano quelle della città;
- l'ordine cambia solo se un playtest smentisce un'ipotesi, o se lo decide Davide.

Dalla Release 2 in poi contenuto e numero di sprint sono una proposta, da rivedere al planning di ciascuna.

| Release | Obiettivo | Tecnologie e idee | Pilastri | Sprint |
| --- | --- | --- | --- | --- |
| 1 – La terra (0.1) | Far crescere la tua famiglia su una terra che si esaurisce, scegliendo ogni volta se imparare a usarla meglio o andare altrove. | Toolmaking, Woodworking, Stonecutting, Archery, Fishing | 2 in primo piano; 1, 3, 4 e 5 in piccolo | 6 |
| 2 – Le famiglie (0.2) | Restare alla guida di una tribù che non è più solo la tua famiglia. | Storytelling, Mysticism | 1 | circa 4 |
| 3 – I vicini (0.3) | Contendersi la terra con tribù di cui sai solo ciò che vedi o ti raccontano. | quelle della 1 | 3 e 4 | circa 3 |
| 4 – Il colle (0.4) | Fermarsi e investire su una terra invece di sfruttarla e andarsene. | Agriculture, Weaving, Pottery, The Wheel, Animal Husbandry | 4 e 5 | da stimare |
| 5 – La parola data (0.5) | Superare un anno cattivo con scambi e promesse. | Metal Lore, Roadbuilding, Sailing, Trade | 2 e 3 | da stimare |
| 6 – Le razzie (0.6) | Difendere ciò che hai accumulato o prendere quello degli altri. | Bronze Working, Weapon Smithing | 4 | da stimare |
| 7 – Nasce Roma (0.7) | Unire i villaggi, con la forza o con i patti. | Sculpture, Architecture, Writing, Priesthood | 6 | da stimare |

### Sistemi e versioni di ogni release

Il numero accanto al nome è la versione; "dopo" vuol dire dopo la Release 7. Dalla Release 2 in poi è una proposta: si rivede con Davide al planning di ciascuna, e la scheda della release riporta quella decisa.

| Release | Sistemi nuovi (MVP) | Sistemi che si approfondiscono |
| --- | --- | --- |
| 1 – La terra | Mappa, acqua e clima; Risorse naturali; Animali, caccia e pesca; Lavoro e siti produttivi; Squadre in viaggio; Attrezzi, lavorazione e scorte; Popolazione; Migrazioni; Insediamenti e città; Informazione; Tecniche e progresso; Partita e scenari; Tempo; Schermo e messaggi; Motore e prove | Risorse naturali 2; Lavoro e siti produttivi 2; Squadre in viaggio 2; Squadre in viaggio 3; Attrezzi, lavorazione e scorte 2; Partita e scenari 2; Schermo e messaggi 2; Motore e prove 2 |
| 2 – Le famiglie | Famiglia e dinastia; Personaggi; Relazioni e dialoghi; Potere tra le famiglie; Deleghe e incarichi; Cultura e religione | Squadre in viaggio 4; Popolazione 2; Famiglia e dinastia 2; Informazione 2; Partita e scenari 3; Tempo 2 |
| 3 – I vicini | Territorio e confini; Altre tribù e popoli; Diplomazia; Guerra | Migrazioni 2; Famiglia e dinastia 3; Informazione 3 |
| 4 – Il colle | Agricoltura e allevamento | Mappa, acqua e clima 2; Risorse naturali 3; Animali, caccia e pesca 2; Agricoltura e allevamento 2; Lavoro e siti produttivi 3; Lavoro e siti produttivi 4; Attrezzi, lavorazione e scorte 3; Insediamenti e città 2; Tecniche e progresso 2; Partita e scenari 4 |
| 5 – La parola data | Trasporti e strade; Commercio; Crisi ed eventi storici | Risorse naturali 4; Animali, caccia e pesca 3; Territorio e confini 2; Trasporti e strade 2; Relazioni e dialoghi 2; Tecniche e progresso 3 |
| 6 – Le razzie | nessuno | Diplomazia 2; Guerra 2 |
| 7 – Nasce Roma | Ceti e gruppi sociali | Potere tra le famiglie 2; Tecniche e progresso 4; Cultura e religione 2; Diplomazia 3 |
| dopo | Malattie; Governo e leggi | Mappa, acqua e clima 3; Mappa, acqua e clima 4; Risorse naturali 5; Territorio e confini 3; Lavoro e siti produttivi 5; Squadre in viaggio 5; Squadre in viaggio 6; Attrezzi, lavorazione e scorte 4; Commercio 2; Commercio 3; Commercio 4; Popolazione 3; Migrazioni 3; Insediamenti e città 3; Ceti e gruppi sociali 2; Ceti e gruppi sociali 3; Personaggi 2; Personaggi 3; Relazioni e dialoghi 3; Relazioni e dialoghi 4; Potere tra le famiglie 3; Governo e leggi 2; Governo e leggi 3; Informazione 4; Informazione 5; Informazione 6; Informazione 7; Deleghe e incarichi 2; Tecniche e progresso 5; Tecniche e progresso 6; Cultura e religione 3; Cultura e religione 4; Diplomazia 4; Guerra 3; Guerra 4; Guerra 5; Crisi ed eventi storici 2; Crisi ed eventi storici 3; Crisi ed eventi storici 4; Partita e scenari 5; Partita e scenari 6; Tempo 3; Tempo 4; Schermo e messaggi 3; Motore e prove 3; Motore e prove 4 |

### Pilastri in versione accettabile

Quando un pilastro si può dire raggiunto. Prima si arriva qui con tutti e sei nel minor tempo possibile, poi si approfondisce.

| Pilastro | Release | Si può dire raggiunto se |
| --- | --- | --- |
| 2 – Risorse | 1 | scegliere tra raccogliere, fare attrezzi e spostarsi è difficile |
| 1 – Famiglia | 2 | si può perdere la guida e avere ancora qualcosa da fare |
| 3 – Persone e informazione | 3 | si decide con notizie in ritardo o sbagliate, e si capisce perché è andata male |
| 4 – Territorio | 4 | si contende una terra e si sceglie dove fondare il villaggio |
| 5 – Progresso | 5 | una tecnica nasce dal fare e arriva anche da altri |
| 6 – Storia | 5 | una crisi nasce da cause che il giocatore riesce a ricostruire |

### Appunti per il planning delle prossime release

I sistemi e le versioni proposti sono in "Sistemi e versioni di ogni release", qui sopra.

- **Release 2 – Le famiglie.** Ipotesi: dividere il poco che c'è è una scelta più difficile che procurarselo.
  - Dentro: altre famiglie nella tribù (SOC-02); chi mangia prima quando il cibo manca (SOC-33, razioni tra famiglie); perdere la guida senza finire la partita, perché si prova a riprenderla o si parte con chi ci segue (SOC-05, potere variabile); erede e vecchiaia (SOC-17 successione, SOC-13 demografia completa); sciamano abile o fedele (SOC-32); racconti e culti (PRO-10); squadre affidate a qualcuno che sceglie bene o male (INF-15, decisioni imperfette dei delegati); salvataggio (INT-22).
  - Fuori: altre tribù sulla mappa.
  - Da snellire: ha sei sistemi nuovi in circa quattro sprint. Al planning si divide o si sposta qualche versione.
  - Da decidere: la scala del tempo (INT-02). La velocità si può cambiare, anche a fasi.
- **Release 3 – I vicini.** Ipotesi: una diplomazia non netta ma più realistica e sfumata è più intrigante e accattivante.
  - Dentro: altre tribù che si spostano e usano le stesse risorse, scoperte anche dalle tracce (GUE-01); accordi, unione o cacciata (GUE-11 diplomazia, GUE-02 scontri basilari); notizie in ritardo (INF-02).
  - Fuori: battaglie da comandare.
- **Release 4 – Il colle.** Ipotesi: investire su una terra dà scelte diverse dallo sfruttarla e andarsene.
  - Dentro: villaggio (MON-06 insediamento che cresce, MON-09 fondare insediamenti, MON-11 edifici), campi (RIS-08), allevamento (RIS-37), stagioni uguali su tutta la mappa (MON-17a), proprietà dei centri produttivi (RIS-36a). Entrano luogo ed epoca (STO-08, scenari storici) e la mappa vera (STR-04, dati geografici), da correggere con il pennello di mappa (STR-07).
  - Fuori: acqua a volume (MON-20) e clima che decide dove piove (MON-17b), in quest'ordine dopo la Release 7.
  - Da snellire: con la Release 2 è la più carica. Le mandrie (RIS-06) e l'allevamento (RIS-37) sono i primi candidati a spostarsi.
- **Release 5 – La parola data.** Dentro: baratto e doni (RIS-38), promesse e fiducia (SOC-31), strade (MON-13), barche (RIS-39), miniere (RIS-02b), anni buoni e cattivi (MON-21), carestie dalle cause (STO-01a).
- **Release 6 – Le razzie.** Dentro: uomini in armi che intanto non producono (GUE-03a, eserciti), alleanze e dichiarazioni di guerra (GUE-11b), tributi (GUE-12a).
- **Release 7 – Nasce Roma.** Dentro: consiglio delle famiglie (SOC-06), tenuta delle alleanze (GUE-14), sovranità (GUE-12b), scrittura (PRO-07), racconto delle imprese (STO-07).

Le ipotesi delle release 5, 6 e 7 si scrivono al loro planning.

---

## Release 1 – La terra

**Obiettivo**: far crescere la tua famiglia su una terra che si esaurisce, scegliendo ogni volta se imparare a usarla meglio o andare altrove.

**Ipotesi**: gestire risorse limitate, che si consumano, è divertente se si trova l'equilibrio tra scelte con conseguenze e frustrazione. Cade se imparare o spostarsi è sempre la mossa migliore, o se chi prova si sente impotente e smette.

**Pilastri**: 2 (risorse) in primo piano. In piccolo: 1 (la tribù è la tua famiglia), 3 (zone ricordate e stime incerte), 4 (il campo va dove vuoi), 5 (migliori in ciò che fai). Rimandato: 6 (storia), dalla Release 5.

**Sistemi e versioni**: fino a dove arriva ogni sistema, e lo sprint che completa ogni versione.

| Sistema | Arriva a | Sprint |
| --- | --- | --- |
| Mappa, acqua e clima | MVP | 0.0.1 |
| Risorse naturali | 2 | 0.0.2 (MVP), 0.0.3 (2) |
| Lavoro e siti produttivi | 2 | 0.0.2 (MVP), 0.0.3 (2) |
| Squadre in viaggio | 3 | 0.0.2 (MVP), 0.0.3 (2), 0.0.5 (3) |
| Insediamenti e città | MVP | 0.0.2 |
| Attrezzi, lavorazione e scorte | 2 | 0.0.3 (MVP), 0.0.4 (2) |
| Tecniche e progresso | MVP | 0.0.3 |
| Animali, caccia e pesca | MVP | 0.0.4 |
| Popolazione | MVP | 0.0.5 |
| Migrazioni | MVP | 0.0.5 |
| Informazione | MVP | 0.0.5 |
| Partita e scenari | 2 | 0.0.2 (MVP), 0.0.6 (2) |
| Schermo e messaggi | 2 | 0.0.3 (MVP), 0.0.6 (2) |
| Motore e prove | 2 | 0.0.2 (MVP), 0.0.6 (2) |
| Tempo | MVP | già completo |

**Dentro**: raccolta, caccia e pesca; legna e pietra; attrezzi, armi e ceste; lavori che migliorano con la pratica; mappa che si legge, con terreni che peggiorano se li sfrutti e poi si riprendono; campo che si sposta; squadre in viaggio, anche automatiche; stime incerte; fame, morti e crescita. Le voci del catalogo sono nelle schede degli sprint, e quasi tutte entrano in versione ridotta.

**Fuori, e quando arriva**: altre famiglie, erede, sciamano, racconti e culti, salvataggio (Release 2); altre tribù e scontri (3); campi, allevamento, mandrie in movimento, stagioni, edifici, mappa vera (4); scambi (5).

**Tagli, e cosa si perde**:

- mondo inventato: si perde il luogo riconoscibile;
- selvaggina ferma nei boschi: si perde l'inseguimento delle mandrie;
- tre tipi di attrezzi, non uno per mestiere: si perde la specializzazione;
- la spinta a spostarsi viene dalla crescita, non da clima e stagioni: si perde il ritmo dell'anno.

**Scelte del giocatore**: chi mandare a fare cosa, quanto sfruttare un posto, quando andarsene e dove.

**Domande per i tester**: hai avuto scelte difficili? Hai capito perché è successo? Cosa racconteresti della tua partita? Spostarti è stata una scelta o un obbligo?

**Pronta quando**: tutto ciò che è dentro funziona, i test di Davide sono superati, non ci sono bug bloccanti e chi non conosce il gioco gioca mezz'ora da solo.

**Sito**: itch.io, con il gioco in inglese.

**Costo**: sei sprint (da 0.0.1 a 0.0.6), a occhio 19-21 batch.

---

## Sprint 1 (ex M1) – Loop di sopravvivenza chiuso (concluso il 24/12/2026)

**Obiettivo (domanda da verificare)**: gestire raccolta locale e spedizioni per non morire di fame crea decisioni interessanti per 20-30 minuti di gioco?

- [x] **Retrospettiva Sprint 1**: playtest di Davide (20-30 minuti, con note), revisione completa (Opus al massimo), planning dello Sprint 0.0.1 "La mappa" e obiettivo della Release 1.
  - Stato al 24/12/2026: chiusa. Fatti il playtest e le quattro fasi della riorganizzazione: visione, catalogo, ruoli, release, motore e architettura del mondo (D5), planning dello Sprint 0.0.1 "La mappa". Resoconto in `Docs/Retrospettive/Sprint1.md`, decisioni in `DECISIONI.md`.
  - Il playtest sostituisce il test di gameplay 1 del Batch 8 (partita di 20-30 minuti), saltato alla chiusura del batch.
  - Controlli previsti per il playtest, con il risultato che conferma il design. I numeri non sono stati rilevati: D2, D3 e D4 passano allo Sprint 0.0.5 "Il campo si sposta".
    - D3 (bilanciamento iniziale): la pressione sul raggio locale arriva tra il minuto 10 e il 25; se il giocatore reagisce, il calo dopo il picco non dimezza la popolazione in meno di 10 giorni.
    - Carestia con una spedizione forzata fuori: nessun morto nella squadra finché ha riserve.
    - Più spedizioni in attesa quando la scorta risale: partono una dopo l'altra, nessuna resta bloccata, nessuna parte sotto il minimo.
    - Clic destro su una squadra a riposo verso un punto lontano con poca scorta: resta in attesa con il messaggio, non parte per morire di fame.
    - D2 (vagare delle spedizioni automatiche) e D4 (recupero delle celle e pressione sul territorio).
  - Le voci 10-13 del vecchio backlog (rifiniture emerse nei test del Batch 8) sono assegnate agli sprint 0.0.3 e 0.0.5.

---

## Sprint 0.0.1 – La mappa

Sprint tecnico: dà lo strumento con cui si fanno le mappe del gioco. A fine sprint la mappa nuova si guarda e si modifica; ci si gioca dallo Sprint 0.0.2 "La raccolta per zone", e fino ad allora il gioco di oggi resta apribile a parte.

- **Versioni completate**: Mappa, acqua e clima MVP (Il primo prototipo).
- **Obiettivo**: cambiare la mappa da soli, con il gioco che ricalcola da sé cosa ci cresce e quanto rende.
- **Cade se**: per avere una mappa che piace a Davide bisogna ancora chiedere modifiche al codice, o se dopo un ritocco la terra intorno non cambia.
- **Dentro**:
  - STR-03a – nucleo di simulazione separato dalla grafica, per ora solo il mondo: mappa, regole, ritocchi, salvataggio;
  - MON-01a – mappa naturale con rilievo ombreggiato e icone, con griglia nascosta a quadrati al posto delle celle visibili (MON-03);
  - MON-05a – mappa generata da regole: rilievo, fiumi, pianure, colline e boschi;
  - INT-06 – mappa più grande di oggi, con zoom e spostamento;
  - STR-07a, STR-07b – pennello di mappa: si cambiano altitudine, acqua, terreno, boschi e pietra, con annulla e salvataggio su file nel progetto;
  - MON-02a, MON-02b, MON-02c, MON-02d – strati del territorio: rilievo, acqua, suolo, boschi e una temperatura unica per tutta la mappa, che cala con la quota. Comprende i tipi di terreno (elenco in `Docs/Fonti/Terreni_Realism_Invictus.md`);
  - RIS-11a – fertilità e velocità di ricrescita secondo il terreno e la vicinanza dell'acqua;
  - INT-05 – viste della mappa (terreno, fertilità, legna e pietra);
  - INT-08a, INT-08b – passando su un punto si legge cosa c'è e perché rende.
- **Fuori**: campo, raccolta e squadre sulla mappa nuova (Sprint 0.0.2 "La raccolta per zone"); terreni che cambiano durante la partita (sprint 0.0.2 e 0.0.3); raccogliere legna e pietra (Sprint 0.0.3 "Gli attrezzi"); giungla, oasi, savana e gli altri terreni dell'elenco; stagioni, zone climatiche e mappa vera (Release 4); lo strumento nella versione per i tester.
- **Pilastri**: 2 e 4.
- **Da proteggere**: altitudine, terreno e cosa c'è sopra si riconoscono a colpo d'occhio. Se il pennello rifiuta qualcosa, dice perché.
- **Batch**:
  - [x] **Batch 0.0.0.1 – Lo strumento entra nel progetto** – completato il 28/12/2026, dettagli in `Docs/_Archivio/MVP1_Storico.md`
  - [x] **Batch 0.0.0.2 – La mappa resta come la vuoi** – completato il 29/12/2026, dettagli in `Docs/_Archivio/MVP1_Storico.md`
  - [x] **Batch 0.0.0.3 – Profondità dei fiumi e salvataggio su file** – completato il 29/12/2026, dettagli in `Docs/_Archivio/MVP1_Storico.md`
  - [ ] **Batch 0.0.0.4 – I terreni** – M – MON-02b, MON-02c, RIS-11a, INT-08b
    - Quali esistono e come si riconoscono: prateria, pianura, tundra, deserto, roccia e palude, con sopra bosco o macchia; colori, icone e temperatura unica. I tipi stanno in un file di dati.
    - Da decidere: quanto rende la palude, dove il terreno è troppo umido; roccia anche in pianura; colori definitivi dei suoli; soglie di roccia, neve e pietra con cime di altezza diversa (D11); sabbia dipinta e umidità (D9); roccia poco riconoscibile sui pendii ripidi (D14).
  - [ ] **Batch 0.0.0.5 – Come interagiscono i terreni** – M – MON-02d, STR-07b
    - Cosa può stare dove (alberi, pietra anche fuori dalle montagne), terreni che peggiorano o migliorano un passo alla volta, pennello che rispetta le regole.
    - Da decidere: niente bosco sulla roccia piena, e se tagliare un bosco impoverisce il suolo.
- **Playtest di fine sprint**, con il risultato che conferma l'obiettivo:
  - in mezz'ora Davide ottiene una mappa che gli piace, senza chiedere modifiche al codice;
  - di cinque punti a caso riconosce a occhio terreno e altitudine di almeno quattro;
  - disegna un fiume nel deserto e la terra intorno diventa verde; lo toglie, e torna com'era;
  - chiude e riapre il progetto, anche dall'altro PC, e la mappa è uguale.

---

## Sprint 0.0.2 – La raccolta per zone

- **Versioni completate**: Risorse naturali MVP (Il cibo che cresce); Lavoro e siti produttivi MVP (Le zone di raccolta); Squadre in viaggio MVP (Partire e tornare); Insediamenti e città MVP (Il campo che cresce); Partita e scenari MVP (Cominciare); Motore e prove MVP (Il nucleo).
- **Obiettivo**: capire a colpo d'occhio dove conviene raccogliere, e perché.
- **Cade se**: per scegliere servono i numeri, o si va a caso.
- **Dentro**:
  - RIS-12a – zone di raccolta al posto delle celle: si sceglie un posto e quante persone mandarci (cambiano RIS-03 raccolta locale, RIS-21b squadre in viaggio e le allerte, INT-14b);
  - RIS-01b – esaurimento e ricrescita che si vedono: dove si raccoglie troppo il terreno peggiora un passo alla volta, poi si riprende;
  - RIS-10a – la ripresa è più facile se la terra vicina sta bene;
  - INT-04b – la zona cambia colore mentre si consuma e quando rinasce;
  - STR-03b – nel nucleo entrano persone, fame e squadre, con ogni persona legata a una famiglia; il campo passa sulla mappa nuova (MON-01b, MON-06b), da cui parte la partita (STO-09b).
- **Fuori**: legna, pietra, attrezzi, caccia, pesca, campo mobile. La ricerca automatica delle spedizioni resta spenta fino allo Sprint 0.0.5 "Il campo si sposta": le squadre fanno avanti e indietro con la zona scelta.
- **Da capire nel design**: come si trasforma la distinzione tra lavoratori locali e spedizioni, se cambia qualcosa (D6 in `STATO.md`); come si adatta alle zone la regola fissa della raccolta puntuale, che oggi riduce solo la cella esatta (`CLAUDE.md`).
- **Pilastri**: 2 e 4.
- **Da proteggere**: poche azioni con un effetto diretto. Senza celle visibili, a cambiare davanti al giocatore è la zona.
- **Batch**: da definire al planning.

---

## Sprint 0.0.3 – Gli attrezzi

- **Versioni completate**: Risorse naturali 2 (Legna e pietra); Lavoro e siti produttivi 2 (Dividere le persone); Squadre in viaggio 2 (Squadre per ogni materiale); Attrezzi, lavorazione e scorte MVP (Gli attrezzi); Tecniche e progresso MVP (S'impara facendo); Schermo e messaggi MVP (La schermata di base).
- **Obiettivo**: decidere quante persone togliere al cibo di oggi per produrre di più domani.
- **Cade se**: farli conviene sempre, o mai.
- **Dentro**:
  - RIS-04 – bosco e legna: gli alberi tagliati spariscono dalla mappa e ricrescono piano; RIS-02a – pietra, in pochi posti, che si riduce e non torna; prima si raccolgono a mano;
  - RIS-14a – attrezzi da raccolta, prima di legno e poi di pietra, e ceste per portare di più;
  - PRO-01a – chi fa un lavoro diventa più bravo a farlo, e usando attrezzi di legno si arriva a quelli di pietra; i contenuti vengono da PRO-09a;
  - INT-03b – schermata con legna, pietra e attrezzi;
  - INT-12 – pannello per dividere le persone tra i lavori (comprende RIS-23, riassegnare le squadre, e RIS-24, scegliere quanti mandarne);
  - RIS-30 – provviste per chi raccoglie materiali che non si mangiano; RIS-31 – carichi separati;
  - STR-02 – protezione del margine delle provviste (B12).
- **Fuori**: caccia, pesca, campo mobile, altre lavorazioni come assi e ceramica.
- **Pilastri**: 2 e 5.
- **Batch**: da definire al planning.

---

## Sprint 0.0.4 – Caccia e pesca

- **Versioni completate**: Animali, caccia e pesca MVP (Selvaggina e pesci); Attrezzi, lavorazione e scorte 2 (Le armi).
- **Obiettivo**: scegliere tra fonti di cibo diverse, ognuna legata al suo posto.
- **Cade se**: una fonte è sempre la migliore.
- **Dentro**:
  - RIS-05 – selvaggina nei boschi, che se ne va se si tagliano (MON-05b: la mette la generazione della mappa);
  - RIS-14b – armi semplici che si evolvono fino all'arco;
  - RIS-07a – pesca lungo i fiumi;
  - RIS-01c – esaurimento e ricrescita anche per selvaggina e pesce.
- **Fuori**: mandrie in movimento (RIS-06), morti a caccia (RIS-32), campo mobile.
- **Pilastri**: 2 e 5.
- **Batch**: da definire al planning.

---

## Sprint 0.0.5 – Il campo si sposta

- **Versioni completate**: Squadre in viaggio 3 (Le squadre automatiche); Popolazione MVP (Mangiare, crescere, morire); Migrazioni MVP (Il campo si sposta); Informazione MVP (Ciò che vedi e ciò che stimi).
- **Obiettivo**: decidere quando partire e dove andare senza numeri certi.
- **Cade se**: ci si sposta sempre nello stesso momento, o mai.
- **Dentro**:
  - SOC-12b – tribù che cresce oltre ciò che la terra regge (D3 bilanciamento iniziale, D4 recupero delle celle);
  - MON-08 – campo che si smonta e si rimonta;
  - INF-06 – zone viste, ricordate e ignote;
  - INF-14a e INF-04a – stime incerte su giorni di scorta e persone che la terra regge; i valori esatti (INT-13, INT-15b) restano nel debug;
  - RIS-22b – spedizioni automatiche che scelgono solo tra i posti già visti, secondo l'ultima notizia, ed entro una distanza massima (D2), ripartendo dall'ultimo posto valido (RIS-26).
- **Fuori**: sciamano, clima e stagioni, altre tribù.
- **Pilastri**: 3 e 4.
- **Da capire nel design**: le squadre camminano giorno e notte, quindi stare lontani dal campo costa poco e c'è poca spinta a spostarlo (D7 in `STATO.md`).
- **Batch**: da definire al planning. È uno sprint pieno: se conviene si divide, prima lo spostamento e poi stime e spedizioni automatiche.

---

## Sprint 0.0.6 – Pronti per i tester

- **Versioni completate**: Partita e scenari 2 (Imparare a giocare); Schermo e messaggi 2 (Messaggi e testi per i tester); Motore e prove 2 (Partite simulate).
- **Obiettivo**: far giocare mezz'ora chi non conosce il gioco, senza spiegazioni a voce.
- **Cade se**: qualcuno si blocca e deve chiedere.
- **Dentro**:
  - INT-21 – guida iniziale;
  - INT-09b – elenco degli ultimi messaggi, compreso il motivo per cui una squadra è ferma (INT-10);
  - testi in inglese (INT-23), bilanciamento (anche con STR-05, simulazioni automatiche), questionario, pagina su itch.io.
- **Fuori**: sistemi nuovi e salvataggio (INT-22), che per mezz'ora di gioco non serve.
- **Pilastri**: nessuno di nuovo.
- **Batch**: da definire al planning.

---

## Backlog (in ordine di priorità)

Voci pronte ma non assegnate a uno sprint.

1. **MON-17a – Stagioni** – M – riserva per lo Sprint 0.0.5 "Il campo si sposta": entra prima della Release 4 solo se la crescita non basta a spingere la tribù a spostarsi.
2. **INT-11 – Conto alla rovescia del riposo delle spedizioni** – S – fa capire perché una squadra è ferma.
3. **RIS-25 – Creare una spedizione automatica direttamente dal campo**, senza assegnare prima un'area – S – utile se le spedizioni automatiche diventano tante; riapre la decisione del Batch 6.6.5, che aveva tolto quelle create con il clic destro sul campo.

Dove sono finite le altre voci del backlog del 19/12/2026 (tra parentesi il vecchio numero):

- Sprint 0.0.1: RIS-11 – terreno e ricrescita (5), MON-05 – generazione della mappa (6).
- Sprint 0.0.3: RIS-23 – riassegnare i lavoratori (2), RIS-24 – scegliere quanti mandarne (3), INT-12 – persone e lavori (10), STR-02 – margine delle provviste (13).
- Sprint 0.0.5: INT-13 – riga "Needed for balance", solo nel debug (11), RIS-26 – ripartenza dall'ultimo posto valido (12).
- Sprint 0.0.6: INT-09 – messaggi (7), INT-10 – spedizioni ferme (9).
- Release 2: SOC-13 – demografia completa (1).

Il vecchio Sprint 2 (ex M2, "Terreno come base di level design") è superato: terreni, cibo ricavato dal terreno, zoom e pennello di mappa (STR-07) sono nello Sprint 0.0.1 – La mappa. Con la mappa vera, nella Release 4, il pennello servirà per le correzioni.

---

## Parcheggio e visione a lungo termine

Dal 19/12/2026 le idee del parcheggio e la visione a lungo termine (MVP2-5 e oltre) sono confluite nel catalogo (`Docs/CATALOGO.md`), con i testi originali nella sua appendice. La visione complessiva è in `Docs/GameDesign/00_Visione_Pilastri.md`.
