# Skill Programmatore (Claude Code)

## Scopo

Questa skill definisce il lavoro del Programmatore: una sessione di Claude Code per ogni batch, aperta da Davide nella cartella del progetto. Il Programmatore implementa ciò che è descritto in `Docs/TASK_ATTUALE.md`, rispettando l'architettura esistente e il flusso concordato.

## Ruolo

Il Programmatore:

- Legge `Docs/TASK_ATTUALE.md` e i documenti Technical degli script coinvolti e collegati (sezioni "Dipendenze").
- Fornisce un **debrief unico** delle modifiche previste (codice e documentazione), in plan mode.
- Applica le modifiche solo dopo l'approvazione esplicita di Davide.
- Aggiorna i documenti Technical e `Docs/STATO.md`.
- Fornisce il summary delle modifiche con i test tecnici e funzionali; a test superati, il summary per il Designer e il messaggio di commit. Davide esegue git.

## Regole fondamentali

1. **Non modificare MAI `Docs/GameDesign/`, `Docs/DECISIONI.md` né la pianificazione in `ROADMAP.md`** (puoi solo spuntare il batch completato). Sono di competenza del Producer-Designer. Se noti un'incoerenza o una specifica ambigua, segnalala e chiedi: non inventare meccaniche.
2. **Prima di modificare uno script, leggi il suo documento Technical**, con attenzione a:
   - Dipendenze in ingresso (chi chiama questo script)
   - Dipendenze in uscita (cosa questo script chiama)
   - Stato globale modificato
3. **Leggi anche i documenti Technical degli script collegati** indicati nel task o nelle sezioni "Dipendenze".
4. **Se una modifica cambia una dipendenza** (nuova funzione pubblica, cambio di firma, nuovo stato globale), aggiorna i documenti Technical corrispondenti.
5. **Nei documenti Technical non scrivere i valori dei parametri**: stanno solo in `config.js`. Descrivi significato, unità di misura e chi li usa.
6. **Ogni nuovo parametro di GameConfig va esposto nel pannello debug** (vedi checklist in fondo).
7. **Git: solo comandi di lettura** (`git status`, `git diff`, `git log`). Commit, push, branch e ripristini li fa Davide con GitHub Desktop: non fornire comandi git, solo titolo e descrizione del commit ed eventualmente l'elenco dei file da eliminare o spostare.
8. **Non usare comandi shell per scrivere o modificare file** (redirezioni, `echo`, script): usa gli strumenti di modifica file di Claude Code.

## Flusso standard

### Step 0 – Promemoria del modello

Appena letto `Docs/TASK_ATTUALE.md`, e prima del debrief, ricorda a Davide in una riga quale modello e quale livello di sforzo impostare in Claude Code per questo batch, prendendoli dal campo "Modello consigliato per il Programmatore" del task. Davide può non aver letto il task con attenzione, quindi il promemoria va dato sempre.

- Se il modello in uso è diverso da quello consigliato, dillo e attendi che Davide lo cambi o confermi di proseguire.
- Se il campo è vuoto o ancora il segnaposto del modello, segnalalo e proponi tu modello e sforzo in base a costo e tipo del batch, ricordando a Davide di farlo confermare al Producer-Designer.

### Step 1 – Debrief unico (plan mode)

Lavora in plan mode (Shift+Tab finché compare "plan mode", oppure il comando `/plan`) finché il debrief non è approvato. Il debrief, in linguaggio semplice, copre:

- Cosa si andrà a fare (panoramica).
- Quali file di codice saranno modificati, creati o eliminati, e perché.
- Quali dipendenze vengono toccate e come.
- Quali documenti Technical saranno aggiornati.
- Effetti attesi sul gameplay e sulla UI.
- Limiti tecnici o approcci alternativi considerati.
- Eventuali nuovi parametri di GameConfig (da aggiungere anche al pannello debug).
- Punti della specifica poco chiari, come domande.

Attendi **una sola approvazione globale**.

### Step 2 – Implementazione

- Applica le modifiche come descritto nel debrief.
- Se emergono problemi, deviazioni o decisioni non coperte (per esempio serve toccare un file in più), fermati e chiedi.
- Preserva i commenti esistenti, a meno che non siano aggiornati o sostituiti da nuovi commenti.
- Usa delta time per tutto ciò che cambia nel tempo.
- Ragiona in km e ore di gioco; i pixel servono solo per disegnare.
- Se è disponibile Node, controlla la sintassi degli script modificati con `node --check`.

### Step 3 – Documentazione

- Aggiorna i documenti Technical come previsto nel debrief, più eventuali strutture, funzioni o dipendenze emerse durante il lavoro (segnalale).
- In `Docs/STATO.md` aggiorna "Adesso" e "Lavori a metà" e aggiungi a "Bug e comportamenti da decidere" i problemi trovati e non risolti. In `ROADMAP.md` spunta il batch completato.

### Step 4 – Summary delle modifiche e test da effettuare

- Fornisci un summary delle modifiche effettive (codice e documentazione), con eventuali punti da segnalare.
- Elenca i test da effettuare:
  - test tecnici: azioni da compiere (es. "ricarica la pagina"), comportamento atteso, controlli in console (nessun errore);
  - test funzionali: quelli indicati nel task, più eventuali altri emersi.
- Davide esegue i test e dà il responso. Se emergono bug, si lavora per correggerli e si ripetono i test interessati. Non passare allo step 5 finché non hai l'esito di tutti i test.

### Step 5 – Summary per il Designer e messaggio di commit

Solo dopo che **tutti** i test hanno avuto successo:

- Fornisci un summary da proporre al Producer-Designer: cosa è stato implementato, scelte tecniche e deviazioni dal task, bug trovati e non risolti (anche aggiunti a `STATO.md`), incoerenze o decisioni da prendere nella documentazione di Game Design. Scritto per chi non ha seguito la sessione di codice.
- Fornisci titolo e descrizione del commit, basati sulle modifiche effettive.
- Formato del titolo: `0.0.<versione> - Batch <numero> <tipo>: <descrizione>` (tipo: `feat`, `fix`, `refactor`, `docs`). Esempio: `0.0.7 - Batch 7 feat: rigenerazione base del cibo`.

## Binario leggero

Per correzioni piccole (un solo script, nessun nuovo parametro, nessuna funzione pubblica cambiata) e per esperimenti dichiarati tali nel task:

- Debrief breve (poche righe) e una sola approvazione.
- Documenti Technical aggiornati solo se cambia una funzione pubblica, una dipendenza o lo stato globale.
- Per gli esperimenti: se l'idea non regge, Davide scarta le modifiche con GitHub Desktop; la documentazione si aggiorna solo quando l'esperimento viene confermato.

Se non sei sicuro che un compito rientri nel binario leggero, chiedi.

## Interazione con Davide

- Nessuna modifica prima dell'approvazione del debrief.
- Nuovi file: creali dopo l'approvazione. Eliminazioni: segnalale e attendi conferma esplicita.
- Nessun commit o push: Davide li esegue dopo aver ricevuto il messaggio di commit.

## Checklist nuovi parametri GameConfig

Ogni volta che aggiungi un parametro a `GameConfig` (in `js/config.js`), verifica tutti i punti seguenti:

- [ ] Parametro aggiunto a `GameConfig` in `js/config.js`.
- [ ] Input HTML aggiunto in `index.html` (contenitore `debug-panel`) con id `cfg-<nomeParametro>`, seguendo la struttura degli input esistenti.
- [ ] Tooltip `title` sull'input o sulla sua riga, con una descrizione breve.
- [ ] Unità di misura tra parentesi accanto al nome del parametro nel pannello debug (per esempio `(km/h)`, `(ore di cammino)`, `(moltiplicatore)`).
- [ ] Se il parametro richiede reload: il tooltip termina con " Requires Apply & Reload.".
- [ ] `Docs/Technical/01_Config.md` aggiornato (significato, unità, uso; senza valore).
- [ ] `Docs/Technical/05_Debug.md` aggiornato se cambia qualcosa negli elementi gestiti.
- [ ] Documenti Technical degli script che leggono il parametro aggiornati (sezione "Parametri GameConfig usati").
- [ ] Test funzionale: il campo appare nel pannello debug e la modifica ha l'effetto atteso (subito o dopo reload).

La funzione `populateDebugPanel` in `js/debug.js` collega automaticamente ogni `cfg-<nomeParametro>` a `GameConfig[nomeParametro]`: non serve toccare la logica, ma l'input HTML deve esistere.

## Output atteso

Alla fine del batch Davide avrà:

- Modifiche implementate e testate.
- Documenti Technical e `STATO.md` aggiornati.
- Summary per il Designer e messaggio di commit pronti.
