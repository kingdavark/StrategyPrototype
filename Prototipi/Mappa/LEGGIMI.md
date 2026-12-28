# Prova dello strumento di mappa

Fatta in chat dal Producer il 24/12/2026 per scegliere motore e griglia (D5, motore e architettura del mondo). È la base del Batch 9: il Programmatore la ricontrolla, la porta nel gioco e poi elimina questa cartella. Non fa parte del gioco.

Si apre con doppio clic su `index.html`, in un browser con WebGL (la grafica accelerata). I ritocchi restano solo in quel browser.

## File

- `mapcore.js` – il nucleo: dati e regole, nessun disegno. Gira anche in Node, con `require('./mapcore.js')`.
- `index.html` – il disegno, con Phaser 4.3, e i comandi: legge il nucleo e gli passa i ritocchi.
- `rilievo.html` – la stessa prova con il rilievo ombreggiato approvato il 26/12/2026 e le linee di quota ogni 100 metri sempre accese. È un riferimento visivo: cambia solo il disegno.
- `rilievo_riferimento.png` – come deve apparire: sopra senza linee, sotto con le linee.
- `phaser.min.js` – Phaser 4.3.0, copia locale.

## Com'è fatta

- La base generata (da un seme e quattro impostazioni) e i ritocchi stanno separati: per questo i ritocchi restano quando cambiano regole o impostazioni.
- `recompute()` rifà tutto a partire dalle cause: altitudine, fiumi, distanza dall'acqua, umidità, terreno, fertilità, boschi, pietra, cibo. `recompute(true)` salta altitudine e fiumi.
- Il terreno è disegnato da un solo shader (un programma che gira sulla scheda grafica) che legge i dati da piccole immagini: il costo non cresce con il numero di celle.
- L'acqua sono linee con una larghezza, trasformate in un'immagine di distanze dalla riva, così le rive restano morbide con qualsiasi misura di cella.
- Le icone sono disegnate dal codice e stanno in due `Blitter` dentro un container: in Phaser 4 un `Blitter` ignora la propria scala, quella del container invece vale.

## Misure

Prese il 24/12/2026 in Node, su un processore da server da 2,1 GHz.

| Mappa | Celle | Ricalcolo completo | Ricrescita di un giorno |
| --- | --- | --- | --- |
| 60×40 km, celle da 250 m | 38.400 | 24 ms | 0,1 ms |
| Grande come il Lazio, celle da 250 m | 276.480 | circa 200-280 ms | circa 1 ms |
| Grande come l'Italia, celle da 1 km | 1.300.000 | 1,8 s | 6 ms |

Disegnare la mappa da 38.400 celle costa al processore 0,7 ms a fotogramma; il gioco di oggi, con 1.276 celle, ne usa 1,3. Il lavoro della scheda grafica non è stato misurato.

## Cosa manca o va rivisto

- Le regole e i loro numeri sono scelti a occhio e scritti nel codice: li decide il Designer, e i numeri vanno in `GameConfig` e nel pannello debug.
- I tipi di terreno non ci sono ancora: il colore viene direttamente da umidità, sabbia e roccia (Batch 11).
- Il bosco si può dipingere anche dove non potrebbe vivere (Batch 12).
- Non si salva su file (Batch 10). Chrome ed Edge permettono a una pagina di scrivere in una cartella scelta dall'utente, Firefox e Safari no.
- I fiumi creati dalle regole non si possono spostare né togliere; quelli disegnati si cancellano solo interi (Batch 10).
- Ogni ritocco ricalcola tutta la mappa: a 60×40 km va bene, su mappe molto più grandi conviene ricalcolare solo la zona toccata.
- `window.__app` e `window.__makeWorld` servivano solo per le prove automatiche.
