# js/debug.js

## Scopo

Gestisce il pannello di debug HTML e il pannello lavoratori locali. Collega gli input HTML ai parametri di `GameConfig` in tempo reale, e implementa l'assegnazione e la rimozione dei lavoratori locali sulle celle selezionate.

È caricato in fondo al body di `game.html`, dopo gli elementi HTML che referenzia. Il pannello riguarda solo il gioco di oggi: i numeri della mappa nuova si cambiano nel pannello dell'editor (`12_MapEditor.md`).

## Elementi HTML gestiti

### Pannello debug

- `debug-toggle` – pulsante per mostrare/nascondere il pannello.
- `debug-panel` – div contenitore del pannello.
- `cfg-<nomeParametro>` – un input per ogni parametro di `GameConfig` (oggi tutti i parametri sono presenti nel pannello): numerico per i parametri numerici, casella di spunta (`type="checkbox"`) per gli interruttori booleani (`starvationEnabled`, `growthEnabled`, sezione "Population"). Ogni riga ha un tooltip nativo (`title` sull'elemento `<label>`) con una breve descrizione; i parametri strutturali terminano con "Requires Apply & Reload.". Il testo di ogni etichetta riporta, tra parentesi accanto al nome, l'unità di misura del parametro (in inglese, per esempio "(km/h)", "(walking hours)"). Se un parametro cambia unità o ne viene aggiunto uno, aggiornare l'etichetta in `game.html`. Le righe sono raggruppate in sezioni con un titolo (`<h4>`) e, dentro ogni sezione, ordinate alfabeticamente per testo dell'etichetta: un nuovo parametro va nella sezione che gli compete, al posto giusto in ordine alfabetico.
- `debug-reset` – pulsante "Reset to Defaults".
- `debug-apply` – pulsante "Apply & Reload".

### Pannello lavoratori locali

- `local-worker-panel` – div contenitore, nascosto di default.
- `local-worker-info` – testo con coordinate della cella e numero lavoratori.
- `local-worker-add` – pulsante `+`.
- `local-worker-remove` – pulsante `-`.

## Funzioni principali

### populateDebugPanel()

Scorre tutte le proprietà di `GameConfig`. Per ogni chiave:

- Cerca un elemento HTML con id `cfg-<chiave>`.
- Se è una casella di spunta: imposta `input.checked = !!GameConfig[key]` e aggiunge un listener `change` che scrive in `GameConfig[key]` il booleano `checked`.
- Altrimenti imposta il valore con `input.value = GameConfig[key]` e aggiunge un listener `input` che, al cambiamento, aggiorna `GameConfig[key]` con il valore parsato come float. Se il valore non è un numero valido, viene ignorato.
- Stampa in console il valore aggiornato.

Viene chiamata ogni volta che il pannello debug viene aperto. Nota: a ogni apertura aggiunge nuovi listener agli input senza rimuovere i precedenti (effetto innocuo, ma i log in console si moltiplicano).

### updateLocalWorkerPanel()

Mostra o nasconde il pannello `local-worker-panel` in base allo stato:

- Se `selectedLocalCell && gameState === 'settlement'`: mostra il pannello e aggiorna il testo con coordinate e `assignedWorkers`.
- Altrimenti: nasconde il pannello.

Viene chiamata da `updateInfoText()` e da `update()` in `main.js`, e dai listener dei bottoni `+` e `-`.

## Listener

### debug-toggle

Al click:

- Se il pannello è nascosto, lo mostra e chiama `populateDebugPanel()`.
- Se il pannello è visibile, lo nasconde.

### debug-reset

Al click:

- Scorre tutte le chiavi di `defaultConfig` (copia dei valori di default veri, creata all'avvio con `{ ...GameConfigDefaults }`).
- Ripristina `GameConfig[key]` con il valore di default.
- Aggiorna il campo HTML corrispondente (`checked` per le caselle di spunta, `value` per gli altri).
- Cancella la configurazione salvata in `localStorage`.
- Mostra un alert per ricordare che alcune modifiche (es. `hexCenterDistanceKm`, `pixelsPerKm`, `worldWidth`, `worldHeight`) richiedono il reload.

### debug-apply

Al click: salva i valori correnti di `GameConfig` in `localStorage` (chiave `GAME_CONFIG_STORAGE_KEY`), booleani compresi, e ricarica la pagina (`location.reload()`). Serve per applicare modifiche ai parametri strutturali. I valori salvati restano anche dopo "Restart" del game over (che ricarica la pagina).

### local-worker-add

Al click, se una cella locale è selezionata e `gameState === 'settlement'`:

1. Verifica che `settlement.unassignedPopulation > 0`. Il lavoratore viene sempre preso dalla popolazione non assegnata, mai dai gatherer disponibili (`pop.availableWorkers`).
2. Cerca il Pop `gatherer` in `settlement.pops`. Se non esiste, lo crea e lo aggiunge.
3. Incrementa `cell.assignedWorkers`.
4. Decrementa `settlement.unassignedPopulation`.
5. Incrementa `settlement.localGatherers`.
6. Incrementa `pop.totalWorkers` e `pop.localWorkers`.
7. Chiama `updateInfoText()`, `updateSettlementText()`, `updateLocalWorkerPanel()`, `updateCellWorkerLabels()`.

### local-worker-remove

Al click, se una cella locale è selezionata e `gameState === 'settlement'`:

1. Verifica che `cell.assignedWorkers > 0`.
2. Cerca il Pop `gatherer`. Se esiste e ha `localWorkers > 0`:
   - Decrementa `cell.assignedWorkers`.
   - Incrementa `settlement.unassignedPopulation`.
   - Decrementa `settlement.localGatherers`.
   - Decrementa `pop.totalWorkers` e `pop.localWorkers`.
3. Aggiorna pannelli ed etichette.

Il lavoratore tolto torna quindi popolazione non assegnata, non gatherer disponibile.

## Variabili globali

- `defaultConfig` – copia dei valori di default veri di `GameConfig`, creata all'avvio con `{ ...GameConfigDefaults }`. Usata dal pulsante "Reset to Defaults".

## Dipendenze in ingresso

- `game.html` – carica lo script dopo i pannelli HTML.
- `js/main.js` – chiama `updateLocalWorkerPanel()`.

## Dipendenze in uscita

- `js/config.js` – per `GameConfig`, `GameConfigDefaults` (da cui crea `defaultConfig`) e `GAME_CONFIG_STORAGE_KEY`.
- `js/world.js` – per `getCell` (usato nei listener `+` e `-`).
- `js/units.js` – per `settlement` e `Pop`.
- `js/main.js` – per `updateInfoText`, `updateSettlementText`, `updateCellWorkerLabels`, `gameState`, `selectedLocalCell`.

## Parametri GameConfig usati

Nessuno direttamente. Legge e scrive su `GameConfig` in modo generico, tramite iterazione sulle chiavi.

## Stato globale modificato

- `GameConfig` (tutti i parametri modificabili dal pannello).
- `settlement` (tramite i listener `+` e `-`).
- Il Pop `gatherer` in `settlement.pops`.
- Le celle della griglia (`assignedWorkers`).

## Note per modifiche

- L'ordine di caricamento è critico: `debug.js` deve essere caricato **dopo** i pannelli HTML, altrimenti gli `addEventListener` falliscono con errore "Cannot read properties of null".
- Per aggiungere un nuovo parametro al pannello debug, occorre:
  1. Aggiungerlo a `GameConfig` in `config.js`.
  2. Aggiungere un input HTML in `debug-panel` con id `cfg-<nomeParametro>`.
  3. Il resto è automatico: `populateDebugPanel` lo troverà e lo collegherà.
- Il pannello gestisce solo numeri (float) e booleani (caselle di spunta). Un nuovo interruttore va dichiarato booleano in `GameConfig` e messo nel pannello come `<input type="checkbox" id="cfg-<nome>">`.
- Sezioni nel Batch 8: nuova sezione "Population" (tra "Information" e "Settlement") con Growth, Growth Rate, Growth Reserve, Starvation, Starvation Death Rate; in "Expedition area & cell choice" aggiunto Cell Score Horizon e tolti Cell Abandon Threshold, Cell Score Density Weight e Cell Score Distance Weight. Tutti si applicano subito, senza reload.
- I parametri di crescita del settlement (`settlementGrowthPerPerson`, `settlementMinAreaKm2`, `settlementMinVisualRadiusPx`, `hoursWalkingRadius`) e `areaRadiusHours` sono già presenti nel pannello debug e vengono collegati automaticamente da `populateDebugPanel`.
- Parametri di rigenerazione e allerta: `forageRegenRate` è nella sezione "Gathering" (dopo "Density Reduction/Food"), `alertStepDensity` nella sezione "Information" (al posto del vecchio `cellWarningThreshold`, rimosso dal pannello). Entrambi si applicano subito, senza reload.
- I valori salvati con "Apply & Reload" prevalgono sui default di `config.js`: dopo un ribilanciamento dei default usare "Reset to Defaults" e ricaricare.
- I pulsanti `+` e `-` non devono ricalcolare le allerte: lo fa `updateCellAlerts()` in `main.js` al frame successivo. Se la cella ha lavoratori liberati automaticamente (cella urbanizzata, `freeWorkersFromUrbanizedCells` in `main.js`), l'assegnazione si aggiorna senza passare da questo script.
- Il pannello non ha un pulsante "Salva preset" o "Carica preset".
- Se si modifica la logica di assegnazione lavoratori, verificare che `settlement.localGatherers`, `pop.localWorkers` e `cell.assignedWorkers` siano sempre coerenti.
- Se si aggiunge una nuova funzione chiamata da `main.js`, dichiararla prima dei listener per evitare errori di hoisting.