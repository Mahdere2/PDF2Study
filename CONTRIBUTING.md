# Contribuire a PDF2Study

Il progetto accoglie contributi in italiano e in inglese. Inizia con `npm install` e `npm test` su Node.js 22.13 o successivo. Scegli un problema reale e descrivi un caso riproducibile con dati inventati.

## Problemi aperti a contributi

- **Abbreviazioni italiane**. Verifica frasi con “art. 25”, “prof.” e “fig. 2”. Proponi un caso in cui la segmentazione attuale perde il contesto, poi una correzione che preservi i punti di fine frase.
- **Documenti su due colonne**. Costruisci un piccolo test PDF sintetico con due colonne. Mostra l’ordine di lettura atteso e verifica che le righe non si mescolino. Proteggi anche il caso a colonna singola.
- **Accessibilità del quiz**. Verifica il percorso completo usando solo la tastiera. Documenta dove si perde il focus durante il cambio di domanda e aggiungi un test per il comportamento corretto.

## Prima della pull request

1. Controlla se il problema è già stato segnalato. Non allegare appunti privati.
2. Descrivi il comportamento osservato e quello atteso. Includi un test o una procedura riproducibile.
3. Esegui `npm test`. Se tocchi il programma web, esegui anche `npm run build` e verifica l’HTML generato.
4. Mantieni locale l’elaborazione dei documenti. Evita telemetria, servizi esterni e caricamenti automatici.

## English

Contributions in English are welcome. Good starting points include Italian sentence boundaries, multi-column PDF reading order and keyboard focus during quizzes. Provide a synthetic reproduction, explain the user-visible change and run the test suite. Rebuild the standalone HTML if your change affects the browser app. Keep document processing local.
