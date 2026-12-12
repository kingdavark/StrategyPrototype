# Stato del progetto

Pagina corta da leggere all'inizio di ogni sessione, in chat e in Claude Code. Raccoglie tutto ciò che è aperto adesso, anche le cose a metà che non hanno ancora un posto nella roadmap o nel task attuale. La pianificazione (milestone, batch, backlog) è in `Docs/ROADMAP.md`.

Chi aggiorna cosa:

- Programmatore (Claude Code): a fine batch aggiorna "Adesso", "Lavori a metà" e aggiunge i bug trovati.
- Producer-Designer (chat): tutto il documento; quando una voce trova posto in un batch, lo indica nella colonna "Dove si affronta".

---

## Adesso

- **Milestone in corso**: M1 – Loop di sopravvivenza chiuso.
- **Batch in corso**: nessuno. Il Batch 7 – Rigenerazione base del cibo e ribilanciamento è completato, testato e archiviato (test di gameplay 2 e 4 rimandati al playtest M1, vedi D4).
- **Prossimo batch**: 8 – Regola minima della fame (da progettare in chat), con i ritocchi alle previsioni della cella già decisi (giorni al nero ed etichetta della tendenza).
- **Ultimo aggiornamento**: 12/12/2026 – Chiuso il Batch 7: rigenerazione logistica delle celle, ribilanciamento, allerte a quattro livelli, previsioni con rigenerazione, capacità sostenibile del raggio locale; chiusi B6 e B8, aggiunti B10 e D4. Pipeline aggiornata (test funzionali al Programmatore, messaggi di passaggio, modello del task sempre nel file). Precedente: 08/12/2026, Batch 6.8 completato (B4 e B5 chiusi).

## Lavori a metà

Cose iniziate e non finite, o in sospeso senza un batch assegnato.

| Nome | Descrizione | Tipo | Dove si affronta |
| ---- | ----------- | ---- | ---------------- |
| Banner di notifica e liberazione automatica dei lavoratori | Descritti nel Game Design. Nel Batch 7 è stata implementata solo una liberazione minima, senza banner: i lavoratori di una cella totalmente urbanizzata tornano non assegnati, con un messaggio temporaneo (lo stesso del clic destro nell'area locale e delle allerte rosso/nero). Mancano il banner dismissibile e la liberazione per celle uscite dal raggio locale (dopo un cambio di velocità o di ore di cammino): quei lavoratori restano assegnati e fermi, senza avvisi. Il sistema di banner sostituirà i messaggi temporanei. | Funzionalità prevista, parzialmente implementata | Backlog (voce 7), non assegnato a un batch |
| Area occupata in km² nel pannello del settlement | Prevista nel Game Design, non mostrata. | Funzionalità prevista, non implementata | Non assegnato |
| Previsioni della cella: giorni al nero ed etichetta della tendenza | Decisi alla chiusura del Batch 7: i giorni al livello nero (pareggio locale) sostituiscono i giorni al rosso; l'etichetta "pp/day" della tendenza va resa chiara sul fatto che riguarda la densità. Il Game Design è già aggiornato, il codice usa ancora il rosso. | Modifica decisa, non implementata | Batch 8 |

## Bug e comportamenti da decidere

| ID | Descrizione | Tipo | Dove si affronta |
| -- | ----------- | ---- | ---------------- |
| B1 | Finite le provviste, il viaggio di ritorno non consuma il cibo trasportato: il ritorno è gratuito, anche se la soglia di ritorno ne conta il costo. | Bug | Batch 8 |
| B2 | Con le scorte a zero, le spedizioni non forzate partono senza provviste, rientrano subito e ripetono il ciclo. Il riposo dura quasi 0, quindi gli stati si alternano a ogni frame e non sono leggibili (visto nei test del 6.8, con scorte a 0 al giorno 4 per il consumo della popolazione). Possibile causa aggiuntiva: con i vecchi valori la raccolta massima per lavoratore era inferiore al consumo in raccolta, quindi la condizione di ritorno "raccolta non conveniente" era sempre vera. Da rivalutare dopo il ribilanciamento del Batch 7. | Da decidere | Batch 8, insieme alla regola della fame |
| B3 | Al rientro i lavoratori restano nella spedizione, che riparte sempre con gli stessi; tornano al Pop solo sciogliendola (C). Il design dice che tornano nel Pop. | Da decidere | Batch 8 (decisione), implementazione nel backlog |
| B7 | `cellAbandonThreshold` è solo la densità minima della cella di destinazione: non fa partire la ricerca di una nuova cella. | Da decidere | Revisione M1 |
| B9 | I tasti + e - girano in tondo: da 8x il + porta alla pausa. | Bug minore | Batch 8 |
| D1 | Pilastro 6 ("mappa continua senza griglia") contro la griglia esagonale visibile. | Da decidere | Revisione M1 |
| D2 | In modalità automatica le tappe si concatenano e la spedizione può allontanarsi dal settlement senza limite geografico: la limitano solo le condizioni di ritorno (vedi B1 e B2). | Da osservare | Playtest M1 e Batch 8 |
| D3 | Bilanciamento iniziale (scorte di cibo, popolazione, lavoratori locali): ribilanciato nel Batch 7 (valori di raccolta, consumo, capacità e scorte in `config.js`). Da verificare nel playtest che bastino per 20-30 minuti. | Da verificare | Verifica nel Batch 8 e nel playtest M1 |
| B10 | Le spedizioni possono scegliere come destinazione celle con densità sotto il pareggio delle spedizioni (`findBestCell` richiede solo densità > 0): se restano solo celle povere, la spedizione arriva e rientra subito (condizione di ritorno 3). Osservato leggendo il codice, non ancora provato in gioco. | Da osservare | Batch 8, insieme a B2 |
| D4 | Ritmo di recupero delle celle e pressione sul territorio non provati nel Batch 7 (test di gameplay 2 e 4, giudicati prematuri a questo stadio). Il Programmatore ha misurato una capacità sostenibile del raggio locale di circa 128 cibo al giorno contro un consumo di 10: con la popolazione iniziale il territorio non crea pressione, per provarla serve alzare la popolazione dal debug. La mappa cambierà con M2. | Da osservare | Playtest M1 |

## Miglioramenti alla pipeline (da decidere)

Attriti o idee sul modo di lavorare. Si applicano alla revisione di milestone, o subito se urgenti.

- Test funzionali al Programmatore e messaggi di passaggio tra le chat (decisi il 12/12/2026): il Batch 7 è il primo ad averli. Da valutare alla revisione M1 se la divisione funziona (tempo risparmiato a Davide, affidabilità dei test automatici del browser integrato, utilità dei messaggi D1, D2 e D3).
