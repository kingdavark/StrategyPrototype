# Retrospettiva Sprint 1 (ex M1) – Loop di sopravvivenza chiuso

Chat di retrospettiva del 18-19/12/2026, estesa a una riorganizzazione del progetto in quattro fasi. Le decisioni, con motivi e alternative scartate, sono in `Docs/DECISIONI.md` (19/12/2026).

## Obiettivo dello sprint

**Domanda**: gestire raccolta locale e spedizioni per non morire di fame crea decisioni interessanti per 20-30 minuti di gioco?

**Risposta**: sì, secondo il playtest di Davide. Lo hanno divertito sia il guardare il ciclo sia le decisioni: poche azioni, poche celle, effetto diretto.

## Playtest di Davide

- Piaciuto: vedere le risorse intorno alla tribù consumarsi, la tribù ridursi fino a morire e le risorse rinascere. Dà il senso visivo del cambiamento, della crescita e della crisi.
- Piaciuto: poche azioni con un effetto diretto.
- Numeri dei controlli previsti in ROADMAP (D3 e gli altri): non rilevati.

Le due cose piaciute sono diventate le prime esperienze da proteggere in `Docs/GameDesign/00_Visione_Pilastri.md`.

## Cosa ha funzionato

- Test funzionali affidati al Programmatore e messaggi D1, D2 e D3 tra le chat: confermati.
- Gerarchia Release → Sprint → Batch con obiettivi chiari: confermata.

## Cosa non ha funzionato

- La roadmap costruiva il gioco in ordine cronologico, partendo dalla sopravvivenza della tribù: i pilastri centrali (dinastia, commercio, informazione imperfetta) restavano in fondo e il lavoro si concentrava su sistemi della prima fase, come gli algoritmi delle spedizioni automatiche.
- La regola d'oro era applicata al loop di sopravvivenza, che non è il core loop del gioco, e spingeva verso la versione più economica anche a costo dell'identità.
- Gli undici pilastri erano alla pari e alcuni erano sistemi o scelte di formato; mancavano idee centrali degli appunti e delle slide di Davide.
- Il ruolo unico Producer-Designer ha seguito la roadmap senza metterla in discussione.

## Decisioni

- Fase 1: nuova visione (`00_Visione_Pilastri.md`), catalogo delle meccaniche (`Docs/CATALOGO.md`), appunti e slide in `Docs/Fonti/`, sviluppo non più legato alle ere.
- Fase 2: Producer e Designer separati in due skill (`Docs/Skills/Producer.md`, `Docs/Skills/Designer.md`), con i messaggi P1 e P2.
- D1 (pilastro 6 contro griglia esagonale) chiusa sul piano della visione.

## Punti aperti

- D2 (vagare delle spedizioni automatiche), D3 (bilanciamento iniziale), D4 (recupero delle celle): fase 3.
- D5 (motore e architettura del mondo): fase 4. Chiusa il 24/12/2026: Phaser 4.3, griglia nascosta a quadrati da 250 metri, regole separate dal disegno.
- B12 (safetyMultiplier ≤ 1): nel backlog come STR-02.

## Prossimi passi

- Fase 3, chat di retrospettiva e planning con la skill del Producer: obiettivo e contenuto della Release 1, partenza della partita, priorità del catalogo. Fatta il 23/12/2026.
- Fase 4, chat straordinaria con la skill del Producer e una ricerca: motore e architettura del mondo, poi planning dello Sprint 2 e messaggio P1 per il Designer. Fatta il 24/12/2026.
