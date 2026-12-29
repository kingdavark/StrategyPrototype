# Catalogo delle meccaniche

Inventario di tutte le meccaniche e le idee del gioco: quelle già fatte, quelle progettate e quelle solo immaginate. È un indice: i dettagli stanno nei documenti di Game Design (`Docs/GameDesign/`), la visione in `Docs/GameDesign/00_Visione_Pilastri.md`, il piano in `Docs/ROADMAP.md`.

Creato il 19/12/2026, nella fase 1 della riorganizzazione (retrospettiva dello Sprint 1). Orizzonti rivisti il 23/12/2026, nella fase 3 (planning della Release 1), e il 24/12/2026, nella fase 4 (planning dello Sprint 0.0.1 "La mappa").

## A colpo d'occhio

| Simbolo | Significato | Voci |
| --- | --- | --- |
| ✅ | Fatta: sta nella tabella "Già nel gioco", in fondo | 14 |
| 🟡 | In parte: lo stato dice cosa c'è già | 12 |
| ⬜ | Da fare: "progettata" o "idea" | 153 |
| ❌ | Superata: nome barrato, non si leggono | 0 |

## Come si usa

- Ogni cosa sta in un posto solo. La ROADMAP cita le voci con ID, nome e una riga di descrizione; descrizione, stato e caratteristiche stanno qui.
- Gli ID non cambiano mai e non si riusano.
- Non si cancella niente: ciò che oggi non serve resta con orizzonte "dopo".
- A fine batch il Designer aggiorna simboli e conteggi, e sposta le voci completate in "Già nel gioco".
- Le idee doppie diventano una voce sola, con tutte le origini.
- Chi lo aggiorna: il Designer aggiunge e aggiorna le voci (descrizione, stato, complessità, rischio, dipendenze); il Producer decide orizzonte e ordine.
- Le idee nuove le registra il thread in cui nascono, del Producer o del Designer, dopo aver controllato che non ci siano già; se e quando entrano nel gioco lo decide il planning.

## Legenda

### Colonne

- **Simbolo** (prima colonna, senza titolo): ✅ fatta, 🟡 in parte, ⬜ da fare, ❌ superata.
- **ID**: sigla dell'area più un numero.
- **Meccanica**: nome e cosa fa.
- **Pil.**: pilastri serviti (1 famiglia, 2 risorse, 3 persone e informazione, 4 territorio, 5 progresso, 6 storia); un trattino se la voce non ne serve uno in particolare (strumenti, scelte di formato).
- **Stato**: fatta, in parte, progettata (descritta nei documenti ma non ancora nel codice), idea.
- **Compl.** (complessità): S un batch, M due o tre batch, L uno sprint, XL più sprint, da scomporre. Tiene conto dei sistemi toccati e del bilanciamento: più è alta, più è facile che qualcosa vada storto. Trattino per le voci fatte.
- **Rischio**: il rischio per il divertimento (vedi "Cosa rende divertente Dinastia" in `00_Visione_Pilastri.md`): impotenza, routine, casualità, confusione, progressi invisibili, gioco da solo; con livello basso, medio o alto. Trattino se non ce n'è.
- **Orizzonte**: la release in cui la voce arriva, da 1 a 7 (`Docs/ROADMAP.md`, "Le release"), oppure "dopo". La 1 corrisponde alla versione 0.1, la 2 alla 0.2 e così via. Dentro la stessa release l'ordine lo decide il Producer.
- **Dipende da**: le voci che devono esistere prima.
- **Origine**: da dove viene la voce (sigle sotto).

### Criterio dell'orizzonte

- **1**: serve alla Release 1, quasi sempre in versione ridotta. Cosa entra davvero è scritto nelle schede degli sprint, in ROADMAP.
- **Da 2 a 7**: proposta, da rivedere al planning di quella release.
- **dopo**: tutto il resto, comprese battaglie, 3D e piccole rifiniture ancora senza sprint (backlog della ROADMAP).

Se una voce si estende su più release, vale la prima. Per le voci già fatte, l'orizzonte dice quando riprenderle o estenderle. Fino al 22/12/2026 gli orizzonti erano vicino, medio e lontano.

### Sigle delle origini

- **APP**: appunti "Il videogioco perfetto" (`Docs/Fonti/Appunti_Il_videogioco_perfetto.md`), comprese le aggiunte con data in fondo al file.
- **SLI**: slide "The Game" (`Docs/Fonti/Slide_The_Game.md`).
- **GD00-GD11**: documenti di Game Design (GD00 nella versione fino al 18/12/2026).
- **EP1-EP11**: pilastri precedenti, fino al 18/12/2026 (tabella in fondo a `00_Visione_Pilastri.md`).
- **BL n**: voce n del backlog della ROADMAP, con la numerazione del 19/12/2026.
- **SP2**: batch pianificati nel vecchio Sprint 2 della ROADMAP (ex M2, superato il 23/12/2026).
- **PAR2.n, PAR3.n**: parcheggio, lista 2 o 3, punto n (testi in appendice).
- **MVP2-MVP5, OLTRE**: visione a lungo termine della ROADMAP, compreso "Oltre MVP5" (testi in appendice).
- **STATO**: lavori a metà di `STATO.md`.
- **DEC**: registro delle decisioni.
- **CHAT**: retrospettiva dello Sprint 1 (18-23/12/2026) e chat successive.

## MON – Mondo e territorio

Mappa, strati del territorio, insediamenti e città, strade, territorio e confini, clima.

|  | ID | Meccanica | Pil. | Stato | Compl. | Rischio | Orizzonte | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 🟡 | MON-01 | Mappa naturale senza griglia visibile: il giocatore vede rilievi, coste, fiumi e territori, non celle. Scelta di formato. Sotto c'è una griglia di calcolo a quadrati da 250 metri, che il giocatore non vede. Il rilievo è ombreggiato, a fasce di colore per quota, senza icone di montagne e colline; gli alberi sono disegnati sulla mappa. Si sceglie una zona, non una cella (RIS-12). | 4 | in parte (Batch 0.0.0.1: mappa e aspetto; non ci si gioca ancora) | L | confusione (basso) | 1 | MON-02 | EP6, APP, SLI, CHAT |
| 🟡 | MON-02 | Strati del territorio: rilievo, acqua, suolo, clima e biomi, calcolati una volta; da lì derivano fertilità, boschi e selvaggina (per esempio la fertilità dalla distanza dall'acqua e dal tipo di suolo). Nella Release 1 al posto del clima c'è una temperatura unica per tutta la mappa, che cala con la quota. Comprende i tipi di terreno (elenco e ordine di arrivo in `Docs/Fonti/Terreni_Realism_Invictus.md`), cosa può stare dove e come un terreno peggiora o migliora un passo alla volta: il bosco diventa macchia, poi pianura con sola erba, e deserto solo se manca l'acqua. Da definire: affioramenti di roccia anche in pianura, niente bosco sulla roccia piena, palude dove è troppo umido, e se tagliare un bosco impoverisce il suolo. | 2, 4 | in parte (Batch 0.0.0.1: rilievo, acqua, suolo, fertilità e boschi; mancano temperatura e tipi di terreno) | L | — | 1 | — | CHAT, APP, SLI, GD02, SP2 |
| ⬜ | MON-04 | Simulazione e scala a livelli di dettaglio: vicino al giocatore il mondo si simula spesso e in dettaglio, lontano di rado, in forma aggregata e con celle più grandi; le aree inattive si aggiornano solo quando servono. | 6 | progettata | L | — | dopo | MON-02, STR-03 | GD02, GD11, CHAT |
| 🟡 | MON-05 | Generazione della mappa con regole: il rilievo decide i fiumi; rilievo, acqua e suolo decidono boschi, cibo e selvaggina, così ogni zona rende per un motivo che si vede. Nella Release 1 genera tutto il mondo, che è inventato; con la Terra reale riempie i dettagli dove i dati non bastano. | 2, 4 | in parte (Batch 0.0.0.1: rilievo, fiumi, laghi, suolo, boschi, pietra e cibo; manca la selvaggina) | L | — | 1 | MON-02 | BL6, APP |
| ⬜ | MON-08 | Insediamento mobile: l'accampamento si sposta (nomadismo, migrazione quando il territorio si esaurisce) e le spedizioni aggiornano il punto di ritorno. | 2, 4, 6 | idea | M | — | 1 | MON-06 | PAR2.4, PAR2.6, GD04, APP |
| ⬜ | MON-09 | Fondare insediamenti e città dove si vuole. | 4 | idea | M | confusione (basso) | 4 | MON-06 | APP, SLI |
| ⬜ | MON-10 | Crescita della città plasmata da terreno, strade, risorse, ostacoli e dalla direzione scelta dal giocatore; ciò che la città raggiunge viene inglobato, non distrutto. | 4, 6 | progettata | L | — | dopo | MON-06, MON-02 | GD11 |
| ⬜ | MON-11 | Edifici: occupano spazio e danno funzioni (abitazioni, magazzini, produzione, edifici civici, infrastrutture); più avanti piani e densità. | 2 | progettata | L | routine (medio) | 4 | MON-06 | GD11, GD06, OLTRE |
| ⬜ | MON-12 | Città a due livelli: statistiche aggregate sulla mappa del mondo, mappa locale dettagliata generata quando si apre una città. | 4 | progettata | XL | — | dopo | MON-11, MON-04 | GD11 |
| ⬜ | MON-13 | Strade costruite da governi e comunità: accorciano i viaggi e guidano commercio e diffusione delle idee. | 2, 4, 5 | idea | M | — | 5 | MON-02, RIS-15 | APP, SLI, GD02, GD06 |
| ⬜ | MON-14 | Territorio d'uso: un'area è di chi la sfrutta finché nessuno la contesta. | 4 | idea | M | confusione (medio) | 3 | RIS-12 | EP6, APP, SLI, GD07, GD08, MVP5 |
| ⬜ | MON-15 | Confini da trattati: nascono dagli accordi e cambiano con essi; attraversarli non è automaticamente guerra. | 4 | idea | M | confusione (medio) | 5 | MON-14, GUE-11 | APP, SLI, GD08 |
| ⬜ | MON-16 | Suddivisioni interne create da chi governa (province, titoli), anche nate da sole, che possono sopravvivere a chi le ha create; le risorse di una provincia sono la somma delle sue aree. | 4 | progettata | M | routine (medio) | dopo | MON-14, SOC-21 | APP, SLI, EP10, GD07 |
| ⬜ | MON-17 | Clima e stagioni: cambiano produzione, ricrescita e spostamenti degli animali. | 6 | progettata | M | casualità (medio) | 4 | MON-02 | EP9, GD02, GD10 |
| ⬜ | MON-18 | Cambiamenti climatici di lungo periodo, ecosistemi e livello delle acque: trasformano il terreno e spingono migrazioni. | 6 | idea | L | casualità (medio) | dopo | MON-17 | APP, SLI, GD06, GD10 |
| ⬜ | MON-19 | Ciclo giorno-notte: per esempio le spedizioni si fermano di notte. | 2 | idea | S | routine (basso) | dopo | — | PAR3.2 |
| ⬜ | MON-20 | Quantità d'acqua in fiumi e laghi: i livelli salgono e scendono, per esempio con la pioggia e la siccità, e cambiano ciò che cresce e ciò che si può fare vicino all'acqua. Fino ad allora l'acqua ha solo una profondità fissa (STR-07); quella dei fiumi generati è una convenzione legata alla larghezza. Qui le profondità minime e massime spariscono: fiumi e laghi sono il risultato di quanta acqua c'è, da pioggia e ghiacciai. Si calcola dove l'acqua si ferma, senza animare il flusso; si allarga sul terreno secondo il volume e scava il letto. Più avanti è il clima (MON-17) a decidere dove piove. Collegata a RIS-09 (acqua come risorsa). | 2, 6 | idea | L | casualità (medio) | dopo | MON-02, MON-17 | CHAT, APP |

## RIS – Risorse ed economia

Estrazione, esaurimento e ricrescita, lavorazione, trasporto, mercati e commercio, scorte, spedizioni.

|  | ID | Meccanica | Pil. | Stato | Compl. | Rischio | Orizzonte | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 🟡 | RIS-01 | Esaurimento e ricrescita delle risorse naturali: calano dove si raccolgono e ricrescono con una curva logistica (lenta all'inizio, più veloce a metà, di nuovo lenta vicino al massimo); una zona esaurita riparte lentamente. Dove si sfrutta troppo peggiora anche il terreno (MON-02), che poi si riprende. Protegge l'esperienza 1. | 2, 6 | in parte (solo cibo vegetale, Batch 7) | M | routine (basso) | 1 | MON-02 | APP, SLI, EP2, GD02, GD03 |
| ⬜ | RIS-02 | Risorse finite (miniere, cave): quantità limitata, resa che dipende da tecnica e lavoratori. La prima è la pietra, che sta in pochi posti, soprattutto in montagna ma non solo: quella presa si riduce e non torna. | 2 | idea | M | — | 1 | MON-02, RIS-12 | APP, SLI, EP2, GD06 |
| ⬜ | RIS-04 | Bosco e legna: densità di alberi, taglio (gli alberi tagliati spariscono dalla mappa), ricrescita lenta, legna portata fisicamente a destinazione. | 2 | progettata | M | routine (basso) | 1 | MON-02, RIS-01 | GD01, GD02, MVP3 |
| ⬜ | RIS-05 | Piccola selvaggina: caccia e trappole, con ricrescita più rapida dove la vegetazione è fitta. Vive nei boschi: se si tagliano, se ne va. | 2 | progettata | S | — | 1 | RIS-01 | GD01, GD02 |
| ⬜ | RIS-06 | Branchi di grandi animali in movimento: specie, capi, habitat, riproduzione; la caccia li insegue, rende di più ma è rischiosa e può estinguerli. | 2, 6 | progettata | L | — | 4 | RIS-01 | MVP2, GD01, GD02 |
| ⬜ | RIS-07 | Pesca in fiumi, laghi e coste. | 2 | progettata | M | — | 1 | MON-02 | MVP2, GD02 |
| ⬜ | RIS-08 | Fertilità del suolo e agricoltura: i campi consumano fertilità, il maggese la rigenera. | 2 | progettata | L | routine (medio) | 4 | MON-02, RIS-12 | GD02, GD06, OLTRE |
| ⬜ | RIS-09 | Acqua come risorsa necessaria alla sopravvivenza. | 2 | idea | M | routine (medio) | dopo | MON-02 | PAR2.5 |
| ⬜ | RIS-10 | Lande desolate: zone esaurite che non ripartono, o ripartono solo grazie alle vicine; eventi che azzerano una zona. Nella Release 1 solo la ripresa aiutata dalla terra vicina, se sta bene; il resto dopo. | 2, 6 | idea | M | casualità (medio) | 1 | RIS-01 | PAR3.10, GD02 |
| ⬜ | RIS-11 | Tetto e velocità di ricrescita che dipendono da terreno e clima. | 2, 6 | progettata | M | — | 1 | RIS-01, MON-02 | BL5, GD02, SP2 |
| ⬜ | RIS-12 | Siti produttivi: un campo, una miniera, un taglio di bosco, un villaggio, ciascuno con la sua area, che attingono dagli strati del territorio. Le scelte economiche riguardano i siti, non le celle. La forma più semplice è la zona di raccolta: si sceglie un posto e quante persone mandarci. | 2, 4 | idea | L | routine (medio) | 1 | MON-02 | CHAT, APP, SLI |
| ⬜ | RIS-13 | Lavorazione e catene produttive: le materie prime diventano beni (per esempio legna → assi e strumenti) se ci sono tecnica, strutture e persone. | 2, 5 | progettata | L | routine (alto) | 4 | RIS-12, RIS-04 | APP, SLI, EP2, MVP3, GD06 |
| ⬜ | RIS-14 | Strumenti che migliorano raccolta, caccia e pesca (efficienza, capacità, rischio): attrezzi da raccolta, armi semplici che si evolvono fino all'arco, ceste per portare più cibo e materiali. Prima di legno, poi di pietra. Il costo sono le persone: chi fa attrezzi o ne raccoglie i materiali non raccoglie cibo. Legno prima della pietra: plausibile ma non dimostrabile, perché il legno marcisce (verificato il 23/12/2026). | 2, 5 | progettata | M | — | 1 | RIS-04, RIS-02 | MVP3, GD06, APP |
| 🟡 | RIS-15 | Trasporto fisico delle merci: ciò che si raccoglie o si compra va portato, con tempi di viaggio, mezzi e capacità. | 2 | in parte (cibo portato dalle spedizioni) | M | routine (alto) | 5 | RIS-12 | EP2, APP, SLI, GD04 |
| ⬜ | RIS-16 | Mercati e prezzi: ogni città ha un mercato con prezzi che seguono domanda e offerta; i prezzi delle altre città si conoscono solo dalle notizie. | 2, 3 | idea | L | casualità (medio) | dopo | RIS-15, INF-02 | CHAT, APP, EP2 |
| ⬜ | RIS-17 | Commercio della famiglia: comprare, vendere e trasportare merci per guadagnare. | 1, 2 | idea | M | routine (alto) | 5 | RIS-38, SOC-01 | CHAT, APP |
| ⬜ | RIS-18 | Denaro e credito: la moneta come misura degli scambi, prestiti tra famiglie. | 1, 2 | idea | M | — | dopo | RIS-16 | GD06, CHAT |
| ⬜ | RIS-19 | Rotte commerciali: dipendono da città, clima, infrastrutture e stabilità; favoriscono le migrazioni e portano malattie e idee. | 2, 5, 6 | idea | L | routine (medio) | dopo | RIS-15, RIS-16 | APP, SLI, GD06, GD10 |
| ⬜ | RIS-20 | Scorte, magazzini e deterioramento dei beni. | 2 | idea | M | routine (medio) | 4 | RIS-13 | EP2, MVP5, OLTRE, GD05 |
| ⬜ | RIS-23 | Riassegnare i lavoratori delle spedizioni (al gruppo o alla raccolta locale). | 2 | idea | S | routine (medio) | 1 | RIS-21 | BL2 |
| ⬜ | RIS-24 | Scegliere quanti lavoratori mandare in spedizione, anche con tasti rapidi. | 2 | idea | S | routine (medio) | 1 | RIS-21 | BL3 |
| ⬜ | RIS-25 | Creare una spedizione automatica direttamente dall'insediamento, senza assegnare prima un'area. | 2 | idea | S | — | dopo | RIS-22 | BL8 |
| ⬜ | RIS-26 | Ripartenza delle spedizioni automatiche dall'ultimo esagono valido, invece che dall'insediamento. | 2 | idea | S | — | 1 | RIS-22 | BL12 |
| ⬜ | RIS-27 | Provviste regolabili per le spedizioni (moltiplicatore). | 2 | idea | S | routine (basso) | dopo | RIS-21 | PAR2.1 |
| ⬜ | RIS-28 | Consumo, velocità ed efficacia delle squadre secondo chi le compone (uomini, donne, età). | 2 | idea | M | — | dopo | RIS-21, SOC-13 | PAR2.2 |
| ⬜ | RIS-29 | Stanchezza e felicità delle squadre, che restano anche quando la squadra si scioglie. | 2 | idea | M | routine (medio) | dopo | RIS-21 | PAR2.3 |
| ⬜ | RIS-30 | Provviste per i giorni di lavoro quando si raccolgono risorse non commestibili. | 2 | idea | S | — | 1 | RIS-21, RIS-04 | PAR2.7 |
| ⬜ | RIS-31 | Inventari differenziati: le squadre trasportano risorse diverse (legna, carne, pesce, assi), registrate separatamente. | 2 | progettata | S | — | 1 | RIS-21 | GD04, MVP2 |
| ⬜ | RIS-32 | Rischio e morti nelle spedizioni secondo il tipo di lavoro (la caccia è più pericolosa). | 2 | idea | S | casualità (medio) | 2 | RIS-05 | MVP2 |
| ⬜ | RIS-33 | Libertà economica: economia più o meno libera, risorse della popolazione gestite in modi diversi. | 1, 2 | idea | L | gioco da solo (medio) | dopo | SOC-21 | APP |
| ⬜ | RIS-34 | Industria: catene produttive complesse, fabbriche, proletariato. | 2 | idea | XL | routine (alto) | dopo | RIS-13 | GD06 |
| ⬜ | RIS-35 | Economia globale e mercati finanziari. | 2 | idea | XL | — | dopo | RIS-16 | GD06 |
| ⬜ | RIS-36 | Proprietà dei centri produttivi: ogni campo, miniera, bottega o officina è di qualcuno (una famiglia, un'associazione, un'istituzione, lo Stato). Da ciò che possiede nascono i suoi interessi: sostiene ciò che lo fa guadagnare e contrasta ciò che lo danneggia. | 1, 2 | idea | M | impotenza (basso) | 4 | RIS-12, SOC-02 | APP, SLI |
| ⬜ | RIS-37 | Allevamento e pascoli: greggi e mandrie che appartengono a qualcuno, mangiano la terra intorno e si spostano con le stagioni. | 2, 5 | idea | L | routine (medio) | 4 | MON-02, MON-17 | CHAT |
| ⬜ | RIS-38 | Baratto e doni: scambi senza moneta tra famiglie e tribù, merce contro merce oppure doni che creano un obbligo. | 1, 2 | idea | M | routine (medio) | 5 | GUE-01 | CHAT |

## INF – Informazione e personaggi

Presenza del personaggio, messaggeri e notizie, dati incerti, deleghe, dialoghi.

|  | ID | Meccanica | Pil. | Stato | Compl. | Rischio | Orizzonte | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-01 | Presenza del personaggio: agisce direttamente e vede solo dove si trova; per incontrare qualcuno deve viaggiare o farlo venire. | 3 | idea | M | impotenza (medio) | 2 | — | APP, SLI, CHAT |
| ⬜ | INF-02 | Messaggeri e notizie in ritardo: ordini e notizie viaggiano con chi li porta; il ritardo dipende dalla distanza e la tecnologia lo accorcia. | 3 | idea | L | casualità (alto) | 3 | INF-01 | APP, SLI, EP4, GD09, MVP4 |
| ⬜ | INF-03 | Unità in tre stati di conoscenza: icone diverse per vista diretta, ultima posizione nota e posizione stimata. | 3 | progettata | M | casualità (medio) | 3 | INF-01, INF-02 | GD01, GD09, MVP4, CHAT |
| ⬜ | INF-04 | Dati come range: scorte, popolazione, produzione e prezzi mostrati come intervalli più o meno stretti, con colori e icone, non con testi, che dicono quanto sono recenti, quanto sono precisi e quanto ti fidi di chi li porta. L'icona mostra la fiducia nella fonte, non se il dato è vero. Le scorte del proprio campo si contano e restano esatte. | 3 | progettata | M | casualità (medio) | 1 | — | APP, SLI, GD09, MVP4, CHAT |
| ⬜ | INF-05 | Precisione dei dati: dipende dalla competenza delle persone a cui deleghi e dalla tecnologia; si può investire per migliorarla (esploratori, censimenti, persone fidate). | 3, 5 | idea | M | — | 2 | INF-04, INF-08 | APP, CHAT |
| ⬜ | INF-06 | Raggio visivo: dove hai persone vedi, il resto è buio o sfocato. Le zone si distinguono in viste, ricordate (con l'ultima notizia e un colore che dice quanto è recente) e ignote. | 3 | progettata | M | confusione (medio) | 1 | — | GD09, MVP4 |
| ⬜ | INF-07 | Report imprecisi o falsi: la qualità di una notizia dipende dalle abilità e dalla lealtà di chi la porta. Chi è poco capace può sbagliare, chi è poco leale tace o mente secondo i propri interessi. La bugia si scopre confrontando più fonti o conoscendo gli interessi di chi parla. | 1, 3 | progettata | M | casualità (alto) | 2 | INF-08, SOC-02 | APP, SLI, GD07, GD09, CHAT |
| ⬜ | INF-08 | Deleghe e incarichi: affidi compiti a persone con capacità e lealtà proprie (ministro, governatore, generale, amministratore dei beni); possono fallire o andarti contro. | 1, 3 | progettata | L | impotenza (medio) | 2 | INF-01, SOC-03 | APP, SLI, EP10, GD07 |
| ⬜ | INF-09 | Interazioni con i personaggi: informarsi, condividere notizie, dare e ricevere incarichi, trattare, passare tempo insieme per migliorare il rapporto. | 1, 3 | idea | L | routine (medio) | 2 | SOC-03 | APP, SLI |
| ⬜ | INF-10 | Dialoghi a scelte di atteggiamento, alla Suzerain, con un tempo per rispondere che dipende dalla tua autorità. | 3 | idea | M | — | dopo | INF-09 | APP, SLI |
| ⬜ | INF-11 | Leggere le reazioni: l'effetto di una risposta non è scritto, si capisce dal volto dell'interlocutore, in modo più chiaro se il personaggio sa leggere le persone. | 3 | idea | L | casualità (medio) | dopo | INF-10 | APP |
| ⬜ | INF-12 | Dialoghi generati con l'intelligenza artificiale, con voci ed espressioni del volto. | 3 | idea | XL | — | dopo | INF-09 | SLI |
| ⬜ | INF-13 | Mappa percepita: le terre mai viste sono disegnate come le si immaginava all'epoca; esplorando si scoprono le differenze e la mappa si corregge. | 3 | idea | L | confusione (medio) | dopo | MON-01, INF-06 | APP, SLI |
| ⬜ | INF-14 | Stime incerte: quanti giorni dureranno le scorte, quante persone può reggere la terra intorno, giorni al deficit. Si possono intuire ma non sapere con precisione, quindi compaiono come intervalli. Tecnologia e persone capaci (SOC-32) li restringono; i valori esatti stanno nel debug. | 3, 5 | idea | M | — | 1 | INF-04 | PAR3.9, GD09, APP |
| ⬜ | INF-15 | Decisioni imperfette di delegati e automatismi: scelte come quanto portare o dove andare dipendono da esperienza e competenza, e non sono sempre le migliori. Primo caso, nella Release 2: affidare una squadra a qualcuno che sceglie dove andare. | 3 | idea | M | casualità (medio) | 2 | INF-08 | PAR3.8 |
| ⬜ | INF-16 | Sondare gli umori: consultando i rappresentanti si intuisce quali gruppi sono a favore o contro una decisione. | 1, 3 | idea | M | — | dopo | SOC-10 | APP |
| ⬜ | INF-17 | Spionaggio e informazioni falsificate dal nemico. | 3 | progettata | L | casualità (alto) | dopo | INF-07 | GD08 |
| ⬜ | INF-18 | Livelli di difficoltà dell'informazione: dalla modalità senza dati (per sapere qualcosa bisogna mandare qualcuno) a quella con dati immediati, come in Europa Universalis o Civilization. | 3 | idea | M | — | dopo | INF-04 | APP |
| ⬜ | INF-19 | Presenza di re e governatori: se sono amati e presenti rafforzano, se mancano indeboliscono. | 1, 3 | idea | M | — | dopo | INF-01 | APP, SLI |
| ⬜ | INF-20 | Ambasciatori e report diplomatici imprecisi. | 3 | idea | M | — | dopo | INF-07 | GD06 |
| ⬜ | INF-21 | Comunicazioni istantanee dell'età contemporanea, che riducono l'incertezza. | 3, 5 | idea | L | — | dopo | INF-02 | GD06 |

## SOC – Famiglia e società

Dinastia ed eredi, altre famiglie, personaggi, popolazione per gruppi, mentalità, governo, leggi e istituzioni.

|  | ID | Meccanica | Pil. | Stato | Compl. | Rischio | Orizzonte | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-01 | Famiglia del giocatore: dinastia con possedimenti, attività, denaro e interessi propri, separati da quelli dello Stato. All'inizio la tribù è solo la tua famiglia; dalla Release 2 diventa una famiglia tra altre. | 1 | idea | L | impotenza (medio) | 2 | — | EP1, APP, SLI, GD07, CHAT |
| ⬜ | SOC-02 | Altre famiglie con possedimenti e interessi propri: competono per risorse e influenza e si oppongono alle decisioni che le danneggiano. | 1 | progettata | L | gioco da solo (medio) | 2 | SOC-01 | EP1, GD06, GD07, CHAT |
| ⬜ | SOC-03 | Personaggi: membri delle famiglie e figure pubbliche, con attributi, capacità, lealtà e relazioni. | 1, 3 | idea | L | — | 2 | SOC-01 | APP, SLI |
| ⬜ | SOC-04 | Attributi su scale opposte (spirituale-materialista, clericale-anticlericale, avaro-generoso) che orientano scelte e voglia di fare: dicono cosa vuole un personaggio, mentre le attitudini (SOC-30) dicono cosa sa fare. | 1 | idea | M | — | dopo | SOC-03 | APP, SLI |
| ⬜ | SOC-05 | Potere variabile: la famiglia può essere al governo, all'opposizione o ai margini; se perde il potere, la partita continua dai suoi interessi. | 1 | progettata | L | impotenza (alto) | 2 | SOC-02 | EP1, EP8, GD07, APP |
| ⬜ | SOC-06 | Consiglio delle famiglie: le decisioni comuni (dazi, guerre, leggi) si votano pesando l'influenza di ciascuna famiglia. È la versione più semplice dello Stato quando non si governa. | 1 | idea | M | impotenza (medio) | 7 | SOC-02 | CHAT, GD08 |
| 🟡 | SOC-07 | Popolazione per gruppi (pop): ceti, culture, religioni, etnie e mestieri, in proporzioni diverse in ogni città secondo ambiente e storia. | 1, 6 | in parte (solo raccoglitori) | L | routine (medio) | 7 | — | EP5, APP, SLI, GD05 |
| ⬜ | SOC-08 | Identità in percentuale: quanto ci si sente parte di un ceto, di una cultura o di una religione (per esempio un romano di cultura siriana); un gruppo ha la media dei suoi membri, che tendono verso quella media. | 1, 6 | idea | L | confusione (medio) | dopo | SOC-07 | APP, SLI |
| ⬜ | SOC-09 | Mentalità: nascono da ambiente, ceto, idee politiche, etnia, filosofia, cultura e religione, e guidano comportamenti e scelte dei personaggi, anche verso di te. | 1, 5 | idea | L | — | dopo | SOC-03, SOC-07 | APP, SLI |
| ⬜ | SOC-10 | Gruppi d'interesse e associazioni (mestieri, cultura, interessi), con rappresentanti, intellettuali, politici e militari che ne sostengono le istanze. | 1 | idea | L | — | dopo | SOC-07 | APP, SLI |
| ⬜ | SOC-11 | Sostegno alle decisioni per ceto: guerre e alleanze piacciono o no ai gruppi secondo cultura, religione e interessi; perdite, vittorie, obiettivi raggiunti e propaganda spostano il favore. | 1, 6 | idea | M | — | dopo | SOC-07, SOC-10 | APP, SLI |
| ⬜ | SOC-13 | Demografia completa: gestazione, età e sesso per categorie aggregate, tassi variabili con l'abbondanza, morti naturali. | 6 | progettata | M | — | 2 | SOC-12 | BL1, GD05 |
| ⬜ | SOC-14 | Frizione al cambio di mestiere: per esempio giovani uomini scontenti se mandati a raccogliere, perché lo ritengono disonorevole. | 1 | idea | M | — | dopo | SOC-13 | PAR3.4, GD05 |
| ⬜ | SOC-15 | Gruppi misti: squadre e comunità con persone di etnie o religioni diverse, con conflitti o collaborazioni interne. | 1 | idea | M | — | dopo | SOC-07 | PAR3.3, GD04 |
| ⬜ | SOC-16 | Specializzazione dei mestieri (raccoglitori, taglialegna, artigiani, contadini). | 2 | idea | M | — | 4 | RIS-13 | MVP3, GD06, OLTRE |
| ⬜ | SOC-17 | Eredi, educazione e successione: l'educazione del primogenito ha opzioni limitate da sesso e contesto; alla morte si continua con il primogenito o con il parente più vicino. | 1 | idea | L | — | 2 | SOC-03 | APP, SLI |
| ⬜ | SOC-18 | Matrimoni e alleanze tra famiglie. | 1 | idea | M | — | 3 | SOC-02 | CHAT |
| ⬜ | SOC-19 | Intrighi: sabotare rivali politici della propria fazione o del proprio regno. | 1 | idea | M | — | dopo | SOC-02 | APP, SLI |
| ⬜ | SOC-20 | Tempo ed energie del personaggio: ha un tot di energia, che il giocatore distribuisce tra più attività insieme (studiare, curare i rapporti, seguire gli affari). Le porta avanti da solo ogni giorno, finché non si cambia l'equilibrio. Sonno, cibo e voglia decidono quanta energia ha e quanto bene fa le cose; ci si ferma per eventi, incontri e giorni di festa. | 1, 3 | idea | L | routine (medio) | dopo | SOC-03 | APP, SLI |
| ⬜ | SOC-21 | Governo personalizzabile: chi è rappresentato, con quali organi e quali poteri; si può governare da soli, ma i gruppi vogliono rappresentanza. | 1 | progettata | L | — | dopo | SOC-06, SOC-07 | APP, EP8, GD07 |
| ⬜ | SOC-22 | Forme di governo che si sbloccano con l'evoluzione della società; in quelle accentrate si danno ordini, in quelle partecipate incentivi. | 1, 5 | progettata | L | impotenza (medio) | dopo | SOC-21 | SLI, GD06, GD07 |
| ⬜ | SOC-23 | Leggi, tasse e politiche personalizzabili. | 1, 2 | progettata | L | routine (medio) | dopo | SOC-21 | APP, GD07 |
| ⬜ | SOC-24 | Istituzioni (di governo, militari, religiose, associazioni) create quando servono e quando cultura e tecnologia lo permettono; nelle città generano attività collegate. | 1, 2 | idea | L | — | dopo | SOC-21 | APP, SLI |
| ⬜ | SOC-25 | Autonomia locale: istituzioni, famiglie e imprese trattengono i profitti e decidono secondo la capacità di chi le guida; gli amministratori del posto tendono a essere più capaci, quelli venuti da fuori più corruttibili, secondo la personalità. | 1, 3 | idea | L | gioco da solo (medio) | dopo | SOC-24, INF-08 | APP |
| ⬜ | SOC-26 | La cultura di un popolo orienta le sue politiche. | 1, 5 | idea | M | — | dopo | SOC-09 | APP |
| ⬜ | SOC-27 | Fedeltà e fazioni: i gruppi possono essere fedeli a te o ad altre fazioni. | 1 | progettata | M | — | dopo | SOC-07 | EP5, GD05, GD07 |
| ⬜ | SOC-28 | Ideologie politiche che competono per il potere. | 1, 5 | idea | L | — | dopo | SOC-09 | GD06 |
| ⬜ | SOC-29 | Fama dei personaggi illustri e loro eredità, che si diffondono come le idee. | 1, 6 | idea | M | — | dopo | SOC-03, PRO-03 | APP |
| ⬜ | SOC-30 | Attitudini e abilità: i personaggi importanti nascono con punti in 7 tipi di intelligenza (quelli di Gardner: linguistica, logico-matematica, musicale, corporea, spaziale, interpersonale, intrapersonale). Ogni intelligenza raggruppa varie abilità pratiche, che si allenano con scuola, studio e pratica: più un personaggio è portato, più crescono in fretta. La prima versione giocabile parte da 3 o 4 abilità legate ad azioni che esistono già. | 1, 3 | idea | L | confusione (medio) | 2 | SOC-03 | APP, SLI, CHAT |
| ⬜ | SOC-31 | Promesse e fiducia: un impegno preso resta registrato; mantenerlo aumenta la fiducia, romperlo la riduce, anche presso chi lo viene a sapere. Vale tra famiglie (per esempio un voto in consiglio in cambio di un prestito) e tra Stati. | 1, 3 | idea | M | casualità (basso) | 5 | SOC-03 | APP, CHAT |
| ⬜ | SOC-32 | Sciamano: il primo ruolo nella tribù oltre al capo. Custodisce racconti e culti (PRO-10) e aiuta nelle previsioni: se è abile le rende più precise (INF-14), se non è fedele può sviarle. Si sceglie tra una persona capace di un'altra famiglia e una fedele della propria. | 1, 3 | idea | M | casualità (medio) | 2 | INF-08, INF-14 | APP, CHAT |
| ⬜ | SOC-33 | Razioni tra famiglie: quando il cibo manca il capo decide chi mangia prima; chi resta a digiuno gli toglie la guida o se ne va. | 1, 2 | idea | S | impotenza (medio) | 2 | SOC-02, SOC-12 | APP, CHAT |

## PRO – Progresso e idee

Tecniche e idee che nascono dal fare, studi, diffusione di tecniche, culture e religioni, ere di gioco.

|  | ID | Meccanica | Pil. | Stato | Compl. | Rischio | Orizzonte | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | PRO-01 | Progresso dal fare: tecniche e idee nascono da ciò che la gente fa e vive (la caccia porta ad armi migliori, la pesca alla navigazione, la raccolta all'agricoltura, l'estrazione alla metallurgia, lo scontento a idee di riforma); niente punti ricerca separati. Strumenti e possibilità si sbloccano man mano che avanzano tecnica e pensiero. Chi fa un lavoro diventa più bravo a farlo: più si raccoglie, più si migliora nella raccolta; più si usano e si fanno attrezzi di legno, più ci si avvicina a quelli di pietra. | 5 | progettata | L | progressi invisibili (alto) | 1 | — | EP7, APP, SLI, GD06, CHAT |
| ⬜ | PRO-02 | Studi finanziati: finanziare studi, saggi e centri di sapere spinge un filone, senza sapere bene a che punto è; per capirlo bisogna consultare chi fa ricerca. | 5 | progettata | M | progressi invisibili (medio) | dopo | PRO-01 | EP7, APP, SLI, GD06 |
| ⬜ | PRO-03 | Diffusione: tecniche, idee, culture e religioni partono da dove nascono e viaggiano con persone e merci lungo strade e rotte, anche dentro la stessa nazione; culture e religioni più lentamente. | 5 | progettata | L | progressi invisibili (medio) | 5 | PRO-01, GUE-01 | APP, SLI, GD06 |
| ⬜ | PRO-04 | Accoglienza e resistenza: persone e città accolgono o respingono le novità; chi governa può favorirle o frenarle con denaro, forza o prestigio, anche bloccandone per un periodo l'uscita dal paese. | 1, 5 | idea | M | — | dopo | PRO-03 | APP, SLI |
| ⬜ | PRO-05 | Culture e religioni che derivano da quelle precedenti, secondo condizioni e luogo. | 5, 6 | idea | L | — | dopo | PRO-03 | APP |
| ⬜ | PRO-06 | Religioni organizzate, missionari e conversioni. | 5 | progettata | L | — | dopo | PRO-03 | GD06 |
| ⬜ | PRO-07 | Scrittura: report più accurati, archivi, confini interni tracciabili. | 3, 5 | progettata | M | — | 7 | PRO-01, INF-04 | GD06 |
| ⬜ | PRO-08 | Ere di gioco: tribù, villaggio, città, regno, età industriale e contemporanea; la complessità cresce con le ere (progressione descritta in 06_Tecnologia_Cultura). | 5, 6 | progettata | XL | — | dopo | — | GD06, GD11, OLTRE |
| ⬜ | PRO-09 | Riferimento per i contenuti: liste di partenza di materiali, beni, edifici e tecniche (con la loro linea del tempo), prese da Civilization IV. La guida è l'albero delle tecnologie della mod Realism Invictus (link in `Docs/Links.txt`; i terreni sono già elencati in `Docs/Fonti/Terreni_Realism_Invictus.md`): ogni release parte da alcune sue tecnologie, togliendo e aggiungendo ciò che serve. Per più dettagli c'è Caveman2Cosmos ("cavemen to cosmos", un'altra mod). Le tecniche si distinguono da idee, filosofie, culture e religioni. Servono a scegliere cosa includere e a contenere le quantità; le regole vengono dai pilastri. Per l'ispirazione dal corso della storia ci sono le fonti storiche, sempre in `Docs/Links.txt`. | 2, 5 | idea | M | — | 1 | — | PAR3.6, APP |
| ⬜ | PRO-10 | Racconti e culti della tribù (Storytelling e Mysticism nell'albero di riferimento): ciò che la gente racconta e crede insieme, l'inizio di cultura e religione. Cosa fanno in concreto è da definire; prima ipotesi: chi li condivide accetta più facilmente la guida della tua famiglia. | 1, 5 | idea | M | progressi invisibili (medio) | 2 | SOC-02 | APP, CHAT |

## STO – Storia ed eventi

Crisi che nascono dalle cause, storia reale come traccia, migrazioni, epidemie, racconto, modi di cominciare la partita.

|  | ID | Meccanica | Pil. | Stato | Compl. | Rischio | Orizzonte | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | STO-01 | Crisi dalle cause: carestie, rivolte, guerre civili ed eresie nascono quando gli squilibri (scarsità, tasse, tensioni) superano una soglia, non da copioni. | 6 | progettata | L | casualità (alto) | 5 | RIS-01, MON-17 | EP9, EP11, GD06, GD10 |
| ⬜ | STO-02 | Storia reale come traccia: gli eventi storici arrivano in anni diversi, per strade diverse che portano agli stessi effetti, o intrecciati ad altri. | 6 | idea | L | — | dopo | STO-01 | APP, GD10, CHAT |
| ⬜ | STO-03 | Migrazioni, benessere e sviluppo con regole proprie: si influenzano ma non si comandano, con effetti difficili da misurare. | 6 | progettata | L | gioco da solo (medio) | dopo | SOC-07, MON-17 | APP, SLI, GD10, CHAT |
| ⬜ | STO-04 | Espansione spontanea della popolazione quando manca il cibo. | 6 | idea | M | — | 3 | GUE-01 | APP |
| ⬜ | STO-05 | Malattie ed epidemie: viaggiano lungo le rotte e colpiscono dove l'igiene è scarsa. | 6 | progettata | L | casualità (alto) | dopo | RIS-19 | GD06, GD10 |
| ⬜ | STO-06 | Eventi sociali e culturali. | 6 | idea | M | — | dopo | SOC-09 | APP, SLI |
| ⬜ | STO-07 | Miti, leggende e racconto delle imprese: il gioco narra ciò che è successo. | 6 | idea | L | — | 7 | STO-01 | APP, SLI |
| ⬜ | STO-08 | Scenari storici: la partita si svolge in un luogo e in un'epoca precisi. Il primo è Roma, ed entra quando la tribù si ferma; prima il mondo è inventato. Altri luoghi ed epoche (Egitto, Sumeri, Etruschi) semmai dopo, come espansioni. | 1, 6 | idea | M | — | 4 | — | CHAT, PAR3.1 |
| 🟡 | STO-09 | Partenza dalle origini: una piccola tribù che all'inizio è solo la famiglia del giocatore e sa soltanto raccogliere, in un mondo inventato (scelta del 23/12/2026). Si segue poi la famiglia in qualunque ruolo. Variante possibile: superstiti del diluvio che ripartono da zero. | 1, 6 | in parte (prototipo tribale) | L | — | 1 | — | APP, PAR3.1, GD06 |
| ⬜ | STO-10 | Minigioco evolutivo: scegli come si evolve l'umanità fino alla tua tribù, cosa impara e dove arriva. | 5 | idea | L | — | dopo | STO-09 | APP |
| ⬜ | STO-11 | Una partita su tutta la storia, con la stessa famiglia, anche quando gestisce una città o dei traffici invece di regnare. | 1, 6 | idea | XL | — | dopo | STO-08, INT-02 | APP, CHAT |
| ⬜ | STO-12 | Crisi globali dell'età contemporanea (clima, pandemie, nucleare). | 6 | idea | XL | — | dopo | STO-01 | GD06 |

## GUE – Guerra e diplomazia

Gruppi rivali, eserciti, logistica militare, battaglie, trattati.

|  | ID | Meccanica | Pil. | Stato | Compl. | Rischio | Orizzonte | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | GUE-01 | Altri gruppi vicini in competizione per le stesse risorse: sfruttando le stesse zone, le risorse finiscono prima. Si scoprono anche dalle tracce che lasciano, per esempio un bosco già svuotato. | 1, 2, 4 | idea | L | — | 3 | RIS-01, MON-14 | MVP5 |
| ⬜ | GUE-02 | Scontri basilari quando i gruppi si incrociano. | 4 | idea | M | casualità (medio) | 3 | GUE-01 | MVP5, GD08 |
| ⬜ | GUE-03 | Eserciti di persone arruolate, che intanto non producono; composti per ceti e persone scelte, con struttura e organizzazione personalizzabili. | 1, 2 | progettata | L | — | 6 | GUE-02 | EP5, APP, SLI, GD08 |
| ⬜ | GUE-04 | Logistica militare: gli eserciti consumano più delle spedizioni e hanno bisogno di rifornimenti, che il nemico può interrompere; senza, arrivano fame e malattie. | 2 | progettata | L | routine (alto) | dopo | RIS-21, GUE-03 | APP, SLI, GD08 |
| ⬜ | GUE-05 | Eserciti con un ingombro reale sulla mappa: più sono grandi più spazio occupano (avanguardia, retroguardia) e possono essere colpiti ai fianchi o alle spalle. | 2, 3 | idea | L | — | dopo | GUE-03 | APP, SLI |
| ⬜ | GUE-06 | Campagne con esploratori e notizie in ritardo: un esercito nemico può comparire all'improvviso se l'area non è esplorata; se l'esercito lo guida un generale, sai solo ciò che ti riferisce. | 3 | idea | M | casualità (alto) | dopo | INF-02, GUE-03 | APP, SLI |
| ⬜ | GUE-07 | Lealtà degli eserciti: secondo composizione e lealtà possono appoggiare rivolte o nuovi governi, dividersi o tradire; i mercenari cambiano lato se altri li pagano. | 1 | progettata | L | — | dopo | GUE-03, SOC-27 | EP5, APP, SLI, GD08 |
| ⬜ | GUE-08 | Battaglie in tempo reale viste dall'alto, alla Total War. | — | idea | XL | — | dopo | GUE-03 | APP, SLI |
| ⬜ | GUE-09 | Battaglie in prima persona o dalla prospettiva del generale, con ordini che arrivano in ritardo o non arrivano; modi migliori di comunicare si scoprono nel tempo. | 3 | idea | XL | — | dopo | GUE-08 | APP, SLI |
| ⬜ | GUE-10 | Combattimento personale del personaggio (gli appunti citano "day light 2"). | — | idea | XL | — | dopo | GUE-09 | APP |
| ⬜ | GUE-11 | Diplomazia: trattative, alleanze e dichiarazioni di guerra; i confini si tracciano per accordo. | 1, 4 | progettata | L | — | 3 | MON-14 | GD06, GD08 |
| ⬜ | GUE-12 | Tributi e sovranità: pagare per evitare guerre o alleanze, riconoscere la sovranità di un re con gradi di autonomia (anche tra le tribù di un popolo). | 1, 4 | idea | L | — | 6 | GUE-11 | APP, SLI |
| ⬜ | GUE-13 | Guerra delle età moderne: armi e tattiche migliori con la tecnologia, potenza di fuoco e logistica su larga scala, armi di distruzione di massa, diplomazia multilaterale. | 5 | idea | XL | — | dopo | PRO-01 | GD06, GD08 |
| ⬜ | GUE-14 | Tenuta delle alleanze: quanto è forte un'alleanza, e se regge, dipende dallo sforzo di ciascuno per mantenerla, dalle promesse rispettate, dai rapporti con i nemici, dalla vicinanza fisica e da quella di idee. La vicinanza fisica conta in entrambi i sensi: ci si aiuta in tempo, ma si litiga per terre e risorse. | 1, 3 | idea | M | casualità (medio) | 7 | GUE-11, SOC-31 | APP, CHAT |
| ⬜ | GUE-15 | Piani di guerra condivisi: si chiede a un alleato di prepararsi alla guerra e si concorda dove e come attaccare, in cambio di promesse. | 1, 3 | idea | L | casualità (medio) | dopo | GUE-06, GUE-14 | APP |
| ⬜ | GUE-16 | Pace trattata tra tutti: ogni alleato chiede la sua parte (terre, tributi, almeno denaro) in base a perdite e sforzo, e può pretendere più di quanto promesso; tu puoi fare lo stesso con lui. Chi resta a mani vuote perde fiducia. Vale anche dentro il paese: le famiglie che hanno messo uomini o denaro nella guerra vogliono la loro parte, e come possono ottenerla dipende dalla forma di governo (SOC-21, SOC-22). | 1, 4 | idea | M | casualità (basso) | dopo | RIS-18, GUE-12, GUE-14 | APP, CHAT |

## INT – Interfaccia e tempo

Tempo e velocità, mappa e suoi livelli, pannelli, notifiche e avvisi.

|  | ID | Meccanica | Pil. | Stato | Compl. | Rischio | Orizzonte | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INT-02 | Scala del tempo: quanto dura un giorno di gioco e come cambia da un'era all'altra; una partita su tutta la storia richiede ere più rapide all'inizio. La velocità di gioco si può cambiare, anche a fasi con velocità diverse. Da decidere al planning della Release 2, dove servono eredi e vecchiaia; attenzione: più il tempo corre, meno si sentono la raccolta e le notizie in ritardo. | 6 | idea | M | routine (medio) | 2 | — | PAR3.1, GD05, CHAT |
| 🟡 | INT-03 | Interfaccia minimale ma informativa: mappa al centro, pannelli essenziali (persone, risorse, tempo). | 3 | in parte | M | confusione (medio) | 1 | — | GD00 |
| ⬜ | INT-07 | Livelli di mappa schematici (città, provincia, regione) per gestire risorse, eserciti, edifici e amministrazione locale. | 3, 4 | idea | L | confusione (medio) | dopo | MON-16 | APP |
| 🟡 | INT-08 | Tooltip per risorse e gruppi. Su una zona dicono perché rende (acqua vicina, suolo, bosco). Nello strumento di mappa mostrano tutti i fattori della cella. | 3 | in parte (Batch 0.0.0.1: etichetta con i fattori della cella nello strumento di mappa) | S | — | 1 | — | GD09, MVP4 |
| 🟡 | INT-09 | Banner di notifica dismissibili, in colonna. La forma più semplice è un elenco degli ultimi messaggi. | 3 | in parte (messaggi temporanei) | M | confusione (medio) | 1 | — | BL7, STATO, GD09 |
| ⬜ | INT-10 | Avvisi ed elenco delle spedizioni ferme, con il motivo e i ripieghi. | 2 | idea | S | routine (medio) | 1 | INT-09, RIS-22 | BL9, GD04, GD09 |
| ⬜ | INT-11 | Conto alla rovescia del riposo delle spedizioni. | 2 | idea | S | — | dopo | RIS-21 | BL4 |
| ⬜ | INT-12 | Persone e lavori: un pannello per decidere quante persone vanno a ciascun lavoro (cibo, legna, pietra, attrezzi, caccia, pesca), con passi da 1 o da 5. Comprende l'assegnazione rapida dei lavoratori locali. | 2 | idea | S | routine (medio) | 1 | RIS-03 | BL10 |
| ⬜ | INT-13 | Riga "Needed for balance" nel riepilogo dell'insediamento: quanto produrre per tornare in pari. Dalla Release 1 solo nel debug. | 2 | idea | S | — | 1 | RIS-03 | BL11 |
| ⬜ | INT-16 | Area occupata in km² nel pannello dell'insediamento. | 4 | progettata | S | — | 4 | MON-06 | STATO, GD01 |
| ⬜ | INT-17 | Icone per tipo di gruppo, con barre informative accanto (per esempio le provviste). | 3 | idea | S | — | 3 | GUE-01 | PAR3.5 |
| ⬜ | INT-18 | Pannello per gestire i report. | 3 | progettata | M | routine (medio) | dopo | INF-02 | GD09 |
| ⬜ | INT-19 | Diffusione di tecniche e idee visibile sulla mappa. | 5 | progettata | M | — | 5 | PRO-03 | GD06, GD09 |
| ⬜ | INT-20 | Grafici e riepiloghi delle variabili profonde; indicatori di clima e malattie sulla mappa. | 6 | progettata | M | — | dopo | STO-01 | GD10 |
| ⬜ | INT-21 | Guida iniziale: il gioco insegna le prime azioni mentre si gioca, senza spiegazioni a voce. | — | idea | S | — | 1 | INT-03 | CHAT |
| ⬜ | INT-22 | Salvataggio della partita, per continuarla in un'altra sessione. | — | idea | M | — | 2 | STR-03 | CHAT |

## STR – Strumenti di sviluppo

Strumenti per sviluppare, testare e bilanciare: non sono meccaniche di gioco.

|  | ID | Meccanica | Pil. | Stato | Compl. | Rischio | Orizzonte | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | STR-02 | Protezione dei parametri non validi (per esempio un minimo per safetyMultiplier, B12 in STATO). | — | idea | S | — | 1 | STR-01 | BL13 |
| 🟡 | STR-03 | Nucleo di simulazione separato dalla grafica: gira anche senza browser e avanza a passi fissi; base per test automatici e per un eventuale cambio di motore grafico (oggi Phaser: vedi `DECISIONI.md`, 24/12/2026). Comincia nello Sprint 0.0.1 con il mondo e prosegue nello Sprint 0.0.2 con persone, fame e squadre. | — | in parte (Batch 0.0.0.1: il mondo; mancano persone, fame, squadre e passi fissi) | L | — | 1 | — | CHAT |
| ⬜ | STR-04 | Import dei dati geografici della Terra reale (rilievo, fiumi, coste, clima) negli strati del territorio. | — | idea | M | — | 4 | MON-02 | CHAT |
| ⬜ | STR-05 | Simulazioni automatiche per il bilanciamento: far girare anni di partita e confrontare scenari, anche con il metodo Monte Carlo (molte partite con piccole variazioni casuali), per esempio su provviste e scelta delle celle. | — | idea | M | — | 1 | STR-03 | PAR3.8, CHAT |
| ⬜ | STR-06 | Parametri caricati da file (JSON preparato da Excel). | — | idea | S | — | dopo | STR-01 | PAR3.7 |
| 🟡 | STR-07 | Pennello di mappa: dipingere terreno e densità nel gioco, con salvataggio su file nel progetto. Si cambiano altitudine, acqua, terreno, boschi e pietra, e le regole ricalcolano il resto. Nella Release 1 è lo strumento con cui si fanno le mappe; con i dati reali servirà soprattutto per le correzioni. I pennelli hanno larghezza e intensità. L'acqua ha una profondità: se si modifica il terreno accanto, l'acqua segue la nuova forma. I fiumi e i laghi generati si possono togliere, e i fiumi spostare. | — | in parte (Batch 0.0.0.1: pennelli con larghezza e intensità, Annulla, salvataggio nel browser; Batch 0.0.0.2: togliere e spostare l'acqua, laghi e fiumi disegnati con una profondità; Batch 0.0.0.3: stesse regole e profondità per tutti i fiumi, toni di blu su tutta l'acqua, mappe con un nome su file nel progetto; manca il pennello che rispetta le regole dei terreni (Batch 0.0.0.5)) | M | — | 1 | MON-02 | SP2, DEC, GD02 |

## Già nel gioco

Voci completate, tenute per consultazione: altre voci dipendono da loro. Se una va riaperta torna nella tabella della sua area con 🟡.

|  | ID | Meccanica | Pil. | Stato | Compl. | Rischio | Orizzonte | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ✅ | MON-03 | Griglia esagonale da 1 km (quella attuale): celle visibili, ciascuna con la sua densità. Dallo Sprint 0.0.1 la sostituisce la griglia nascosta (MON-01). | 4 | fatta (Batch 6.6.5) | — | — | 1 | — | GD01, GD02, DEC |
| ✅ | MON-06 | Insediamento con un'area che cresce con la popolazione e copre le celle vicine (urbanizzazione). | 2, 4 | fatta | — | — | 4 | — | GD01, GD02, GD11 |
| ✅ | MON-07 | Raggio locale: l'area raggiungibile in un'ora e mezza di cammino dal bordo dell'insediamento, dove si lavora senza spedizioni. | 2 | fatta (Batch 6.6.7) | — | — | 1 | MON-06 | GD01, GD03, DEC |
| ✅ | RIS-03 | Raccolta locale del cibo vegetale con lavoratori assegnati alle celle del raggio locale; dalla Release 1 alle zone (RIS-12). | 2 | fatta | — | routine (medio) | 1 | MON-07 | GD03, GD05 |
| ✅ | RIS-21 | Squadre in viaggio con provviste (spedizioni): partono solo se le provviste coprono andata e ritorno, consumano in viaggio, rientrano. Base per carovane ed eserciti. | 2, 3 | fatta | — | routine (medio) | 1 | — | GD03, GD04, GD05 |
| ✅ | RIS-22 | Spedizioni automatiche di raccolta: scelgono da sole dove andare con un punteggio economico e passano da una tappa all'altra. Da adattare nella Release 1 (D2 in STATO): scelgono solo tra i posti già visti, secondo l'ultima notizia, ed entro una distanza massima dal campo. | 2 | fatta | — | gioco da solo (medio) | 1 | RIS-21, INF-06 | GD04 |
| ✅ | SOC-12 | Demografia minima: consumo di cibo, fame con morti, crescita legata alla scorta, estinzione e fine della partita. | 2, 6 | fatta (Batch 8) | — | — | 1 | — | GD03, GD05 |
| ✅ | INT-01 | Tempo reale con pausa e velocità regolabili. | — | fatta | — | — | 1 | — | EP3, GD01, MVP4 |
| ✅ | INT-04 | Mappa che mostra lo stato delle risorse con i colori: si vede il territorio consumarsi e rinascere. Protegge l'esperienza 1. | 2, 6 | fatta (solo cibo) | — | — | 1 | RIS-01 | GD02, GD09 |
| ✅ | INT-05 | Livelli di visualizzazione della mappa (terreno, cibo e altre risorse), con icone delle risorse e linee di quota che si accendono e si spengono. | 2 | fatta (Batch 0.0.0.1) | — | — | 1 | MON-02 | SP2 |
| ✅ | INT-06 | Zoom e spostamento della mappa. | — | fatta (Batch 0.0.0.1) | — | — | 1 | — | SP2 |
| ✅ | INT-14 | Allerte a quattro livelli sulle celle con lavoratori; soglie relative al tetto della cella da valutare con i terreni. Da adattare alle zone (RIS-12). | 2 | fatta (Batch 7) | S (soglie relative) | — | 1 | RIS-01 | GD03, GD09, PAR3.11 |
| ✅ | INT-15 | Previsioni della cella, capacità sostenibile e giorni di scorta nel riepilogo e nella barra in alto. Dalla Release 1 i valori esatti restano nel debug e il giocatore vede stime (INF-14). | 2, 3 | fatta (Batch 7-8) | — | — | 1 | RIS-01 | GD03, GD09 |
| ✅ | STR-01 | Pannello debug: ogni parametro di GameConfig modificabile in tempo reale, con la sua unità di misura. | — | fatta | — | — | 1 | — | GD09, DEC |

## Appendice – Testi originali

Testi della ROADMAP al 18/12/2026, riportati parola per parola (cambia solo il livello dei titoli). Sotto ogni punto, le voci del catalogo in cui è confluito.

### Parcheggio (idee non ancora valutate)

Riportate testuali dalle note di fine MVP1.

Lista 2 (Magari da introdurre dopo MVP 4 [cioè più fonti di cibo e risorse da usare])

1. Moltiplicatore provisions (dare + o – provisions alle spedizioni).

   *→ Catalogo: RIS-27*

2. Consumo di cibo, provisions, velocità ed efficacia spedizione in base a chi la compone (uomini, donne ecc.).

   *→ Catalogo: RIS-28*

3. Calcolo stanchezza e felicità per spedizioni (che non si annulli quando sono eliminate).

   *→ Catalogo: RIS-29*

4. Campo base che si sposta fisicamente sulla mappa durante le migrazioni o il nomadismo, e conseguente aggiornamento del punto di ritorno per le spedizioni attive.

   *→ Catalogo: MON-08*

5. Ragionare sull'acqua come risorsa necessarie per la sopravvivenza come il cibo

   *→ Catalogo: RIS-09*

6. Migrazione forzata dall'esaurimento del territorio: il giocatore deve valutare se migrare, con il campo base che si sposta (si lega al punto 4). Emersa nel Batch 7: il tempo di recupero lento delle celle serve proprio a creare questa scelta.

   *→ Catalogo: MON-08*

7. Provviste per i giorni di lavoro quando si raccolgono risorse non commestibili. Emersa nel Batch 8: oggi le provviste finiscono presto e la squadra vive di ciò che raccoglie; con legna o altri materiali morirebbe di fame. Proposta del Programmatore: la squadra mangia solo cibo commestibile, le provviste coprono anche i giorni di lavoro e la quota per il ritorno resta da parte. Da riprendere con MVP3.

   *→ Catalogo: RIS-30*

Lista 3 (A lungo termine)

1. a ragionare: in che contesto siamo, quale è la narrativa? Che anno di partenza e con che tecnologie? In quanti anni arrivare a creare una città, in modo che il gioco non risulti troppo lento e noioso all'inizio (ma senza nemmeno fare come civilization che dura questa età come una roba da 10 minuti). Vogliamo fare che in realtà è un gruppo di superstiti che riparte e recupera le tecnologie già apprese? In che anni? Vogliamo fare un gioco diverso per era (quindi tipo qui con meccaniche più stilizzate) tipo come fa spore? Vogliamo andare sul lungo termine come civilization 4 cavemen to cosmos e quindi comunque rendere intriganti le meccaniche di sopravvivenza della tribù (e praticamente fare solo un gioco su questo, magari come primo titolo di una serie). **Domanda di visione: da discutere alla retrospettiva dello Sprint 1.** Comprende la scala del tempo demografico (emersa nel Batch 8): i tassi storici di crescita sono annui, il gioco comprime il tempo, quindi va deciso quanto tempo di gioco rappresenta una partita.

   *→ Catalogo: STO-08, STO-09, STO-11, INT-02 (e la visione in 00_Visione_Pilastri)*

2. Alternanza notte giorno (le spedizioni si fermano di notte)?

   *→ Catalogo: MON-19*

3. Spedizioni multi-pop con dinamiche di coesione interna (es. conflitti o collaborazioni tra individui di etnie/religioni diverse nello stesso gruppo).

   *→ Catalogo: SOC-15*

4. Meccaniche di frizione/resistenza al cambio di pop della popolazione (o che si evolve nel tempo e inizialmente la basiamo solo sul sesso, tipo uomini giovani infelici se assegnati a gathering perché disonorevole). Da capire come fare distinzione popolazione per sesso ma soprattutto per età senza dover monitorare ogni singolo abitante.

   *→ Catalogo: SOC-14*

5. Icone diverse per tipologia di pop con di fianco barre informative (tipo provviste o che).

   *→ Catalogo: INT-17*

6. Basare lo sviluppo su: tecnologie cavemen 2 to cosmos con edifici e unità e meccaniche intorno e link di timeline del progresso (wiki e altri link se funzionano).

   *→ Catalogo: PRO-09*

7. Aggiungere caricamento JSON da Excel per impostare i valori in config.

   *→ Catalogo: STR-06*

8. Creare script per simulazioni montecarlo. Da simulare in montecarlo il cambio cella e la quantità di provviste da prendere, ma magari non deve sempre essere perfetto ma dipendere dall'esperienza (dei singoli, della civiltà/città/comunità, del livello tecnologico?).

   *→ Catalogo: STR-05, INF-15*

9. Informazioni sbloccate da tecnologia: capacità sostenibile del territorio, giorni al deficit di cibo (con lo sfruttamento attuale) e giorni alla fame (fine della scorta), come stime anche imprecise legate al sistema di informazione imperfetta (MVP4). Le formule per cella del Batch 7 sono scritte per poter essere sommate.

   *→ Catalogo: INF-14*

10. Lande desolate: una cella esaurita può non ripartire, o la ripartenza dipende dalle celle vicine; eventi che forzano la densità a zero. Da riprendere con terreno e stagioni.

   *→ Catalogo: RIS-10*

11. Con l'arrivo dei terreni, rivedere se le soglie di allerta debbano diventare relative al tetto della cella (oggi sono assolute).

   *→ Catalogo: INT-14*

---

### Visione a lungo termine

Direzioni non ancora pianificate, da rivedere a ogni retrospettiva. Quando una direzione viene pianificata, diventa una release o uno sprint con i suoi batch. La visione complessiva è in `Docs/GameDesign/00_Visione_Pilastri.md`.

#### MVP2 – Diversificazione delle fonti di cibo (caccia e pesca)

MVP2 introduce i branchi mobili (grandi animali) e la pesca in acque interne. Il giocatore impara a diversificare le fonti di cibo oltre alla raccolta vegetale. La caccia richiede movimento attivo (inseguire il branco), mentre la pesca è stanziale ma limitata alle celle d'acqua.

##### Nuova definizione

- Branchi di grandi animali appaiono sulla mappa come entità mobili. Ogni branco ha una specie, un numero di capi, un habitat preferito e un tasso di riproduzione.

- Il giocatore può assegnare un pop alla caccia: deve avvicinarsi al branco, e ogni ciclo di caccia riduce i capi e produce carne e pelli. Se il branco scende sotto una soglia, si estingue localmente.

- Nelle celle che intersecano fiumi o laghi, il layer fishDensity permette la pesca. Funziona come la raccolta vegetale (riduce densità, si rigenera), ma solo in acqua.

- L'interfaccia mostra le nuove risorse (carne, pesce) accanto al cibo vegetale. Per ora tutte valgono come "cibo", ma vengono registrate separatamente per usi futuri.

- Meccanica: la caccia è più redditizia ma richiede inseguimento ed è pericolosa e può esaurire i branchi. La pesca è stabile ma limitata geograficamente. Il giocatore deve decidere come allocare i pop tra raccolta, caccia e pesca.

- Ogni tipo di spedizione ha quindi un certo livello di rischio e può causare la morte di qualcuno

*→ Catalogo: RIS-06, RIS-07, RIS-31, RIS-32*

#### MVP3 – Raccolta legna, lavorazione e strumenti

MVP3 introduce il layer forestDensity e la raccolta di legna. Poi la lavorazione (legna → tool) per migliorare la caccia e la raccolta di cibo in generale. L'ordine logico è: risorsa grezza, lavorazione, tool.

##### Da verificare

Controllare e confermare che gli strumenti in legna vennero prima di quelli in pietra.

##### Nuova definizione

- Attivazione del layer forestDensity sulla griglia. Le foreste sono visivamente distinguibili (verde scuro). La raccolta di legna riduce la densità localmente, come per il forage.

- Il giocatore può assegnare pop alla raccolta di legna. La legna grezza viene trasportata all'accampamento.

- Introduzione della lavorazione: la legna grezza può essere trasformata in tool (azione "lavora legna" al campo).

- Costruzione dei tool: consuma legna. I tool possono essere armi per la caccia, la pesca o bastoni/ceste per migliorare la raccolta delle bacche (aumenta efficienza, inventario e riduce rischio).

- Meccanica: la legna diventa la prima risorsa non commestibile. La lavorazione introduce il concetto di catena produttiva. Si gettano le basi per la specializzazione dei pop (raccoglitori, taglialegna, artigiani).

*→ Catalogo: RIS-04, RIS-13, RIS-14, RIS-15, SOC-16*

#### MVP4 – Informazione imperfetta e report

Le meccaniche di visibilità (certo, proiettato, da report) e di stima delle scorte sono indipendenti dal tipo di risorsa. Quando le implementeremo, applicheremo l'incertezza a tutte le risorse (cibo vegetale, carne, pesce, legna, assi).

##### Meccaniche previste

- Il campo base ha una "riserva di cibo" che non conosci esattamente: vedi una stima arrotondata.

- Per sapere quanta legna hai realmente, devi inviare qualcuno a controllare o aspettare il report di chi torna.

- Raggio visivo del giocatore: dove hai uomini, vedi; il resto è buio o sfocato.

- I report possono essere ritardati o imprecisi in base alla distanza.

##### UI prevista

- Barra del tempo (velocità 1x, 2x, pausa).

- Indicatore di posizione:
  
  - Certa (colore pieno) se nel raggio visivo.
  
  - Proiettata (desaturata con interpolazione) se fuori dal raggio.
  
  - Da report (lampeggiante o con indicatore "R") quando arriva un messaggio.

- Tooltip base per risorse e pop.

*→ Catalogo: INF-02, INF-03, INF-04, INF-06, INF-07, INT-01, INT-08*

#### MVP5 – Seconda tribù e territorio

La competizione per le risorse funziona con qualsiasi tipo di layer o branco.

##### Meccaniche previste

- Una seconda tribù vicina condivide la stessa foresta e le stesse zone di cibo.

- Se entrambe raccolgono o cacciano, le risorse si esauriscono prima.

- Possibile scontro se i gruppi si incrociano (combattimento basilare).

- Inizio del concetto di "territorio d'uso": la risorsa è di chi la sta usando.

##### Concetti da recuperare poi

- Deterioramento risorse.


*→ Catalogo: GUE-01, GUE-02, MON-14, RIS-20*

#### Oltre MVP5

Le iterazioni successive del prototipo seguiranno la progressione storica (Era 1: stanzialità, agricoltura, prime strutture; Era 2: metalli, scrittura, amministrazione; ecc.), sbloccando funzionalità corrispondenti man mano che le fondamenta tecniche lo permettono. La priorità sarà sempre validare il loop di base prima di aggiungere complessità.

Prima però procederemo a raffinare il loop cacciatore/raccoglitore con lo sviluppo tecnologico della pietra, dei primi edifici e delle prime strutture sociali e progressi culturali.

##### Concetti da recuperare

- Deterioramento risorse.

*→ Catalogo: PRO-08, RIS-08, RIS-20, MON-11, SOC-16*
