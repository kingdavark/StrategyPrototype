# Stato del progetto

Pagina corta da leggere all'inizio di ogni sessione, in chat e in Claude Code. Raccoglie tutto ciò che è aperto adesso, anche le cose a metà che non hanno ancora un posto nella roadmap o nel task attuale. La pianificazione (release, sprint, batch, backlog) è in `Docs/ROADMAP.md`.

Chi aggiorna cosa:

- Programmatore (Claude Code): a fine batch aggiorna "Adesso", "Lavori a metà" e aggiunge i bug trovati.
- Designer (chat): bug e decisioni aperte dei batch; "Adesso" alla chiusura di un batch.
- Producer (chat): "Adesso" a inizio e fine sprint; assegna le righe aperte a uno sprint o a un batch nella colonna "Dove si affronta".

---

## Adesso

- **Sprint in corso** (fino al 12/12/2026 "milestone"): Sprint 1 (ex M1) – Loop di sopravvivenza chiuso. Retrospettiva in corso, estesa a una riorganizzazione in quattro fasi (vedi `DECISIONI.md`, 19/12/2026).
- **Batch in corso**: nessuno. Il Batch 8 – Regola minima di fame e crescita è completato, testato e archiviato (test di gameplay 1, partita di 20-30 minuti, spostato al playtest della retrospettiva).
- **Prossimo passo**: fase 3 della riorganizzazione, in una chat nuova di retrospettiva e planning con la skill del Producer: obiettivo e contenuto della Release 1, partenza della partita, priorità del catalogo. Poi fase 4, chat straordinaria con la skill del Producer e una ricerca: motore e architettura del mondo (D5), poi planning dello Sprint 2.
- **Ultimo aggiornamento**: 22/12/2026 – Aggiunte al catalogo le idee di Davide: sei voci nuove (RIS-36 proprietà dei centri produttivi, SOC-30 attitudini e abilità, SOC-31 promesse e fiducia, GUE-14 tenuta delle alleanze, GUE-15 piani di guerra condivisi, GUE-16 pace trattata tra tutti) e cinque ritoccate (SOC-04, SOC-20, INF-04, INF-07, PRO-09). RIS-36 e SOC-31 segnalate come candidate per la Release 1. Nel pilastro 3 entra la lealtà di chi porta le notizie; nelle skill, la regola per registrare le idee nuove. Precedente: 19/12/2026 – Fase 2 della riorganizzazione: Producer e Designer separati in due skill (`Docs/Skills/Producer.md`, `Docs/Skills/Designer.md`), messaggi P1 e P2, resoconto della retrospettiva in `Docs/Retrospettive/Sprint1.md`; pipeline confermata. Precedente: 19/12/2026 – Fase 1 della riorganizzazione: nuova visione in `00_Visione_Pilastri.md` (sei pilastri, scelte di formato, esperienze da proteggere, divertimento, core loop), catalogo delle meccaniche (`Docs/CATALOGO.md`), appunti e slide della visione in `Docs/Fonti/`; D1 chiusa sul piano della visione. Playtest dello Sprint 1 fatto da Davide: apprezzati il ciclo di crescita, crisi e ripresa e le poche azioni con effetto diretto; numeri dei controlli non rilevati. Precedente: 14/12/2026 – Chiuso il Batch 8: fame, crescita minima, game over, correzioni alle spedizioni; chiusi B1, B2, B3, B7, B9, B10 e B11; rifiniture emerse nei test nel backlog (voci 10-13), B12 nel backlog (voce 13). Precedente: 14/12/2026 – Test di gameplay del Batch 8 fatti da Davide, nessun bug. Precedente: 13/12/2026 – Batch 8 implementato dal Programmatore (test funzionali passati, test di gameplay da fare); aggiunta B12. Precedente: 13/12/2026 – Aggiunta la voce D5 (motore e architettura del mondo), da valutare alla retrospettiva dello Sprint 1. Precedente: 12/12/2026 – Progettato il Batch 8 (fame, crescita minima, correzioni alle spedizioni); aggiunto B11 (doppio consumo delle spedizioni); B7 passato al Batch 8; nuova gerarchia Release → Sprint → Batch, con obiettivi. Precedente: 12/12/2026, chiuso il Batch 7 (rigenerazione logistica, ribilanciamento, allerte a quattro livelli, previsioni con rigenerazione; chiusi B6 e B8, aggiunti B10 e D4).

## Lavori a metà

Cose iniziate e non finite, o in sospeso senza un batch assegnato.

| Nome | Descrizione | Tipo | Dove si affronta |
| ---- | ----------- | ---- | ---------------- |
| Banner di notifica | Descritti nel Game Design. La liberazione dei lavoratori c'è con messaggi temporanei: dalle celle totalmente urbanizzate (Batch 7) e dalle celle uscite dal raggio locale (Batch 8). Manca il banner dismissibile, che sostituirà i messaggi temporanei. Il messaggio temporaneo ha un solo spazio: con più eventi nello stesso istante (per esempio fame e liberazione) a schermo resta l'ultimo, in console ci sono tutti. | Funzionalità prevista, parzialmente implementata | Backlog (voce 7) |
| Area occupata in km² nel pannello del settlement | Prevista nel Game Design, non mostrata. | Funzionalità prevista, non implementata | Non assegnato |

## Bug e comportamenti da decidere

| ID | Descrizione | Tipo | Dove si affronta |
| -- | ----------- | ---- | ---------------- |
| D2 | In modalità automatica le tappe si concatenano e la spedizione può allontanarsi dal settlement senza limite geografico. Dal Batch 8 il ritorno consuma cibo (B1) e il punteggio degli esagoni conta, con peso basso, il costo del ritorno in più. Nei test del Batch 8 è emerso il ciclo A → B → casa → A delle spedizioni automatiche (backlog, voce 12). | Da osservare | Fase 3 (release e roadmap) |
| D3 | Bilanciamento iniziale. Con la crescita del Batch 8, in una simulazione del Programmatore (valori di default, 3 lavoratori locali, una spedizione automatica) la popolazione è passata da 10 a 68 in circa 100 giorni (circa 17 minuti a 1x), poi è scesa a 28 in 25 giorni. La pressione arriva nella finestra prevista; il calo brusco dipende in buona parte dalla simulazione (i nuovi nati restavano non assegnati). Da verificare giocando. Playtest dello Sprint 1: ciclo di crescita, crisi e ripresa apprezzato, numeri non rilevati. | Da verificare | Fase 3 (release e roadmap) |
| D4 | Ritmo di recupero delle celle e pressione sul territorio non provati nel Batch 7 (test di gameplay 2 e 4, giudicati prematuri a questo stadio). Il Programmatore ha misurato una capacità sostenibile del raggio locale di circa 128 cibo al giorno contro un consumo di 10: con la popolazione iniziale il territorio non crea pressione, per provarla serve alzare la popolazione dal debug. La mappa cambierà con M2. | Da osservare | Fase 3 (release e roadmap) |
| D5 | Motore e architettura del mondo: restare su Phaser o passare a Unity (tilemap esagonali 2D, plugin ufficiale)? Dipende dalla dimensione della prima regione giocabile (decine di migliaia di celle: Phaser basta; centinaia di migliaia: valutare Unity prima del pennello di mappa) e dalla scala del mondo a lungo termine (celle da 1 km: Toscana circa 26.000 celle, Italia circa 350.000, Europa circa 12 milioni; il mondo intero richiede livelli di dettaglio). Da pesare anche: consumo di token con Unity, Git con Unity, funzioni del plugin ufficiale (non verificate), riscrittura del codice in C#, eventuale prova a tempo con mappa e unità base. Qualunque sia il motore, `world.js` va riorganizzato prima dei batch sul terreno e sulla mappa (M2): dati in array numerici, mondo a blocchi, rigenerazione calcolata solo quando serve, urbanizzazione solo vicino al settlement, coordinate senza rexBoard, mondo non legato ai pixel della finestra. Comprende la scelta della griglia di calcolo nascosta (D1, chiusa sul piano della visione il 19/12/2026: mappa naturale senza griglia visibile). | Da decidere | Fase 4 (chat tecnica) |
| B12 | Minimo di partenza e `safetyMultiplier`: una spedizione non forzata parte solo se le provviste prese superano strettamente il costo puro di andata e ritorno (`provviste necessarie / safetyMultiplier`). Con `safetyMultiplier` pari a 1 (o meno) le provviste prese non lo superano mai e le spedizioni non forzate restano sempre in attesa. Con il valore attuale non succede; da decidere se serve una protezione (per esempio un minimo per il parametro). Emerso nel Batch 8. | Da decidere (minore) | Backlog (voce 13) |

## Miglioramenti alla pipeline (da decidere)

Attriti o idee sul modo di lavorare. Si applicano alla retrospettiva, o subito se urgenti.

Nessuno aperto. Alla retrospettiva dello Sprint 1 sono stati confermati i test funzionali al Programmatore, i messaggi D1, D2 e D3 e la gerarchia Release → Sprint → Batch; Producer e Designer sono stati separati in due skill (vedi `DECISIONI.md`, 19/12/2026).
