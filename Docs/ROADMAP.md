# Roadmap

## Come si usa

Il lavoro segue un modello agile a tre livelli. Ogni livello ha un obiettivo chiaro e definitivo, e l'obiettivo di ciascun livello serve a raggiungere quello del livello sopra.

- **Release**: un traguardo che si pubblica su un sito gratuito, dove altri giocatori possono provare il gioco e lasciare feedback. Ne discendono gli sprint.
- **Sprint** (fino al 12/12/2026 chiamato "milestone"): un traguardo giocabile con un obiettivo da verificare, che serve l'obiettivo della release. Si apre con il planning e si chiude con il playtest di Davide e la retrospettiva (revisione completa del progetto e planning dello sprint successivo). Ne discendono i batch.
- **Batch**: un'unità di lavoro implementata in una sessione di Claude Code (anche più funzionalità e correzioni), con un obiettivo che serve quello dello sprint. È descritta in `Docs/TASK_ATTUALE.md`, testata (test funzionali dal Programmatore, test di gameplay da Davide) e chiusa con un commit. La numerazione dei batch prosegue quella di MVP1.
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

## Release 1 (da definire)

**Obiettivo**: da definire alla retrospettiva dello Sprint 1, insieme al sito di pubblicazione (candidati: GitHub Pages sul repository, itch.io per raccogliere feedback) e agli sprint che ne discendono.

---

## Sprint 1 (ex M1) – Loop di sopravvivenza chiuso (in corso)

**Obiettivo (domanda da verificare)**: gestire raccolta locale e spedizioni per non morire di fame crea decisioni interessanti per 20-30 minuti di gioco?

- [ ] **Retrospettiva Sprint 1**: playtest di Davide (20-30 minuti, con note), revisione completa (Opus al massimo), planning dello Sprint 2 e obiettivo della Release 1.
  - Stato al 19/12/2026: playtest fatto; fasi 1 e 2 della riorganizzazione fatte (visione, catalogo, ruoli). Obiettivo della Release 1 nella fase 3, planning dello Sprint 2 nella fase 4 (vedi `STATO.md`).
  - Il playtest sostituisce il test di gameplay 1 del Batch 8 (partita di 20-30 minuti), saltato alla chiusura del batch.
  - Controlli da fare nel playtest, con il risultato che conferma il design:
    - D3 (bilanciamento iniziale): la pressione sul raggio locale arriva tra il minuto 10 e il 25; se il giocatore reagisce, il calo dopo il picco non dimezza la popolazione in meno di 10 giorni.
    - Carestia con una spedizione forzata fuori: nessun morto nella squadra finché ha riserve.
    - Più spedizioni in attesa quando la scorta risale: partono una dopo l'altra, nessuna resta bloccata, nessuna parte sotto il minimo.
    - Clic destro su una squadra a riposo verso un punto lontano con poca scorta: resta in attesa con il messaggio, non parte per morire di fame.
    - D2 (vagare delle spedizioni automatiche) e D4 (recupero delle celle e pressione sul territorio).
  - Da valutare nel planning: le voci 10-13 del backlog (rifiniture emerse nei test del Batch 8), che rendono il playtest più comodo.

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

1. **SOC-13 – Crescita e morte della popolazione, versione completa** – M – prima candidata per lo Sprint 3. La versione minima (fame e crescita legata alla scorta) è nel Batch 8; restano gestazione, età e sesso, tassi variabili con l'abbondanza, morti naturali. (Lista 1, punto 9)
2. **RIS-23 – Riassegnare i lavoratori delle spedizioni** (toglierli dal Pop o usarli per la raccolta locale) – S – dipende dalla decisione su B3. (Lista 1, punto 10)
3. **RIS-24 – Scegliere quanti lavoratori mandare in spedizione**, anche con tasti rapidi – S. (Lista 1, punto 8)
4. **INT-11 – Countdown del riposo delle spedizioni** – S. (Lista 1, punto 6)
5. **RIS-11 – Terreno e clima modificano tetto e velocità di recupero** – M – richiede lo Sprint 2. La forma della curva di rigenerazione resta quella del Batch 7. (Lista 1, punto 5)
6. **MON-05 – Generazione procedurale di foreste e cibo dal terreno e dai corsi d'acqua** – L – da valutare alla retrospettiva dello Sprint 2. (Lista 1, punto 3)
7. **INT-09 – Banner di notifica** – M – previsti dal Game Design. La liberazione dei lavoratori c'è (celle urbanizzate dal Batch 7, celle uscite dal raggio locale dal Batch 8) con messaggi temporanei; resta il banner dismissibile, che sostituirà i messaggi temporanei.
8. **RIS-25 – Creare una spedizione automatica direttamente dal settlement** (senza assegnare prima un'area) – S – priorità da decidere quando si assegna agli sprint; riapre la decisione del Batch 6.6.5, che aveva tolto le spedizioni automatiche create con il clic destro sul campo.
9. **INT-10 – Avvisi ed elenco delle spedizioni ferme** – S – emersa nel Batch 8: il giocatore deve vedere le spedizioni a riposo o in attesa, il motivo per cui non partono (provviste insufficienti, nessun esagono sopra il pareggio) e quando hanno ripiegato su un esagono più vicino, e poterle selezionare per ridistribuire i lavoratori o scegliere una destinazione più vicina. Collegata alle voci 2 e 7.
10. **INT-12 – Assegnazione rapida dei lavoratori locali** – S – emersa nei test del Batch 8: con la crescita assegnare un lavoratore per clic è troppo lento. Scorciatoie sia per 1 lavoratore (tasto rapido per aggiungere o togliere) sia per 5 (per esempio Shift + clic su + e -).
11. **INT-13 – Riga "Needed for balance: X food/day" nel riepilogo del settlement** – S – emersa nei test del Batch 8: dopo una carestia si vedono produzione e consumo ma non quanto produrre per tornare in pari. Nota: la capacità sostenibile cambia un po' con la popolazione (urbanizzazione e raggio locale), non con il tempo.
12. **RIS-26 – Ripartenza delle spedizioni automatiche dall'ultimo esagono valido** – S – emersa nei test del Batch 8: oggi ripartono cercando dal settlement e fanno A → B (migliore) → casa → di nuovo A, che lasciano subito per B. Proposta: ripartire dall'ultimo esagono in cui raccoglievano, se è ancora valido, o dal migliore lungo il ritorno. Collegata a D2.
13. **STR-02 – Protezione per `safetyMultiplier` ≤ 1 (B12)** – S – per esempio un minimo per il parametro nel debug: con valori ≤ 1 le spedizioni non forzate non partono mai.

---

## Parcheggio e visione a lungo termine

Dal 19/12/2026 le idee del parcheggio e la visione a lungo termine (MVP2-5 e oltre) sono confluite nel catalogo (`Docs/CATALOGO.md`), con i testi originali nella sua appendice. La visione complessiva è in `Docs/GameDesign/00_Visione_Pilastri.md`.
