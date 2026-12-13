# Stato del progetto

Pagina corta da leggere all'inizio di ogni sessione, in chat e in Claude Code. Raccoglie tutto ciò che è aperto adesso, anche le cose a metà che non hanno ancora un posto nella roadmap o nel task attuale. La pianificazione (release, sprint, batch, backlog) è in `Docs/ROADMAP.md`.

Chi aggiorna cosa:

- Programmatore (Claude Code): a fine batch aggiorna "Adesso", "Lavori a metà" e aggiunge i bug trovati.
- Producer-Designer (chat): tutto il documento; quando una voce trova posto in un batch, lo indica nella colonna "Dove si affronta".

---

## Adesso

- **Sprint in corso** (fino al 12/12/2026 "milestone"): Sprint 1 (ex M1) – Loop di sopravvivenza chiuso.
- **Batch in corso**: 8 – Regola minima di fame e crescita. Design approvato in chat (Step 0, 1.1, 1.2, 1.3), documenti di Game Design aggiornati e task scritto in `Docs/TASK_ATTUALE.md`: da implementare. Il Batch 7 è completato e archiviato (test di gameplay 2 e 4 rimandati al playtest dello Sprint 1, vedi D4).
- **Prossimo passo**: dopo il Batch 8, la retrospettiva dello Sprint 1 (playtest, planning dello Sprint 2 e obiettivo della Release 1).
- **Ultimo aggiornamento**: 12/12/2026 – Progettato il Batch 8 (fame, crescita minima, correzioni alle spedizioni); aggiunto B11 (doppio consumo delle spedizioni); B7 passato al Batch 8; nuova gerarchia Release → Sprint → Batch, con obiettivi. Precedente: 12/12/2026, chiuso il Batch 7 (rigenerazione logistica, ribilanciamento, allerte a quattro livelli, previsioni con rigenerazione; chiusi B6 e B8, aggiunti B10 e D4).

## Lavori a metà

Cose iniziate e non finite, o in sospeso senza un batch assegnato.

| Nome | Descrizione | Tipo | Dove si affronta |
| ---- | ----------- | ---- | ---------------- |
| Banner di notifica | Descritti nel Game Design. La liberazione dei lavoratori c'è con messaggi temporanei: dalle celle totalmente urbanizzate (Batch 7) e, dal Batch 8, dalle celle uscite dal raggio locale. Manca il banner dismissibile, che sostituirà i messaggi temporanei. | Funzionalità prevista, parzialmente implementata | Backlog (voce 7); liberazione dalle celle uscite dal raggio locale nel Batch 8 |
| Area occupata in km² nel pannello del settlement | Prevista nel Game Design, non mostrata. | Funzionalità prevista, non implementata | Non assegnato |
| Previsioni della cella: giorni al nero ed etichetta della tendenza | Decisi alla chiusura del Batch 7: i giorni al livello nero (pareggio locale) sostituiscono i giorni al rosso; l'etichetta "pp/day" della tendenza va resa chiara sul fatto che riguarda la densità. Il Game Design è già aggiornato, il codice usa ancora il rosso. | Modifica decisa, non implementata | Batch 8 |

## Bug e comportamenti da decidere

| ID | Descrizione | Tipo | Dove si affronta |
| -- | ----------- | ---- | ---------------- |
| B1 | Finite le provviste, il viaggio di ritorno non consuma il cibo trasportato: il ritorno è gratuito, anche se la soglia di ritorno ne conta il costo. | Bug | Batch 8 |
| B2 | Con le scorte a zero, le spedizioni non forzate partono senza provviste, rientrano subito e ripetono il ciclo con un riposo quasi nullo. Deciso nel Batch 8: si parte solo se le provviste superano il costo puro di andata e ritorno; la ricerca considera solo gli esagoni coperti dalle provviste (ripiego su esagoni più vicini); altrimenti attesa al settlement; le forzate partono comunque. | Deciso, da implementare | Batch 8 |
| B3 | Al rientro i lavoratori restano nella spedizione, che riparte sempre con gli stessi; tornano al Pop solo sciogliendola (C). Deciso nel Batch 8: squadre fisse, il comportamento del codice diventa la regola (cambiano solo i documenti). | Deciso | Batch 8 (solo documenti) |
| B7 | `cellAbandonThreshold` è solo la densità minima della cella di destinazione: non fa partire la ricerca di una nuova cella, e impedisce di spostarsi su celle ancora convenienti sotto la soglia. Deciso nel Batch 8: la soglia viene eliminata e sostituita dal pareggio delle spedizioni, con un punteggio economico degli esagoni. | Deciso, da implementare | Batch 8 |
| B9 | I tasti + e - girano in tondo: da 8x il + porta alla pausa. | Bug minore | Batch 8 |
| D1 | Pilastro 6 ("mappa continua senza griglia") contro la griglia esagonale visibile. | Da decidere | Retrospettiva Sprint 1 |
| D2 | In modalità automatica le tappe si concatenano e la spedizione può allontanarsi dal settlement senza limite geografico. Dal Batch 8 il ritorno consuma cibo (B1) e il punteggio degli esagoni conta, con peso basso, il costo del ritorno in più: da osservare se basta. | Da osservare | Batch 8 (test di gameplay) e playtest Sprint 1 |
| D3 | Bilanciamento iniziale: con popolazione fissa la capacità del raggio locale è circa dieci volte il consumo e la fame non scatta mai. Con la crescita del Batch 8 la verifica diventa: quanto ci mette la tribù a superare la capacità del raggio locale (stima: circa 20 minuti nel caso migliore). | Da verificare | Batch 8 e playtest Sprint 1 |
| B10 | Le spedizioni possono scegliere come destinazione celle con densità sotto il pareggio delle spedizioni (`findBestCell` richiede solo densità > 0): se restano solo celle povere, la spedizione arriva e rientra subito. Deciso nel Batch 8: destinazioni solo sopra il pareggio; sotto il pareggio la spedizione cerca un'altra cella e rientra solo se non la trova. | Deciso, da implementare | Batch 8 |
| D4 | Ritmo di recupero delle celle e pressione sul territorio non provati nel Batch 7 (test di gameplay 2 e 4, giudicati prematuri a questo stadio). Il Programmatore ha misurato una capacità sostenibile del raggio locale di circa 128 cibo al giorno contro un consumo di 10: con la popolazione iniziale il territorio non crea pressione, per provarla serve alzare la popolazione dal debug. La mappa cambierà con M2. | Da osservare | Playtest Sprint 1 |
| B11 | Doppio consumo delle spedizioni: la razione giornaliera del settlement conta anche i lavoratori in spedizione, che intanto consumano le provviste (prese anch'esse dalle scorte). Deciso nel Batch 8: chi è fuori mangia solo provviste e cibo trasportato, chi è al settlement (anche a riposo) mangia dalla razione. | Bug | Batch 8 |

## Miglioramenti alla pipeline (da decidere)

Attriti o idee sul modo di lavorare. Si applicano alla retrospettiva, o subito se urgenti.

- Test funzionali al Programmatore e messaggi di passaggio tra le chat (decisi il 12/12/2026): il Batch 7 è il primo ad averli. Da valutare alla retrospettiva dello Sprint 1 se la divisione funziona (tempo risparmiato a Davide, affidabilità dei test automatici del browser integrato, utilità dei messaggi D1, D2 e D3).
- Gerarchia Release → Sprint → Batch con obiettivi chiari e definitivi (decisa il 12/12/2026): applicata subito ai documenti (ROADMAP, STATO, skill del Producer-Designer, CLAUDE.md, modello del task). La prima release e il suo obiettivo si definiscono alla retrospettiva dello Sprint 1.
