# Mondo Simulato e Eventi

## Scopo

Questo documento descrive i sistemi di simulazione del mondo: clima e stagioni, migrazioni, malattie, eventi emergenti e cicli storici. Questi sistemi non sono ancora implementati nel prototipo, ma sono parte della visione a lungo termine.

## Clima e stagioni

- Il clima e le stagioni influenzano la produttività agricola, la rigenerazione delle risorse e la migrazione animale.

- Terreno, clima e stagioni modificheranno il tetto di densità e la velocità di recupero delle celle (vedi `02_Mappa_Risorse.md`, "Rigenerazione base delle risorse"). Sviluppi possibili: lande desolate (celle esaurite che non ripartono, o la cui ripartenza dipende dalle celle vicine) ed eventi che forzano la densità a zero.

- Non ancora implementato nel prototipo.

## Migrazioni

- I pop si spostano in base a fattori economici, culturali e di sicurezza.

- Le migrazioni possono essere spinte dal benessere e dall'influenza culturale.

- Non ancora implementato.

## Malattie ed epidemie

- Si diffondono lungo le rotte commerciali e in condizioni igieniche precarie.

- Possono avere effetti su popolazioni e unità.

- Non ancora implementato.

- Previsto per le ere più avanzate.

## Eventi emergenti

- Carestie, rivoluzioni, guerre civili emergono quando variabili come scarsità di cibo, oppressione fiscale e tensioni etniche superano soglie critiche.

- Questi eventi sono generati dal sistema, non scriptati.

- Ogni partita è un racconto unico e storicamente plausibile.

- Non ancora implementato.

## Cicli storici

- La storia reale fa da traccia, non da copione: un evento storico può arrivare in anni diversi, per strade diverse che portano agli stessi effetti, o intrecciato ad altri (pilastro 6).

- La storia emerge dall'interazione di variabili profonde (economia, demografia, fedeltà, religione, clima).

- Non ancora implementato.

## Interazioni con altri sistemi

- Popolazione: malattie e migrazioni influenzano la demografia.

- Risorse: carestie e clima influenzano produzione e rigenerazione.

- Governo: guerre civili e rivolte possono far perdere il potere.

- Diplomazia e guerra: tensioni etniche e oppressione fiscale possono scatenare conflitti.

- Tecnologia: progressi possono mitigare effetti di malattie o migliorare produzione.

- Informazione: gli eventi possono essere riportati in modo impreciso.

## UI/UX collegata (futura)

- Notifiche per eventi critici.

- Mappa con indicatori climatici o di malattie.

- Grafici o riepiloghi di variabili profonde.

- In futuro, l'incertezza informativa si applicherà anche a questi eventi.

## Note per lo sviluppo

- Il sistema di mondo simulato non è ancora implementato.

- Partirà con eventi semplici legati a soglie (es. carestia se cibo < soglia); quando, lo decidono release e sprint (`Docs/ROADMAP.md` e `Docs/CATALOGO.md`).

- La simulazione completa richiederà di tracciare molte variabili.