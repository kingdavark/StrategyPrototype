# Mappa e Risorse Naturali

## Scopo

Questo documento descrive la struttura della mappa, la griglia di calcolo, i layer di densità delle risorse naturali e le regole di sfruttamento e rigenerazione. Include anche la visione futura sulla simulazione persistente a livelli di dettaglio.

---

## Griglia di calcolo

La mappa nuova (Sprint 0.0.1 "La mappa") è naturale: il giocatore non vede celle. Sotto c'è una griglia di calcolo nascosta a **quadrati da 250 metri** di lato, che serve solo a fare i conti. Motivi e alternative scartate sono in `DECISIONI.md` (24/12/2026).

Le distanze si misurano sempre in km tra i centri delle celle, quindi muoversi in diagonale non è avvantaggiato. Raggi e aree si selezionano con un test di distanza circolare.

Nota sul codice attuale: il gioco di oggi usa ancora gli esagoni e resta apribile a parte fino allo Sprint 0.0.2 "La raccolta per zone", quando campo, squadre e raccolta passano sulla mappa nuova. Le sezioni di questo documento che parlano di esagoni descrivono il gioco di oggi.

---

## Mappa generata: dalle cause agli effetti

Nota sul codice attuale: queste regole valgono sulla mappa nuova (`index.html`). Il gioco di oggi non le usa.

Le cause iniziali sono due, **altitudine** e **pioggia**. Tutto il resto si ricava da lì, in quest'ordine, e si ricalcola a ogni modifica. I valori vanno da 0 a 1, tranne l'altitudine (metri), la pendenza (metri di dislivello per km) e le distanze (km). I valori dei parametri stanno nel file di configurazione della mappa e si cambiano dal pannello dell'editor (vedi `09_UI.md`, "Strumento di mappa").

| Valore | Cosa lo determina | Cosa si può impostare | Su cosa influisce |
| --- | --- | --- | --- |
| Altitudine | Seme e impostazioni "Montagne" e "Cima più alta", più i ritocchi | Montagne, cima più alta, alza, abbassa | Pendenza, fiumi, suolo, fertilità, bosco |
| Pendenza | Differenza di altitudine tra celle vicine | Solo tramite l'altitudine | Fa scendere qualità del suolo e fertilità |
| Pioggia | Impostazione "Pioggia" (una per tutta la mappa) e differenze locali decise dal seme: una zona arida, un po' di più sulle montagne generate, piccole variazioni | Pioggia | Fa salire umidità e fiumi; dove è poca il suolo è sabbia |
| Fiumi e laghi | L'altitudine decide il percorso; pioggia e impostazione "Fiumi" ne aumentano numero e larghezza | Fiumi, pennelli, togliere e spostare | Fanno salire l'umidità e la qualità del suolo vicino |
| Umidità | Sale con la pioggia, scende con la distanza dall'acqua | I due pesi e le due distanze | Fa salire fertilità e bosco |
| Qualità del suolo | Il tipo di suolo | Pennelli del suolo | Fertilità, in proporzione esatta; anche bosco e pietra |
| Fertilità | Qualità del suolo, umidità, pendenza e quota | Le due perdite massime; non si dipinge | Fa salire il cibo |
| Bosco | Umidità, suolo, quota e impostazione "Boschi" | Boschi, pennelli | Fa salire un po' il cibo; dà la legna |
| Pietra | A chiazze decise dal seme, solo su roccia | Pennello | Materiale, dallo Sprint 0.0.3 |
| Cibo | Fertilità e bosco | Niente di diretto | Raccolta, dallo Sprint 0.0.2 |

### Cima più alta

L'impostazione "Cima più alta" ("Highest peak" nell'editor) dice fin dove arrivano le montagne, in metri. Vale solo per quelle generate: non ha un massimo e non limita il pennello che alza.

- Allunga o accorcia solo il terreno sopra una quota di base: le pianure non cambiano. Tornando al valore di prima la mappa torna identica.
- Le soglie di roccia, alberi, neve e fertilità restano in metri: con cime più alte aumentano roccia, neve e pietra e cala la fertilità media; con cime molto basse la pietra quasi sparisce. Le soglie si rivedono nel Batch 0.0.0.4 "I terreni" (D11 in `STATO.md`).

### Fiumi e laghi

Principio: **vale l'ultimo gesto**. Quando acqua e terreno si contraddicono, si adatta quello che non si è appena toccato. Un fiume nasce da una sorgente e finisce in un altro fiume, in un lago o al bordo della mappa: non resta mai spezzato.

**Fiumi generati**

- Ogni cella raccoglie acqua: `acqua di 1 km² = minimo + aggiunta * pioggia²`. L'acqua scende verso il basso e si somma lungo la strada: dove supera una soglia nasce un fiume. L'impostazione "Fiumi" abbassa la soglia. Più acqua si somma, più il fiume è largo.
- In montagna a una sorgente basta meno acqua, quindi i fiumi possono nascere anche in alto. Fa le veci della neve che si scioglie. I laghi generati si scelgono senza questa regola.
- Si disegna ogni fiume che nasce, anche corto.
- Il percorso si calcola sul terreno senza ritocchi, da seme e impostazioni. Cambiando le impostazioni (montagne, pioggia, fiumi) si ricalcola; i ritocchi del terreno non lo spostano, a meno che sbarrino il fiume.
- `profondità = minima + (massima - minima) * (larghezza - larghezzaMinima) / (larghezzaMassima - larghezzaMinima)`. Il fiume più stretto ha la profondità minima, il più largo la massima, gli altri in proporzione. Più acqua raccoglie, più è largo, quindi più è profondo e difficile da sbarrare. Le due profondità sono una convenzione, non una misura: si rivedono se l'acqua avrà una quantità vera (MON-20, quantità d'acqua in fiumi e laghi).
- Un fiume nato da un ritocco, per esempio alzando una montagna, da quel momento resta fermo come gli altri. Sparisce quando nel suo primo tratto non arriva più abbastanza acqua, di solito perché si è tolto ciò che lo ha fatto nascere.
- L'acqua che passa accanto alla sorgente di un fiume resta di quel fiume: ne nasce uno nuovo solo se è davvero staccato.

**Regole per tutti i fiumi**

- Hanno una profondità. Cambiano strada solo se il letto viene alzato più della profondità in quel punto: il tratto bloccato cerca la via più bassa. Se la valle è chiusa del tutto, dietro lo sbarramento nasce un lago.
- Se il letto viene alzato di meno, il fiume resta e diventa meno profondo. Se il letto di un fiume generato viene abbassato la profondità non cambia, perché l'acqua scende con il letto.
- Scavare o alzare il terreno accanto non li sposta.

**Fiumi disegnati o spostati**

- Restano dove sono, anche in salita, e il terreno gli si adatta con una valle: scendono sempre dall'estremo più alto, qualunque sia il verso del gesto.
- La profondità di un fiume disegnato si sceglie con il pennello.
- Un fiume disegnato che finisce in mezzo alla terra prosegue seguendo il terreno, fino a un fiume, a un lago o al bordo. Se passa sopra un altro fiume, il più vecchio confluisce nel nuovo.
- L'acqua che entra in un fiume disegnato o spostato ci resta: non fa nascere altri fiumi lì accanto.

**Letto dei fiumi generati**

- Scavano solo il proprio letto: il terreno intorno non cambia, e lo scavo non conta per pendenza, suolo e fertilità.

**Spostare un fiume**

- Si trascina un punto: sorgente e foce restano ferme. Il punto preso si sposta quanto il mouse, quelli vicini sempre meno, fino a zero alla fine della piega. La piega si allunga con la distanza trascinata e ha una misura minima.
- Gli affluenti seguono il fiume. Un fiume generato, una volta spostato, si comporta come uno disegnato e tiene la sua profondità. Quelli spostati prima del Batch 0.0.0.3 tengono 10 m.

**Togliere un fiume**

- Sparisce dalla sorgente al punto in cui si unisce a un altro fiume, insieme agli affluenti che lo alimentano. La valle scavata per lui si richiude; gli altri ritocchi al terreno restano.
- L'area che gli dava acqua non genera più fiumi e non riempie conche, nemmeno se cambiano terreno o impostazioni. Ci si può comunque disegnare.
- Il fiume in cui sfociava non cambia, per non avere effetti lontani dal gesto. Se si toglie un fiume disegnato, quelli generati che ci entravano tornano al loro percorso.

**Laghi**

- `livello dell'acqua = altezza del punto più basso del bordo`; `profondità = livello - altezza del fondo`. Dove la profondità è sopra zero c'è acqua. Quindi alzando il fondo il lago si restringe fino a sparire, abbassando la riva si allarga, aprendo un varco si svuota fino all'altezza del varco.
- Un lago sale di livello solo se lo alimenta un fiume.
- Non c'è una dimensione minima: può esistere anche un lago di una sola cella.
- I laghi generati si scelgono una volta sola, quando nasce la mappa, anche dove le rive sono a strapiombo, e hanno un fondo con la stessa profondità di partenza di quelli disegnati.
- Un lago tolto lascia il fondo asciutto. Se ci passava un fiume, il fiume continua.

**Conche**

- Una conca chiusa si riempie se ci arriva un fiume o un lago, oppure se la pioggia che raccoglie basterebbe a far nascere un fiume. La soglia è la stessa dei fiumi, compreso lo sconto in montagna. Altrimenti resta asciutta.
- Per una conca creata a mano basta una piccola profondità minima. Le conche nate con la mappa hanno soglie più alte di profondità ed estensione.
- Il ghiaccio si rivede con la temperatura, nel Batch 0.0.0.4 "I terreni".

A ogni gesto si calcolano nell'ordine: terreno, fiumi, laghi, umidità e fertilità. L'acqua si muove solo in risposta a un gesto. La quantità d'acqua che varia nel tempo è un'idea a parte (MON-20 nel catalogo).

### Umidità

`umidità = umiditàMassimaDallaPioggia * pioggia + umiditàMassimaDallAcqua * vicinanza` (massimo 1)

- `vicinanza` è massima sulla riva, un po' più bassa per i fiumi piccoli, e cala allontanandosi. Il parametro della distanza indica dove l'effetto è sceso a circa un terzo; ce n'è uno per i fiumi piccoli e uno per fiumi grandi e laghi.
- I due massimi dicono quanta umidità può dare ciascuna fonte da sola.

### Qualità del suolo

Dice quanto è buona la terra in sé, senza contare quanta acqua ha. Dal migliore al peggiore:

- **terra migliore**: vicino all'acqua, in piano e a bassa quota, dove i fiumi depositano terra fertile;
- **terra normale**: tutto il resto;
- **sabbia**: dove piove poco;
- **roccia**: in alto o sui pendii ripidi, dove la pioggia porta via la terra. Gli affioramenti in pianura si possono dipingere; generati dalle regole arrivano con i batch 0.0.0.4 e 0.0.0.5.

### Fertilità

`fertilità = qualitàDelSuolo * effettoUmidità * riduzionePendenza * riduzioneQuota`

- È una moltiplicazione perché basta un fattore pessimo a rovinare tutto: terra ottima senz'acqua non rende.
- `effettoUmidità` è zero sotto una soglia, pieno sopra un'altra, e sale gradualmente in mezzo. Oltre il pieno non si guadagna altro; oggi il troppo umido non fa danni (la palude arriva con il Batch 0.0.0.4 "I terreni").
- Pendenza e quota non tolgono nulla fino a una soglia, poi tolgono sempre di più fino alla perdita massima, che è un parametro.

### Bosco, pietra e cibo

- **Bosco**: indica quanto è fitto e quanta legna c'è. Vuole umidità, è più rado in pianura, si dirada in alto fino a sparire, non cresce sulla sabbia e poco sulla roccia.
- **Pietra**: indica quanto è ricco il giacimento, non quanta superficie copre.
- **Cibo**: soprattutto dalla fertilità, con un'aggiunta dal bosco se il terreno è umido. È il tetto a cui la cella ricresce e prenderà il posto della densità iniziale di oggi. Le celle nuove sono molto più piccole degli esagoni: il consumo per cella va ritarato nello Sprint 0.0.2 "La raccolta per zone".

### Ritocchi

- La mappa generata e i ritocchi stanno separati: cambiando impostazioni o regole i ritocchi restano. "Nuova mappa" li cancella, ma si può annullare. La gomma riporta alla mappa generata, compresi i fiumi e i laghi tolti; un fiume tolto o spostato torna per intero, anche toccandone solo un pezzo.
- Il valore dipinto (suolo, bosco, pietra) sostituisce quello calcolato, e tutto ciò che ne dipende si aggiorna.
- Alzare e abbassare agisce in metri al secondo: conta quanto si tiene premuto, non la velocità del computer né del mouse.
- Le altitudini si salvano in metri, da zero (livello del mare) in su, senza un massimo. I ritocchi sono metri aggiunti o tolti: cambiando le montagne si sommano al terreno nuovo.

### Salvataggio della mappa

Ogni mappa è un file con un nome, nella cartella `Maps` del progetto. Se ne può tenere più di una.

- **Cosa contiene**: nome, seme, impostazioni, altitudine e pioggia generate, laghi e percorsi dei fiumi, tutti i ritocchi. I valori sono esatti: la mappa riaperta è identica.
- **Cosa si ricalcola**: suolo, umidità, fertilità, bosco, pietra e cibo. Così una mappa salvata usa le regole nuove, per esempio i terreni del Batch 0.0.0.4, ma rilievo e acqua restano gli stessi anche se cambia il modo di generarli. Se invece si cambiano seme, montagne, cima più alta, pioggia o fiumi, la mappa si rigenera con le regole del momento.
- **Regole della mappa**: si salvano solo i numeri cambiati a mano; gli altri seguono il progetto.
- **File cambiato da altri**: ogni salvataggio ha un codice proprio, e lo strumento ricorda da quale è partito. Se il file è cambiato e non ci sono modifiche in sospeso, carica il file; se ce ne sono, chiede quali tenere. Prima di sovrascrivere un file cambiato, chiede.
- **Copia in Chrome**: Chrome tiene da solo l'ultimo stato, comprese le modifiche non ancora nel file.
- **Casi limite**: un file rovinato, o creato da una versione più nuova dello strumento, non si apre e la mappa attuale resta. Aprendo una mappa, Annulla riparte da zero.

Per portare una mappa sull'altro PC serve comunque un commit. Interfaccia in `09_UI.md`, "Strumento di mappa".

---

## Griglia esagonale (gioco di oggi)

La mappa è composta da una griglia di **esagoni point-top** (vertice in alto). Ogni esagono è un'unità spaziale identificata dalle sue coordinate nella griglia (colonna, riga).

Misure di un esagono:

- **Raggio** (vertice-centro): ~0.577 km
- **Larghezza** (da lato a lato, orizzontale): 1 km
- **Altezza** (da vertice a vertice, verticale): ~1.155 km
- **Area**: ~0.866 km²
- **Distanza tra centri di esagoni adiacenti**: 1 km, uniforme in tutte le 6 direzioni (nessun bias diagonale)

La conversione tra pixel e km dipende da `pixelsPerKm` (valore in `config.js`).

La mappa del prototipo è limitata alla finestra di gioco; la sua superficie in km² dipende da `pixelsPerKm`. Non c'è wrap-around: i bordi della mappa sono netti.

---

## Perché esagoni (gioco di oggi)

La scelta della griglia esagonale, fatta nel Batch 6.6.5 e superata dal 24/12/2026, derivava da tre motivi:

1. **Distanze uniformi**: ogni esagono ha 6 vicini equidistanti. Non esiste il bias diagonale dei quadrati (dove muoversi in diagonale costa `√2` volte un passo ortogonale).
2. **Realismo geometrico**: le aree di influenza (raggio locale, area di raccolta) sono più realistiche come esagoni che come rettangoli o cerchi sovrapposti a griglia quadrata.
3. **Standard 4X**: Civ V/VI e la maggior parte dei giochi Paradox usano esagoni.

---

## Proprietà di un esagono

Ogni esagono è un oggetto con le seguenti proprietà:

- `cx`, `cy`: coordinate dell'esagono nella griglia (colonna, riga); il centro in pixel si ricava da queste
- `entities`: array di entità mobili attualmente in questo esagono
- `forageDensity`: densità di vegetazione raccoglibile (0..1)
- tetto di `forageDensity` (0..1): densità massima a cui la cella può rigenerarsi. Per ora coincide con la densità iniziale della cella; in futuro dipenderà dal terreno (vedi "Rigenerazione base delle risorse").
- `forestDensity`: densità di alberi (0..1). Futuro.
- `smallGameDensity`: densità di piccola fauna terrestre (0..1). Futuro.
- `fishDensity`: densità di pesci (0..1, solo esagoni d'acqua). Futuro.
- `fertility`: fertilità del suolo (0..1, default medio). Futuro.
- `assignedWorkers`: numero di lavoratori locali assegnati all'esagono
- `urbanizedFraction`: frazione dell'esagono coperta da un settlement (0..1)
- `foodGatheredToday`: cibo raccolto da lavoratori locali oggi
- `gatheredDaily`: cibo raccolto da lavoratori locali nel giorno precedente
- `warningShown`: flag per evitare avvisi ripetuti

---

## Layer di densità

| Layer                    | Proprietà          | Descrizione                                                             |
| ------------------------ | ------------------ | ----------------------------------------------------------------------- |
| Foresta                  | `forestDensity`    | Densità di alberi. Ridotta dal taglio, rigenerazione lenta.             |
| Vegetazione raccoglibile | `forageDensity`    | Bacche, erbe, radici. Ridotta dalla raccolta, si rigenera verso il tetto della cella. |
| Piccola fauna terrestre  | `smallGameDensity` | Conigli, uccelli. Ridotta dalla caccia, rigenerazione continua.         |
| Pesci                    | `fishDensity`      | Disponibile solo in esagoni d'acqua. Ridotto dalla pesca.               |
| Fertilità                | `fertility`        | Per uso futuro (agricoltura).                                           |

Nel prototipo attuale sono implementati `forageDensity` e il suo tetto, con la rigenerazione.

---

## Biomi e risorse naturali

*(da sviluppare)*

---

## Strade e infrastrutture

*(da sviluppare)*

---

## Confini e province

*(da sviluppare)*

---

## Risorse naturali (prototipo)

Nel codice attuale è implementata solo la vegetazione raccoglibile; le altre risorse di questa sezione sono da implementare.

### Vegetazione raccoglibile (bacche, erbe, radici)

- **Layer:** `forageDensity`
- **Sfruttamento:** raccolta manuale, riduce la densità solo dell'esagono esatto in cui lavorano i lavoratori.
- **Rigenerazione:** continua e lenta verso il tetto della cella (vedi "Rigenerazione base delle risorse").
- **Risorsa prodotta:** cibo vegetale.
- **Sviluppo futuro:** propedeutico all'agricoltura.

### Foresta (legna)

- **Layer:** `forestDensity`
- **Sfruttamento:** taglio con strumenti, riduce la densità dell'esagono esatto.
- **Effetto locale:** una foresta può essere disboscata solo in parte senza distruggere l'intera area.
- **Rigenerazione:** lenta e costante (in futuro influenzata da clima e stagioni).
- **Risorsa prodotta:** legna grezza, trasportata fisicamente al settlement.

### Fauna minore terrestre (conigli, uccelli, piccola selvaggina)

- **Layer:** `smallGameDensity`
- **Sfruttamento:** caccia/cattura con strumenti rudimentali, riduce la densità locale.
- **Rigenerazione:** continua, più rapida in aree con vegetazione fitta.
- **Risorsa prodotta:** cibo (carne) e eventuali pelli.
- **Sviluppo futuro:** porta a trappole, armi da caccia, domesticazione.

### Pesci (fiumi, laghi, coste)

- **Layer:** `fishDensity`
- **Distribuzione:** presente solo negli esagoni che intersecano corpi idrici; zero altrove.
- **Sfruttamento:** pesca, riduce la densità locale.
- **Rigenerazione:** continua, influenzata dalla dimensione del corpo idrico e dalle stagioni.
- **Risorsa prodotta:** cibo (pesce).
- **Sviluppo futuro:** tecniche di pesca, navigazione, commercio marittimo.

### Grandi animali (branchi mobili)

- **Modello:** unità autonome (branchi) con posizione `(x, y)`, specie e numero di capi.
- **Comportamento:** si muovono lentamente nell'habitat preferito, si riproducono se non disturbati.
- **Caccia:** i cacciatori devono avvicinarsi al branco; ogni ciclo riduce i capi e produce cibo (carne e pelli). Sotto una soglia il branco si estingue.
- **Visualizzazione:** sprite che si sposta sulla mappa.

### Fertilità del suolo

- **Layer:** `fertility` (float 0..1)
- **Utilizzo futuro:** consumata dall'agricoltura, rigenerata dal maggese.
- **Per il prototipo attuale:** layer definito ma non ancora utilizzato.

---

## Sfruttamento e riduzione della densità

La raccolta riduce la densità solo dell'esagono esatto su cui lavorano i lavoratori (riduzione puntuale).

- La quantità di cibo raccolta per secondo è proporzionale alla densità locale: esagoni ricchi rendono di più, esagoni poveri di meno.
- Formula raccolta: `gatherRate = baseGatherRate * density * workers`
- Formula riduzione densità: `densityReduction = gatherRate * densityReductionPerFood / (1 - urbanizedFraction)`
- La densità segue un decadimento esponenziale: `d(t) = d0 * exp(-k * t)`, con `k = workers * baseGatherRate * densityReductionPerFood / (1 - urbanizedFraction)`

La divisione per `(1 - urbanizedFraction)` riflette il fatto che, se un esagono è parzialmente occupato dal settlement, la raccolta avviene solo sull'area libera. A parità di cibo raccolto, la densità dell'area libera cala più rapidamente.

---

## Urbanized fraction

Ogni esagono ha un valore `urbanizedFraction` che rappresenta la frazione di area coperta da un settlement.

### Area del settlement

Il settlement cresce in base alla popolazione totale (popolazione non assegnata + tutti i lavoratori dei Pop, inclusi quelli in spedizione):

`settlementAreaKm2 = max(settlementMinAreaKm2, popolazione * settlementGrowthPerPerson)`

dove (valori in `config.js`):

- `settlementGrowthPerPerson`: km² di area per persona
- `settlementMinAreaKm2`: area minima, che garantisce una dimensione minima visibile

La forma è per ora un cerchio centrato sulla posizione del settlement:

`settlementRadiusKm = sqrt(settlementAreaKm2 / π)`

In futuro la forma sarà plasmata dal terreno e indirizzata dal giocatore.

### Calcolo dell'urbanizedFraction

Il calcolo avviene trattando l'esagono come un cerchio di area equivalente (raggio `R_hex_eq ≈ 1.05 * R`) e intersecandolo con il cerchio del settlement (raggio `settlementRadiusKm`).

Per ogni esagono:

- Se `d + R_hex_eq <= settlementRadiusKm`: esagono tutto dentro → `urbanizedFraction = 1`
- Se `d >= settlementRadiusKm + R_hex_eq`: esagono tutto fuori → `urbanizedFraction = 0`
- Se `settlementRadiusKm + d <= R_hex_eq`: settlement tutto dentro l'esagono → `urbanizedFraction = area_settlement / area_hex`
- Altrimenti: `urbanizedFraction = overlap_area / area_hex` (formula standard di intersezione cerchio-cerchio)

dove `d` è la distanza tra il centro dell'esagono e il centro del settlement.

### Effetti

- `urbanizedFraction = 0`: esagono completamente libero, raccolta al 100%.
- `urbanizedFraction = 1`: esagono interamente coperto dal settlement, non raccoglibile e senza rigenerazione. I lavoratori eventualmente assegnati vengono liberati con un avviso. Nota sul codice attuale: la liberazione c'è (messaggio temporaneo e messaggio in console), ma senza banner. Dal Batch 8 vengono liberati con lo stesso messaggio anche i lavoratori degli esagoni usciti dal raggio locale (vedi `03_RaccoltaCibo.md`).
- Valori intermedi: il cibo totale disponibile è proporzionale all'area libera; a parità di cibo raccolto, la densità cala più rapidamente (vedi le formule di riduzione sopra).

Il valore va ricalcolato solo quando cambia la popolazione del settlement, non ogni frame.

---

## Rigenerazione base delle risorse

La vegetazione raccoglibile si rigenera lentamente verso un tetto. Il giocatore non può esaurire una zona per sempre, ma deve ruotare le aree di raccolta per non restare senza cibo.

### Regola

- Ogni esagono ha un tetto `T`, uguale alla sua densità iniziale. Un esagono con tetto zero resta a zero.
- La crescita della densità `D` al giorno è: `r * D * (1 - D/T)`, dove `r` è la velocità di recupero (frazione al giorno, un solo valore per tutte le celle, in `config.js`).
- Applicazione con delta time: `D = D + r * D * (1 - D/T) * (deltaSec / dayLengthSeconds)`. Il risultato non dipende dal numero di frame. `D` non supera mai `T`.
- Due fattori con due effetti. `D` fa sì che una cella quasi esaurita ricresca molto lentamente (e una cella a zero esatto non riparta). `(1 - D/T)` fa da freno vicino al tetto, così la densità non lo supera. La crescita è massima a metà del tetto, dove vale `r/4` del tetto al giorno.
- In percentuale del proprio tetto, tutte le celle seguono la stessa curva: i tempi di recupero sono uguali per tutte. In valore assoluto, una cella ricca rigenera più cibo di una povera.
- Tempo per passare da `D1` a `D2` senza raccolta: `t = (1/r) * ln[ D2 * (T - D1) / (D1 * (T - D2)) ]` giorni.
- Nessun cooldown e nessuna soglia minima: la densità può tendere a zero senza raggiungerlo. Solo eventi futuri potranno forzare lo zero.
- La rigenerazione agisce sempre, anche mentre i lavoratori raccolgono e anche sulle celle delle spedizioni. Eccezione: le celle con `urbanizedFraction = 1` non si rigenerano (sotto l'insediamento non cresce nulla).
- `r` e il tetto vanno letti cella per cella, anche se oggi `r` è unico: in futuro terreno e clima li modificheranno.
- Equilibrio con la raccolta, limite di sfruttamento e resa sostenibile: vedi `03_RaccoltaCibo.md`.

### Obiettivo di bilanciamento

A parità di tecnologia, più cresce la popolazione e più crescono i suoi bisogni, più il giocatore è costretto a sfruttare le risorse oltre il loro ritmo di rigenerazione, fino a dover ampliare il territorio, migrare o innovare. La popolazione cresce dal Batch 8 (vedi `05_Popolazione.md`).

### Sviluppi futuri

Esempi indicativi, non valori decisi.

- **Tetto da terreno**: il tetto massimo è 1, moltiplicato per un modificatore del terreno (per esempio deserto con tetto basso, pianura con acqua con tetto alto). Oggi il tetto è la densità iniziale della cella.
- **Velocità di recupero da terreno e clima**: terreno, clima e stagioni modificheranno `r` (la forma della curva resta questa).
- **Lande desolate**: una cella esaurita potrebbe non ripartire, oppure la ripartenza potrebbe dipendere dalle celle vicine.
- **Eventi** che forzano la densità a zero.
- **Strumenti di mappa** (Sprint 0.0.1 "La mappa"): chi imposta la densità di una cella deve impostarne anche il tetto.

---

## Simulazione persistente e livelli di dettaglio (visione futura)

Il mondo deve continuare a evolversi anche fuori dalla vista del giocatore. Tuttavia, simulare ogni cella al massimo dettaglio a ogni tick è insostenibile su mappe grandi. La soluzione è una **simulazione multi-livello**:

- **Esagoni vicini al giocatore**: simulazione a ogni tick. Densità, raccolta, eventi.
- **Esagoni di interesse** (settlement di altre fazioni, eventi attivi, spedizioni in corso): tick più lenti.
- **Esagoni remoti attivi**: tick molto lenti, aggiornamenti aggregati.
- **Esagoni inattivi** (oceani, deserti, terre desolate): nessuna simulazione attiva finché non vengono toccati da un evento o da una spedizione.

Tutte le celle hanno uno stato persistente. Cambia solo la frequenza e il dettaglio della simulazione. Questa logica sarà implementata quando la mappa supererà la dimensione iniziale del prototipo.

---

## Scala variabile (visione futura)

Il mondo non può avere la stessa risoluzione ovunque. La visione è:

- **Regioni attive** (dove gioca il giocatore e i rivali): celle piccole (quadrati da 250 metri).
- **Regioni di interesse** (fazioni lontane, eventi globali): celle medie (25-100 km²).
- **Regioni remote** (oceani, continenti non abitati): celle grandi, simulazione aggregata.

Per ora la scala è **unica, a quadrati da 250 metri**. La scala variabile verrà introdotta in futuro, quando la mappa crescerà oltre la dimensione iniziale.

---

## Visualizzazione

- Gli esagoni sono colorati in base alla densità di cibo con una scala a 7 colori:
  - 0.90-1.00: verde scuro
  - 0.75-0.89: verde medio
  - 0.50-0.74: verde chiaro
  - 0.25-0.49: giallo
  - 0.05-0.24: arancione
  - sopra 0 e sotto 0.05: rosso
  - 0.00: nessun colore (sfondo)
- Il raggio locale del settlement è mostrato come **poligono esagonale giallo**: vengono evidenziati solo i lati esterni delle celle incluse (quelle il cui centro cade entro il raggio locale), formando un unico contorno che racchiude esattamente le celle sfruttabili. Nessun lato interno tra due celle incluse viene disegnato.
- L'area occupata dal settlement resta un **cerchio marrone** e non assume forma esagonale. Le celle che contengono il settlement non ricevono alcun bordo marrone: la loro appartenenza al settlement è comunicata solo dal cerchio visivo.
- I numeri sopra gli esagoni indicano i lavoratori assegnati.
- I triangoli persistenti, in quattro colori (giallo, arancione, rosso, nero), indicano esagoni con lavoratori sotto i livelli di allerta (vedi `03_RaccoltaCibo.md`).
