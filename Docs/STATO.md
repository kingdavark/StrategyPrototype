# Stato del progetto

Pagina corta da leggere all'inizio di ogni sessione, in chat e in Claude Code. Raccoglie tutto ciò che è aperto adesso, anche le cose a metà che non hanno ancora un posto nella roadmap o nel task attuale. La pianificazione (release, sprint, batch, backlog) è in `Docs/ROADMAP.md`.

Chi aggiorna cosa:

- Programmatore (Claude Code): a fine batch aggiorna "Adesso", "Lavori a metà" e aggiunge i bug trovati.
- Designer (chat): bug e decisioni aperte dei batch; "Adesso" alla chiusura di un batch.
- Producer (chat): "Adesso" a inizio e fine sprint; assegna le righe aperte a uno sprint o a un batch nella colonna "Dove si affronta".

---

## Adesso

- **Sprint in corso**: Sprint 2 – La mappa, sprint tecnico: cambiare la mappa da soli, con il gioco che ricalcola da sé cosa ci cresce e quanto rende. Serve la Release 1 – La terra. Lo Sprint 1 è chiuso.
- **Batch in corso**: nessuno. Il prossimo è il Batch 9 – Lo strumento entra nel progetto.
- **Prossimo passo**: Step 0 del Batch 9, in una chat di batch nuova con la skill del Designer e il messaggio P1. La base è la prova in `Prototipi/Mappa/`.
- **Ultimo aggiornamento** (si tiene solo l'ultima voce: la storia sta in `DECISIONI.md`, nell'archivio e nei resoconti): 24/12/2026 – Fase 4 chiusa. Motore e architettura del mondo decisi (Phaser 4.3, griglia nascosta a quadrati da 250 metri, regole separate dal disegno), Sprint 2 pianificato in quattro batch, raccolta per zone nel nuovo Sprint 3, sprint successivi rinumerati.

## Lavori a metà

Cose iniziate e non finite, o in sospeso senza un batch assegnato.

| Nome | Descrizione | Tipo | Dove si affronta |
| ---- | ----------- | ---- | ---------------- |
| Banner di notifica | Descritti nel Game Design. La liberazione dei lavoratori c'è con messaggi temporanei: dalle celle totalmente urbanizzate (Batch 7) e dalle celle uscite dal raggio locale (Batch 8). Manca il banner dismissibile, che sostituirà i messaggi temporanei. Il messaggio temporaneo ha un solo spazio: con più eventi nello stesso istante (per esempio fame e liberazione) a schermo resta l'ultimo, in console ci sono tutti. | Funzionalità prevista, parzialmente implementata | Sprint 7 (INT-09, elenco degli ultimi messaggi) |
| Area occupata in km² nel pannello del settlement | Prevista nel Game Design, non mostrata. | Funzionalità prevista, non implementata | Release 4 (INT-16), quando c'è un villaggio che si allarga |
| Frasi superate nei documenti di Game Design | `01`: le squadre che restano nella spedizione sono "da decidere", ma è deciso dal Batch 8 (B3, squadre fisse). `02`: la crescita della popolazione è "prevista per M3", ma c'è dal Batch 8. `05`: dopo il riposo la spedizione riparte "se ci sono ancora lavoratori disponibili nel Pop", in contrasto con le squadre fisse. `06`: nell'Era 0 non c'è lavorazione, mentre nella Release 1 la tribù fa attrezzi. Dal 24/12/2026 anche `02`: esagoni e scala fissa a 1 km², sostituiti dalla griglia nascosta a quadrati da 250 metri. | Documentazione | Designer, Step 0 del Batch 9 |

## Bug e comportamenti da decidere

| ID | Descrizione | Tipo | Dove si affronta |
| -- | ----------- | ---- | ---------------- |
| D2 | In modalità automatica le tappe si concatenano e la spedizione può allontanarsi dal settlement senza limite geografico. Dal Batch 8 il ritorno consuma cibo (B1) e il punteggio degli esagoni conta, con peso basso, il costo del ritorno in più. Nei test del Batch 8 è emerso il ciclo A → B → casa → A delle spedizioni automatiche (RIS-26). Deciso il 23/12/2026: le spedizioni automatiche restano, ma scelgono solo tra i posti già visti ed entro una distanza massima dal campo; fino allo Sprint 6 la ricerca automatica resta spenta. | Deciso, da implementare | Sprint 6 (RIS-22, RIS-26) |
| D3 | Bilanciamento iniziale. Con la crescita del Batch 8, in una simulazione del Programmatore (valori di default, 3 lavoratori locali, una spedizione automatica) la popolazione è passata da 10 a 68 in circa 100 giorni (circa 17 minuti a 1x), poi è scesa a 28 in 25 giorni. La pressione arriva nella finestra prevista; il calo brusco dipende in buona parte dalla simulazione (i nuovi nati restavano non assegnati). Da verificare giocando. Playtest dello Sprint 1: ciclo di crescita, crisi e ripresa apprezzato, numeri non rilevati. | Da verificare | Sprint 6 (SOC-12, crescita oltre ciò che la terra regge) |
| D4 | Ritmo di recupero delle celle e pressione sul territorio non provati nel Batch 7 (test di gameplay 2 e 4, giudicati prematuri a questo stadio). Il Programmatore ha misurato una capacità sostenibile del raggio locale di circa 128 cibo al giorno contro un consumo di 10: con la popolazione iniziale il territorio non crea pressione, per provarla serve alzare la popolazione dal debug. La mappa cambia nello Sprint 2 e la raccolta nello Sprint 3, con la ricrescita legata al terreno. | Da osservare | Sprint 6 (SOC-12, crescita oltre ciò che la terra regge) |
| D6 | Lavoratori locali e spedizioni con la raccolta per zone. Oggi sono due modi distinti: i locali lavorano dentro il raggio locale e ciò che raccolgono va subito nelle scorte; le spedizioni vanno oltre, partono con le provviste e riportano il cibo al campo. Con le zone si sceglie un posto e quante persone mandarci: va capito come si trasforma questa distinzione, se cambia qualcosa (Davide, 24/12/2026). | Da decidere | Sprint 3 (RIS-12, zone di raccolta) |
| D7 | Le squadre camminano giorno e notte, circa 96 km al giorno, quindi stare lontani dal campo costa poco. Misurato il 24/12/2026 con il codice di oggi: a 37 km una squadra porta a casa ancora un terzo di ciò che renderebbe sul posto, e il guadagno si annulla solo verso i 100 km. Così c'è poca spinta a spostare il campo. Idea collegata: MON-19 (ciclo giorno-notte). | Da decidere | Sprint 6 (MON-08, insediamento mobile) |
| B12 | Minimo di partenza e `safetyMultiplier`: una spedizione non forzata parte solo se le provviste prese superano strettamente il costo puro di andata e ritorno (`provviste necessarie / safetyMultiplier`). Con `safetyMultiplier` pari a 1 (o meno) le provviste prese non lo superano mai e le spedizioni non forzate restano sempre in attesa. Con il valore attuale non succede; da decidere se serve una protezione (per esempio un minimo per il parametro). Emerso nel Batch 8. | Da decidere (minore) | Sprint 4 (STR-02, con le provviste per legna e pietra) |

## Miglioramenti alla pipeline (da decidere)

Attriti o idee sul modo di lavorare. Si applicano alla retrospettiva, o subito se urgenti.

Nessuno aperto. Alla retrospettiva dello Sprint 1 sono stati confermati i test funzionali al Programmatore, i messaggi D1, D2 e D3 e la gerarchia Release → Sprint → Batch; Producer e Designer sono stati separati in due skill (vedi `DECISIONI.md`, 19/12/2026).
