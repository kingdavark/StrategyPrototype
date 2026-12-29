# Architettura Generale

## Scopo

Questo documento descrive lo stack tecnologico, la struttura dei file, le convenzioni di codice e l'architettura generale del prototipo. Serve come punto di ingresso per comprendere come è organizzato il progetto.

## Stack tecnologico

- Linguaggio: JavaScript (ES6+)
- Gestione moduli: script globali, nessun build; possibile migrazione a moduli ES6 con Vite in futuro

Il progetto ha due pagine indipendenti, che si aprono con doppio clic e non condividono script né dati:

| Pagina | Cosa apre | Motore |
| --- | --- | --- |
| `index.html` | La mappa nuova e il suo editor (dal Batch 0.0.0.1) | Phaser 4.3 in copia locale (`lib/`), senza rexBoard |
| `game.html` | Il gioco di oggi, invariato fino allo Sprint 0.0.2 | Phaser 3 da CDN, più il plugin rexBoard caricato nella `preload()` di `main.js` |

## Struttura file

Mappa nuova (`index.html`):

- `css/map.css` – stili della pagina della mappa
- `lib/phaser-4.3.0.min.js` – copia locale di Phaser 4.3
- `js/map/mapConfig.js` – tutti i numeri della mappa
- `js/map/mapCore.js` – dati e regole della mappa, senza disegno; gira anche in Node
- `js/map/mapView.js` – disegno
- `js/map/mapFiles.js` – salvataggio e apertura delle mappe, copia in Chrome
- `js/map/mapEditor.js` – pennelli, pannelli, Annulla, etichetta e messaggi
- `js/map/mapMain.js` – avvio di Phaser, vista e mouse

Gioco di oggi (`game.html`):

- `game.html` – pagina del gioco e pannelli HTML, carica Phaser e gli script
- `css/style.css` – stili per UI HTML sovrapposta
- `js/config.js` – parametri di gioco centralizzati nell'oggetto `GameConfig`
- `js/world.js` – griglia esagonale spaziale, layer di densità, query spaziali
- `js/units.js` – classi per Pop, Expedition e oggetto settlement
- `js/resources.js` – logica di raccolta, consumo, deterioramento (futuro)
- `js/ui.js` – interfaccia utente, pannelli, tooltip (futuro)
- `js/time.js` – gestione pausa/play/velocità
- `js/main.js` – scena Phaser, input, rendering, raccolta locale, previsioni
- `js/debug.js` – pannello debug e assegnazione lavoratori locali

Documentazione tecnica (uno per script):

- `Docs/Technical/00_ArchitetturaGenerale.md` – questo documento
- `Docs/Technical/01_Config.md` – `js/config.js`
- `Docs/Technical/02_World.md` – `js/world.js`
- `Docs/Technical/03_Units.md` – `js/units.js`
- `Docs/Technical/04_Main.md` – `js/main.js`
- `Docs/Technical/05_Debug.md` – `js/debug.js`
- `Docs/Technical/06_Time.md` – `js/time.js`
- `Docs/Technical/07_Resources.md` – `js/resources.js`
- `Docs/Technical/08_UI.md` – `js/ui.js`
- `Docs/Technical/09_MapConfig.md` – `js/map/mapConfig.js`
- `Docs/Technical/10_MapCore.md` – `js/map/mapCore.js`
- `Docs/Technical/11_MapView.md` – `js/map/mapView.js`
- `Docs/Technical/12_MapEditor.md` – `js/map/mapEditor.js`
- `Docs/Technical/13_MapMain.md` – `js/map/mapMain.js`
- `Docs/Technical/14_MapFiles.md` – `js/map/mapFiles.js`

## Ordine di caricamento degli script

Gli script sono globali e dipendono l'uno dall'altro, quindi l'ordine conta.

In `index.html`: Phaser, `mapConfig.js`, `mapCore.js`, `mapView.js`, `mapFiles.js`, `mapEditor.js`, `mapMain.js`. Ognuno usa solo quelli che lo precedono.

In `game.html`:

1. Phaser (CDN)
2. `config.js` (definisce GameConfig e funzioni derivate)
3. `world.js` (usa GameConfig per la geometria esagonale e le dimensioni della griglia)
4. `units.js` (usa GameConfig e world)
5. `resources.js`
6. `ui.js`
7. `time.js`
8. `main.js` (inizializza la scena Phaser)
9. `debug.js` (collega il pannello HTML, caricato dopo gli elementi DOM)

## Architettura ad alto livello

### Mappa nuova

Le dipendenze vanno in una sola direzione: `mapMain` passa mouse e tempo a `mapEditor`, che modifica il mondo di `mapCore` e chiede a `mapView` di ridisegnarlo. `mapFiles` legge e scrive il mondo su file, e l'editor lo avvisa a ogni modifica. Il nucleo non conosce gli altri. I ritocchi a mano sono separati dalla base generata, quindi restano quando cambiano regole e impostazioni.

### Gioco di oggi

Il gioco è organizzato in moduli con responsabilità separate:

- **Configurazione**: `GameConfig` centralizza tutti i parametri di gioco. Nessuna costante di gioco hardcoded nel resto del codice.
- **Mondo**: la griglia esagonale spaziale (via rexBoard) e i layer di densità vivono in `world.js`. Espone funzioni di query e modifica (es. `getCell`, `worldToCell`, `cellToWorld`, `reduceCellDensity`).
- **Entità**: le classi `Pop`, `Expedition` e l'oggetto `settlement` sono in `units.js`. Gestiscono la logica di lavoratori e spedizioni (consumo delle riserve, fame in spedizione, punteggio delle celle, partenza con le provviste). Per i messaggi al giocatore `units.js` chiama `showTempMessage` di `main.js`, se definita: è l'unica dipendenza da `units.js` verso `main.js`.
- **Popolazione**: il ciclo giornaliero (razione, fame al settlement, crescita) e il game over sono in `main.js`; i dati (accumulatori e contatori giornalieri) stanno in `settlement`.
- **Tempo**: `TimeManager` in `time.js` controlla la velocità di simulazione e fornisce il delta di gioco.
- **Scena e rendering**: `main.js` crea la scena Phaser, gestisce l'input, disegna griglia, pop, campo e indicatori, e implementa la raccolta locale e le previsioni.
- **Debug**: `debug.js` collega gli input HTML del pannello debug ai parametri di `GameConfig` e gestisce l'assegnazione dei lavoratori locali.

## Ciclo di aggiornamento (game loop)

Nella mappa nuova il ciclo è in `13_MapMain.md`: la mappa si ricalcola solo quando qualcosa cambia, non a ogni frame.

Nel gioco di oggi Phaser chiama `update(time, delta)` in `main.js` a ogni frame. Tutta la logica usa il tempo di gioco (delta scalato dalla velocità), non il numero di frame. Il dettaglio è in `04_Main.md`.

1. **Tempo**: `TimeManager` calcola il delta di gioco (`delta reale * velocità`, 0 in pausa) e il tempo cumulativo `gameTimeSec`.
2. **Urbanizzazione**: se la popolazione del settlement è cambiata, vengono ricalcolate le frazioni urbanizzate delle celle.
3. **Spedizioni**: ogni spedizione aggiorna la propria macchina a stati (viaggio, raccolta, rientro, riposo o attesa di provviste). Fuori dal settlement consuma le proprie riserve (prima provviste, poi cibo) e senza riserve può perdere membri. La raccolta è continua: non ha una durata fissa, prosegue finché scatta una condizione di rientro. Dettagli in `03_Units.md`.
4. **Raccolta locale, rigenerazione e allerte**: le celle totalmente urbanizzate o uscite dal raggio locale liberano i loro lavoratori; le celle con lavoratori assegnati entro il raggio locale producono cibo in modo continuo; tutte le celle si rigenerano verso il tetto; poi si ricalcolano le allerte.
5. **Ciclo giorno**: ogni `dayLengthSeconds` di tempo di gioco chi è al settlement mangia dalla razione (le spedizioni fuori no), chi resta senza razione può morire, la tribù cresce se la scorta basta, e vengono aggiornati i contatori giornalieri. Con la popolazione totale a 0 il gioco finisce (game over).
6. **Interfaccia e disegno**: pannelli e mappa vengono aggiornati e ridisegnati.

La rigenerazione della vegetazione raccoglibile è implementata (`updateForageRegeneration` in `world.js`, logistica verso il tetto per cella, chiamata ogni frame da `main.js`). Allerte a quattro livelli, previsioni della cella e capacità sostenibile sono calcolate da funzioni separate dalla visualizzazione.

## Convenzioni di codice

- **Lingua**: tutto il codice, i commenti e i nomi dei file sono in inglese. Questo include nomi di variabili, funzioni, classi, messaggi di commit e documentazione tecnica interna al codice.
- **Documenti di design**: possono restare in italiano, in quanto rivolti alla progettazione e non all'implementazione.
- **Commenti**: preservare i commenti già presenti. Aggiungere nuovi commenti solo se necessari.
- **Delta time**: tutte le funzioni di update che modificano posizioni, timer o valori nel tempo devono utilizzare il delta time. Non si devono usare valori fissi per frame.
- **Ricerca spaziale e raggi**: quando si definisce un raggio (es. `areaRadius`, `localGatherRadius`), la selezione delle celle deve essere sempre limitata da una distanza circolare dal centro, non da un riquadro rettangolare. Il loop può iterare su un rettangolo di celle, ma ogni cella deve essere testata con `Phaser.Math.Distance.Between(...) <= raggio`.
- **Game state**: le modalità di gioco devono essere separate. Esempio: la selezione del campo attiva lo stato "gestione campo", in cui i click sulla mappa hanno significato diverso. Non si devono mischiare input di stati diversi.
- **Configurazione**: ogni nuovo parametro di gioco deve essere aggiunto a `GameConfig`, esposto nel pannello di debug e usato dinamicamente nel codice, evitando costanti locali derivate. Unica eccezione attuale: le costanti geometriche della griglia in `world.js`, calcolate all'avvio (per cambiarle serve ricaricare la pagina).
- **Unità di misura**: le logiche di gioco ragionano in km e ore di gioco; i pixel servono solo per il disegno.
- **Raccolta puntuale**: la raccolta riduce la densità solo della cella esatta, non delle celle vicine.

## Documentazione tecnica per script

Ogni documento Technical per script contiene:

- **Scopo** – descrizione breve di cosa fa lo script.
- **Funzioni principali** – elenco delle funzioni pubbliche con input/output.
- **Dipendenze in ingresso** – chi chiama questo script.
- **Dipendenze in uscita** – cosa questo script chiama.
- **Parametri GameConfig usati** – quali parametri legge.
- **Stato globale modificato** – quali variabili globali tocca.
- **Note per modifiche** – avvertenze utili a chi modifica lo script.

Questo permette di capire l'impatto di una modifica senza dover leggere tutto il codice.

## Repository

Il codice è ospitato su un repository Git (GitHub). Ruoli e flusso di lavoro sono descritti in `CLAUDE.md` e in `Docs/Skills/`: Producer e Designer lavorano sui documenti, il Programmatore sul codice, ognuno in un thread del progetto; commit e push li fa Claude dopo l'ok di Davide. Il repository contiene tutto il necessario per eseguire il prototipo localmente.

## Riferimenti incrociati

- I documenti di Game Design costituiscono la specifica di riferimento per il comportamento del gioco. Non vanno mai modificati dall'agente di programmazione.
- I documenti Technical descrivono l'implementazione tecnica e devono essere aggiornati dall'agente di programmazione quando vengono introdotte nuove strutture dati, funzioni o dipendenze.