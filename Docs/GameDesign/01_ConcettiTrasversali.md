# Concetti Trasversali

## Scopo

Questo documento raccoglie i concetti condivisi tra tutti i sistemi di gioco. Serve come riferimento rapido per comprendere le entità principali, la terminologia e le relazioni generali tra i moduli.

---

## Loop di gioco minimo

1. Osservi la mappa 2D con il tuo insediamento (settlement).
2. Selezioni un gruppo di persone e le assegni a un compito (raccogliere cibo, cacciare, raccogliere legna). Nel prototipo attuale esiste solo la raccolta di cibo.
3. Il gruppo si sposta in tempo reale, consuma cibo durante il viaggio, raggiunge la risorsa, la sfrutta, torna.
4. La risorsa arriva all'insediamento: è disponibile per sfamare o costruire.
5. Puoi mettere in pausa per ripianificare o accelerare per vedere gli effetti nel tempo.

---

## Entità principali

### Settlement (Insediamento)

- È il punto di riferimento della tribù. Nel prototipo attuale si chiama "campo" o "accampamento"; diventerà una città con il progresso del gioco. Nella documentazione usiamo il termine "settlement" per coerenza a lungo termine.
- **Occupazione spaziale**: il settlement occupa una cella specifica della mappa (la "cella del settlement"). La sua posizione coincide con il centro di quella cella. Visivamente il settlement è il suo cerchio marrone: la cella non ha un bordo dedicato.
- Contiene le scorte di cibo e la popolazione non assegnata.
- Ha un'area occupata (per ora circolare, in futuro plasmata dal terreno) che cresce con la popolazione. Il cerchio è centrato sul centro della cella del settlement. Se l'area cresce oltre la cella, il cerchio si estende sulle celle adiacenti e la loro `urbanizedFraction` aumenta di conseguenza.
- Ha un raggio locale entro il quale i lavoratori possono essere assegnati direttamente alle celle esagonali per la raccolta.
- Può essere selezionato per gestire la raccolta locale e vedere il riepilogo giornaliero.

### Pop (Gruppo di persone)

- Un Pop rappresenta un insieme di individui con le stesse caratteristiche (occupazione, cultura, religione, status, etnia).
- Per il prototipo attuale esiste solo il Pop `gatherer` (raccoglitori).
- Ogni Pop ha:
  - `totalWorkers`: numero totale di individui appartenenti al Pop.
  - `availableWorkers`: lavoratori disponibili al settlement, pronti per essere assegnati a nuove spedizioni.
  - `assignedWorkers`: lavoratori che fanno parte di una spedizione, anche mentre questa riposa al settlement.
  - `localWorkers`: lavoratori assegnati alla raccolta locale nelle celle attorno al settlement.
- I lavoratori non tornano automaticamente al pool `unassignedPopulation`; serve un'azione esplicita del giocatore.

### Expedition (Spedizione)

- Un gruppo mobile di lavoratori prelevati da un Pop.
- Ha uno stato (`travellingToArea`, `gathering`, `returningToSettlement`, `resting`, `movingToCell`).
- Ha un inventario con cibo raccolto e provviste.
- Può avere un'area di raccolta assegnata o cercare liberamente entro un raggio mobile (modalità automatica). In entrambi i casi non lavora negli esagoni del raggio locale.
- Consuma provviste durante il viaggio e la raccolta.
- Dopo il rientro la spedizione riposa e poi riparte sempre con la propria squadra: i lavoratori tornano al Pop solo sciogliendola (tasto C).

### Hex (Cella esagonale)

- Unità spaziale della griglia esagonale.
- Ogni esagono ha un centro, un raggio (vertice-centro) e un'area.
- La distanza tra i centri di esagoni adiacenti è uniforme in tutte le direzioni (nessun bias diagonale).
- Contiene valori di densità per risorse naturali (es. `forageDensity`), e un valore `urbanizedFraction` che indica quanta parte dell'esagono è coperta da un settlement.
- Tiene traccia del cibo raccolto oggi (`foodGatheredToday`) e del cibo raccolto ieri (`gatheredDaily`).

### Branchi (Herd)

*Non implementato.*

- Entità mobili di grandi animali (es. cervi, bisonti).
- Hanno specie, numero di capi, habitat preferito.
- Si muovono lentamente nell'habitat e si riproducono se non disturbati.
- La caccia riduce il numero di capi e produce carne e pelli.
- Se scendono sotto una soglia, si estinguono localmente.

---

## Griglia esagonale

Vale per il gioco di oggi. La mappa nuova usa una griglia nascosta a quadrati, e il gioco ci passa nello Sprint 0.0.2 "La raccolta per zone" (vedi `02_Mappa_Risorse.md`, "Griglia di calcolo").

La mappa è composta da una griglia di esagoni point-top (vertice in alto). Ogni esagono rappresenta un'area di riferimento con distanza tra centri adiacenti pari a 1 km.

- **Raggio** (vertice-centro): ~0.577 km
- **Larghezza** (lato a lato): 1 km
- **Altezza** (vertice a vertice): ~1.155 km
- **Area**: ~0.866 km²
- **Distanza tra centri adiacenti**: 1 km, uniforme in tutte le 6 direzioni

La conversione in pixel dipende dal parametro `pixelsPerKm` (valore in `config.js`).

---

## Risorse naturali

Le risorse naturali sono rappresentate come layer di densità distribuiti sugli esagoni.

| Layer              | Descrizione                                      |
| ------------------ | ------------------------------------------------ |
| `forageDensity`    | Vegetazione raccoglibile (bacche, erbe, radici). |
| `forestDensity`    | Alberi per legna.                                |
| `smallGameDensity` | Piccola fauna terrestre (conigli, uccelli).      |
| `fishDensity`      | Pesci, solo in celle d'acqua.                    |
| `fertility`        | Fertilità del suolo per futura agricoltura.      |

Nel prototipo attuale è implementato solo `forageDensity`.

La raccolta riduce la densità solo dell'esagono esatto su cui lavorano i lavoratori.

---

## Urbanized fraction

Ogni esagono ha un valore `urbanizedFraction` (tra 0 e 1) che rappresenta quanta parte dell'esagono è coperta da un settlement.

- `urbanizedFraction = 0`: esagono libero, raccolta al 100%.
- `urbanizedFraction = 1`: esagono interamente coperto da settlement, non raccoglibile.
- Valori intermedi: il cibo totale disponibile è proporzionale all'area libera; a parità di cibo raccolto, la densità dell'esagono cala più in fretta (formule in `02_Mappa_Risorse.md`).

Il calcolo avviene trattando l'esagono come cerchio equivalente e intersecandolo con il cerchio del settlement.

---

## Stati di conoscenza

*Non implementato (vedi `Docs/CATALOGO.md`, area INF).*

Ogni unità o risorsa può essere conosciuta in tre modi:

- **Certa**: nel raggio visivo del giocatore.
- **Da report**: valida all'ultimo messaggio ricevuto, può essere falsificata.
- **Proiettata**: posizione stimata in base a velocità e ultime informazioni note.

Anche dati come felicità, scorte o produzione sono mediati da chi li riporta.

---

## Tempo

- Il mondo scorre sempre.
- Il giocatore può mettere in pausa, accelerare o rallentare.
- Un giorno di gioco dura pochi secondi reali (parametro `dayLengthSeconds`).
- Il consumo di cibo della popolazione al settlement avviene a fine giornata, e con esso il controllo di fame e crescita (dal Batch 8, vedi `05_Popolazione.md`).
- Le spedizioni consumano provviste in modo continuo durante il viaggio e la raccolta.

---

## UI e feedback

- Pannello info in alto a destra per dettagli su spedizioni, esagoni o riepilogo settlement.
- Pannello debug per modificare parametri in tempo reale.
- Pannello lavoratori locali con bottoni `+` e `-`.
- Esagoni colorati in base alla densità.
- Raggio locale mostrato come bordo esterno giallo degli esagoni al confine.
- Numeri sopra gli esagoni con lavoratori assegnati.
- Triangoli persistenti in quattro colori (giallo, arancione, rosso, nero) per esagoni con lavoratori sotto i livelli di allerta.
- Banner notifiche in alto a destra, sotto eventuali menu, in colonna, dismissibili con click destro. *Non implementato.*

---

## Interazioni tra sistemi

- La **raccolta locale** usa i lavoratori del Pop gatherer, riduce la densità degli esagoni entro il raggio locale e aggiorna le scorte del settlement.
- Le **spedizioni** prelevano lavoratori dal Pop gatherer, si muovono sulla mappa, raccolgono dagli esagoni e riportano il cibo al settlement.
- Il **consumo** di cibo dipende dalla popolazione al settlement; le squadre fuori consumano le proprie riserve e non mangiano due volte (dal Batch 8, chiude B11).
- La **tecnologia** (futura) influenzerà velocità di raccolta e sblocco di nuovi compiti.
- La **diplomazia** e le **fazioni** (future) potranno modificare la fedeltà dei Pop e l'accesso alle risorse.