# Task attuale

Nessun batch in corso. Il prossimo batch verrà scritto qui dal Designer, copiando in questa posizione il modello in fondo al file.

---

<!-- MODELLO. Non modificare né cancellare questa parte. Per scrivere un nuovo task: copiare tutto il testo sotto questa riga in cima al file, al posto del task precedente o della scritta "Nessun batch in corso", e compilare solo la copia in cima. A fine batch, dopo l'archiviazione, togliere la copia compilata e rimettere in cima la scritta "Nessun batch in corso". -->

# Batch <numero> – <titolo>

- **Sprint**: <Sprint 1, Sprint 2, ...>
- **Voci del catalogo**: <ID e nome delle voci di `Docs/CATALOGO.md` che il batch serve>
- **Tipo**: standard / leggero / esperimento
- **Costo stimato**: S / M / L
- **Modello consigliato per il Programmatore**: <modello e livello di sforzo da impostare in Claude Code, con il motivo in una riga>

## Contesto

Breve descrizione del sistema su cui si lavora e del perché.

## Obiettivo del batch

Il risultato che il batch deve raggiungere, chiaro e definitivo, e a quale obiettivo dello sprint serve.

## Cosa implementare

Cosa deve essere implementato, in linguaggio chiaro.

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

## Fuori scope

Cosa NON va fatto in questo batch.

## Test funzionali (Programmatore)

Prove che esegue il Programmatore, in automatico dove possibile (anche velocizzando il tempo nel browser), con il risultato atteso. Il Programmatore riporta l'esito di ognuna: passato, fallito o non verificabile da lui.

## Test di gameplay (Davide e Designer)

Focus iniziale dei test di gioco, scritto dal Designer prima di passare il codice. Per ogni test: azioni da compiere, cosa osservare, quale risultato conferma l'ipotesi di design e quale la smentisce. Il Programmatore può suggerire controlli aggiuntivi; il criterio di giudizio dei nuovi test lo definisce il Designer.

## Dati o stati utili per i test

Valori da impostare dal pannello debug, celle o situazioni da usare, passi preliminari (per esempio "Reset to Defaults" e ricarica).
