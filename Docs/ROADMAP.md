# Roadmap

## Come si usa

Il lavoro segue un modello agile a tre livelli. Ogni livello ha un obiettivo chiaro e definitivo, e l'obiettivo di ciascun livello serve a raggiungere quello del livello sopra.

- **Release**: un traguardo che si pubblica su un sito gratuito, dove altri giocatori possono provare il gioco e lasciare feedback. Ne discendono gli sprint.
- **Sprint** (fino al 12/12/2026 chiamato "milestone"): un traguardo giocabile con un obiettivo da verificare, che serve l'obiettivo della release (può essere tecnico, come lo Sprint 0.0.1 "La mappa", se serve a quelli dopo). Si apre con il planning e si chiude con il playtest di Davide e la retrospettiva (revisione completa del progetto e planning dello sprint successivo). Ne discendono i batch.
- **Batch**: un'unità di lavoro implementata in un thread del Programmatore (anche più funzionalità e correzioni), con un obiettivo che serve quello dello sprint. È descritta in `Docs/TASK_ATTUALE.md`, testata (test funzionali dal Programmatore, test di gameplay da Davide) e chiusa con un commit.
- **Numeri**: release, sprint e batch hanno un numero di versione (vedi "Numerazione").
- **Quanti batch e quanti sprint**: quelli che servono per dividere in modo sensato il lavoro. Cinque è il numero di riferimento, per i batch di uno sprint e per gli sprint di una release: se sono molti di meno (per esempio due) forse si può aggiungere qualcosa, se sono molti di più (per esempio dieci) forse conviene dividere. A tenere piccolo uno sprint è l'obiettivo: una frase, con una sola domanda.
- **Schede**: ogni release e ogni sprint ha un obiettivo in una frase, un'ipotesi con ciò che la smentisce, i pilastri, cosa c'è dentro e cosa resta fuori (modello in `Docs/Skills/Producer.md`).
- Si pianifica per numero di sprint, non per date.
- Il contenuto di un batch o di uno sprint può cambiare nel thread in corso finché l'obiettivo resta valido. Si torna alla retrospettiva (o a un thread straordinario) solo quando l'obiettivo cambia o diventa obsoleto: per uno sprint sempre, per un batch a seconda della gravità.
- **Backlog**: voci già ordinate per priorità, non ancora assegnate a uno sprint, ognuna con il suo ID del catalogo.
- **Catalogo** (`Docs/CATALOGO.md`): l'inventario di tutte le meccaniche e le idee, con ID stabili. Questa pagina le cita con ID, nome e una riga di descrizione; i dettagli stanno nel catalogo.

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

### Appunti per il planning delle prossime release

- **Release 2 – Le famiglie.** Ipotesi: dividere il poco che c'è è una scelta più difficile che procurarselo.
  - Dentro: altre famiglie nella tribù (SOC-02); chi mangia prima quando il cibo manca (SOC-33, razioni tra famiglie); perdere la guida senza finire la partita, perché si prova a riprenderla o si parte con chi ci segue (SOC-05, potere variabile); erede e vecchiaia (SOC-17 successione, SOC-13 demografia completa); sciamano abile o fedele (SOC-32); racconti e culti (PRO-10); squadre affidate a qualcuno che sceglie bene o male (INF-15, decisioni imperfette dei delegati); salvataggio (INT-22).
  - Fuori: altre tribù sulla mappa.
  - Da decidere: la scala del tempo (INT-02). La velocità si può cambiare, anche a fasi.
- **Release 3 – I vicini.** Ipotesi: una diplomazia non netta ma più realistica e sfumata è più intrigante e accattivante.
  - Dentro: altre tribù che si spostano e usano le stesse risorse, scoperte anche dalle tracce (GUE-01); accordi, unione o cacciata (GUE-11 diplomazia, GUE-02 scontri basilari); notizie in ritardo (INF-02).
  - Fuori: battaglie da comandare.
- **Release 4 – Il colle.** Ipotesi: investire su una terra dà scelte diverse dallo sfruttarla e andarsene.
  - Dentro: villaggio (MON-06 insediamento che cresce, MON-09 fondare insediamenti, MON-11 edifici), campi (RIS-08), allevamento (RIS-37), stagioni (MON-17), proprietà dei centri produttivi (RIS-36). Entrano luogo ed epoca (STO-08, scenari storici) e la mappa vera (STR-04, dati geografici), da correggere con il pennello di mappa (STR-07).
- **Release 5 – La parola data.** Dentro: baratto e doni (RIS-38), promesse e fiducia (SOC-31), strade (MON-13), crisi dalle cause (STO-01).
- **Release 6 – Le razzie.** Dentro: uomini in armi che intanto non producono (GUE-03, eserciti), tributi (GUE-12).
- **Release 7 – Nasce Roma.** Dentro: consiglio delle famiglie (SOC-06), tenuta delle alleanze (GUE-14), scrittura (PRO-07), racconto delle imprese (STO-07).

Le ipotesi delle release 5, 6 e 7 si scrivono al loro planning.

---

## Release 1 – La terra

**Obiettivo**: far crescere la tua famiglia su una terra che si esaurisce, scegliendo ogni volta se imparare a usarla meglio o andare altrove.

**Ipotesi**: gestire risorse limitate, che si consumano, è divertente se si trova l'equilibrio tra scelte con conseguenze e frustrazione. Cade se imparare o spostarsi è sempre la mossa migliore, o se chi prova si sente impotente e smette.

**Pilastri**: 2 (risorse) in primo piano. In piccolo: 1 (la tribù è la tua famiglia), 3 (zone ricordate e stime incerte), 4 (il campo va dove vuoi), 5 (migliori in ciò che fai). Rimandato: 6 (storia), dalla Release 5.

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

**Costo**: sei sprint (dal 2 al 7), a occhio 19-21 batch.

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

- **Obiettivo**: cambiare la mappa da soli, con il gioco che ricalcola da sé cosa ci cresce e quanto rende.
- **Cade se**: per avere una mappa che piace a Davide bisogna ancora chiedere modifiche al codice, o se dopo un ritocco la terra intorno non cambia.
- **Dentro**:
  - STR-03 – nucleo di simulazione separato dalla grafica, per ora solo il mondo: mappa, regole, ritocchi, salvataggio;
  - MON-01 – mappa naturale con rilievo ombreggiato e icone, con griglia nascosta a quadrati al posto delle celle visibili (MON-03);
  - MON-05 – mappa generata da regole: rilievo, fiumi, pianure, colline e boschi;
  - INT-06 – mappa più grande di oggi, con zoom e spostamento;
  - STR-07 – pennello di mappa: si cambiano altitudine, acqua, terreno, boschi e pietra, con annulla e salvataggio su file nel progetto;
  - MON-02 – strati del territorio: rilievo, acqua, suolo, boschi e una temperatura unica per tutta la mappa, che cala con la quota. Comprende i tipi di terreno (elenco in `Docs/Fonti/Terreni_Realism_Invictus.md`);
  - RIS-11 – fertilità e velocità di ricrescita secondo il terreno e la vicinanza dell'acqua;
  - INT-05 – viste della mappa (terreno, fertilità, legna e pietra);
  - INT-08 – passando su un punto si legge cosa c'è e perché rende.
- **Fuori**: campo, raccolta e squadre sulla mappa nuova (Sprint 0.0.2 "La raccolta per zone"); terreni che cambiano durante la partita (sprint 0.0.2 e 0.0.3); raccogliere legna e pietra (Sprint 0.0.3 "Gli attrezzi"); giungla, oasi, savana e gli altri terreni dell'elenco; stagioni, zone climatiche e mappa vera (Release 4); lo strumento nella versione per i tester.
- **Pilastri**: 2 e 4.
- **Da proteggere**: altitudine, terreno e cosa c'è sopra si riconoscono a colpo d'occhio. Se il pennello rifiuta qualcosa, dice perché.
- **Batch**:
  - [x] **Batch 0.0.0.1 – Lo strumento entra nel progetto** – completato il 28/12/2026, dettagli in `Docs/_Archivio/MVP1_Storico.md`
  - [x] **Batch 0.0.0.2 – La mappa resta come la vuoi** – completato il 29/12/2026, dettagli in `Docs/_Archivio/MVP1_Storico.md`
  - [ ] **Batch 0.0.0.3 – Profondità dei fiumi e salvataggio su file** – M – STR-07
    - Prima i fiumi: anche quelli generati hanno una profondità e seguono le stesse regole di quelli disegnati (D13). Viene prima del salvataggio perché cambierebbe le mappe già salvate.
    - Poi il file: la mappa, con tutti i ritocchi, sta nella cartella del progetto, si ritrova dall'altro PC e va su GitHub. Oggi sta solo nella memoria di Chrome.
    - Da verificare: come una pagina può scrivere e rileggere quel file nel modo in cui Davide apre la mappa (Chrome).
  - [ ] **Batch 0.0.0.4 – I terreni** – M – MON-02, RIS-11, INT-08
    - Quali esistono e come si riconoscono: prateria, pianura, tundra, deserto, roccia e palude, con sopra bosco o macchia; colori, icone e temperatura unica. I tipi stanno in un file di dati.
    - Da decidere: quanto rende la palude, dove il terreno è troppo umido; roccia anche in pianura; colori definitivi dei suoli; soglie di roccia, neve e pietra con cime di altezza diversa (D11); sabbia dipinta e umidità (D9); roccia poco riconoscibile sui pendii ripidi (D14).
  - [ ] **Batch 0.0.0.5 – Come interagiscono i terreni** – M – MON-02, STR-07
    - Cosa può stare dove (alberi, pietra anche fuori dalle montagne), terreni che peggiorano o migliorano un passo alla volta, pennello che rispetta le regole.
    - Da decidere: niente bosco sulla roccia piena, e se tagliare un bosco impoverisce il suolo.
- **Playtest di fine sprint**, con il risultato che conferma l'obiettivo:
  - in mezz'ora Davide ottiene una mappa che gli piace, senza chiedere modifiche al codice;
  - di cinque punti a caso riconosce a occhio terreno e altitudine di almeno quattro;
  - disegna un fiume nel deserto e la terra intorno diventa verde; lo toglie, e torna com'era;
  - chiude e riapre il progetto, anche dall'altro PC, e la mappa è uguale.

---

## Sprint 0.0.2 – La raccolta per zone

- **Obiettivo**: capire a colpo d'occhio dove conviene raccogliere, e perché.
- **Cade se**: per scegliere servono i numeri, o si va a caso.
- **Dentro**:
  - RIS-12 – zone di raccolta al posto delle celle: si sceglie un posto e quante persone mandarci (cambiano RIS-03 raccolta locale, RIS-21 squadre in viaggio e INT-14 allerte);
  - RIS-01 – esaurimento e ricrescita che si vedono: dove si raccoglie troppo il terreno peggiora un passo alla volta, poi si riprende;
  - RIS-10, solo in parte – la ripresa è più facile se la terra vicina sta bene;
  - INT-04 – la zona cambia colore mentre si consuma e quando rinasce;
  - STR-03 – nel nucleo entrano persone, fame e squadre, con ogni persona legata a una famiglia; il campo passa sulla mappa nuova.
- **Fuori**: legna, pietra, attrezzi, caccia, pesca, campo mobile. La ricerca automatica delle spedizioni resta spenta fino allo Sprint 0.0.5 "Il campo si sposta": le squadre fanno avanti e indietro con la zona scelta.
- **Da capire nel design**: come si trasforma la distinzione tra lavoratori locali e spedizioni, se cambia qualcosa (D6 in `STATO.md`); come si adatta alle zone la regola fissa della raccolta puntuale, che oggi riduce solo la cella esatta (`CLAUDE.md`).
- **Pilastri**: 2 e 4.
- **Da proteggere**: poche azioni con un effetto diretto. Senza celle visibili, a cambiare davanti al giocatore è la zona.
- **Batch**: da definire al planning.

---

## Sprint 0.0.3 – Gli attrezzi

- **Obiettivo**: decidere quante persone togliere al cibo di oggi per produrre di più domani.
- **Cade se**: farli conviene sempre, o mai.
- **Dentro**:
  - RIS-04 – bosco e legna: gli alberi tagliati spariscono dalla mappa e ricrescono piano; RIS-02 – pietra, in pochi posti, che si riduce e non torna; prima si raccolgono a mano;
  - RIS-14 – attrezzi da raccolta, prima di legno e poi di pietra, e ceste per portare di più;
  - PRO-01 – chi fa un lavoro diventa più bravo a farlo, e usando attrezzi di legno si arriva a quelli di pietra;
  - INT-12 – pannello per dividere le persone tra i lavori (comprende RIS-23, riassegnare le squadre, e RIS-24, scegliere quanti mandarne);
  - RIS-30 – provviste per chi raccoglie materiali che non si mangiano; RIS-31 – carichi separati;
  - STR-02 – protezione del margine delle provviste (B12).
- **Fuori**: caccia, pesca, campo mobile, altre lavorazioni come assi e ceramica.
- **Pilastri**: 2 e 5.
- **Batch**: da definire al planning.

---

## Sprint 0.0.4 – Caccia e pesca

- **Obiettivo**: scegliere tra fonti di cibo diverse, ognuna legata al suo posto.
- **Cade se**: una fonte è sempre la migliore.
- **Dentro**:
  - RIS-05 – selvaggina nei boschi, che se ne va se si tagliano;
  - RIS-14 – armi semplici che si evolvono fino all'arco;
  - RIS-07 – pesca lungo i fiumi;
  - RIS-01 – esaurimento e ricrescita anche per selvaggina e pesce.
- **Fuori**: mandrie in movimento (RIS-06), morti a caccia (RIS-32), campo mobile.
- **Pilastri**: 2 e 5.
- **Batch**: da definire al planning.

---

## Sprint 0.0.5 – Il campo si sposta

- **Obiettivo**: decidere quando partire e dove andare senza numeri certi.
- **Cade se**: ci si sposta sempre nello stesso momento, o mai.
- **Dentro**:
  - SOC-12 – tribù che cresce oltre ciò che la terra regge (D3 bilanciamento iniziale, D4 recupero delle celle);
  - MON-08 – campo che si smonta e si rimonta;
  - INF-06 – zone viste, ricordate e ignote;
  - INF-14 e INF-04 – stime incerte su giorni di scorta e persone che la terra regge; i valori esatti (INT-13, INT-15) restano nel debug;
  - RIS-22 – spedizioni automatiche che scelgono solo tra i posti già visti, secondo l'ultima notizia, ed entro una distanza massima (D2), ripartendo dall'ultimo posto valido (RIS-26).
- **Fuori**: sciamano, clima e stagioni, altre tribù.
- **Pilastri**: 3 e 4.
- **Da capire nel design**: le squadre camminano giorno e notte, quindi stare lontani dal campo costa poco e c'è poca spinta a spostarlo (D7 in `STATO.md`).
- **Batch**: da definire al planning. È uno sprint pieno: se conviene si divide, prima lo spostamento e poi stime e spedizioni automatiche.

---

## Sprint 0.0.6 – Pronti per i tester

- **Obiettivo**: far giocare mezz'ora chi non conosce il gioco, senza spiegazioni a voce.
- **Cade se**: qualcuno si blocca e deve chiedere.
- **Dentro**:
  - INT-21 – guida iniziale;
  - INT-09 – elenco degli ultimi messaggi, compreso il motivo per cui una squadra è ferma (INT-10);
  - testi in inglese, bilanciamento (anche con STR-05, simulazioni automatiche), questionario, pagina su itch.io.
- **Fuori**: sistemi nuovi e salvataggio (INT-22), che per mezz'ora di gioco non serve.
- **Pilastri**: nessuno di nuovo.
- **Batch**: da definire al planning.

---

## Backlog (in ordine di priorità)

Voci pronte ma non assegnate a uno sprint.

1. **MON-17 – Clima e stagioni** – M – riserva per lo Sprint 0.0.5 "Il campo si sposta": entra prima della Release 4 solo se la crescita non basta a spingere la tribù a spostarsi.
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
