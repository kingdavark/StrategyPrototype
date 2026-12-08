# Registro delle decisioni

I documenti di Game Design descrivono **cosa** è stato deciso, nella sua forma attuale. Questo registro conserva **perché** e **quando**, e le alternative scartate, così che una discussione chiusa non venga riaperta senza motivo.

Si registrano solo le decisioni che:

- cambiano una scelta precedente;
- scartano un'alternativa che potrebbe tornare in mente;
- riguardano scope, priorità o processo di lavoro.

I dettagli di una meccanica non si registrano qui: stanno nei documenti di Game Design.

Formato: data – decisione. Motivo. Alternative scartate.

---

## Sistemi di gioco

- **Luglio 2026 (Batch 4) – Raccolta puntuale.** La raccolta riduce la densità solo della cella esatta. Motivo: evitare di consumare risorse non effettivamente raccolte. Scartata: riduzione con decadimento radiale sulle celle vicine (`modifyDensity`, tenuta per futuri effetti ad area).
- **Settembre 2026 (Batch 6.6.5) – Griglia esagonale point-top, celle da 1 km.** Motivo: distanze uniformi tra vicini, aree di influenza più realistiche, standard dei 4X. Scartata: griglia quadrata (usata fino al Batch 6.6.4). Da conciliare con il pilastro 6 (vedi ROADMAP, D1).
- **Settembre 2026 (Batch 6.6.6) – "Settlement" al posto di "camp".** Motivo: coerenza a lungo termine, il settlement diventerà città.
- **Settembre 2026 (Batch 6.6.7) – Raggio locale pari a un'ora e mezza di cammino dal bordo del settlement.** Motivo: il percorso che un pendolare può fare in mezza giornata di lavoro. Sostituisce: una giornata di viaggio dal campo (`walkingSpeedKmh * 24`).
- **Settembre 2026 (18/09) – Spedizioni vietate dentro il raggio locale.** Motivo: quell'area è riservata alla raccolta locale.
- **Settembre 2026 (Batch 6.6.5) – Rimozione delle spedizioni automatiche create con il tasto destro sul campo.** Restano solo spedizioni manuali verso aree fuori dal raggio locale.
- **Settembre 2026 (Batch 6.6.11) – Punteggio delle celle calcolato in km.** Motivo: il comportamento delle spedizioni non deve cambiare se cambia la scala visiva (`pixelsPerKm`).
- **Settembre 2026 (Batch 6.6.11) – Margine di sicurezza solo sulle provviste di partenza.** La soglia di ritorno usa il costo puro del viaggio. Motivo: il costo del ritorno è noto e deterministico.

- **08/12/2026 (Batch 6.8) – Raggio delle spedizioni in ore di cammino.** Come il raggio locale, il raggio dell'area di raccolta si misura in ore di cammino (`areaRadiusHours`) e si converte in km con la velocità di cammino. Motivo: rappresenta la capacità del gruppo di perlustrare la zona in un tempo ragionevole e scala con la velocità. Scartato: raggio fisso in km o in pixel.
- **08/12/2026 (Batch 6.8) – Le spedizioni non lavorano negli esagoni del raggio locale, in entrambe le modalità.** Estende la decisione del 18/09 (che vietava solo il clic): ora è un filtro sulla scelta degli esagoni. Motivo: quell'area è dei lavoratori locali, le spedizioni servono ad andare oltre. Scartata: sovrapposizione consentita.
- **08/12/2026 (Batch 6.8) – Modalità automatica con raggio mobile.** Il cerchio di ricerca è centrato sulla spedizione e la segue; alla partenza dal settlement è maggiorato del raggio locale. Motivo: con il raggio normale il cerchio attorno al settlement cadrebbe tutto nel raggio locale e non ci sarebbero candidati. Scartati: raggio fisso attorno al settlement; ricerca su tutta la mappa (porterebbe le spedizioni troppo lontano prima della regola della fame). Rischio noto: le tappe concatenate allontanano la spedizione dal settlement (vedi D2 in `STATO.md`).

## Processo e pianificazione

- **07/12/2026 – Pipeline di lavoro.** Un solo ruolo Producer-Designer nella chat del progetto, con la cartella collegata; Programmatore in Claude Code, una sessione per batch; commit e push manuali di Davide. Motivo: la chat con la cartella collegata legge e modifica già i documenti; Claude Code serve solo dove bisogna eseguire codice. Scartato: tre ruoli separati (Producer, Designer, Programmatore).
- **07/12/2026 – Regola d'oro: fail fast.** Prototipo giocabile il prima possibile; prima la versione più economica e verificabile di ogni feature; nessun nuovo sistema finché il core loop non è divertente.
- **07/12/2026 – Milestone con revisione.** Ogni milestone ha una domanda da verificare e si chiude con il playtest di Davide e una revisione completa (Opus al massimo). La revisione può confermare la rotta.
- **07/12/2026 – M1: chiusura tecnica di MVP1 più regola minima della fame.** Motivo: senza conseguenze per la fame il loop non ha posta in gioco e i playtest non dicono nulla. La crescita della popolazione è rimandata: prima si chiudono i batch tecnici e le basi di level design.
- **07/12/2026 – M2: terreno come base di level design, con pennello dentro il gioco e salvataggio su file.** Motivo: preparare in fretta mappe di test. Il file sta nel repository, così arriva su entrambi i PC. Scartati: mappa disegnata come immagine PNG o come file di testo (costo minore); salvataggio nel browser (resta su un solo PC). Generazione procedurale rimandata alla revisione M2.
- **07/12/2026 – Valori dei parametri solo in `config.js`.** I documenti descrivono regole, formule e unità, non numeri. Motivo: i valori scritti nei documenti diventavano obsoleti.
- **07/12/2026 – Documentazione descrittiva allineata al codice.** I documenti Technical descrivono il codice com'è; quelli di Game Design mantengono il design e segnalano le differenze con una "Nota sul codice attuale".
- **08/12/2026 – Chat usa e getta per tipo di lavoro.** Chat di revisione (fine milestone), chat di batch (una per batch), chat straordinaria (decisioni importanti a metà milestone). La continuità sta nei documenti; la chat ricorda a Davide quando cambiare. Scartata: una chat generale permanente, che si appesantirebbe e perderebbe dettagli col tempo.
- **08/12/2026 – Unità di misura nel pannello debug.** Ogni parametro mostra l'unità tra parentesi accanto al nome. Motivo: leggere e bilanciare i valori senza consultare i documenti.
- **08/12/2026 – Cartella degli storici: `Docs/_Archivio/`.** Il nome con il trattino basso è quello corretto; i riferimenti nei documenti sono stati allineati.
- **08/12/2026 – Archiviazione a fine batch e controllo delle righe in sospeso.** A fine di ogni batch: controllo rapido di `STATO.md` e archiviazione del batch in `_Archivio/MVP1_Storico.md` (un solo file, non uno per milestone); a fine milestone: controllo completo della tabella. Motivo: ROADMAP corta e testo dei task conservato; le righe che dipendono dal playtest si decidono solo con i dati della revisione.
