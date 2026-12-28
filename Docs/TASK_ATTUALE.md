# Batch 9 – Lo strumento entra nel progetto

- **Sprint**: Sprint 2 – La mappa
- **Voci del catalogo**: STR-03 nucleo di simulazione (solo il mondo), MON-01 mappa naturale, MON-05 mappa generata da regole, INT-06 zoom e spostamento, INT-05 viste della mappa; in parte INT-08 etichette sotto il mouse e STR-07 pennello di mappa
- **Tipo**: standard
- **Costo stimato**: M (circa tre sessioni)
- **Modello consigliato per il Programmatore**: Opus a sforzo normale. La base esiste e funziona: si porta nel progetto e si sistema, non si riscrive.

## Contesto

In `Prototipi/Mappa/` c'è una prova dello strumento di mappa, fatta in chat. Funziona e a Davide piace, ma sta fuori dal gioco, è in italiano, ha i numeri nel codice e alcuni comandi sembrano rotti. `LEGGIMI.md` spiega com'è fatta.

## Obiettivo del batch

Aprendo il progetto si trova la mappa, bella e comoda almeno quanto la prova: si ritocca, si cambia un numero delle regole, e si vede subito l'effetto. È la base dell'obiettivo dello sprint: cambiare la mappa da soli, con il gioco che ricalcola da sé cosa ci cresce e quanto rende.

## Cosa implementare

1. **Pagine.** `index.html` apre la mappa nuova, con Phaser 4.3 in copia locale. Il gioco di oggi passa in una pagina a parte e resta com'è (Phaser 3, rexBoard, stessi script): non si converte. Entrambe si aprono con doppio clic, senza server.
2. **Nucleo separato dal disegno.** Dati e regole della mappa non sanno nulla di Phaser né della pagina, e girano anche in Node.
3. **Configurazione della mappa.** Un file proprio, distinto da `GameConfig`, con tutti i numeri delle regole. Quelli non esposti nel pannello hanno comunque un nome e un commento.
4. **Editor in inglese**, con i pannelli descritti in UI/UX. Il pannello di bilanciamento del gioco non compare qui.
5. **Intensità dei pennelli.**
6. **Nuovo aspetto del rilievo**, linee di quota, icone delle risorse, tinte dei suoli.
7. **Etichetta sotto il mouse e messaggi.**
8. **Correzione dei difetti** elencati in "Difetti noti".
9. **Pulizia.** Si toglie il pulsante "Prova: un fiume nel deserto" e ciò che serviva solo alle prove. A test superati la cartella `Prototipi/Mappa/` va eliminata: segnalalo a Davide e attendi conferma.

## Riferimenti

- `Prototipi/Mappa/LEGGIMI.md` – la base; `rilievo.html` e `rilievo_riferimento.png` – il rilievo approvato
- `Docs/GameDesign/02_Mappa_Risorse.md` – "Griglia di calcolo" e "Mappa generata: dalle cause agli effetti"
- `Docs/GameDesign/09_UI.md` – "Strumento di mappa (editor)"
- `Docs/DECISIONI.md` – voci del 24 e del 26/12/2026
- `Docs/Technical/00_ArchitetturaGenerale.md`, `01_Config.md`, `05_Debug.md` – struttura attuale, da aggiornare; gli altri documenti Technical descrivono il gioco di oggi, che non cambia
- Documenti Technical nuovi per gli script nuovi

## Requisiti di gameplay

Chi usa la mappa in questo batch è Davide, come autore. Genera, guarda, ritocca una causa (altezza, acqua, suolo) e vede cambiare l'effetto (fertilità, boschi).

Regola da rispettare ovunque: ogni gesto ha un effetto visibile subito; se cambiano solo i dati, lo strumento lo dice.

## Logica e formule

Le regole sono quelle della prova, descritte in `02_Mappa_Risorse.md`: non vanno cambiate, tranne quanto segue.

**Numeri nel pannello, con i valori di partenza**

Impostazioni: Seed 5; Mountains, Rivers, Rain, Forests 0,5 (da 0 a 1).

| Regola | Partenza | Limiti |
| --- | --- | --- |
| Umidità massima dalla pioggia | 62% | 0-100% |
| Umidità massima dall'acqua vicina | 80% | 0-100% |
| Distanza dell'effetto, fiumi piccoli | 0,85 km | 0,1-5 km |
| Distanza dell'effetto, fiumi grandi e laghi | 1,9 km | 0,1-10 km |
| Lunghezza minima di un fiume | 2,4 km | 0,5-20 km |
| Fertilità persa per pendenza, al massimo | 75% | 0-100% |
| Fertilità persa per quota, al massimo | 70% | 0-100% |

Ogni modifica ricalcola la mappa subito. "Reset rules" riporta le regole ai valori di partenza. I ritocchi restano sempre, tranne con "New map". L'umidità usata per la fertilità e quella mostrata devono usare gli stessi parametri (nella prova il peso dell'acqua compare in due punti).

**Altitudini in metri.** Si salvano in metri. Massimo 1.600, un solo numero nel file di configurazione. Alzarlo non deve cambiare la forma delle mappe esistenti né le soglie di roccia, alberi e neve, che vanno espresse in metri.

**Intensità**

| Pennello | Cosa regola | Partenza | Limiti |
| --- | --- | --- | --- |
| Raise, Lower | Metri al secondo al centro | 100 | 10-400 |
| Forest, Stone | Quantità al centro | 95% | 0-100% |

- Raise e Lower usano il delta time e non dipendono dai fotogrammi né dalla velocità del mouse: trascinando, la quantità del tempo trascorso si distribuisce lungo il percorso. Un clic breve vale almeno 0,2 secondi.
- Forest e Stone portano la zona verso il valore scelto, sia in su sia in giù, sfumando al bordo.
- Ogni pennello ricorda la propria intensità.

**Laghi generati.** La loro posizione si sceglie quando nasce la mappa (seme e impostazioni) e non cambia con i ritocchi. I fiumi continuano a seguire il rilievo.

**Casi limite**

- Valori fuori limite nel pannello: riportati al limite più vicino. Campo vuoto: resta il valore precedente.
- Pennellate oltre il bordo della mappa: nessun errore.
- Annulla: 30 passi, comprese le modifiche a impostazioni e regole. Trascinare un cursore è un solo passo.
- Ritocchi salvati dalla prova: non servono, si possono ignorare. Quelli nuovi restano nel browser, come oggi, fino al Batch 10.

**Prestazioni.** Ricalcolo completo della mappa da 60×40 km sotto i 50 millesimi di secondo sul PC di Davide.

## UI/UX

Il comportamento è in `09_UI.md`, "Strumento di mappa (editor)". In più:

- **Rilievo**: come in `rilievo_riferimento.png`. Lo shader di `rilievo.html` è un punto di partenza, non un vincolo. Linee di quota ogni 100 metri, spente all'avvio.
- **Tinte dei suoli**: terra migliore, terra normale, sabbia e roccia si distinguono tra loro, anche con terreno umido. La riva di un fiume nel deserto deve comunque diventare verde: la sabbia umida ha un verde proprio, più giallo di quello del prato.
- **Icone delle risorse**: un simbolo tondo per giacimento di pietra, uno ogni 3 km circa nei più grandi, stessa dimensione a ogni zoom. Accese all'avvio. Spente, restano i sassi disegnati.
- **Etichetta**: "Details" acceso all'avvio.
- **Messaggi**: brevi, un solo spazio, spariscono da soli dopo circa 3 secondi. Esempi: "Fertility 0.25 → 0.31" (media della zona toccata), "New lake: this hollow filled with water", "No change here".
- **Suggerimento sui comandi** sempre leggibile: tasto destro per spostare, rotella per lo zoom, Ctrl+Z per annullare.
- Se il lavoro supera le tre sessioni, il primo taglio è il messaggio con la variazione di fertilità. Prima di tagliare, chiedi a Davide.

**Difetti noti della prova** (trovati provando i comandi il 26/12/2026)

| Difetto | Risultato atteso |
| --- | --- |
| Terra migliore non si vede su pianura e terreno umido; sabbia non si vede vicino all'acqua | La tinta cambia |
| Pietra dipinta spesso senza icona | Ogni zona dipinta ha almeno un'icona |
| Un clic breve di Raise non si vede | Quota e variazione accanto al mouse |
| Lower scava circa 770 metri al secondo e crea laghi per sbaglio | Più lento, e il messaggio avvisa del lago |
| In alcuni casi un ritocco sposta i laghi generati, anche a più di 5 km | I laghi generati restano dove sono |
| La mappa si può trascinare fino a perderla | Il centro della vista resta dentro la mappa |
| Ridimensionando la finestra la vista si azzera | Zoom e posizione restano |

## Fuori scope

- Salvataggio su file, fiumi generati da spostare o togliere, profondità dell'acqua e regola delle conche (Batch 10).
- Tipi di terreno, palude, affioramenti generati in pianura, colori definitivi (Batch 11).
- Cosa può stare dove, bosco sulla roccia (Batch 12): il pennello può ancora dipingere un bosco su una cima.
- Campo, squadre, raccolta, ricrescita nel tempo (Sprint 3). Il cibo si calcola ma nessuno lo usa.
- Modifiche al gioco di oggi, oltre alla pagina che lo apre.

## Test funzionali (Programmatore)

1. **Ogni comando.** Ogni pennello, con clic breve e con trascinamento lento e veloce, su cinque luoghi: pianura, riva umida, deserto, bosco fitto, montagna. Atteso: nessun errore; cambiano i dati previsti; cambia l'immagine oppure compare un messaggio; Annulla riporta i dati identici.
2. **Raise e Lower.** Stessa durata con fotogrammi diversi (per esempio 20 e 60 al secondo): differenza sotto il 5%. Un clic breve con i valori di partenza: circa 20 metri al centro.
3. **Laghi generati.** Almeno 60 ritocchi casuali di altitudine su 10 semi: nessun lago generato cambia posizione.
4. **Fiume nel deserto.** La fertilità vicina sale; cancellandolo la mappa torna identica.
5. **Stesso seme e stesse impostazioni**: mappa identica.
6. **Regole.** Ogni numero del pannello ha l'effetto atteso, nella direzione descritta in `02_Mappa_Risorse.md`; i ritocchi restano; "Reset rules" riporta la mappa com'era. Valori vuoti o fuori limite non rompono nulla.
7. **Altitudine massima.** Portandola a 2.500 metri, una mappa esistente non cambia.
8. **Vista.** Zoom sul punto sotto il mouse, spostamento con tasto destro e pennello attivo, limiti della vista, ridimensionamento, rilascio del mouse fuori dalla finestra (la pennellata si chiude).
9. **Interruttori e viste.** Linee, icone, dettagli e griglia si accendono e si spengono in tutte le viste. Con le icone spente alberi, sassi e dune restano.
10. **Nucleo in Node**, senza browser: genera, ritocca, ricalcola. Tempo del ricalcolo riportato.
11. **Ricarica della pagina**: i ritocchi restano.
12. **Gioco di oggi**: si apre dalla sua pagina, console senza errori, una spedizione parte e torna.
13. **Testi**: tutto in inglese.

## Test di gameplay (Davide e Designer)

1. **Riconoscere a occhio.** Con linee, icone ed etichetta spente, scegli cinque punti a caso, di' quota (bassa, media, alta) e terreno, poi controlla con l'etichetta. Conferma: almeno quattro giusti. Smentisce: tre o meno, o sabbia in ombra scambiata per roccia.
2. **Comandi.** Usa ogni pennello per un minuto. Conferma: capisci sempre cosa è successo e nessuno sembra rotto o macchinoso. Smentisce: ripeti un gesto perché non sai se ha funzionato.
3. **Cause ed effetti.** Alza una collina, disegna un fiume nel deserto, cambia "Rain" e una distanza dell'acqua. Conferma: prevedi la direzione del cambiamento prima di vederlo. Smentisce: il risultato ti sorprende e l'etichetta non lo spiega.
4. **Fluidità sul tuo PC.** Zoom, spostamento, Raise tenuto premuto per qualche secondo. Conferma: nessuno scatto evidente. Smentisce: il pennello resta indietro rispetto al mouse.
5. **Confronto con la prova.** Apri `Prototipi/Mappa/index.html` accanto alla mappa nuova, prima di eliminare la cartella. Conferma: quella nuova è bella e comoda almeno altrettanto.

## Dati o stati utili per i test

- Seme 5 con le altre impostazioni a 0,5: ha montagne in basso a destra, un deserto in alto al centro, un lago grande e uno piccolo.
- Su questa mappa, per i test: pianura (22,6; 19,1), riva umida (47,4; 16,6), deserto (21,4; 11,1), bosco (45,6; 26,4), montagna (38,1; 31,6), in km dall'angolo in alto a sinistra.
- Per la fluidità serve un browser con la grafica accelerata: Chrome a schermo pieno, non il browser integrato.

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
