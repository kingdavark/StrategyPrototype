# Stato del progetto

Pagina corta da leggere all'inizio di ogni thread. Raccoglie tutto ciò che è aperto adesso, anche le cose a metà che non hanno ancora un posto nella roadmap o nel task attuale. La pianificazione (release, sprint, batch, backlog) è in `Docs/ROADMAP.md`.

Chi aggiorna cosa:

- Programmatore: a fine batch aggiorna "Adesso", "Lavori a metà" e aggiunge i bug trovati.
- Designer: bug e decisioni aperte dei batch; "Adesso" alla chiusura di un batch.
- Producer: "Adesso" a inizio e fine sprint; assegna le righe aperte a uno sprint o a un batch nella colonna "Dove si affronta".

---

## Adesso

- **Sprint in corso**: Sprint 0.0.1 – La mappa, sprint tecnico: cambiare la mappa da soli, con il gioco che ricalcola da sé cosa ci cresce e quanto rende. Serve la Release 1 – La terra. Lo Sprint 1 è chiuso.
- **Batch in corso**: nessuno. Il Batch 0.0.0.3 – Profondità dei fiumi e salvataggio su file è chiuso (`Docs/_Archivio/MVP1_Storico.md`). `index.html` apre la mappa, `game.html` il gioco di oggi.
- **Prossimo passo**: riorganizzare il catalogo per sistemi, in un thread del Producer che parte al via di Davide (vedi "Miglioramenti alla pipeline"). Poi lo Step 0 del Batch 0.0.0.4 – I terreni.
- **Ultimo aggiornamento** (si tiene solo l'ultima voce: la storia sta in `DECISIONI.md`, nell'archivio e nei resoconti): 29/12/2026 – Batch 0.0.0.3 chiuso: Game Design e catalogo aggiornati, D13 chiusa, B13 aperto.

## Lavori a metà

Cose iniziate e non finite, o in sospeso senza un batch assegnato.

| Nome | Descrizione | Tipo | Dove si affronta |
| ---- | ----------- | ---- | ---------------- |
| Banner di notifica | Descritti nel Game Design. La liberazione dei lavoratori c'è con messaggi temporanei: dalle celle totalmente urbanizzate (Batch 7) e dalle celle uscite dal raggio locale (Batch 8). Manca il banner dismissibile, che sostituirà i messaggi temporanei. Il messaggio temporaneo ha un solo spazio: con più eventi nello stesso istante (per esempio fame e liberazione) a schermo resta l'ultimo, in console ci sono tutti. | Funzionalità prevista, parzialmente implementata | Sprint 0.0.6 (INT-09, elenco degli ultimi messaggi) |
| Area occupata in km² nel pannello del settlement | Prevista nel Game Design, non mostrata. | Funzionalità prevista, non implementata | Release 4 (INT-16), quando c'è un villaggio che si allarga |

## Bug e comportamenti da decidere

| ID | Descrizione | Tipo | Dove si affronta |
| -- | ----------- | ---- | ---------------- |
| D2 | In modalità automatica le tappe si concatenano e la spedizione può allontanarsi dal settlement senza limite geografico. Dal Batch 8 il ritorno consuma cibo (B1) e il punteggio degli esagoni conta, con peso basso, il costo del ritorno in più. Nei test del Batch 8 è emerso il ciclo A → B → casa → A delle spedizioni automatiche (RIS-26). Deciso il 23/12/2026: le spedizioni automatiche restano, ma scelgono solo tra i posti già visti ed entro una distanza massima dal campo; fino allo Sprint 0.0.5 la ricerca automatica resta spenta. | Deciso, da implementare | Sprint 0.0.5 (RIS-22, RIS-26) |
| D3 | Bilanciamento iniziale. Con la crescita del Batch 8, in una simulazione del Programmatore (valori di default, 3 lavoratori locali, una spedizione automatica) la popolazione è passata da 10 a 68 in circa 100 giorni (circa 17 minuti a 1x), poi è scesa a 28 in 25 giorni. La pressione arriva nella finestra prevista; il calo brusco dipende in buona parte dalla simulazione (i nuovi nati restavano non assegnati). Da verificare giocando. Playtest dello Sprint 1: ciclo di crescita, crisi e ripresa apprezzato, numeri non rilevati. | Da verificare | Sprint 0.0.5 (SOC-12, crescita oltre ciò che la terra regge) |
| D4 | Ritmo di recupero delle celle e pressione sul territorio non provati nel Batch 7 (test di gameplay 2 e 4, giudicati prematuri a questo stadio). Il Programmatore ha misurato una capacità sostenibile del raggio locale di circa 128 cibo al giorno contro un consumo di 10: con la popolazione iniziale il territorio non crea pressione, per provarla serve alzare la popolazione dal debug. La mappa cambia nello Sprint 0.0.1 e la raccolta nello Sprint 0.0.2, con la ricrescita legata al terreno. | Da osservare | Sprint 0.0.5 (SOC-12, crescita oltre ciò che la terra regge) |
| D6 | Lavoratori locali e spedizioni con la raccolta per zone. Oggi sono due modi distinti: i locali lavorano dentro il raggio locale e ciò che raccolgono va subito nelle scorte; le spedizioni vanno oltre, partono con le provviste e riportano il cibo al campo. Con le zone si sceglie un posto e quante persone mandarci: va capito come si trasforma questa distinzione, se cambia qualcosa (Davide, 24/12/2026). | Da decidere | Sprint 0.0.2 (RIS-12, zone di raccolta) |
| D7 | Le squadre camminano giorno e notte, circa 96 km al giorno, quindi stare lontani dal campo costa poco. Misurato il 24/12/2026 con il codice di oggi: a 37 km una squadra porta a casa ancora un terzo di ciò che renderebbe sul posto, e il guadagno si annulla solo verso i 100 km. Così c'è poca spinta a spostare il campo. Idea collegata: MON-19 (ciclo giorno-notte). | Da decidere | Sprint 0.0.5 (MON-08, insediamento mobile) |
| D9 | Sabbia dipinta e umidità. La sabbia messa a mano trattiene meno della metà dell'umidità portata dalla pioggia (l'acqua vicina conta per intero); quella generata no, perché nasce già dove piove poco. La regola viene dalla prova di mappa e non è nel Game Design. Nel Batch 0.0.0.1 resta com'è e l'etichetta mostra l'umidità ridotta. Da decidere se tenerla, e se vale per tutta la sabbia (Davide, 28/12/2026). | Da discutere con il Designer | Batch 0.0.0.4 (tipi di terreno) |
| D11 | Altezza delle cime e soglie in metri. Roccia, neve, pietra e fertilità dipendono da altitudini fisse, quindi cambiano molto con "Highest peak". Misurato dal Designer su 10 semi: con cime a 800 m la pietra è al massimo 1 km² e in sette mappe quasi nulla, a 1.600 m va da 30 a 169 km². Con il seme 5 la fertilità media passa da 0,35 a 1.600 m a 0,27 a 4.000 m. Dal Batch 0.0.0.2 le cime non hanno più un massimo. Da decidere se le soglie seguono la cima o restano in metri; la pietra serve dallo Sprint 0.0.3. | Da decidere | Batch 0.0.0.4 (soglie dei terreni) |
| D14 | Roccia sui pendii ripidi poco riconoscibile: sembra uno strato grigio sopra il terreno, non roccia (Davide, 29/12/2026). È la roccia che le regole mettono dove la pendenza è forte. | Da decidere | Batch 0.0.0.4 (colori definitivi dei suoli) |
| B12 | Minimo di partenza e `safetyMultiplier`: una spedizione non forzata parte solo se le provviste prese superano strettamente il costo puro di andata e ritorno (`provviste necessarie / safetyMultiplier`). Con `safetyMultiplier` pari a 1 (o meno) le provviste prese non lo superano mai e le spedizioni non forzate restano sempre in attesa. Con il valore attuale non succede; da decidere se serve una protezione (per esempio un minimo per il parametro). Emerso nel Batch 8. | Da decidere (minore) | Sprint 0.0.3 (STR-02, con le provviste per legna e pietra) |
| B13 | Scatto raro nel ricalcolo della mappa. In circa una prova su cinque, su 50 gesti misti, un singolo gesto richiede 112-117 millesimi di secondo invece del massimo abituale di 75 (soglia 90). Causa non trovata. Davide non ha notato scatti. Emerso nel Batch 0.0.0.3. | Da osservare (minore) | Batch 0.0.0.4, nei test di prestazioni |

## Miglioramenti alla pipeline (da decidere)

Attriti o idee sul modo di lavorare. Si applicano alla retrospettiva, o subito se urgenti.

- **Da decidere prima di pubblicare la 0.1**: come pubblicare un fix urgente a metà sprint. Con un solo ramo porterebbe online anche i batch dello sprint non ancora completo.
- **Catalogo per sistemi** (Davide, 29/12/2026): non un elenco di idee sparse, ma un elenco di sistemi, ognuno con la versione MVP e le versioni successive che lo approfondiscono. Tutte le idee di oggi restano, ciascuna dentro un sistema e un livello. Esempio per la mappa: primo prototipo, poi acqua realistica, poi clima realistico. Motivo: evitare di programmare le cose nell'ordine sbagliato. Lo fa il Producer, prima del Batch 0.0.0.4.

Alla retrospettiva dello Sprint 1 sono stati confermati i test funzionali al Programmatore, i messaggi D1, D2 e D3 e la gerarchia Release → Sprint → Batch; Producer e Designer sono stati separati in due skill (vedi `DECISIONI.md`, 19/12/2026).
