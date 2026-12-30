# Catalogo dei sistemi

Tutti i sistemi del gioco, ognuno con una prima versione semplice ma completa (MVP) e le versioni che poi lo approfondiscono. Contiene tutte le meccaniche e le idee: quelle già fatte, quelle progettate e quelle solo immaginate. I dettagli stanno nei documenti di Game Design (`Docs/GameDesign/`), la visione in `Docs/GameDesign/00_Visione_Pilastri.md`, il piano in `Docs/ROADMAP.md`.

Creato il 19/12/2026 come elenco di meccaniche, riorganizzato per sistemi il 29/12/2026. Per lavorare su un sistema basta leggere la sua sezione.

## A colpo d'occhio

- Sistemi: 32
- Versioni: 117, di cui complete 1 (Tempo MVP)
- Voci: 238, di cui ✅ fatte 26 e ⬜ da fare 212

Quando arriva ogni versione (il numero accanto al nome è la versione; "dopo" vuol dire dopo la Release 7):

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

## Come si usa

- **Sistema**: una parte del gioco con regole proprie. Le sue interfacce e i suoi strumenti stanno dentro di lui. I sistemi interagiscono tra loro, ma nessuna idea sta a metà tra due.
- **Versione**: un livello di profondità del sistema, che si gioca da solo. La prima è l'MVP: semplice, ma completa. Prima si porta ogni sistema all'MVP, poi si approfondisce.
- **Voce**: una sola idea da realizzare, fatta o da fare. Se una voce risulta fatta a metà contiene più idee, e va divisa tra le versioni.
- Una versione è completa quando tutte le sue voci sono fatte.
- Un'interazione con regole proprie sta nella versione del sistema che ne subisce l'effetto.
- La pianificazione sceglie, per ogni release, quali sistemi portare avanti e fino a quale versione (`Docs/ROADMAP.md`).
- I codici non cambiano mai e non si riusano. Una voce divisa tiene il codice con una lettera: MON-17 diventa MON-17a e MON-17b. Un documento che cita MON-17 intende tutte le sue parti. Le lettere del codice indicano l'area del vecchio catalogo, non il sistema.
- Prima di ogni release e di ogni sprint il catalogo si rilegge con Davide: quali sistemi e versioni servono, e quali voci sono davvero necessarie? Una versione si può semplificare: le voci non necessarie passano a una versione successiva.
- Non si cancella niente: ciò che oggi non serve resta in una versione con release "dopo".
- Le idee nuove le registra il thread in cui nascono, del Producer o del Designer, dopo aver controllato che non ci siano già: ognuna entra in un sistema e in una versione. Le idee doppie diventano una voce sola, con tutte le origini.
- Chi lo aggiorna: il Producer decide sistemi, versioni e release; il Designer aggiunge e aggiorna le voci (descrizione, stato, complessità, rischio, dipendenze) e a fine batch segna le voci fatte, con i conteggi della versione e quelli qui sopra.

## Legenda

Per ogni versione:

- **Release**: quando arriva, da 1 a 7, oppure "dopo". Dalla 2 in poi è una proposta, da rivedere al planning di quella release.
- **Obiettivo**: il minimo che la versione deve dare.
- **Richiede**: cosa deve esistere prima, oltre alla versione precedente dello stesso sistema.
- **Interagisce con**: quali sistemi influenza o la influenzano, e come.

Per ogni voce:

- **Simbolo** (prima colonna, senza titolo): ✅ fatta, ⬜ da fare, ❌ scartata o superata (nome barrato, non conta per completare la versione; oggi nessuna).
- **Pil.**: pilastri serviti (1 famiglia, 2 risorse, 3 persone e informazione, 4 territorio, 5 progresso, 6 storia); un trattino se la voce non ne serve uno in particolare.
- **Stato**: fatta, progettata (descritta nei documenti ma non ancora nel codice), idea.
- **Compl.** (complessità): S un batch, M due o tre batch, L uno sprint, XL più sprint, da scomporre. Più è alta, più è facile che qualcosa vada storto. Trattino per le voci fatte.
- **Rischio**: il rischio per il divertimento (vedi "Cosa rende divertente Dinastia" in `00_Visione_Pilastri.md`): impotenza, routine, casualità, confusione, progressi invisibili, gioco da solo; con livello basso, medio o alto. Trattino se non ce n'è.
- **Dipende da**: le voci che devono esistere prima.
- **Origine**: da dove viene la voce.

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

## 1. Mappa, acqua e clima

### Mappa, acqua e clima MVP – Il primo prototipo

- **Release**: 1. **Voci fatte**: 8 su 14
- **Obiettivo**: Terreno generato da regole e ritoccabile a mano; pioggia e temperatura uguali su tutta la mappa.
- **Richiede**: niente
- **Interagisce con**: Risorse naturali: suolo e acqua decidono cosa cresce e quanto rende.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ✅ | INT-05 | Livelli di visualizzazione della mappa (terreno, cibo e altre risorse), con icone delle risorse e linee di quota che si accendono e si spengono. | 2 | fatta (Batch 0.0.0.1) | — | — | MON-02a | SP2 |
| ✅ | INT-06 | Zoom e spostamento della mappa. | — | fatta (Batch 0.0.0.1) | — | — | — | SP2 |
| ✅ | INT-08a | Etichetta con tutti i fattori della cella, nello strumento di mappa. | 3 | fatta (Batch 0.0.0.1) | — | — | — | GD09, MVP4 |
| ✅ | MON-01a | Mappa naturale: si vedono rilievi, coste, fiumi e boschi, non celle. Il rilievo è ombreggiato, a fasce di colore per quota, senza icone di montagne e colline; gli alberi sono disegnati sulla mappa. Sotto c'è una griglia di calcolo a quadrati da 250 metri, che il giocatore non vede. | 4 | fatta (Batch 0.0.0.1) | — | — | MON-02a | EP6, APP, SLI, CHAT |
| ✅ | MON-02a | Strati del territorio: rilievo, acqua e suolo, calcolati una volta; da lì derivano fertilità e boschi (per esempio la fertilità dalla distanza dall'acqua e dal tipo di suolo). | 2, 4 | fatta (Batch 0.0.0.1) | — | — | — | CHAT, APP, SLI, GD02, SP2 |
| ✅ | MON-03 | Griglia esagonale da 1 km (quella attuale): celle visibili, ciascuna con la sua densità. Dallo Sprint 0.0.1 la sostituisce la griglia nascosta (MON-01). | 4 | fatta (Batch 6.6.5) | — | — | — | GD01, GD02, DEC |
| ✅ | MON-05a | Generazione della mappa con regole: il rilievo decide i fiumi; rilievo, acqua e suolo decidono boschi, pietra e cibo, così ogni zona rende per un motivo che si vede. Il mondo è inventato. | 2, 4 | fatta (Batch 0.0.0.1) | — | — | MON-02a | BL6, APP |
| ✅ | STR-07a | Pennello di mappa: si cambiano altitudine, acqua, terreno, boschi e pietra, e le regole ricalcolano il resto. I pennelli hanno larghezza e intensità, con Annulla. L'acqua ha una profondità e segue la forma del terreno; fiumi e laghi generati si possono togliere, e i fiumi spostare. Le mappe si salvano con un nome su file nel progetto. Con i dati reali servirà soprattutto per le correzioni. | — | fatta (Batch 0.0.0.1-0.0.0.3) | — | — | MON-02a | SP2, DEC, GD02 |
| ⬜ | INT-08b | Tooltip sulla zona: dice perché rende (acqua vicina, suolo, bosco). | 3 | progettata | S | — | INT-08a | GD09, MVP4 |
| ⬜ | MON-02b | Tipi di terreno: prateria, pianura, tundra, deserto, roccia e palude, con sopra bosco o macchia (elenco completo in `Docs/Fonti/Terreni_Realism_Invictus.md`). Da definire: affioramenti di roccia anche in pianura, palude dove è troppo umido. | 2, 4 | progettata | M | — | MON-02a | CHAT, APP, SLI, GD02, SP2 |
| ⬜ | MON-02c | Temperatura unica per tutta la mappa, che cala con la quota. | 2, 4 | progettata | S | — | MON-02a | CHAT, APP, SLI, GD02, SP2 |
| ⬜ | MON-02d | Regole tra i terreni: cosa può stare dove, e come un terreno peggiora o migliora un passo alla volta. Il bosco diventa macchia, poi pianura con sola erba, e deserto solo se manca l'acqua. Da definire: niente bosco sulla roccia piena, e se tagliare un bosco impoverisce il suolo. | 2, 4 | progettata | M | — | MON-02b | CHAT, APP, SLI, GD02, SP2 |
| ⬜ | RIS-11a | Tetto e velocità di ricrescita che dipendono dal terreno e dalla vicinanza dell'acqua. | 2, 6 | progettata | M | — | MON-02a | BL5, GD02, SP2 |
| ⬜ | STR-07b | Il pennello rispetta le regole dei terreni; se rifiuta qualcosa, dice perché. | — | progettata | S | — | STR-07a, MON-02d | SP2, DEC, GD02 |

### Mappa, acqua e clima 2 – Le stagioni e la Terra reale

- **Release**: 4. **Voci fatte**: 0 su 3
- **Obiettivo**: L'anno ha un ritmo, uguale su tutta la mappa. Entrano i dati geografici veri, da correggere con il pennello.
- **Richiede**: niente altro
- **Interagisce con**: Risorse naturali e Agricoltura: raccolti e ricrescita cambiano con la stagione. Animali: le mandrie si spostano.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | MON-05c | Con la Terra reale le regole riempiono i dettagli dove i dati non bastano. | 2, 4 | progettata | M | — | MON-05a, STR-04 | BL6, APP |
| ⬜ | MON-17a | Stagioni, uguali su tutta la mappa: l'anno cambia produzione e spostamenti degli animali. | 6 | progettata | M | casualità (medio) | MON-02a | EP9, GD02, GD10 |
| ⬜ | STR-04 | Import dei dati geografici della Terra reale (rilievo, fiumi, coste, clima) negli strati del territorio. | — | idea | M | — | MON-02a | CHAT |

### Mappa, acqua e clima 3 – L'acqua a volume

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Fiumi e laghi sono il risultato di quanta acqua c'è, da pioggia e ghiacciai; i livelli salgono e scendono.
- **Richiede**: niente altro
- **Interagisce con**: Risorse naturali: siccità e piene cambiano ciò che cresce. Insediamenti: conta quanto si è vicini all'acqua.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | MON-20 | Quantità d'acqua in fiumi e laghi: i livelli salgono e scendono, per esempio con la pioggia e la siccità, e cambiano ciò che cresce e ciò che si può fare vicino all'acqua. Fino ad allora l'acqua ha solo una profondità fissa (STR-07); quella dei fiumi generati è una convenzione legata alla larghezza. Qui le profondità minime e massime spariscono: fiumi e laghi sono il risultato di quanta acqua c'è, da pioggia e ghiacciai. Si calcola dove l'acqua si ferma, senza animare il flusso; si allarga sul terreno secondo il volume e scava il letto. Più avanti è il clima (MON-17b) a decidere dove piove. Collegata a RIS-09 (acqua come risorsa). | 2, 6 | idea | L | casualità (medio) | MON-02a, MON-17a | CHAT, APP |

### Mappa, acqua e clima 4 – Il clima

- **Release**: dopo. **Voci fatte**: 0 su 3
- **Obiettivo**: Il clima decide dove piove e cambia nei secoli.
- **Richiede**: niente altro
- **Interagisce con**: Migrazioni e Crisi: dove il clima peggiora il cibo cala e la gente si sposta.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | MON-02e | Zone climatiche e biomi: il clima cambia da un posto all'altro e porta gli altri terreni dell'elenco, come giungla, savana e oasi. | 2, 4 | progettata | L | — | MON-17b, MON-02b | CHAT, APP, SLI, GD02, SP2 |
| ⬜ | MON-17b | Il clima decide dove piove: ogni zona ha il suo, e da lì viene l'acqua di fiumi e laghi. | 6 | progettata | L | casualità (medio) | MON-17a, MON-20 | EP9, GD02, GD10 |
| ⬜ | MON-18 | Cambiamenti climatici di lungo periodo, ecosistemi e livello delle acque: trasformano il terreno e spingono migrazioni. | 6 | idea | L | casualità (medio) | MON-17b | APP, SLI, GD06, GD10 |

## 2. Risorse naturali

### Risorse naturali MVP – Il cibo che cresce

- **Release**: 1. **Voci fatte**: 4 su 8
- **Obiettivo**: Dove si raccoglie troppo la terra si impoverisce, poi si riprende, meglio se la terra vicina sta bene.
- **Richiede**: Mappa, acqua e clima MVP, Lavoro e siti produttivi MVP
- **Interagisce con**: Lavoro: più persone, consumo più rapido. Popolazione: meno cibo, fame.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ✅ | INT-04a | Mappa che mostra lo stato del cibo con i colori: si vede il territorio consumarsi e rinascere. Protegge l'esperienza 1. | 2, 6 | fatta | — | — | RIS-01a | GD02, GD09 |
| ✅ | INT-14a | Allerte a quattro livelli sulle celle con lavoratori. | 2 | fatta (Batch 7) | — | — | RIS-01a | GD03, GD09, PAR3.11 |
| ✅ | INT-15a | Previsioni della cella, capacità sostenibile e giorni di scorta nel riepilogo e nella barra in alto. | 2, 3 | fatta (Batch 7-8) | — | — | RIS-01a | GD03, GD09 |
| ✅ | RIS-01a | Esaurimento e ricrescita del cibo vegetale: cala dove si raccoglie e ricresce con una curva logistica (lenta all'inizio, più veloce a metà, di nuovo lenta vicino al massimo); una zona esaurita riparte lentamente. Protegge l'esperienza 1. | 2, 6 | fatta (Batch 7) | — | — | MON-02a | APP, SLI, EP2, GD02, GD03 |
| ⬜ | INT-04b | La zona di raccolta cambia colore mentre si consuma e quando rinasce. | 2, 6 | progettata | S | — | INT-04a, RIS-12a | GD02, GD09 |
| ⬜ | INT-14b | Allerte adattate alle zone (RIS-12a); da valutare soglie relative al tetto, con i terreni. | 2 | progettata | S | — | INT-14a, RIS-12a | GD03, GD09, PAR3.11 |
| ⬜ | RIS-01b | Dove si raccoglie troppo peggiora anche il terreno, un passo alla volta (MON-02d), poi si riprende. | 2, 6 | progettata | M | routine (basso) | RIS-01a, MON-02d | APP, SLI, EP2, GD02, GD03 |
| ⬜ | RIS-10a | Una zona esaurita si riprende più facilmente se la terra vicina sta bene. | 2, 6 | idea | S | casualità (medio) | RIS-01a | PAR3.10, GD02 |

### Risorse naturali 2 – Legna e pietra

- **Release**: 1. **Voci fatte**: 0 su 2
- **Obiettivo**: Il bosco tagliato ricresce piano; la pietra sta in pochi posti e non torna.
- **Richiede**: Mappa, acqua e clima MVP, Lavoro e siti produttivi MVP
- **Interagisce con**: Animali: senza bosco la selvaggina se ne va. Attrezzi: sono i materiali.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-02a | Pietra: sta in pochi posti, soprattutto in montagna ma non solo; quella presa si riduce e non torna. | 2 | idea | S | — | MON-02a, RIS-12a | APP, SLI, EP2, GD06 |
| ⬜ | RIS-04 | Bosco e legna: densità di alberi, taglio (gli alberi tagliati spariscono dalla mappa), ricrescita lenta, legna portata fisicamente a destinazione. | 2 | progettata | M | routine (basso) | MON-02a, RIS-01a, RIS-12a | GD01, GD02, MVP3 |

### Risorse naturali 3 – La terra segue le stagioni

- **Release**: 4. **Voci fatte**: 0 su 1
- **Obiettivo**: Quanto ricresce, e quanto in fretta, dipende dal momento dell'anno.
- **Richiede**: Mappa, acqua e clima 2
- **Interagisce con**: Mappa: le stagioni danno il ritmo. Attrezzi, lavorazione e scorte: si mette da parte per l'inverno.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-11b | Tetto e velocità di ricrescita che dipendono dalla stagione. | 2, 6 | progettata | S | — | RIS-11a, MON-17a | BL5, GD02, SP2 |

### Risorse naturali 4 – Le miniere

- **Release**: 5. **Voci fatte**: 0 su 1
- **Obiettivo**: Cave e miniere con una quantità limitata, che rendono secondo tecnica e lavoratori.
- **Richiede**: Lavoro e siti produttivi 3, Tecniche e progresso 2
- **Interagisce con**: Tecniche: senza metallurgia servono a poco. Lavoro: sono siti di qualcuno.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-02b | Miniere e cave: quantità limitata, resa che dipende da tecnica e lavoratori. | 2 | idea | M | — | RIS-02a, RIS-12b, PRO-01b | APP, SLI, EP2, GD06 |

### Risorse naturali 5 – Acqua da bere e terre perse

- **Release**: dopo. **Voci fatte**: 0 su 2
- **Obiettivo**: L'acqua serve per vivere; alcune zone esaurite non ripartono più da sole.
- **Richiede**: Mappa, acqua e clima MVP
- **Interagisce con**: Insediamenti: si sta dove c'è acqua. Migrazioni: chi resta senza parte.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-09 | Acqua come risorsa necessaria alla sopravvivenza. | 2 | idea | M | routine (medio) | MON-02a | PAR2.5 |
| ⬜ | RIS-10b | Lande desolate: zone esaurite che non ripartono, o ripartono solo grazie alle vicine; eventi che azzerano una zona. | 2, 6 | idea | M | casualità (medio) | RIS-10a | PAR3.10, GD02 |

## 3. Animali, caccia e pesca

### Animali, caccia e pesca MVP – Selvaggina e pesci

- **Release**: 1. **Voci fatte**: 0 su 4
- **Obiettivo**: Caccia nei boschi e pesca nei fiumi, ognuna legata al suo posto.
- **Richiede**: Mappa, acqua e clima MVP, Risorse naturali 2, Lavoro e siti produttivi MVP
- **Interagisce con**: Risorse naturali: la selvaggina dipende dal bosco. Attrezzi: le armi rendono la caccia più efficace.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | MON-05b | La generazione mette anche la selvaggina, secondo i boschi. | 2, 4 | progettata | S | — | MON-05a | BL6, APP |
| ⬜ | RIS-01c | Esaurimento e ricrescita di selvaggina e pesce. | 2, 6 | progettata | S | routine (basso) | RIS-01a | APP, SLI, EP2, GD02, GD03 |
| ⬜ | RIS-05 | Piccola selvaggina: caccia e trappole, con ricrescita più rapida dove la vegetazione è fitta. Vive nei boschi: se si tagliano, se ne va. | 2 | progettata | S | — | RIS-01a, RIS-04 | GD01, GD02 |
| ⬜ | RIS-07a | Pesca lungo i fiumi. | 2 | progettata | M | — | MON-02a, RIS-12a | MVP2, GD02 |

### Animali, caccia e pesca 2 – Le mandrie

- **Release**: 4. **Voci fatte**: 0 su 1
- **Obiettivo**: Branchi che si spostano, da inseguire: rendono di più, sono rischiosi e possono estinguersi.
- **Richiede**: Mappa, acqua e clima 2, Risorse naturali MVP, Attrezzi, lavorazione e scorte 2
- **Interagisce con**: Mappa: le stagioni li muovono. Squadre: la caccia può costare vite.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-06 | Branchi di grandi animali in movimento: specie, capi, habitat, riproduzione; la caccia li insegue, rende di più ma è rischiosa e può estinguerli. | 2, 6 | progettata | L | — | RIS-01a, MON-17a, RIS-14b | MVP2, GD01, GD02 |

### Animali, caccia e pesca 3 – Laghi e coste

- **Release**: 5. **Voci fatte**: 0 su 1
- **Obiettivo**: Si pesca anche nei laghi e in mare.
- **Richiede**: Trasporti e strade 2
- **Interagisce con**: Trasporti: servono barche. Insediamenti: conviene stare sull'acqua.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-07b | Pesca nei laghi e sulle coste. | 2 | progettata | S | — | RIS-07a, RIS-39 | MVP2, GD02 |

## 4. Agricoltura e allevamento

### Agricoltura e allevamento MVP – I campi

- **Release**: 4. **Voci fatte**: 0 su 1
- **Obiettivo**: I campi consumano la fertilità, il riposo la rigenera.
- **Richiede**: Mappa, acqua e clima 2, Lavoro e siti produttivi 3, Tecniche e progresso 2
- **Interagisce con**: Mappa: il raccolto segue le stagioni. Insediamenti: chi semina si ferma.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-08 | Fertilità del suolo e agricoltura: i campi consumano fertilità, il maggese la rigenera. | 2 | progettata | L | routine (medio) | MON-02a, RIS-12b, MON-17a, PRO-01b | GD02, GD06, OLTRE |

### Agricoltura e allevamento 2 – Le greggi

- **Release**: 4. **Voci fatte**: 0 su 1
- **Obiettivo**: Mandrie e greggi di qualcuno, che mangiano la terra intorno e si spostano con le stagioni.
- **Richiede**: Mappa, acqua e clima 2, Lavoro e siti produttivi 4
- **Interagisce con**: Territorio: i pascoli si contendono. Lavoro: gli animali hanno un proprietario.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-37 | Allevamento e pascoli: greggi e mandrie che appartengono a qualcuno, mangiano la terra intorno e si spostano con le stagioni. | 2, 5 | idea | L | routine (medio) | MON-02a, MON-17a, RIS-36a | CHAT |

## 5. Territorio e confini

### Territorio e confini MVP – Tuo finché lo usi

- **Release**: 3. **Voci fatte**: 0 su 1
- **Obiettivo**: Un'area è di chi la sfrutta, finché nessuno la contesta.
- **Richiede**: Lavoro e siti produttivi MVP
- **Interagisce con**: Altre tribù: si litiga per le stesse zone. Lavoro: sono le zone di raccolta a segnare l'uso.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | MON-14 | Territorio d'uso: un'area è di chi la sfrutta finché nessuno la contesta. | 4 | idea | M | confusione (medio) | RIS-12a | EP6, APP, SLI, GD07, GD08, MVP5 |

### Territorio e confini 2 – I confini nati dai patti

- **Release**: 5. **Voci fatte**: 0 su 1
- **Obiettivo**: Un accordo traccia un confine; attraversarlo non è subito guerra.
- **Richiede**: Diplomazia MVP
- **Interagisce con**: Diplomazia: senza trattati non ci sono confini.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | MON-15 | Confini da trattati: nascono dagli accordi e cambiano con essi; attraversarli non è automaticamente guerra. | 4 | idea | M | confusione (medio) | MON-14, GUE-11a | APP, SLI, GD08 |

### Territorio e confini 3 – Le province

- **Release**: dopo. **Voci fatte**: 0 su 3
- **Obiettivo**: Suddivisioni create da chi governa, con livelli di mappa per gestirle.
- **Richiede**: Governo e leggi MVP, Tecniche e progresso 4
- **Interagisce con**: Governo: le crea e le affida a qualcuno.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INT-07 | Livelli di mappa schematici (città, provincia, regione) per gestire risorse, eserciti, edifici e amministrazione locale. | 3, 4 | idea | L | confusione (medio) | MON-16 | APP |
| ⬜ | MON-16 | Suddivisioni interne create da chi governa (province, titoli), anche nate da sole, che possono sopravvivere a chi le ha create; le risorse di una provincia sono la somma delle sue aree. | 4 | progettata | M | routine (medio) | MON-14, SOC-21 | APP, SLI, EP10, GD07 |
| ⬜ | PRO-07b | Con la scrittura i confini interni si possono tracciare. | 3, 5 | progettata | S | — | PRO-07a | GD06 |

## 6. Lavoro e siti produttivi

### Lavoro e siti produttivi MVP – Le zone di raccolta

- **Release**: 1. **Voci fatte**: 2 su 4
- **Obiettivo**: Si sceglie un posto e quante persone mandarci, sulla mappa nuova.
- **Richiede**: Mappa, acqua e clima MVP, Insediamenti e città MVP, Motore e prove MVP
- **Interagisce con**: Risorse naturali: chi lavora consuma la zona. Popolazione: le braccia sono quelle.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ✅ | MON-07 | Raggio locale: l'area raggiungibile in un'ora e mezza di cammino dal bordo dell'insediamento, dove si lavora senza spedizioni. | 2 | fatta (Batch 6.6.7) | — | — | MON-06a | GD01, GD03, DEC |
| ✅ | RIS-03 | Raccolta locale del cibo vegetale con lavoratori assegnati alle celle del raggio locale; dalla Release 1 alle zone (RIS-12). | 2 | fatta | — | routine (medio) | MON-07 | GD03, GD05 |
| ⬜ | MON-01b | Si gioca sulla mappa nuova: le persone lasciano la vecchia griglia a esagoni e lavorano per zone (RIS-12a). | 4 | progettata | M | confusione (basso) | MON-01a, STR-03b, MON-06b | EP6, APP, SLI, CHAT |
| ⬜ | RIS-12a | Zone di raccolta: si sceglie un posto e quante persone mandarci. Le scelte economiche riguardano le zone, non le celle. | 2, 4 | idea | L | routine (medio) | MON-02a | CHAT, APP, SLI |

### Lavoro e siti produttivi 2 – Dividere le persone

- **Release**: 1. **Voci fatte**: 0 su 1
- **Obiettivo**: Un pannello decide quante persone vanno a ciascun lavoro.
- **Richiede**: niente altro
- **Interagisce con**: Attrezzi e Risorse naturali: chi fa attrezzi o taglia legna non raccoglie cibo.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INT-12 | Persone e lavori: un pannello per decidere quante persone vanno a ciascun lavoro (cibo, legna, pietra, attrezzi, caccia, pesca), con passi da 1 o da 5. Comprende l'assegnazione rapida dei lavoratori locali. | 2 | idea | S | routine (medio) | RIS-03, RIS-12a | BL10 |

### Lavoro e siti produttivi 3 – I siti produttivi

- **Release**: 4. **Voci fatte**: 0 su 1
- **Obiettivo**: Un campo, una miniera o una bottega sono luoghi precisi, con la loro area.
- **Richiede**: niente altro
- **Interagisce con**: Agricoltura, Attrezzi e Risorse naturali: è lì che si produce.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-12b | Siti produttivi: un campo, una miniera, un taglio di bosco, un villaggio, ciascuno con la sua area, che attingono dagli strati del territorio. | 2, 4 | idea | M | routine (medio) | RIS-12a | CHAT, APP, SLI |

### Lavoro e siti produttivi 4 – Proprietà e mestieri

- **Release**: 4. **Voci fatte**: 0 su 2
- **Obiettivo**: Ogni campo o bottega è di qualcuno, che ne difende gli interessi; le persone si specializzano.
- **Richiede**: Attrezzi, lavorazione e scorte 3, Potere tra le famiglie MVP
- **Interagisce con**: Potere tra le famiglie: chi possiede spinge per ciò che gli conviene.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-36a | Proprietà dei centri produttivi: ogni campo, miniera, bottega o officina è di una famiglia. Da ciò che possiede nascono i suoi interessi: sostiene ciò che lo fa guadagnare e contrasta ciò che lo danneggia. | 1, 2 | idea | M | impotenza (basso) | RIS-12b, SOC-02 | APP, SLI |
| ⬜ | SOC-16 | Specializzazione dei mestieri (raccoglitori, taglialegna, artigiani, contadini). | 2 | idea | M | — | RIS-13 | MVP3, GD06, OLTRE |

### Lavoro e siti produttivi 5 – Il lavoro che pesa

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Cambiare mestiere può scontentare chi lo ritiene indegno.
- **Richiede**: Popolazione 2
- **Interagisce con**: Ceti: il malcontento dipende da chi sei.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-14 | Frizione al cambio di mestiere: per esempio giovani uomini scontenti se mandati a raccogliere, perché lo ritengono disonorevole. | 1 | idea | M | — | SOC-13 | PAR3.4, GD05 |

## 7. Squadre in viaggio

### Squadre in viaggio MVP – Partire e tornare

- **Release**: 1. **Voci fatte**: 3 su 4
- **Obiettivo**: Le squadre partono con le provviste, lavorano lontano e riportano il cibo.
- **Richiede**: Lavoro e siti produttivi MVP
- **Interagisce con**: Risorse naturali: raggiungono la terra lontana. Popolazione: chi è fuori mangia le sue provviste.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ✅ | RIS-15a | Le squadre portano fisicamente al campo il cibo raccolto, con tempi di viaggio e capacità. | 2 | fatta | — | — | RIS-21a | EP2, APP, SLI, GD04 |
| ✅ | RIS-21a | Squadre in viaggio con provviste (spedizioni): partono solo se le provviste coprono andata e ritorno, consumano in viaggio, rientrano. Base per carovane ed eserciti. | 2, 3 | fatta | — | — | — | GD03, GD04, GD05 |
| ✅ | RIS-22a | Spedizioni automatiche di raccolta: scelgono da sole dove andare con un punteggio economico e passano da una tappa all'altra. | 2 | fatta | — | — | RIS-21a | GD04 |
| ⬜ | RIS-21b | Le squadre viaggiano sulla mappa nuova, avanti e indietro con la zona scelta. | 2, 3 | progettata | S | routine (medio) | RIS-21a, RIS-12a, MON-01b | GD03, GD04, GD05 |

### Squadre in viaggio 2 – Squadre per ogni materiale

- **Release**: 1. **Voci fatte**: 0 su 5
- **Obiettivo**: Si decide quanti mandarne e cosa riportano: cibo, legna o pietra.
- **Richiede**: Risorse naturali 2, Motore e prove MVP
- **Interagisce con**: Risorse naturali: legna e pietra arrivano al campo. Lavoro: ogni persona in viaggio manca altrove.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-23 | Riassegnare i lavoratori delle spedizioni (al gruppo o alla raccolta locale). | 2 | idea | S | routine (medio) | RIS-21a | BL2 |
| ⬜ | RIS-24 | Scegliere quanti lavoratori mandare in spedizione, anche con tasti rapidi. | 2 | idea | S | routine (medio) | RIS-21a | BL3 |
| ⬜ | RIS-30 | Provviste per i giorni di lavoro quando si raccolgono risorse non commestibili. | 2 | idea | S | — | RIS-21a, RIS-04 | PAR2.7 |
| ⬜ | RIS-31 | Inventari differenziati: le squadre trasportano risorse diverse (legna, pietra, carne, pesce), registrate separatamente. | 2 | progettata | S | — | RIS-21a | GD04, MVP2 |
| ⬜ | STR-02 | Protezione dei parametri non validi (per esempio un minimo per safetyMultiplier, B12 in STATO). | — | idea | S | — | STR-01 | BL13 |

### Squadre in viaggio 3 – Le squadre automatiche

- **Release**: 1. **Voci fatte**: 0 su 2
- **Obiettivo**: Scelgono da sole tra i posti già visti, entro una distanza massima.
- **Richiede**: Informazione MVP
- **Interagisce con**: Informazione: contano solo le ultime notizie. Migrazioni: ripartono da dove sta il campo.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-22b | Le spedizioni automatiche scelgono solo tra i posti già visti, secondo l'ultima notizia, ed entro una distanza massima dal campo (D2 in STATO). | 2 | progettata | S | gioco da solo (medio) | RIS-22a, INF-06 | GD04 |
| ⬜ | RIS-26 | Ripartenza delle spedizioni automatiche dall'ultimo posto valido, invece che dall'insediamento. | 2 | idea | S | — | RIS-22a | BL12 |

### Squadre in viaggio 4 – Il rischio

- **Release**: 2. **Voci fatte**: 0 su 1
- **Obiettivo**: Qualcuno può morire, secondo il lavoro: la caccia è più pericolosa.
- **Richiede**: Animali, caccia e pesca MVP
- **Interagisce con**: Popolazione e Famiglia: ogni morte pesa.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-32 | Rischio e morti nelle spedizioni secondo il tipo di lavoro (la caccia è più pericolosa). | 2 | idea | S | casualità (medio) | RIS-05 | MVP2 |

### Squadre in viaggio 5 – Più comandi

- **Release**: dopo. **Voci fatte**: 0 su 3
- **Obiettivo**: Provviste regolabili, partenze dirette, riposo che si vede.
- **Richiede**: niente altro
- **Interagisce con**: Schermo: meno passaggi per dare un ordine.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INT-11 | Conto alla rovescia del riposo delle spedizioni. | 2 | idea | S | — | RIS-21a | BL4 |
| ⬜ | RIS-25 | Creare una spedizione automatica direttamente dall'insediamento, senza assegnare prima un'area. | 2 | idea | S | — | RIS-22a | BL8 |
| ⬜ | RIS-27 | Provviste regolabili per le spedizioni (moltiplicatore). | 2 | idea | S | routine (basso) | RIS-21a | PAR2.1 |

### Squadre in viaggio 6 – Il carattere delle squadre

- **Release**: dopo. **Voci fatte**: 0 su 2
- **Obiettivo**: Contano chi le compone, la stanchezza e l'umore.
- **Richiede**: Popolazione 2
- **Interagisce con**: Popolazione: età e sesso cambiano la resa.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-28 | Consumo, velocità ed efficacia delle squadre secondo chi le compone (uomini, donne, età). | 2 | idea | M | — | RIS-21a, SOC-13 | PAR2.2 |
| ⬜ | RIS-29 | Stanchezza e felicità delle squadre, che restano anche quando la squadra si scioglie. | 2 | idea | M | routine (medio) | RIS-21a | PAR2.3 |

## 8. Attrezzi, lavorazione e scorte

### Attrezzi, lavorazione e scorte MVP – Gli attrezzi

- **Release**: 1. **Voci fatte**: 0 su 1
- **Obiettivo**: Attrezzi e ceste, prima di legno poi di pietra: chi li fa non raccoglie cibo.
- **Richiede**: Risorse naturali 2
- **Interagisce con**: Lavoro e Squadre: si produce e si porta di più.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-14a | Attrezzi da raccolta e ceste per portare più cibo e materiali, prima di legno, poi di pietra. Il costo sono le persone: chi fa attrezzi o ne raccoglie i materiali non raccoglie cibo. Legno prima della pietra: plausibile ma non dimostrabile, perché il legno marcisce (verificato il 23/12/2026). | 2, 5 | progettata | M | — | RIS-04, RIS-02a | MVP3, GD06, APP |

### Attrezzi, lavorazione e scorte 2 – Le armi

- **Release**: 1. **Voci fatte**: 0 su 1
- **Obiettivo**: Armi semplici fino all'arco, e attrezzi da pesca.
- **Richiede**: niente altro
- **Interagisce con**: Animali: caccia e pesca rendono di più.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-14b | Armi semplici per la caccia, che si evolvono fino all'arco, e attrezzi da pesca: migliorano efficienza, capacità e rischio. | 2, 5 | progettata | M | — | RIS-14a | MVP3, GD06, APP |

### Attrezzi, lavorazione e scorte 3 – Lavorare e conservare

- **Release**: 4. **Voci fatte**: 0 su 2
- **Obiettivo**: Le materie prime diventano beni; le scorte stanno in magazzini e si deteriorano.
- **Richiede**: Risorse naturali 2, Lavoro e siti produttivi 3, Insediamenti e città 2, Tecniche e progresso 2
- **Interagisce con**: Lavoro: servono mestieri. Insediamenti: servono edifici. Commercio: ci sono beni da scambiare.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-13 | Lavorazione e catene produttive: le materie prime diventano beni (per esempio legna → assi e strumenti) se ci sono tecnica, strutture e persone. | 2, 5 | progettata | L | routine (alto) | RIS-12b, RIS-04, PRO-01b, MON-11a | APP, SLI, EP2, MVP3, GD06 |
| ⬜ | RIS-20 | Scorte, magazzini e deterioramento dei beni. | 2 | idea | M | routine (medio) | RIS-13, MON-11a | EP2, MVP5, OLTRE, GD05 |

### Attrezzi, lavorazione e scorte 4 – L'industria

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Fabbriche e catene complesse.
- **Richiede**: Ceti e gruppi sociali MVP, Tecniche e progresso 6
- **Interagisce con**: Ceti: nasce il proletariato.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-34 | Industria: catene produttive complesse, fabbriche, proletariato. | 2 | idea | XL | routine (alto) | RIS-13, PRO-08, SOC-07b | GD06 |

## 9. Trasporti e strade

### Trasporti e strade MVP – Le merci viaggiano

- **Release**: 5. **Voci fatte**: 0 su 1
- **Obiettivo**: Ciò che si compra o si produce va portato, con tempi, mezzi e capacità.
- **Richiede**: Lavoro e siti produttivi 3, Squadre in viaggio MVP
- **Interagisce con**: Commercio: la distanza costa. Squadre: chi trasporta parte con le provviste.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-15b | Trasporto fisico delle merci: ciò che si raccoglie, si produce o si compra va portato, con tempi di viaggio, mezzi e capacità. | 2 | progettata | M | routine (alto) | RIS-15a, RIS-12b | EP2, APP, SLI, GD04 |

### Trasporti e strade 2 – Strade e barche

- **Release**: 5. **Voci fatte**: 0 su 2
- **Obiettivo**: Le comunità costruiscono strade, e si viaggia anche sull'acqua: i viaggi si accorciano.
- **Richiede**: Mappa, acqua e clima MVP, Attrezzi, lavorazione e scorte 3
- **Interagisce con**: Commercio, Tecniche e Informazione: merci, idee e notizie vanno più veloci.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | MON-13 | Strade costruite da governi e comunità: accorciano i viaggi di persone, merci e notizie, e guidano commercio e diffusione delle idee. | 2, 4, 5 | idea | M | — | MON-02a, RIS-15b | APP, SLI, GD02, GD06 |
| ⬜ | RIS-39 | Barche: persone e merci si spostano lungo i fiumi e sul mare. | 2, 4 | idea | M | — | RIS-15b, RIS-13 | CHAT |

## 10. Commercio

### Commercio MVP – Baratto e doni

- **Release**: 5. **Voci fatte**: 0 su 2
- **Obiettivo**: Merce contro merce, o doni che creano un obbligo; la famiglia ci guadagna.
- **Richiede**: Trasporti e strade MVP, Famiglia e dinastia MVP, Relazioni e dialoghi MVP, Altre tribù e popoli MVP
- **Interagisce con**: Altre tribù e Relazioni: un dono è anche una promessa.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-17 | Commercio della famiglia: comprare, vendere e trasportare merci per guadagnare. | 1, 2 | idea | M | routine (alto) | RIS-38, SOC-01, RIS-15b | CHAT, APP |
| ⬜ | RIS-38 | Baratto e doni: scambi senza moneta tra famiglie e tribù, merce contro merce oppure doni che creano un obbligo. | 1, 2 | idea | M | routine (medio) | GUE-01, INF-09 | CHAT |

### Commercio 2 – Mercati e moneta

- **Release**: dopo. **Voci fatte**: 0 su 2
- **Obiettivo**: Prezzi che seguono domanda e offerta, denaro e prestiti.
- **Richiede**: Trasporti e strade MVP, Informazione 3
- **Interagisce con**: Informazione: i prezzi lontani si conoscono dalle notizie.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-16 | Mercati e prezzi: ogni città ha un mercato con prezzi che seguono domanda e offerta; i prezzi delle altre città si conoscono solo dalle notizie. | 2, 3 | idea | L | casualità (medio) | RIS-15b, INF-02 | CHAT, APP, EP2 |
| ⬜ | RIS-18 | Denaro e credito: la moneta come misura degli scambi, prestiti tra famiglie. | 1, 2 | idea | M | — | RIS-16 | GD06, CHAT |

### Commercio 3 – Le rotte

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Percorsi stabili che dipendono da città, clima e sicurezza.
- **Richiede**: Trasporti e strade 2
- **Interagisce con**: Malattie, Migrazioni e Tecniche: viaggiano sulle rotte.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-19 | Rotte commerciali: dipendono da città, clima, infrastrutture e stabilità; favoriscono le migrazioni e portano malattie e idee. | 2, 5, 6 | idea | L | routine (medio) | RIS-15b, RIS-16, MON-13 | APP, SLI, GD06, GD10 |

### Commercio 4 – L'economia globale

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Mercati finanziari mondiali.
- **Richiede**: niente altro
- **Interagisce con**: Crisi: un crollo si propaga.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-35 | Economia globale e mercati finanziari. | 2 | idea | XL | — | RIS-16 | GD06 |

## 11. Popolazione

### Popolazione MVP – Mangiare, crescere, morire

- **Release**: 1. **Voci fatte**: 2 su 3
- **Obiettivo**: Consumo, fame, crescita legata alle scorte, estinzione.
- **Richiede**: Risorse naturali MVP, Lavoro e siti produttivi MVP
- **Interagisce con**: Risorse naturali: la tribù cresce oltre ciò che la terra regge.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ✅ | SOC-07a | Un solo gruppo di popolazione: i raccoglitori. | 1, 6 | fatta | — | — | — | EP5, APP, SLI, GD05 |
| ✅ | SOC-12a | Demografia minima: consumo di cibo, fame con morti, crescita legata alla scorta, estinzione e fine della partita. | 2, 6 | fatta (Batch 8) | — | — | RIS-01a | GD03, GD05 |
| ⬜ | SOC-12b | La tribù cresce oltre ciò che la terra regge: bilanciamento di crescita, consumo e recupero della terra (D3 e D4 in STATO). | 2, 6 | progettata | M | — | SOC-12a, RIS-01b, RIS-12a | GD03, GD05 |

### Popolazione 2 – Età e generazioni

- **Release**: 2. **Voci fatte**: 0 su 1
- **Obiettivo**: Gravidanze, età e sesso per categorie, vecchiaia e morte naturale.
- **Richiede**: niente altro
- **Interagisce con**: Famiglia: servono eredi. Lavoro: non tutti hanno le stesse braccia.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-13 | Demografia completa: gestazione, età e sesso per categorie aggregate, tassi variabili con l'abbondanza, morti naturali. | 6 | progettata | M | — | SOC-12a | BL1, GD05 |

### Popolazione 3 – Benessere e sviluppo

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Quanto si vive bene cambia da sé, con cause difficili da misurare.
- **Richiede**: Ceti e gruppi sociali MVP
- **Interagisce con**: Commercio, Governo e Malattie: lo alzano o lo abbassano.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | STO-03b | Benessere e sviluppo con regole proprie: si influenzano ma non si comandano, con effetti difficili da misurare. | 6 | progettata | L | gioco da solo (medio) | SOC-07b | APP, SLI, GD10, CHAT |

## 12. Migrazioni

### Migrazioni MVP – Il campo si sposta

- **Release**: 1. **Voci fatte**: 0 su 1
- **Obiettivo**: La tribù smonta il campo e va altrove quando la terra non basta.
- **Richiede**: Risorse naturali MVP, Insediamenti e città MVP, Informazione MVP
- **Interagisce con**: Risorse naturali: la terra esaurita spinge a partire. Informazione: si sceglie tra i posti che si conoscono.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | MON-08 | Insediamento mobile: l'accampamento si sposta (nomadismo, migrazione quando il territorio si esaurisce) e le spedizioni aggiornano il punto di ritorno. | 2, 4, 6 | idea | M | — | MON-06b, INF-06, RIS-01b | PAR2.4, PAR2.6, GD04, APP |

### Migrazioni 2 – Chi ha fame parte

- **Release**: 3. **Voci fatte**: 0 su 1
- **Obiettivo**: Gruppi interi si spostano da soli quando manca il cibo.
- **Richiede**: Altre tribù e popoli MVP
- **Interagisce con**: Altre tribù e Territorio: arrivano sulla terra di qualcuno.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | STO-04 | Espansione spontanea della popolazione quando manca il cibo. | 6 | idea | M | — | GUE-01 | APP |

### Migrazioni 3 – Le grandi migrazioni

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Movimenti con regole proprie, che si influenzano ma non si comandano.
- **Richiede**: Mappa, acqua e clima 2, Ceti e gruppi sociali MVP
- **Interagisce con**: Mappa: il clima le spinge. Ceti: cambiano chi abita un posto.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | STO-03a | Grandi migrazioni con regole proprie: si influenzano ma non si comandano, con effetti difficili da misurare. | 6 | progettata | L | gioco da solo (medio) | SOC-07b, MON-17a | APP, SLI, GD10, CHAT |

## 13. Insediamenti e città

### Insediamenti e città MVP – Il campo che cresce

- **Release**: 1. **Voci fatte**: 1 su 2
- **Obiettivo**: L'area occupata si allarga con la popolazione.
- **Richiede**: Mappa, acqua e clima MVP, Motore e prove MVP
- **Interagisce con**: Risorse naturali: ciò che è coperto non si raccoglie.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ✅ | MON-06a | Insediamento con un'area che cresce con la popolazione e copre le celle vicine (urbanizzazione). | 2, 4 | fatta | — | — | — | GD01, GD02, GD11 |
| ⬜ | MON-06b | Il campo e la sua area stanno sulla mappa nuova. | 2, 4 | progettata | S | — | MON-06a, MON-01a, STR-03b | GD01, GD02, GD11 |

### Insediamenti e città 2 – Il villaggio

- **Release**: 4. **Voci fatte**: 0 su 3
- **Obiettivo**: Si fonda dove si vuole e si costruiscono edifici con una funzione.
- **Richiede**: Risorse naturali 2
- **Interagisce con**: Agricoltura: ci si ferma per coltivare. Attrezzi: servono magazzini e botteghe.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INT-16 | Area occupata in km² nel pannello dell'insediamento. | 4 | progettata | S | — | MON-06a | STATO, GD01 |
| ⬜ | MON-09 | Fondare insediamenti e città dove si vuole. | 4 | idea | M | confusione (basso) | MON-06a | APP, SLI |
| ⬜ | MON-11a | Edifici: occupano spazio e danno funzioni (abitazioni, magazzini, produzione). | 2 | progettata | L | routine (medio) | MON-06a, RIS-04, RIS-02a | GD11, GD06, OLTRE |

### Insediamenti e città 3 – La città

- **Release**: dopo. **Voci fatte**: 0 su 3
- **Obiettivo**: Cresce plasmata da terreno e strade, con una mappa locale propria.
- **Richiede**: Mappa, acqua e clima MVP, Trasporti e strade 2, Motore e prove 4
- **Interagisce con**: Trasporti: le strade ne guidano la forma. Ceti: i gruppi si concentrano lì.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | MON-10 | Crescita della città plasmata da terreno, strade, risorse, ostacoli e dalla direzione scelta dal giocatore; ciò che la città raggiunge viene inglobato, non distrutto. | 4, 6 | progettata | L | — | MON-06a, MON-02a, MON-13 | GD11 |
| ⬜ | MON-11b | Edifici civici e infrastrutture, più piani e densità: la città cresce anche in altezza. | 2 | progettata | M | routine (medio) | MON-11a | GD11, GD06, OLTRE |
| ⬜ | MON-12 | Città a due livelli: statistiche aggregate sulla mappa del mondo, mappa locale dettagliata generata quando si apre una città. | 4 | progettata | XL | — | MON-11a, MON-04 | GD11 |

## 14. Ceti e gruppi sociali

### Ceti e gruppi sociali MVP – I gruppi

- **Release**: 7. **Voci fatte**: 0 su 1
- **Obiettivo**: La popolazione si divide in ceti, culture e mestieri, in proporzioni diverse in ogni città.
- **Richiede**: Popolazione MVP
- **Interagisce con**: Potere tra le famiglie: ogni famiglia ha chi la sostiene.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-07b | Popolazione per gruppi (pop): ceti, culture, religioni, etnie e mestieri, in proporzioni diverse in ogni città secondo ambiente e storia. | 1, 6 | progettata | L | routine (medio) | SOC-07a | EP5, APP, SLI, GD05 |

### Ceti e gruppi sociali 2 – Identità e mentalità

- **Release**: dopo. **Voci fatte**: 0 su 2
- **Obiettivo**: Quanto ci si sente parte di un gruppo, e come questo guida le scelte.
- **Richiede**: Personaggi MVP
- **Interagisce con**: Cultura e Personaggi: le idee formano le mentalità.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-08 | Identità in percentuale: quanto ci si sente parte di un ceto, di una cultura o di una religione (per esempio un romano di cultura siriana); un gruppo ha la media dei suoi membri, che tendono verso quella media. | 1, 6 | idea | L | confusione (medio) | SOC-07b | APP, SLI |
| ⬜ | SOC-09 | Mentalità: nascono da ambiente, ceto, idee politiche, etnia, filosofia, cultura e religione, e guidano comportamenti e scelte dei personaggi, anche verso di te. | 1, 5 | idea | L | — | SOC-03, SOC-07b | APP, SLI |

### Ceti e gruppi sociali 3 – Interessi e fedeltà

- **Release**: dopo. **Voci fatte**: 0 su 5
- **Obiettivo**: Associazioni, fazioni e gruppi misti che appoggiano o contrastano le decisioni; si possono sondare gli umori.
- **Richiede**: niente altro
- **Interagisce con**: Governo e Guerra: nessuna decisione piace a tutti.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-16 | Sondare gli umori: consultando i rappresentanti si intuisce quali gruppi sono a favore o contro una decisione. | 1, 3 | idea | M | — | SOC-10 | APP |
| ⬜ | SOC-10 | Gruppi d'interesse e associazioni (mestieri, cultura, interessi), con rappresentanti, intellettuali, politici e militari che ne sostengono le istanze. | 1 | idea | L | — | SOC-07b | APP, SLI |
| ⬜ | SOC-11 | Sostegno alle decisioni per ceto: guerre e alleanze piacciono o no ai gruppi secondo cultura, religione e interessi; perdite, vittorie, obiettivi raggiunti e propaganda spostano il favore. | 1, 6 | idea | M | — | SOC-07b, SOC-10 | APP, SLI |
| ⬜ | SOC-15 | Gruppi misti: squadre e comunità con persone di etnie o religioni diverse, con conflitti o collaborazioni interne. | 1 | idea | M | — | SOC-07b | PAR3.3, GD04 |
| ⬜ | SOC-27 | Fedeltà e fazioni: i gruppi possono essere fedeli a te o ad altre fazioni. | 1 | progettata | M | — | SOC-07b | EP5, GD05, GD07 |

## 15. Malattie

### Malattie MVP – Le epidemie

- **Release**: dopo. **Voci fatte**: 0 su 2
- **Obiettivo**: Colpiscono dove l'igiene è scarsa e viaggiano con le persone.
- **Richiede**: Mappa, acqua e clima 4, Commercio 3
- **Interagisce con**: Commercio: seguono le rotte. Popolazione: morti e fughe.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INT-20b | Indicatori di clima e malattie sulla mappa. | 6 | progettata | S | — | STO-05, MON-17b | GD10 |
| ⬜ | STO-05 | Malattie ed epidemie: viaggiano lungo le rotte e colpiscono dove l'igiene è scarsa. | 6 | progettata | L | casualità (alto) | RIS-19 | GD06, GD10 |

## 16. Famiglia e dinastia

### Famiglia e dinastia MVP – La tua famiglia

- **Release**: 2. **Voci fatte**: 0 su 1
- **Obiettivo**: Beni e interessi propri, separati da quelli della tribù.
- **Richiede**: niente
- **Interagisce con**: Potere: la tua è una famiglia tra altre.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-01 | Famiglia del giocatore: dinastia con possedimenti, attività, denaro e interessi propri, separati da quelli dello Stato. All'inizio la tribù è solo la tua famiglia; dalla Release 2 diventa una famiglia tra altre. | 1 | idea | L | impotenza (medio) | — | EP1, APP, SLI, GD07, CHAT |

### Famiglia e dinastia 2 – L'erede

- **Release**: 2. **Voci fatte**: 0 su 1
- **Obiettivo**: Alla morte si continua con l'erede, che si può educare.
- **Richiede**: Popolazione 2, Personaggi MVP
- **Interagisce con**: Popolazione: vecchiaia e nascite. Personaggi: l'educazione cambia le capacità.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-17 | Eredi, educazione e successione: l'educazione del primogenito ha opzioni limitate da sesso e contesto; alla morte si continua con il primogenito o con il parente più vicino. | 1 | idea | L | — | SOC-03, SOC-01, SOC-13 | APP, SLI |

### Famiglia e dinastia 3 – I matrimoni

- **Release**: 3. **Voci fatte**: 0 su 1
- **Obiettivo**: Legami che creano alleanze.
- **Richiede**: Potere tra le famiglie MVP
- **Interagisce con**: Diplomazia: un matrimonio avvicina due gruppi.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-18 | Matrimoni e alleanze tra famiglie. | 1 | idea | M | — | SOC-02, SOC-17 | CHAT |

## 17. Personaggi

### Personaggi MVP – Persone con un nome

- **Release**: 2. **Voci fatte**: 0 su 3
- **Obiettivo**: Capacità, lealtà, 3 o 4 abilità; il tuo personaggio sta in un posto preciso.
- **Richiede**: Famiglia e dinastia MVP
- **Interagisce con**: Deleghe: conta chi scegli. Informazione: vedi solo dove sei.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-01 | Presenza del personaggio: agisce direttamente e vede solo dove si trova; per incontrare qualcuno deve viaggiare o farlo venire. | 3 | idea | M | impotenza (medio) | — | APP, SLI, CHAT |
| ⬜ | SOC-03 | Personaggi: membri delle famiglie e figure pubbliche, con attributi, capacità, lealtà e relazioni. | 1, 3 | idea | L | — | SOC-01 | APP, SLI |
| ⬜ | SOC-30a | Abilità: 3 o 4 per personaggio, legate ad azioni che esistono già. Crescono con la pratica, più in fretta se è portato. | 1, 3 | idea | M | confusione (medio) | SOC-03 | APP, SLI, CHAT |

### Personaggi 2 – Carattere ed energie

- **Release**: dopo. **Voci fatte**: 0 su 3
- **Obiettivo**: Tratti opposti dicono cosa vuole; l'energia si divide tra le attività.
- **Richiede**: niente altro
- **Interagisce con**: Relazioni: il carattere decide con chi si va d'accordo.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-04 | Attributi su scale opposte (spirituale-materialista, clericale-anticlericale, avaro-generoso) che orientano scelte e voglia di fare: dicono cosa vuole un personaggio, mentre le attitudini (SOC-30) dicono cosa sa fare. | 1 | idea | M | — | SOC-03 | APP, SLI |
| ⬜ | SOC-20 | Tempo ed energie del personaggio: ha un tot di energia, che il giocatore distribuisce tra più attività insieme (studiare, curare i rapporti, seguire gli affari). Le porta avanti da solo ogni giorno, finché non si cambia l'equilibrio. Sonno, cibo e voglia decidono quanta energia ha e quanto bene fa le cose; ci si ferma per eventi, incontri e giorni di festa. | 1, 3 | idea | L | routine (medio) | SOC-03 | APP, SLI |
| ⬜ | SOC-30b | Attitudini complete: i personaggi importanti nascono con punti in 7 tipi di intelligenza (quelli di Gardner: linguistica, logico-matematica, musicale, corporea, spaziale, interpersonale, intrapersonale). Ogni intelligenza raggruppa varie abilità pratiche, che si allenano con scuola, studio e pratica. | 1, 3 | idea | L | confusione (medio) | SOC-30a | APP, SLI, CHAT |

### Personaggi 3 – La fama

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: I personaggi illustri lasciano un'eredità che si diffonde.
- **Richiede**: Tecniche e progresso 3
- **Interagisce con**: Cultura e Tecniche: la fama viaggia come le idee.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-29 | Fama dei personaggi illustri e loro eredità, che si diffondono come le idee. | 1, 6 | idea | M | — | SOC-03, PRO-03a | APP |

## 18. Relazioni e dialoghi

### Relazioni e dialoghi MVP – Parlare con qualcuno

- **Release**: 2. **Voci fatte**: 0 su 1
- **Obiettivo**: Informarsi, dare incarichi, trattare, curare un rapporto.
- **Richiede**: Personaggi MVP
- **Interagisce con**: Personaggi: cambia la lealtà. Informazione: è una fonte di notizie.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-09 | Interazioni con i personaggi: informarsi, condividere notizie, dare e ricevere incarichi, trattare, passare tempo insieme per migliorare il rapporto. | 1, 3 | idea | L | routine (medio) | SOC-03 | APP, SLI |

### Relazioni e dialoghi 2 – Promesse e fiducia

- **Release**: 5. **Voci fatte**: 0 su 1
- **Obiettivo**: Un impegno preso resta registrato; romperlo costa, anche con chi lo viene a sapere.
- **Richiede**: Personaggi MVP
- **Interagisce con**: Commercio e Diplomazia: scambi e patti si reggono sulla fiducia.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-31a | Promesse e fiducia: un impegno preso resta registrato; mantenerlo aumenta la fiducia, romperlo la riduce, anche presso chi lo viene a sapere. Vale tra famiglie (per esempio un voto in consiglio in cambio di un prestito) e tra tribù. | 1, 3 | idea | M | casualità (basso) | SOC-03, INF-09 | APP, CHAT |

### Relazioni e dialoghi 3 – Dialoghi a scelte

- **Release**: dopo. **Voci fatte**: 0 su 2
- **Obiettivo**: Atteggiamenti, poco tempo per rispondere, volti da leggere.
- **Richiede**: niente altro
- **Interagisce con**: Personaggi: le abilità aiutano a capire chi hai davanti.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-10 | Dialoghi a scelte di atteggiamento, alla Suzerain, con un tempo per rispondere che dipende dalla tua autorità. | 3 | idea | M | — | INF-09 | APP, SLI |
| ⬜ | INF-11 | Leggere le reazioni: l'effetto di una risposta non è scritto, si capisce dal volto dell'interlocutore, in modo più chiaro se il personaggio sa leggere le persone. | 3 | idea | L | casualità (medio) | INF-10 | APP |

### Relazioni e dialoghi 4 – Dialoghi con l'IA

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Conversazioni generate, con voci ed espressioni.
- **Richiede**: niente altro
- **Interagisce con**: Relazioni: stesse regole, altra forma.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-12 | Dialoghi generati con l'intelligenza artificiale, con voci ed espressioni del volto. | 3 | idea | XL | — | INF-09 | SLI |

## 19. Potere tra le famiglie

### Potere tra le famiglie MVP – Chi guida la tribù

- **Release**: 2. **Voci fatte**: 0 su 3
- **Obiettivo**: Altre famiglie con interessi propri; chi mangia prima quando il cibo manca; si può perdere la guida e continuare.
- **Richiede**: Popolazione MVP, Famiglia e dinastia MVP
- **Interagisce con**: Popolazione: la fame toglie consenso. Famiglia: i suoi interessi restano.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-02 | Altre famiglie con possedimenti e interessi propri: competono per risorse e influenza e si oppongono alle decisioni che le danneggiano. | 1 | progettata | L | gioco da solo (medio) | SOC-01 | EP1, GD06, GD07, CHAT |
| ⬜ | SOC-05 | Potere variabile: la famiglia può essere al governo, all'opposizione o ai margini; se perde il potere, la partita continua dai suoi interessi. | 1 | progettata | L | impotenza (alto) | SOC-02 | EP1, EP8, GD07, APP |
| ⬜ | SOC-33 | Razioni tra famiglie: quando il cibo manca il capo decide chi mangia prima; chi resta a digiuno gli toglie la guida o se ne va. | 1, 2 | idea | S | impotenza (medio) | SOC-02, SOC-12a | APP, CHAT |

### Potere tra le famiglie 2 – Il consiglio

- **Release**: 7. **Voci fatte**: 0 su 1
- **Obiettivo**: Le decisioni comuni si votano, pesando l'influenza.
- **Richiede**: niente altro
- **Interagisce con**: Diplomazia: guerre e patti passano dal voto.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-06 | Consiglio delle famiglie: le decisioni comuni (dazi, guerre, leggi) si votano pesando l'influenza di ciascuna famiglia. È la versione più semplice dello Stato quando non si governa. | 1 | idea | M | impotenza (medio) | SOC-02 | CHAT, GD08 |

### Potere tra le famiglie 3 – Gli intrighi

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Sabotare i rivali interni.
- **Richiede**: niente altro
- **Interagisce con**: Informazione: si agisce di nascosto e si può essere scoperti.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-19 | Intrighi: sabotare rivali politici della propria fazione o del proprio regno. | 1 | idea | M | — | SOC-02 | APP, SLI |

## 20. Governo e leggi

### Governo e leggi MVP – Organi e leggi

- **Release**: dopo. **Voci fatte**: 0 su 2
- **Obiettivo**: Chi è rappresentato, con quali poteri; leggi e tasse.
- **Richiede**: Ceti e gruppi sociali MVP, Potere tra le famiglie 2
- **Interagisce con**: Ceti: i gruppi vogliono contare. Potere: nasce dal consiglio.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-21 | Governo personalizzabile: chi è rappresentato, con quali organi e quali poteri; si può governare da soli, ma i gruppi vogliono rappresentanza. | 1 | progettata | L | — | SOC-06, SOC-07b | APP, EP8, GD07 |
| ⬜ | SOC-23 | Leggi, tasse e politiche personalizzabili. | 1, 2 | progettata | L | routine (medio) | SOC-21 | APP, GD07 |

### Governo e leggi 2 – Forme di governo e istituzioni

- **Release**: dopo. **Voci fatte**: 0 su 4
- **Obiettivo**: Si sbloccano con la società; contano la presenza e la stima di chi governa.
- **Richiede**: Lavoro e siti produttivi 4, Personaggi MVP
- **Interagisce con**: Tecniche e Cultura: decidono cosa è possibile.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-19 | Presenza di re e governatori: se sono amati e presenti rafforzano, se mancano indeboliscono. | 1, 3 | idea | M | — | INF-01 | APP, SLI |
| ⬜ | RIS-36b | Possono possedere centri produttivi anche associazioni, istituzioni e Stato. | 1, 2 | idea | S | impotenza (basso) | RIS-36a, SOC-24 | APP, SLI |
| ⬜ | SOC-22 | Forme di governo che si sbloccano con l'evoluzione della società; in quelle accentrate si danno ordini, in quelle partecipate incentivi. | 1, 5 | progettata | L | impotenza (medio) | SOC-21 | SLI, GD06, GD07 |
| ⬜ | SOC-24 | Istituzioni (di governo, militari, religiose, associazioni) create quando servono e quando cultura e tecnologia lo permettono; nelle città generano attività collegate. | 1, 2 | idea | L | — | SOC-21 | APP, SLI |

### Governo e leggi 3 – Autonomia e libertà economica

- **Release**: dopo. **Voci fatte**: 0 su 2
- **Obiettivo**: Istituzioni e imprese decidono e guadagnano per conto loro.
- **Richiede**: Deleghe e incarichi 2
- **Interagisce con**: Deleghe: conta chi le guida. Commercio: economia più o meno libera.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | RIS-33 | Libertà economica: economia più o meno libera, risorse della popolazione gestite in modi diversi. | 1, 2 | idea | L | gioco da solo (medio) | SOC-21 | APP |
| ⬜ | SOC-25 | Autonomia locale: istituzioni, famiglie e imprese trattengono i profitti e decidono secondo la capacità di chi le guida; gli amministratori del posto tendono a essere più capaci, quelli venuti da fuori più corruttibili, secondo la personalità. | 1, 3 | idea | L | gioco da solo (medio) | SOC-24, INF-08b | APP |

## 21. Informazione

### Informazione MVP – Ciò che vedi e ciò che stimi

- **Release**: 1. **Voci fatte**: 0 su 5
- **Obiettivo**: Zone viste, ricordate e ignote; scorte e previsioni come intervalli.
- **Richiede**: Risorse naturali MVP, Lavoro e siti produttivi MVP
- **Interagisce con**: Migrazioni e Squadre: si decide senza numeri certi.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-04a | Dati come range: scorte, popolazione e produzione mostrati come intervalli più o meno stretti, con colori e icone, non con testi, che dicono quanto sono recenti e precisi. Le scorte del proprio campo si contano e restano esatte. | 3 | progettata | M | casualità (medio) | — | APP, SLI, GD09, MVP4, CHAT |
| ⬜ | INF-06 | Raggio visivo: dove hai persone vedi, il resto è buio o sfocato. Le zone si distinguono in viste, ricordate (con l'ultima notizia e un colore che dice quanto è recente) e ignote. | 3 | progettata | M | confusione (medio) | MON-01b | GD09, MVP4 |
| ⬜ | INF-14a | Stime incerte: quanti giorni dureranno le scorte, quante persone può reggere la terra intorno, giorni al deficit. Si possono intuire ma non sapere con precisione, quindi compaiono come intervalli; i valori esatti stanno nel debug. | 3, 5 | idea | M | — | INF-04a, INT-15a | PAR3.9, GD09, APP |
| ⬜ | INT-13 | Riga "Needed for balance" nel riepilogo dell'insediamento: quanto produrre per tornare in pari. Dalla Release 1 solo nel debug. | 2 | idea | S | — | RIS-03 | BL11 |
| ⬜ | INT-15b | I valori esatti restano nel debug: il giocatore vede stime (INF-14a). | 2, 3 | progettata | S | — | INT-15a, INF-14a | GD03, GD09 |

### Informazione 2 – Chi te lo dice

- **Release**: 2. **Voci fatte**: 0 su 4
- **Obiettivo**: La precisione dipende dalle persone, che possono sbagliare o mentire.
- **Richiede**: Potere tra le famiglie MVP, Deleghe e incarichi MVP
- **Interagisce con**: Deleghe e Personaggi: contano capacità e lealtà.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-04b | Fiducia nella fonte: un'icona dice quanto ti fidi di chi porta il dato, non se il dato è vero. | 3 | progettata | S | casualità (medio) | INF-04a, INF-08a | APP, SLI, GD09, MVP4, CHAT |
| ⬜ | INF-05a | La precisione dei dati dipende dalla competenza delle persone a cui deleghi; si può investire per migliorarla (esploratori, persone fidate). | 3, 5 | idea | M | — | INF-04a, INF-08a | APP, CHAT |
| ⬜ | INF-07 | Report imprecisi o falsi: la qualità di una notizia dipende dalle abilità e dalla lealtà di chi la porta. Chi è poco capace può sbagliare, chi è poco leale tace o mente secondo i propri interessi. La bugia si scopre confrontando più fonti o conoscendo gli interessi di chi parla. | 1, 3 | progettata | M | casualità (alto) | INF-08a, SOC-02 | APP, SLI, GD07, GD09, CHAT |
| ⬜ | INF-14b | Le persone capaci restringono le stime: la prima è lo sciamano (SOC-32). | 3, 5 | idea | S | — | INF-14a, SOC-32 | PAR3.9, GD09, APP |

### Informazione 3 – Le notizie viaggiano

- **Release**: 3. **Voci fatte**: 0 su 2
- **Obiettivo**: Messaggeri, ritardi, posizioni certe o stimate.
- **Richiede**: Personaggi MVP
- **Interagisce con**: Altre tribù e Guerra: sai dov'erano, non dove sono.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-02 | Messaggeri e notizie in ritardo: ordini e notizie viaggiano con chi li porta; il ritardo dipende dalla distanza. | 3 | idea | L | casualità (alto) | INF-01 | APP, SLI, EP4, GD09, MVP4 |
| ⬜ | INF-03 | Unità in tre stati di conoscenza: icone diverse per vista diretta, ultima posizione nota e posizione stimata. | 3 | progettata | M | casualità (medio) | INF-01, INF-02 | GD01, GD09, MVP4, CHAT |

### Informazione 4 – Archivi e censimenti

- **Release**: dopo. **Voci fatte**: 0 su 2
- **Obiettivo**: La tecnologia rende i dati più precisi; un pannello raccoglie i report.
- **Richiede**: Tecniche e progresso 4
- **Interagisce con**: Tecniche: serve la scrittura.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-05b | Dati e stime più precisi con la tecnologia, per esempio con i censimenti. | 3, 5 | idea | S | — | INF-05a, PRO-07a | APP, CHAT |
| ⬜ | INT-18 | Pannello per gestire i report. | 3 | progettata | M | routine (medio) | INF-02 | GD09 |

### Informazione 5 – Il mondo immaginato

- **Release**: dopo. **Voci fatte**: 0 su 2
- **Obiettivo**: Le terre mai viste sono disegnate come le si credeva; si sceglie quanto è difficile sapere.
- **Richiede**: Mappa, acqua e clima MVP
- **Interagisce con**: Mappa: esplorando si corregge.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-13 | Mappa percepita: le terre mai viste sono disegnate come le si immaginava all'epoca; esplorando si scoprono le differenze e la mappa si corregge. | 3 | idea | L | confusione (medio) | MON-01a, INF-06 | APP, SLI |
| ⬜ | INF-18 | Livelli di difficoltà dell'informazione: dalla modalità senza dati (per sapere qualcosa bisogna mandare qualcuno) a quella con dati immediati, come in Europa Universalis o Civilization. | 3 | idea | M | — | INF-04a | APP |

### Informazione 6 – Le spie

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Il nemico falsifica le notizie.
- **Richiede**: niente altro
- **Interagisce con**: Guerra: l'inganno è un'arma.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-17 | Spionaggio e informazioni falsificate dal nemico. | 3 | progettata | L | casualità (alto) | INF-07 | GD08 |

### Informazione 7 – Comunicazioni istantanee

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: In età contemporanea le notizie arrivano subito e l'incertezza cala.
- **Richiede**: Tecniche e progresso 6
- **Interagisce con**: Tecniche: dipende dall'era.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-21 | Comunicazioni istantanee dell'età contemporanea, che riducono l'incertezza. | 3, 5 | idea | L | — | INF-02, PRO-08 | GD06 |

## 22. Deleghe e incarichi

### Deleghe e incarichi MVP – Affidare un compito

- **Release**: 2. **Voci fatte**: 0 su 3
- **Obiettivo**: Squadre e previsioni affidate a persone che scelgono bene o male; il primo ruolo è lo sciamano, abile o fedele.
- **Richiede**: Personaggi MVP, Informazione MVP
- **Interagisce con**: Informazione: lo sciamano restringe o svia le stime. Potere: dare un incarico accontenta una famiglia.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-08a | Deleghe e incarichi nella tribù: affidi compiti a persone con capacità e lealtà proprie; possono fallire o andarti contro. | 1, 3 | progettata | M | impotenza (medio) | INF-01, SOC-03 | APP, SLI, EP10, GD07 |
| ⬜ | INF-15a | Affidare una squadra a qualcuno che sceglie dove andare: decide secondo esperienza e competenza, non sempre nel modo migliore. | 3 | idea | M | casualità (medio) | INF-08a | PAR3.8 |
| ⬜ | SOC-32 | Sciamano: il primo ruolo nella tribù oltre al capo. Custodisce racconti e culti (PRO-10) e aiuta nelle previsioni: se è abile le rende più precise (INF-14), se non è fedele può sviarle. Si sceglie tra una persona capace di un'altra famiglia e una fedele della propria. | 1, 3 | idea | M | casualità (medio) | INF-08a, INF-14a | APP, CHAT |

### Deleghe e incarichi 2 – Gli incarichi di governo

- **Release**: dopo. **Voci fatte**: 0 su 2
- **Obiettivo**: Ministri, governatori e generali con capacità e lealtà proprie.
- **Richiede**: Governo e leggi MVP
- **Interagisce con**: Governo e Guerra: chi scegli decide come va.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INF-08b | Incarichi di governo: ministro, governatore, generale, amministratore dei beni. | 1, 3 | progettata | L | impotenza (medio) | INF-08a, SOC-21 | APP, SLI, EP10, GD07 |
| ⬜ | INF-15b | Anche le altre scelte di delegati e automatismi, come quanto portare, dipendono da esperienza e competenza. | 3 | idea | S | casualità (medio) | INF-15a | PAR3.8 |

## 23. Tecniche e progresso

### Tecniche e progresso MVP – S'impara facendo

- **Release**: 1. **Voci fatte**: 0 su 2
- **Obiettivo**: Chi fa un lavoro diventa più bravo; dagli attrezzi di legno si arriva alla pietra.
- **Richiede**: Lavoro e siti produttivi MVP, Attrezzi, lavorazione e scorte MVP
- **Interagisce con**: Attrezzi e Lavoro: più pratica, più resa.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | PRO-01a | Chi fa un lavoro diventa più bravo a farlo: più si raccoglie, più si migliora nella raccolta; più si usano e si fanno attrezzi di legno, più ci si avvicina a quelli di pietra. Niente punti ricerca separati. | 5 | progettata | M | progressi invisibili (alto) | RIS-14a, RIS-12a | EP7, APP, SLI, GD06, CHAT |
| ⬜ | PRO-09a | Contenuti della Release 1: attrezzi, materiali e tecniche scelti dall'albero delle tecnologie della mod Realism Invictus di Civilization IV (Toolmaking, Woodworking, Stonecutting, Archery, Fishing), togliendo e aggiungendo ciò che serve. Le regole vengono dai pilastri. | 2, 5 | idea | S | — | — | PAR3.6, APP |

### Tecniche e progresso 2 – Un lavoro ne apre un altro

- **Release**: 4. **Voci fatte**: 0 su 2
- **Obiettivo**: Facendo un mestiere si arriva a tecniche nuove: dalla raccolta all'agricoltura, poi il resto.
- **Richiede**: niente altro
- **Interagisce con**: Agricoltura e Attrezzi: sono le prime tecniche nuove.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | PRO-01b | Tecniche nuove da ciò che la gente fa: la caccia porta ad armi migliori, la pesca alla navigazione, la raccolta all'agricoltura, l'estrazione alla metallurgia. Strumenti e possibilità si sbloccano man mano. | 5 | progettata | L | progressi invisibili (alto) | PRO-01a | EP7, APP, SLI, GD06, CHAT |
| ⬜ | PRO-09b | Contenuti delle release successive: materiali, beni, edifici e tecniche con la loro linea del tempo, dallo stesso albero (link in `Docs/Links.txt`; terreni in `Docs/Fonti/Terreni_Realism_Invictus.md`; per più dettagli Caveman2Cosmos, un'altra mod). Le tecniche si distinguono da idee, filosofie, culture e religioni. Per l'ispirazione dal corso della storia ci sono le fonti storiche. | 2, 5 | idea | M | — | PRO-09a | PAR3.6, APP |

### Tecniche e progresso 3 – Le tecniche viaggiano

- **Release**: 5. **Voci fatte**: 0 su 2
- **Obiettivo**: Si diffondono con persone e merci, e si vede sulla mappa.
- **Richiede**: Altre tribù e popoli MVP
- **Interagisce con**: Commercio e Altre tribù: si impara da chi si incontra.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INT-19 | Diffusione di tecniche e idee visibile sulla mappa. | 5 | progettata | M | — | PRO-03a | GD06, GD09 |
| ⬜ | PRO-03a | Le tecniche partono da dove nascono e viaggiano con persone e merci lungo strade e rotte, anche dentro la stessa nazione. | 5 | progettata | L | progressi invisibili (medio) | PRO-01a, GUE-01 | APP, SLI, GD06 |

### Tecniche e progresso 4 – La scrittura

- **Release**: 7. **Voci fatte**: 0 su 1
- **Obiettivo**: Report più accurati, archivi, confini tracciabili.
- **Richiede**: Informazione MVP
- **Interagisce con**: Informazione: dati più precisi. Territorio: confini più chiari.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | PRO-07a | Scrittura: report più accurati e archivi. | 3, 5 | progettata | M | — | PRO-01a, INF-04a | GD06 |

### Tecniche e progresso 5 – Studi e resistenze

- **Release**: dopo. **Voci fatte**: 0 su 3
- **Obiettivo**: Si finanzia un filone; le novità si accolgono o si respingono; lo scontento fa nascere idee.
- **Richiede**: Cultura e religione 3
- **Interagisce con**: Governo: può favorire o frenare.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | PRO-01c | Idee nuove da ciò che la gente vive: per esempio lo scontento porta a idee di riforma. | 5 | progettata | M | progressi invisibili (alto) | PRO-01b | EP7, APP, SLI, GD06, CHAT |
| ⬜ | PRO-02 | Studi finanziati: finanziare studi, saggi e centri di sapere spinge un filone, senza sapere bene a che punto è; per capirlo bisogna consultare chi fa ricerca. | 5 | progettata | M | progressi invisibili (medio) | PRO-01a | EP7, APP, SLI, GD06 |
| ⬜ | PRO-04 | Accoglienza e resistenza: persone e città accolgono o respingono le novità; chi governa può favorirle o frenarle con denaro, forza o prestigio, anche bloccandone per un periodo l'uscita dal paese. | 1, 5 | idea | M | — | PRO-03b | APP, SLI |

### Tecniche e progresso 6 – Le ere

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Dalla tribù all'età contemporanea, con una complessità che cresce.
- **Richiede**: niente altro
- **Interagisce con**: Tempo e Partita: ogni era ha il suo ritmo.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | PRO-08 | Ere di gioco: tribù, villaggio, città, regno, età industriale e contemporanea; la complessità cresce con le ere (progressione descritta in 06_Tecnologia_Cultura). | 5, 6 | progettata | XL | — | — | GD06, GD11, OLTRE |

## 24. Cultura e religione

### Cultura e religione MVP – Racconti e culti

- **Release**: 2. **Voci fatte**: 0 su 1
- **Obiettivo**: Ciò che la tribù racconta e crede insieme; l'effetto preciso è da definire.
- **Richiede**: Potere tra le famiglie MVP
- **Interagisce con**: Potere: chi condivide i culti accetta più facilmente la guida.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | PRO-10 | Racconti e culti della tribù (Storytelling e Mysticism nell'albero di riferimento): ciò che la gente racconta e crede insieme, l'inizio di cultura e religione. Cosa fanno in concreto è da definire; prima ipotesi: chi li condivide accetta più facilmente la guida della tua famiglia. | 1, 5 | idea | M | progressi invisibili (medio) | SOC-02 | APP, CHAT |

### Cultura e religione 2 – Il racconto delle imprese

- **Release**: 7. **Voci fatte**: 0 su 1
- **Obiettivo**: Il gioco narra ciò che è successo.
- **Richiede**: Crisi ed eventi storici MVP
- **Interagisce con**: Crisi e Famiglia: le vicende diventano leggenda.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | STO-07 | Miti, leggende e racconto delle imprese: il gioco narra ciò che è successo. | 6 | idea | L | — | STO-01a | APP, SLI |

### Cultura e religione 3 – Culture e religioni che si diramano

- **Release**: dopo. **Voci fatte**: 0 su 4
- **Obiettivo**: Nascono da quelle precedenti; missionari, conversioni, eventi culturali.
- **Richiede**: Ceti e gruppi sociali 2, Tecniche e progresso 3
- **Interagisce con**: Commercio: viaggiano sulle rotte. Ceti: cambiano i gruppi.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | PRO-03b | Anche idee, culture e religioni si diffondono con persone e merci, più lentamente delle tecniche. | 5 | progettata | M | progressi invisibili (medio) | PRO-03a | APP, SLI, GD06 |
| ⬜ | PRO-05 | Culture e religioni che derivano da quelle precedenti, secondo condizioni e luogo. | 5, 6 | idea | L | — | PRO-03b | APP |
| ⬜ | PRO-06 | Religioni organizzate, missionari e conversioni. | 5 | progettata | L | — | PRO-03b | GD06 |
| ⬜ | STO-06 | Eventi sociali e culturali. | 6 | idea | M | — | SOC-09 | APP, SLI |

### Cultura e religione 4 – Le ideologie

- **Release**: dopo. **Voci fatte**: 0 su 2
- **Obiettivo**: Idee politiche in lotta per il potere; la cultura orienta le politiche.
- **Richiede**: Ceti e gruppi sociali 2
- **Interagisce con**: Governo: spingono per leggi diverse.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | SOC-26 | La cultura di un popolo orienta le sue politiche. | 1, 5 | idea | M | — | SOC-09 | APP |
| ⬜ | SOC-28 | Ideologie politiche che competono per il potere. | 1, 5 | idea | L | — | SOC-09 | GD06 |

## 25. Altre tribù e popoli

### Altre tribù e popoli MVP – I vicini

- **Release**: 3. **Voci fatte**: 0 su 3
- **Obiettivo**: Tribù che si spostano e usano le stesse risorse; si scoprono anche dalle tracce.
- **Richiede**: Risorse naturali MVP, Territorio e confini MVP
- **Interagisce con**: Risorse naturali: finiscono prima. Territorio: nasce la contesa.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | GUE-01 | Altri gruppi vicini in competizione per le stesse risorse: sfruttando le stesse zone, le risorse finiscono prima. Si scoprono anche dalle tracce che lasciano, per esempio un bosco già svuotato. | 1, 2, 4 | idea | L | — | RIS-01a, MON-14 | MVP5 |
| ⬜ | INT-08c | Tooltip sui gruppi. | 3 | progettata | S | — | GUE-01 | GD09, MVP4 |
| ⬜ | INT-17 | Icone per tipo di gruppo, con barre informative accanto (per esempio le provviste). | 3 | idea | S | — | GUE-01 | PAR3.5 |

## 26. Diplomazia

### Diplomazia MVP – Accordi

- **Release**: 3. **Voci fatte**: 0 su 1
- **Obiettivo**: Trattare, unirsi, cacciare o essere cacciati.
- **Richiede**: Territorio e confini MVP, Relazioni e dialoghi MVP, Altre tribù e popoli MVP
- **Interagisce con**: Altre tribù e Territorio: si decide chi sta dove.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | GUE-11a | Trattative e accordi tra tribù: ci si divide una zona, ci si unisce, si caccia o si è cacciati. | 1, 4 | progettata | M | — | MON-14, GUE-01, INF-09 | GD06, GD08 |

### Diplomazia 2 – Alleanze, guerre e tributi

- **Release**: 6. **Voci fatte**: 0 su 2
- **Obiettivo**: Ci si allea, si dichiara guerra, si paga per evitarla.
- **Richiede**: Guerra 2
- **Interagisce con**: Guerra: la forza decide chi paga.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | GUE-11b | Alleanze e dichiarazioni di guerra. I confini tracciati per accordo sono in MON-15. | 1, 4 | progettata | M | — | GUE-11a | GD06, GD08 |
| ⬜ | GUE-12a | Tributi: pagare per evitare guerre o alleanze. | 1, 4 | idea | M | — | GUE-11b, GUE-03a | APP, SLI |

### Diplomazia 3 – Alleanze e sovranità

- **Release**: 7. **Voci fatte**: 0 su 3
- **Obiettivo**: Un'alleanza regge secondo sforzo, promesse e vicinanza; un popolo può riconoscere un re.
- **Richiede**: Relazioni e dialoghi 2
- **Interagisce con**: Relazioni: contano le promesse mantenute.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | GUE-12b | Sovranità: riconoscere un re, con gradi di autonomia, anche tra le tribù di un popolo. | 1, 4 | idea | M | — | GUE-12a | APP, SLI |
| ⬜ | GUE-14 | Tenuta delle alleanze: quanto è forte un'alleanza, e se regge, dipende dallo sforzo di ciascuno per mantenerla, dalle promesse rispettate, dai rapporti con i nemici, dalla vicinanza fisica e da quella di idee. La vicinanza fisica conta in entrambi i sensi: ci si aiuta in tempo, ma si litiga per terre e risorse. | 1, 3 | idea | M | casualità (medio) | GUE-11b, SOC-31a | APP, CHAT |
| ⬜ | SOC-31b | Le promesse valgono anche tra popoli e Stati. | 1, 3 | idea | S | casualità (basso) | SOC-31a, GUE-11b | APP, CHAT |

### Diplomazia 4 – Guerre e paci condivise

- **Release**: dopo. **Voci fatte**: 0 su 3
- **Obiettivo**: Piani comuni, paci in cui ognuno vuole la sua parte, ambasciatori imprecisi.
- **Richiede**: Commercio 2, Informazione 2, Guerra 3
- **Interagisce con**: Potere: anche le famiglie chiedono la loro parte.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | GUE-15 | Piani di guerra condivisi: si chiede a un alleato di prepararsi alla guerra e si concorda dove e come attaccare, in cambio di promesse. | 1, 3 | idea | L | casualità (medio) | GUE-06, GUE-14 | APP |
| ⬜ | GUE-16 | Pace trattata tra tutti: ogni alleato chiede la sua parte (terre, tributi, almeno denaro) in base a perdite e sforzo, e può pretendere più di quanto promesso; tu puoi fare lo stesso con lui. Chi resta a mani vuote perde fiducia. Vale anche dentro il paese: le famiglie che hanno messo uomini o denaro nella guerra vogliono la loro parte, e come possono ottenerla dipende dalla forma di governo (SOC-21, SOC-22). | 1, 4 | idea | M | casualità (basso) | RIS-18, GUE-12a, GUE-14 | APP, CHAT |
| ⬜ | INF-20 | Ambasciatori e report diplomatici imprecisi. | 3 | idea | M | — | INF-07 | GD06 |

## 27. Guerra

### Guerra MVP – Gli scontri

- **Release**: 3. **Voci fatte**: 0 su 1
- **Obiettivo**: Due gruppi si incrociano e si scontrano, senza battaglie da comandare.
- **Richiede**: Altre tribù e popoli MVP
- **Interagisce con**: Popolazione: ci sono morti. Diplomazia: cambia i rapporti.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | GUE-02 | Scontri basilari quando i gruppi si incrociano. | 4 | idea | M | casualità (medio) | GUE-01 | MVP5, GD08 |

### Guerra 2 – Uomini in armi

- **Release**: 6. **Voci fatte**: 0 su 1
- **Obiettivo**: Persone arruolate, che intanto non producono.
- **Richiede**: Attrezzi, lavorazione e scorte 2
- **Interagisce con**: Lavoro: mancano braccia. Attrezzi: servono armi.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | GUE-03a | Uomini in armi: persone arruolate, che intanto non producono. | 1, 2 | progettata | M | — | GUE-02, RIS-14b | EP5, APP, SLI, GD08 |

### Guerra 3 – Le campagne

- **Release**: dopo. **Voci fatte**: 0 su 5
- **Obiettivo**: Rifornimenti, ingombro sulla mappa, esploratori, lealtà delle truppe.
- **Richiede**: Squadre in viaggio MVP, Ceti e gruppi sociali 3, Informazione 3
- **Interagisce con**: Informazione: un nemico può comparire all'improvviso. Ceti: la lealtà dipende da chi arruoli.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | GUE-03b | Eserciti composti per ceti e persone scelte, con struttura e organizzazione personalizzabili. | 1, 2 | progettata | L | — | GUE-03a, SOC-07b | EP5, APP, SLI, GD08 |
| ⬜ | GUE-04 | Logistica militare: gli eserciti consumano più delle spedizioni e hanno bisogno di rifornimenti, che il nemico può interrompere; senza, arrivano fame e malattie. | 2 | progettata | L | routine (alto) | RIS-21a, GUE-03a | APP, SLI, GD08 |
| ⬜ | GUE-05 | Eserciti con un ingombro reale sulla mappa: più sono grandi più spazio occupano (avanguardia, retroguardia) e possono essere colpiti ai fianchi o alle spalle. | 2, 3 | idea | L | — | GUE-03a | APP, SLI |
| ⬜ | GUE-06 | Campagne con esploratori e notizie in ritardo: un esercito nemico può comparire all'improvviso se l'area non è esplorata; se l'esercito lo guida un generale, sai solo ciò che ti riferisce. | 3 | idea | M | casualità (alto) | INF-02, GUE-03a | APP, SLI |
| ⬜ | GUE-07 | Lealtà degli eserciti: secondo composizione e lealtà possono appoggiare rivolte o nuovi governi, dividersi o tradire; i mercenari cambiano lato se altri li pagano. | 1 | progettata | L | — | GUE-03a, SOC-27 | EP5, APP, SLI, GD08 |

### Guerra 4 – Le battaglie

- **Release**: dopo. **Voci fatte**: 0 su 3
- **Obiettivo**: In tempo reale, dall'alto o dal punto di vista del generale.
- **Richiede**: niente altro
- **Interagisce con**: Informazione: gli ordini possono arrivare tardi.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | GUE-08 | Battaglie in tempo reale viste dall'alto, alla Total War. | — | idea | XL | — | GUE-03a | APP, SLI |
| ⬜ | GUE-09 | Battaglie in prima persona o dalla prospettiva del generale, con ordini che arrivano in ritardo o non arrivano; modi migliori di comunicare si scoprono nel tempo. | 3 | idea | XL | — | GUE-08 | APP, SLI |
| ⬜ | GUE-10 | Combattimento personale del personaggio (gli appunti citano "day light 2"). | — | idea | XL | — | GUE-09 | APP |

### Guerra 5 – La guerra moderna

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Potenza di fuoco, armi di distruzione di massa.
- **Richiede**: Attrezzi, lavorazione e scorte 4, Tecniche e progresso 6
- **Interagisce con**: Tecniche: è l'industria a decidere.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | GUE-13 | Guerra delle età moderne: armi e tattiche migliori con la tecnologia, potenza di fuoco e logistica su larga scala, armi di distruzione di massa, diplomazia multilaterale. | 5 | idea | XL | — | PRO-01a, RIS-34, PRO-08 | GD06, GD08 |

## 28. Crisi ed eventi storici

### Crisi ed eventi storici MVP – Le carestie

- **Release**: 5. **Voci fatte**: 0 su 2
- **Obiettivo**: Dopo un anno cattivo la fame colpisce tutta la zona, vicini compresi, e si capisce perché.
- **Richiede**: Mappa, acqua e clima 2, Risorse naturali MVP, Altre tribù e popoli MVP
- **Interagisce con**: Mappa: un anno cattivo. Popolazione, Potere e Commercio: chi ha scorte o alleati regge.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | MON-21 | Anni buoni e cattivi: da un anno all'altro raccolti e ricrescita cambiano, su tutta la mappa. | 6 | idea | S | casualità (medio) | MON-17a | CHAT |
| ⬜ | STO-01a | Carestie dalle cause: nascono quando la scarsità supera una soglia, non da copioni. | 6 | progettata | L | casualità (alto) | RIS-01a, MON-17a, MON-21, GUE-01 | EP9, EP11, GD06, GD10 |

### Crisi ed eventi storici 2 – Le rivolte

- **Release**: dopo. **Voci fatte**: 0 su 2
- **Obiettivo**: Rivolte, guerre civili ed eresie nascono da tasse e tensioni; i grafici aiutano a capirle.
- **Richiede**: Ceti e gruppi sociali 3, Governo e leggi MVP
- **Interagisce con**: Governo e Ceti: dipende da chi è scontento.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INT-20a | Grafici e riepiloghi delle variabili profonde. | 6 | progettata | M | — | STO-01a | GD10 |
| ⬜ | STO-01b | Rivolte, guerre civili ed eresie: nascono quando tasse e tensioni superano una soglia. | 6 | progettata | L | casualità (alto) | STO-01a, SOC-27, SOC-23 | EP9, EP11, GD06, GD10 |

### Crisi ed eventi storici 3 – La storia come traccia

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Gli eventi storici arrivano in anni diversi e per strade diverse.
- **Richiede**: Partita e scenari 4
- **Interagisce con**: Partita: dipende da luogo ed epoca.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | STO-02 | Storia reale come traccia: gli eventi storici arrivano in anni diversi, per strade diverse che portano agli stessi effetti, o intrecciati ad altri. | 6 | idea | L | — | STO-01a, STO-08a | APP, GD10, CHAT |

### Crisi ed eventi storici 4 – Le crisi globali

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Clima, pandemie, nucleare.
- **Richiede**: Mappa, acqua e clima 4, Malattie MVP, Guerra 5
- **Interagisce con**: Mappa, Malattie e Guerra.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | STO-12 | Crisi globali dell'età contemporanea (clima, pandemie, nucleare). | 6 | idea | XL | — | STO-01a, MON-18, STO-05, GUE-13 | GD06 |

## 29. Partita e scenari

### Partita e scenari MVP – Cominciare

- **Release**: 1. **Voci fatte**: 1 su 2
- **Obiettivo**: Una piccola tribù in un mondo inventato.
- **Richiede**: Lavoro e siti produttivi MVP
- **Interagisce con**: Mappa: dà il mondo in cui si parte.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ✅ | STO-09a | Partenza dalle origini: una piccola tribù che sa soltanto raccogliere. | 1, 6 | fatta | — | — | — | APP, PAR3.1, GD06 |
| ⬜ | STO-09b | La tribù è la famiglia del giocatore e parte in un mondo inventato, sulla mappa nuova. | 1, 6 | progettata | S | — | STO-09a, MON-01b | APP, PAR3.1, GD06 |

### Partita e scenari 2 – Imparare a giocare

- **Release**: 1. **Voci fatte**: 0 su 1
- **Obiettivo**: Una guida insegna le prime azioni mentre si gioca.
- **Richiede**: Schermo e messaggi MVP
- **Interagisce con**: Tutti i sistemi: li presenta uno alla volta.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INT-21 | Guida iniziale: il gioco insegna le prime azioni mentre si gioca, senza spiegazioni a voce. | — | idea | S | — | INT-03b | CHAT |

### Partita e scenari 3 – Salvare

- **Release**: 2. **Voci fatte**: 0 su 1
- **Obiettivo**: Si continua la partita un'altra volta.
- **Richiede**: Motore e prove MVP
- **Interagisce con**: Motore: salva lo stato di tutti i sistemi.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INT-22 | Salvataggio della partita, per continuarla in un'altra sessione. | — | idea | M | — | STR-03b | CHAT |

### Partita e scenari 4 – Luogo ed epoca

- **Release**: 4. **Voci fatte**: 0 su 1
- **Obiettivo**: La tribù si ferma e il mondo diventa quello di Roma.
- **Richiede**: Mappa, acqua e clima 2, Insediamenti e città 2
- **Interagisce con**: Mappa: serve la Terra reale.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | STO-08a | Scenario di Roma: la partita si svolge in un luogo e in un'epoca precisi quando la tribù si ferma; prima il mondo è inventato. | 1, 6 | idea | M | — | STR-04, MON-09 | CHAT, PAR3.1 |

### Partita e scenari 5 – Tutta la storia

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Una sola partita, con la stessa famiglia, attraversa le ere.
- **Richiede**: Tecniche e progresso 6, Tempo 4
- **Interagisce con**: Tempo: ritmi diversi per ogni era.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | STO-11 | Una partita su tutta la storia, con la stessa famiglia, anche quando gestisce una città o dei traffici invece di regnare. | 1, 6 | idea | XL | — | STO-08a, INT-02a, PRO-08, INT-02b | APP, CHAT |

### Partita e scenari 6 – Altri modi di cominciare

- **Release**: dopo. **Voci fatte**: 0 su 3
- **Obiettivo**: Altri luoghi ed epoche, i superstiti del diluvio, il minigioco sulle origini.
- **Richiede**: niente altro
- **Interagisce con**: Mappa e Tecniche: cambia ciò che si ha all'inizio.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | STO-08b | Altri luoghi ed epoche (Egitto, Sumeri, Etruschi), semmai come espansioni. | 1, 6 | idea | L | — | STO-08a | CHAT, PAR3.1 |
| ⬜ | STO-09c | Variante possibile: superstiti del diluvio che ripartono da zero. | 1, 6 | progettata | M | — | STO-09b | APP, PAR3.1, GD06 |
| ⬜ | STO-10 | Minigioco evolutivo: scegli come si evolve l'umanità fino alla tua tribù, cosa impara e dove arriva. | 5 | idea | L | — | STO-09a | APP |

## 30. Tempo

### Tempo MVP – Pausa e velocità

- **Release**: 1. **Voci fatte**: 1 su 1, completa
- **Obiettivo**: Tempo reale regolabile.
- **Richiede**: niente
- **Interagisce con**: Tutti i sistemi: ne detta il ritmo.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ✅ | INT-01 | Tempo reale con pausa e velocità regolabili. | — | fatta | — | — | — | EP3, GD01, MVP4 |

### Tempo 2 – La scala del tempo

- **Release**: 2. **Voci fatte**: 0 su 1
- **Obiettivo**: Quanto dura un giorno, e come cambia.
- **Richiede**: niente altro
- **Interagisce con**: Popolazione e Famiglia: vecchiaia ed eredi devono arrivare in una partita.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INT-02a | Scala del tempo: quanto dura un giorno di gioco. La velocità si può cambiare, anche a fasi con velocità diverse. Da decidere al planning della Release 2, dove servono eredi e vecchiaia; attenzione: più il tempo corre, meno si sentono la raccolta e le notizie in ritardo. | 6 | idea | M | routine (medio) | — | PAR3.1, GD05, CHAT |

### Tempo 3 – Giorno e notte

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Per esempio le squadre si fermano di notte.
- **Richiede**: niente altro
- **Interagisce con**: Squadre: andare lontano costa di più.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | MON-19 | Ciclo giorno-notte: per esempio le spedizioni si fermano di notte. | 2 | idea | S | routine (basso) | — | PAR3.2 |

### Tempo 4 – Il ritmo delle ere

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Ere più rapide all'inizio, più lente dopo.
- **Richiede**: niente altro
- **Interagisce con**: Partita: serve per giocare tutta la storia.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INT-02b | La scala del tempo cambia da un'era all'altra: una partita su tutta la storia richiede ere più rapide all'inizio. | 6 | idea | M | routine (medio) | INT-02a | PAR3.1, GD05, CHAT |

## 31. Schermo e messaggi

### Schermo e messaggi MVP – La schermata di base

- **Release**: 1. **Voci fatte**: 2 su 3
- **Obiettivo**: Mappa al centro e pannelli essenziali, con legna, pietra e attrezzi.
- **Richiede**: Lavoro e siti produttivi MVP
- **Interagisce con**: Tutti i sistemi: ognuno ha qui il suo pannello.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ✅ | INT-03a | Interfaccia minimale ma informativa: mappa al centro, pannelli essenziali per persone, cibo e tempo. | 3 | fatta | — | — | — | GD00 |
| ✅ | INT-09a | Messaggi temporanei a schermo. | 3 | fatta | — | — | — | BL7, STATO, GD09 |
| ⬜ | INT-03b | La stessa schermata sulla mappa nuova, con legna, pietra e attrezzi. | 3 | progettata | M | confusione (medio) | INT-03a, MON-01b | GD00 |

### Schermo e messaggi 2 – Messaggi e testi per i tester

- **Release**: 1. **Voci fatte**: 0 su 3
- **Obiettivo**: Un elenco degli ultimi messaggi, anche sulle squadre ferme, e testi in inglese.
- **Richiede**: Squadre in viaggio MVP
- **Interagisce con**: Squadre: si capisce perché sono ferme.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INT-09b | Elenco degli ultimi messaggi. | 3 | progettata | S | confusione (medio) | INT-09a | BL7, STATO, GD09 |
| ⬜ | INT-10 | Avvisi ed elenco delle spedizioni ferme, con il motivo e i ripieghi. | 2 | idea | S | routine (medio) | INT-09b, RIS-22a | BL9, GD04, GD09 |
| ⬜ | INT-23 | Testi del gioco in inglese, per i tester. | — | idea | S | — | INT-03b | CHAT |

### Schermo e messaggi 3 – Gli avvisi in colonna

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Avvisi che restano a schermo finché non li si chiude.
- **Richiede**: niente altro
- **Interagisce con**: Tutti i sistemi: gli avvisi importanti non si perdono.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | INT-09c | Banner di notifica dismissibili, in colonna. | 3 | progettata | S | confusione (medio) | INT-09b | BL7, STATO, GD09 |

## 32. Motore e prove

### Motore e prove MVP – Il nucleo

- **Release**: 1. **Voci fatte**: 2 su 3
- **Obiettivo**: La simulazione è separata dalla grafica e comprende persone, fame e squadre; debug.
- **Richiede**: niente
- **Interagisce con**: Tutti i sistemi: li fa girare.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ✅ | STR-01 | Pannello debug: ogni parametro di GameConfig modificabile in tempo reale, con la sua unità di misura. | — | fatta | — | — | — | GD09, DEC |
| ✅ | STR-03a | Nucleo di simulazione separato dalla grafica, per il mondo: gira anche senza browser. Base per test automatici e per un eventuale cambio di motore grafico (oggi Phaser: vedi `DECISIONI.md`, 24/12/2026). | — | fatta (Batch 0.0.0.1) | — | — | — | CHAT |
| ⬜ | STR-03b | Nel nucleo entrano persone, fame e squadre, con ogni persona legata a una famiglia; avanza a passi fissi. | — | progettata | M | — | STR-03a | CHAT |

### Motore e prove 2 – Partite simulate

- **Release**: 1. **Voci fatte**: 0 su 1
- **Obiettivo**: Il gioco gira da solo per anni, per bilanciare i numeri.
- **Richiede**: niente altro
- **Interagisce con**: Popolazione e Risorse naturali: mostra se la crescita regge.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | STR-05 | Simulazioni automatiche per il bilanciamento: far girare anni di partita e confrontare scenari, anche con il metodo Monte Carlo (molte partite con piccole variazioni casuali), per esempio su provviste e scelta delle celle. | — | idea | M | — | STR-03b | PAR3.8, CHAT |

### Motore e prove 3 – Parametri da file

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: I valori si preparano in Excel e si caricano da file.
- **Richiede**: niente altro
- **Interagisce con**: Nessun altro sistema: serve solo a chi sviluppa.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | STR-06 | Parametri caricati da file (JSON preparato da Excel). | — | idea | S | — | STR-01 | PAR3.7 |

### Motore e prove 4 – Un mondo grande

- **Release**: dopo. **Voci fatte**: 0 su 1
- **Obiettivo**: Si simula nel dettaglio solo vicino al giocatore.
- **Richiede**: Mappa, acqua e clima MVP
- **Interagisce con**: Mappa e Altre tribù: permette mondi più grandi.

|  | ID | Voce | Pil. | Stato | Compl. | Rischio | Dipende da | Origine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ⬜ | MON-04 | Simulazione e scala a livelli di dettaglio: vicino al giocatore il mondo si simula spesso e in dettaglio, lontano di rado, in forma aggregata e con celle più grandi; le aree inattive si aggiornano solo quando servono. | 6 | progettata | L | — | MON-02a, STR-03a | GD02, GD11, CHAT |

## Appendice – Testi originali

Testi della ROADMAP al 18/12/2026, riportati parola per parola (cambia solo il livello dei titoli). Sotto ogni punto, le voci del catalogo in cui è confluito (se una è stata divisa, tutte le sue parti).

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
