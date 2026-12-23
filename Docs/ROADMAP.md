# Roadmap

## Come si usa

Il lavoro segue un modello agile a tre livelli. Ogni livello ha un obiettivo chiaro e definitivo, e l'obiettivo di ciascun livello serve a raggiungere quello del livello sopra.

- **Release**: un traguardo che si pubblica su un sito gratuito, dove altri giocatori possono provare il gioco e lasciare feedback. Ne discendono gli sprint.
- **Sprint** (fino al 12/12/2026 chiamato "milestone"): un traguardo giocabile con un obiettivo da verificare, che serve l'obiettivo della release. Si apre con il planning e si chiude con il playtest di Davide e la retrospettiva (revisione completa del progetto e planning dello sprint successivo). Ne discendono i batch, al massimo cinque: se sono di più, lo sprint si divide.
- **Batch**: un'unità di lavoro implementata in una sessione di Claude Code (anche più funzionalità e correzioni), con un obiettivo che serve quello dello sprint. È descritta in `Docs/TASK_ATTUALE.md`, testata (test funzionali dal Programmatore, test di gameplay da Davide) e chiusa con un commit. La numerazione dei batch prosegue quella di MVP1.
- **Schede**: ogni release e ogni sprint ha un obiettivo in una frase, un'ipotesi con ciò che la smentisce, i pilastri, cosa c'è dentro e cosa resta fuori (modello in `Docs/Skills/Producer.md`).
- Si pianifica per numero di sprint, non per date.
- Il contenuto di un batch o di uno sprint può cambiare nella chat in corso finché l'obiettivo resta valido. Si torna alla retrospettiva (o a una chat straordinaria) solo quando l'obiettivo cambia o diventa obsoleto: per uno sprint sempre, per un batch a seconda della gravità.
- **Backlog**: voci già ordinate per priorità, non ancora assegnate a uno sprint, ognuna con il suo ID del catalogo.
- **Catalogo** (`Docs/CATALOGO.md`): l'inventario di tutte le meccaniche e le idee, con ID stabili. Questa pagina le cita con ID, nome e una riga di descrizione; i dettagli stanno nel catalogo.

Chi aggiorna cosa:

- Producer (chat): tutto il documento, tranne quanto segue.
- Designer (chat): descrizione, costo e stato dei batch dello sprint in corso; a fine batch li sposta nell'archivio.
- Programmatore (Claude Code): solo la spunta del batch completato.

Lo stato del momento (batch in corso, lavori a metà, bug e decisioni aperte) è in `Docs/STATO.md`.

A fine batch, dopo i test, il batch completato passa da questa pagina a `Docs/_Archivio/MVP1_Storico.md` (storico dei batch completati, anche degli sprint successivi). I resoconti delle retrospettive sono in `Docs/Retrospettive/`.

---

## Le release

Dalla tribù alla nascita di Roma, un passo alla volta:

- ogni release parte da alcune tecnologie o idee dell'albero di Realism Invictus (PRO-09, riferimento per i contenuti), con uno o due sistemi intorno e un pilastro che cresce;
- entra solo ciò che serve ancora quando nasce Roma: le squadre diventano carovane ed eserciti, spostare il campo diventa fondare villaggi, le famiglie della tribù diventano quelle della città;
- l'ordine cambia solo se un playtest smentisce un'ipotesi, o se lo decide Davide.

Dalla Release 2 in poi contenuto e numero di sprint sono una proposta, da rivedere al planning di ciascuna.

| Release | Obiettivo | Tecnologie e idee | Pilastri | Sprint |
| --- | --- | --- | --- | --- |
| 1 – La terra | Far crescere la tua famiglia su una terra che si esaurisce, scegliendo ogni volta se imparare a usarla meglio o andare altrove. | Toolmaking, Woodworking, Stonecutting, Archery, Fishing | 2 in primo piano; 1, 3, 4 e 5 in piccolo | 5 |
| 2 – Le famiglie | Restare alla guida di una tribù che non è più solo la tua famiglia. | Storytelling, Mysticism | 1 | circa 4 |
| 3 – I vicini | Contendersi la terra con tribù di cui sai solo ciò che vedi o ti raccontano. | quelle della 1 | 3 e 4 | circa 3 |
| 4 – Il colle | Fermarsi e investire su una terra invece di sfruttarla e andarsene. | Agriculture, Weaving, Pottery, The Wheel, Animal Husbandry | 4 e 5 | da stimare |
| 5 – La parola data | Superare un anno cattivo con scambi e promesse. | Metal Lore, Roadbuilding, Sailing, Trade | 2 e 3 | da stimare |
| 6 – Le razzie | Difendere ciò che hai accumulato o prendere quello degli altri. | Bronze Working, Weapon Smithing | 4 | da stimare |
| 7 – Nasce Roma | Unire i villaggi, con la forza o con i patti. | Sculpture, Architecture, Writing, Priesthood | 6 | da stimare |

### Appunti per il planning delle prossime release

- **Release 2 – Le famiglie.** Ipotesi: dividere il poco che c'è è una scelta più difficile che procurarselo.
  - Dentro: altre famiglie nella tribù (SOC-02); chi mangia prima quando il cibo manca (SOC-33, razioni tra famiglie); perdere la guida senza finire la partita, perché si prova a riprenderla o si parte con chi ci segue (SOC-05, potere variabile); erede e vecchiaia (SOC-17 successione, SOC-13 demografia completa); sciamano abile o fedele (SOC-32); racconti e culti (PRO-10); squadre affidate a qualcuno che sceglie bene o male (INF-15, decisioni imperfette dei delegati); salvataggio (INT-22).
  - Fuori: altre tribù sulla mappa.
  - Da decidere: la scala del tempo (INT-02). La velocità si può cambiare, anche a fasi.
- **Release 3 – I vicini.** Ipotesi: una diplomazia non netta ma più realistica e sfumata è più intrigante e accattivante.
  - Dentro: altre tribù che si spostano e usano le stesse risorse, scoperte anche dalle tracce (GUE-01); accordi, unione o cacciata (GUE-11 diplomazia, GUE-02 scontri basilari); notizie in ritardo (INF-02).
  - Fuori: battaglie da comandare.
- **Release 4 – Il colle.** Ipotesi: investire su una terra dà scelte diverse dallo sfruttarla e andarsene.
  - Dentro: villaggio (MON-06 insediamento che cresce, MON-09 fondare insediamenti, MON-11 edifici), campi (RIS-08), allevamento (RIS-37), stagioni (MON-17), proprietà dei centri produttivi (RIS-36). Entrano luogo ed epoca (STO-08, scenari storici) e la mappa vera (STR-04, dati geografici).
- **Release 5 – La parola data.** Dentro: baratto e doni (RIS-38), promesse e fiducia (SOC-31), strade (MON-13), crisi dalle cause (STO-01).
- **Release 6 – Le razzie.** Dentro: uomini in armi che intanto non producono (GUE-03, eserciti), tributi (GUE-12).
- **Release 7 – Nasce Roma.** Dentro: consiglio delle famiglie (SOC-06), tenuta delle alleanze (GUE-14), scrittura (PRO-07), racconto delle imprese (STO-07).

Le ipotesi delle release 5, 6 e 7 si scrivono al loro planning.

---

## Release 1 – La terra

**Obiettivo**: far crescere la tua famiglia su una terra che si esaurisce, scegliendo ogni volta se imparare a usarla meglio o andare altrove.

**Ipotesi**: gestire risorse limitate, che si consumano, è divertente se si trova l'equilibrio tra scelte con conseguenze e frustrazione. Cade se imparare o spostarsi è sempre la mossa migliore, o se chi prova si sente impotente e smette.

**Pilastri**: 2 (risorse) in primo piano. In piccolo: 1 (la tribù è la tua famiglia), 3 (zone ricordate e stime incerte), 4 (il campo va dove vuoi), 5 (migliori in ciò che fai). Rimandato: 6 (storia), dalla Release 5.

**Dentro**: raccolta, caccia e pesca; legna e pietra; attrezzi, armi e ceste; lavori che migliorano con la pratica; mappa che si legge; campo che si sposta; squadre in viaggio, anche automatiche; stime incerte; fame, morti e crescita. Le voci del catalogo sono nelle schede degli sprint, e quasi tutte entrano in versione ridotta.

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

**Costo**: cinque sprint, a occhio 16-18 batch.

---

## Sprint 1 (ex M1) – Loop di sopravvivenza chiuso (in corso)

**Obiettivo (domanda da verificare)**: gestire raccolta locale e spedizioni per non morire di fame crea decisioni interessanti per 20-30 minuti di gioco?

- [ ] **Retrospettiva Sprint 1**: playtest di Davide (20-30 minuti, con note), revisione completa (Opus al massimo), planning dello Sprint 2 e obiettivo della Release 1.
  - Stato al 23/12/2026: playtest fatto; fasi 1, 2 e 3 della riorganizzazione fatte (visione, catalogo, ruoli, release). Resta la fase 4: motore e architettura del mondo (D5), poi planning dello Sprint 2 (vedi `STATO.md`).
  - Il playtest sostituisce il test di gameplay 1 del Batch 8 (partita di 20-30 minuti), saltato alla chiusura del batch.
  - Controlli previsti per il playtest, con il risultato che conferma il design. I numeri non sono stati rilevati: D2, D3 e D4 passano allo Sprint 5.
    - D3 (bilanciamento iniziale): la pressione sul raggio locale arriva tra il minuto 10 e il 25; se il giocatore reagisce, il calo dopo il picco non dimezza la popolazione in meno di 10 giorni.
    - Carestia con una spedizione forzata fuori: nessun morto nella squadra finché ha riserve.
    - Più spedizioni in attesa quando la scorta risale: partono una dopo l'altra, nessuna resta bloccata, nessuna parte sotto il minimo.
    - Clic destro su una squadra a riposo verso un punto lontano con poca scorta: resta in attesa con il messaggio, non parte per morire di fame.
    - D2 (vagare delle spedizioni automatiche) e D4 (recupero delle celle e pressione sul territorio).
  - Le voci 10-13 del vecchio backlog (rifiniture emerse nei test del Batch 8) sono assegnate agli sprint 3 e 5.

---

## Sprint 2 – La mappa

- **Obiettivo**: capire a colpo d'occhio dove conviene raccogliere, e perché.
- **Cade se**: per scegliere servono i numeri, o si va a caso.
- **Dentro**:
  - MON-05 – mappa generata da regole: rilievo, fiumi, pianure, colline e boschi;
  - MON-02 – strati del territorio: rilievo, acqua, suolo e boschi, senza clima;
  - RIS-11 – fertilità e velocità di ricrescita secondo il terreno e la vicinanza dell'acqua;
  - MON-01 – mappa naturale con griglia nascosta, al posto delle celle visibili (MON-03);
  - RIS-12 – zone di raccolta al posto delle celle: si sceglie un posto e quante persone mandarci (cambiano RIS-03 raccolta locale, RIS-21 squadre in viaggio e INT-14 allerte);
  - INT-08 – passando su una zona si legge perché rende;
  - INT-05 – livelli di visualizzazione (terreno, cibo);
  - STR-03 – nucleo di simulazione separato dalla grafica, quanto ne serve secondo la fase 4.
- **Fuori**: legna, pietra, attrezzi, caccia, pesca, mappa vera. La ricerca automatica delle spedizioni resta spenta fino allo Sprint 5: le squadre fanno avanti e indietro con la zona scelta.
- **Pilastri**: 2 e 4.
- **Da proteggere**: poche azioni con un effetto diretto. Senza celle visibili, la zona cambia colore mentre si consuma e quando rinasce (INT-04).
- **Batch**: da definire nella fase 4, con la scelta del motore (D5). È lo sprint più pesante: se i batch superano i cinque si divide, prima la mappa e poi la raccolta per zone.

---

## Sprint 3 – Gli attrezzi

- **Obiettivo**: decidere quante persone togliere al cibo di oggi per produrre di più domani.
- **Cade se**: farli conviene sempre, o mai.
- **Dentro**:
  - RIS-04 – bosco e legna; RIS-02 – pietra, in pochi posti; prima si raccolgono a mano;
  - RIS-14 – attrezzi da raccolta, prima di legno e poi di pietra, e ceste per portare di più;
  - PRO-01 – chi fa un lavoro diventa più bravo a farlo, e usando attrezzi di legno si arriva a quelli di pietra;
  - INT-12 – pannello per dividere le persone tra i lavori (comprende RIS-23, riassegnare le squadre, e RIS-24, scegliere quanti mandarne);
  - RIS-30 – provviste per chi raccoglie materiali che non si mangiano; RIS-31 – carichi separati;
  - STR-02 – protezione del margine delle provviste (B12).
- **Fuori**: caccia, pesca, campo mobile, altre lavorazioni come assi e ceramica.
- **Pilastri**: 2 e 5.
- **Batch**: da definire al planning.

---

## Sprint 4 – Caccia e pesca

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

## Sprint 5 – Il campo si sposta

- **Obiettivo**: decidere quando partire e dove andare senza numeri certi.
- **Cade se**: ci si sposta sempre nello stesso momento, o mai.
- **Dentro**:
  - SOC-12 – tribù che cresce oltre ciò che la terra regge (D3 bilanciamento iniziale, D4 recupero delle celle);
  - MON-08 – campo che si smonta e si rimonta;
  - INT-06 – mappa più grande, con zoom e spostamento;
  - INF-06 – zone viste, ricordate e ignote;
  - INF-14 e INF-04 – stime incerte su giorni di scorta e persone che la terra regge; i valori esatti (INT-13, INT-15) restano nel debug;
  - RIS-22 – spedizioni automatiche che scelgono solo tra i posti già visti, secondo l'ultima notizia, ed entro una distanza massima (D2), ripartendo dall'ultimo posto valido (RIS-26).
- **Fuori**: sciamano, clima e stagioni, altre tribù.
- **Pilastri**: 3 e 4.
- **Batch**: da definire al planning. È al limite dei cinque: se li supera si divide, prima lo spostamento e poi stime e spedizioni automatiche.

---

## Sprint 6 – Pronti per i tester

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

1. **MON-17 – Clima e stagioni** – M – riserva per lo Sprint 5: entra prima della Release 4 solo se la crescita non basta a spingere la tribù a spostarsi.
2. **INT-11 – Conto alla rovescia del riposo delle spedizioni** – S – fa capire perché una squadra è ferma.
3. **RIS-25 – Creare una spedizione automatica direttamente dal campo**, senza assegnare prima un'area – S – utile se le spedizioni automatiche diventano tante; riapre la decisione del Batch 6.6.5, che aveva tolto quelle create con il clic destro sul campo.

Dove sono finite le altre voci del backlog del 19/12/2026 (tra parentesi il vecchio numero):

- Sprint 2: RIS-11 – terreno e ricrescita (5), MON-05 – generazione della mappa (6).
- Sprint 3: RIS-23 – riassegnare i lavoratori (2), RIS-24 – scegliere quanti mandarne (3), INT-12 – persone e lavori (10), STR-02 – margine delle provviste (13).
- Sprint 5: INT-13 – riga "Needed for balance", solo nel debug (11), RIS-26 – ripartenza dall'ultimo posto valido (12).
- Sprint 6: INT-09 – messaggi (7), INT-10 – spedizioni ferme (9).
- Release 2: SOC-13 – demografia completa (1).

Il vecchio Sprint 2 (ex M2, "Terreno come base di level design") è superato: terreni, cibo ricavato dal terreno e zoom sono negli sprint 2 e 5; il pennello di mappa (STR-07) passa alla Release 4, per correggere la mappa vera.

---

## Parcheggio e visione a lungo termine

Dal 19/12/2026 le idee del parcheggio e la visione a lungo termine (MVP2-5 e oltre) sono confluite nel catalogo (`Docs/CATALOGO.md`), con i testi originali nella sua appendice. La visione complessiva è in `Docs/GameDesign/00_Visione_Pilastri.md`.
