Nessun batch in corso

---

<!-- MODELLO. Non modificare né cancellare questa parte. Per scrivere un nuovo task: copiare tutto il testo sotto questa riga in cima al file, al posto del task precedente o della scritta "Nessun batch in corso", e compilare solo la copia in cima. A fine batch, dopo l'archiviazione, togliere la copia compilata e rimettere in cima la scritta "Nessun batch in corso". -->

# Batch <numero X.R.S.B> – <titolo>

- **Sprint**: <numero e titolo>
- **Voci del catalogo**: <ID e nome delle voci di `Docs/CATALOGO.md` che il batch serve>
- **Tipo**: standard / leggero / esperimento
- **Costo stimato**: S / M / L
- **Modello consigliato per il Programmatore**: <modello e livello di sforzo per il suo thread, con il motivo in una riga>

## Contesto

Breve descrizione del sistema su cui si lavora e del perché.

## Definition of done

Ciò che rende finito il batch. Davide la approva nel thread del Designer prima che parta il Programmatore; il Programmatore la riporta nel suo thread con l'esito di ogni voce.

### Checklist

Il batch è finito quando tutte le voci sono spuntate. Le voci sono risultati, non test: tra parentesi i test qui sotto che le provano (F funzionali, G di gameplay). Il Programmatore la riporta a Davide spuntata, con gli esiti.

Funziona:

- [ ] <risultato che si ottiene> (F1; G1)

Non si rompe niente:

- [ ] <cosa deve restare com'era, prestazioni comprese> (F2)

Chiusura:

- [ ] Test funzionali superati (Programmatore)
- [ ] Test di gameplay superati (Davide)
- [ ] Documenti aggiornati
- [ ] Ok di Davide, poi commit e push (Designer)

### Obiettivo

Il risultato che il batch deve raggiungere, chiaro e definitivo, e a quale obiettivo dello sprint serve.

### Cosa entra

Cosa deve essere implementato, in linguaggio chiaro.

### Cosa resta fuori e vincoli

Cosa NON va fatto in questo batch e quali limiti rispettare (prestazioni, parti da non toccare).

### Test funzionali (Programmatore)

Prove che esegue il Programmatore, in automatico dove possibile (anche velocizzando il tempo nel browser), con il risultato atteso. Il Programmatore riporta l'esito di ognuna: passato, fallito o non verificabile da lui.

### Test di gameplay (Davide e Designer)

Focus iniziale dei test di gioco, scritto dal Designer prima di passare il codice. Per ogni test: azioni da compiere, cosa osservare, quale risultato conferma l'ipotesi di design e quale la smentisce, con una soglia (per esempio "almeno quattro su cinque"). Il Programmatore può suggerire controlli aggiuntivi; il criterio di giudizio dei nuovi test lo definisce il Designer.

### Chiusura

Documenti aggiornati, ok di Davide, commit e push.

### Aggiunte durante i test

Difetti e ritocchi piccoli chiesti durante i test, con il loro controllo. Le aggiunge il Programmatore; all'inizio è vuota.

## Riferimenti

- `Docs/GameDesign/XX_Nome.md` – logica di gioco
- `Docs/Technical/YY_Nome.md` – script da modificare
- `Docs/Technical/ZZ_Nome.md` – script collegati (dipendenze)

## Requisiti di gameplay

Cosa deve fare il sistema dal punto di vista del giocatore.

## Logica e formule

Regole, formule, nuovi parametri, casi limite.

## UI/UX

Cosa vede il giocatore, quali input usa, quale feedback riceve.

## Dati o stati utili per i test

Valori da impostare dal pannello debug, celle o situazioni da usare, passi preliminari (per esempio "Reset to Defaults" e ricarica).
