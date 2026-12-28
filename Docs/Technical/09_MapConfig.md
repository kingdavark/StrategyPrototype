# js/map/mapConfig.js

## Scopo

Contiene tutti i numeri della mappa: dimensioni, impostazioni, regole, generatore, pennelli, soglie di disegno. È distinto da `GameConfig` (`01_Config.md`), che contiene i numeri del gioco di oggi. I valori stanno solo nel file, con un commento e l'unità di misura accanto a ciascuno; qui se ne descrive il significato.

Espone l'oggetto globale `MapConfig` nel browser e lo stesso oggetto come modulo in Node.

## Convenzioni

- Distanze in km, altitudini in metri, pendenze in metri per km, tutto il resto in frazioni da 0 a 1.
- Un intervallo `[da, a]` è graduale: effetto nullo prima di "da", pieno dopo "a".
- `settingLimits` e `ruleLimits` danno i limiti dei valori modificabili dal pannello: il nucleo riporta al limite più vicino ciò che li supera.

## Sezioni

| Sezione | Contenuto | Chi la usa |
| --- | --- | --- |
| `map` | Larghezza e altezza della mappa, lato della cella nascosta (km) | `mapCore` |
| `settings`, `settingLimits` | Seme, cima più alta (`highestPeakM`, m), montagne, fiumi, pioggia, boschi di una mappa nuova | `mapCore`, `mapEditor` |
| `rules`, `ruleLimits` | Le sette regole modificabili dal pannello (sotto) | `mapCore`, `mapEditor` |
| `water` | Effetto dell'acqua sulla riva, portata necessaria per un fiume (minore in montagna), larghezza dei fiumi, valle scavata da un fiume disegnato | `mapCore`, `mapEditor` |
| `lakes` | Dove nasce un lago lungo un fiume, la sua forma, quando una conca si riempie | `mapCore` |
| `soil`, `fertility`, `forest`, `stone`, `food` | Soglie di suolo, fertilità, boschi, pietra e cibo | `mapCore` |
| `ruleNoise` | Ampiezza delle variazioni locali di suolo, boschi e pietra (km) | `mapCore` |
| `generator` | Forma del terreno e distribuzione della pioggia, decise dal seme | `mapCore` |
| `brushes` | Larghezza, intensità, durata minima di un clic, passo delle pennellate, fiumi e laghi disegnati | `mapCore`, `mapEditor` |
| `undoSteps` | Passi di Annulla | `mapEditor` |
| `view` | Scala di disegno, passo delle linee di quota, limiti dello zoom, durata dei messaggi, icone, altezza oltre cui non si disegnano alberi generati, soglie dei nomi dei luoghi | `mapView`, `mapEditor`, `mapMain` |

### Regole modificabili dal pannello

- `rainMoistureMax` (frazione): umidità massima data dalla sola pioggia.
- `waterMoistureMax` (frazione): umidità massima data dalla sola acqua vicina.
- `smallRiverReachKm`, `bigWaterReachKm` (km): distanza a cui l'effetto dell'acqua scende a circa un terzo, per i fiumi piccoli e per fiumi grandi e laghi.
- `minRiverLengthKm` (km): i fiumi generati più corti non si disegnano. Non sposta i laghi.
- `slopeFertilityLossMax`, `altitudeFertilityLossMax` (frazione): fertilità persa al massimo per pendenza e per quota.

## Dipendenze in ingresso

- `index.html` – carica lo script subito dopo Phaser.
- `js/map/mapCore.js`, `mapView.js`, `mapEditor.js`, `mapMain.js` – leggono i valori.

## Dipendenze in uscita

Nessuna.

## Stato globale modificato

- `MapConfig`: oggetto globale, mai modificato dopo il caricamento. I valori in uso stanno nel mondo (`world.settings`, `world.rules`).

## Note per modifiche

- `settings.highestPeakM` allunga o accorcia il terreno sopra `generator.lowlandM` e fa da limite ai ritocchi; le pianure non cambiano. Le soglie di roccia, alberi, neve e fertilità restano in metri assoluti, quindi con cime più alte aumentano roccia e neve.
- `generator.reliefScaleM` trasforma in metri le altezze interne del generatore: cambiarlo cambia tutte le mappe, pianure comprese.
- Qualsiasi modifica a `generator`, `lakes` o alle soglie di portata di `water` cambia le mappe già generate dallo stesso seme.
- Una regola nuova da mostrare nel pannello va aggiunta a `rules`, a `ruleLimits` e all'elenco `RULES` di `mapEditor.js` (etichetta, unità, descrizione).
