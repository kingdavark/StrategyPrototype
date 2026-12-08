# Stato del progetto

Pagina corta da leggere all'inizio di ogni sessione, in chat e in Claude Code. Raccoglie tutto ciò che è aperto adesso, anche le cose a metà che non hanno ancora un posto nella roadmap o nel task attuale. La pianificazione (milestone, batch, backlog) è in `Docs/ROADMAP.md`.

Chi aggiorna cosa:

- Programmatore (Claude Code): a fine batch aggiorna "Adesso", "Lavori a metà" e aggiunge i bug trovati.
- Producer-Designer (chat): tutto il documento; quando una voce trova posto in un batch, lo indica nella colonna "Dove si affronta".

---

## Adesso

- **Milestone in corso**: M1 – Loop di sopravvivenza chiuso.
- **Batch in corso**: nessuno. Il Batch 6.8 – Chiusura migrazione a km e raggio delle spedizioni è completato e testato (commit da fare).
- **Prossimo batch**: 7 – Rigenerazione base del cibo (da progettare in chat).
- **Ultimo aggiornamento**: 08/12/2026 – Batch 6.8 completato: `areaRadiusHours`, ricerca sempre circolare, spedizioni fuori dal raggio locale, unità nel pannello debug (ora in sezioni), messaggio temporaneo. B4 e B5 chiusi.

## Lavori a metà

Cose iniziate e non finite, o in sospeso senza un batch assegnato.

- Banner di notifica e liberazione automatica dei lavoratori: descritti nel Game Design, mai implementati (backlog).
- Area occupata in km² nel pannello del settlement: prevista, non mostrata.

## Bug e comportamenti da decidere

| ID | Descrizione | Tipo | Dove si affronta |
| -- | ----------- | ---- | ---------------- |
| B1 | Finite le provviste, il viaggio di ritorno non consuma il cibo trasportato: il ritorno è gratuito, anche se la soglia di ritorno ne conta il costo. | Bug | Batch 8 |
| B2 | Con le scorte a zero, le spedizioni non forzate partono senza provviste, rientrano subito e ripetono il ciclo. Il riposo dura quasi 0, quindi gli stati si alternano a ogni frame e non sono leggibili (visto nei test del 6.8, con scorte a 0 al giorno 4 per il consumo della popolazione). | Da decidere | Batch 8, insieme alla regola della fame |
| B3 | Al rientro i lavoratori restano nella spedizione, che riparte sempre con gli stessi; tornano al Pop solo sciogliendola (C). Il design dice che tornano nel Pop. | Da decidere | Batch 8 (decisione), implementazione nel backlog |
| B6 | Le previsioni sulla cella non applicano `(1 - urbanizedFraction)` a cibo fino a soglia, giorni e incremento giornaliero. Oggi l'effetto è nullo. | Bug minore | Backlog |
| B7 | `cellAbandonThreshold` è solo la densità minima della cella di destinazione: non fa partire la ricerca di una nuova cella. | Da decidere | Revisione M1 |
| B8 | Una cella a cui vengono tolti tutti i lavoratori resta nella lista degli avvisi. | Bug minore | Batch 7 |
| B9 | I tasti + e - girano in tondo: da 8x il + porta alla pausa. | Bug minore | Batch 8 |
| D1 | Pilastro 6 ("mappa continua senza griglia") contro la griglia esagonale visibile. | Da decidere | Revisione M1 |
| D2 | In modalità automatica le tappe si concatenano e la spedizione può allontanarsi dal settlement senza limite geografico: la limitano solo le condizioni di ritorno (vedi B1 e B2). | Da osservare | Playtest M1 e Batch 8 |
| D3 | Bilanciamento iniziale (scorte di cibo, popolazione, lavoratori locali): con i valori attuali le scorte finiscono in circa un giorno, troppo presto per un playtest di 20-30 minuti. | Da decidere | Batch 8 |

## Miglioramenti alla pipeline (da decidere)

Attriti o idee sul modo di lavorare. Si applicano alla revisione di milestone, o subito se urgenti.

- Nessuno per ora.
