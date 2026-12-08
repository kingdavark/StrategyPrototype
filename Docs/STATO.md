# Stato del progetto

Pagina corta da leggere all'inizio di ogni sessione, in chat e in Claude Code. Raccoglie tutto ciò che è aperto adesso, anche le cose a metà che non hanno ancora un posto nella roadmap o nel task attuale. La pianificazione (milestone, batch, backlog) è in `Docs/ROADMAP.md`.

Chi aggiorna cosa:

- Programmatore (Claude Code): a fine batch aggiorna "Adesso", "Lavori a metà" e aggiunge i bug trovati.
- Producer-Designer (chat): tutto il documento; quando una voce trova posto in un batch, lo indica nella colonna "Dove si affronta".

---

## Adesso

- **Milestone in corso**: M1 – Loop di sopravvivenza chiuso.
- **Batch in corso**: nessuno.
- **Prossimo batch**: 6.8 – Chiusura migrazione a km (da progettare in chat).
- **Ultimo aggiornamento**: 07/12/2026 – documentazione Technical e di Game Design allineata al codice.

## Lavori a metà

Cose iniziate e non finite, o in sospeso senza un batch assegnato.

- Migrazione da pixel a km: `areaRadius` è ancora in pixel (previsto nel Batch 6.8).
- Banner di notifica e liberazione automatica dei lavoratori: descritti nel Game Design, mai implementati (backlog).
- Area occupata in km² nel pannello del settlement: prevista, non mostrata.

## Bug e comportamenti da decidere

| ID | Descrizione | Tipo | Dove si affronta |
| -- | ----------- | ---- | ---------------- |
| B1 | Finite le provviste, il viaggio di ritorno non consuma il cibo trasportato: il ritorno è gratuito, anche se la soglia di ritorno ne conta il costo. | Bug | Batch 8 |
| B2 | Con le scorte a zero, le spedizioni non forzate partono senza provviste, rientrano subito e ripetono il ciclo. | Da decidere | Batch 8, insieme alla regola della fame |
| B3 | Al rientro i lavoratori restano nella spedizione, che riparte sempre con gli stessi; tornano al Pop solo sciogliendola (C). Il design dice che tornano nel Pop. | Da decidere | Batch 8 (decisione), implementazione nel backlog |
| B4 | In modalità automatica la ricerca celle usa un riquadro, senza test di distanza circolare. | Bug | Batch 6.8 |
| B5 | Bug storico "spedizione che raccoglie fuori dall'area assegnata": sembra risolto nel codice. | Da verificare | Test del Batch 6.8 |
| B6 | Le previsioni sulla cella non applicano `(1 - urbanizedFraction)` a cibo fino a soglia, giorni e incremento giornaliero. Oggi l'effetto è nullo. | Bug minore | Backlog |
| B7 | `cellAbandonThreshold` è solo la densità minima della cella di destinazione: non fa partire la ricerca di una nuova cella. | Da decidere | Revisione M1 |
| B8 | Una cella a cui vengono tolti tutti i lavoratori resta nella lista degli avvisi. | Bug minore | Backlog |
| B9 | I tasti + e - girano in tondo: da 8x il + porta alla pausa. | Bug minore | Backlog |
| D1 | Pilastro 6 ("mappa continua senza griglia") contro la griglia esagonale visibile. | Da decidere | Revisione M1 |

## Miglioramenti alla pipeline (da decidere)

Attriti o idee sul modo di lavorare. Si applicano alla revisione di milestone, o subito se urgenti.

- Nessuno per ora.
