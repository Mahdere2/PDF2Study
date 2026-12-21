# Contribuire a PDF2Study

Il progetto accoglie contributi in italiano e in inglese. Inizia con `npm install` e `npm test` su Node.js 22.13 o successivo. Scegli un problema reale e descrivi un caso riproducibile con dati inventati.

## Da dove iniziare

Consulta le [segnalazioni aperte](https://github.com/uhfra/PDF2Study/issues) e verifica se qualcuno ci sta già lavorando. Per un primo contributo cerca [good first issue](https://github.com/uhfra/PDF2Study/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).

Se vuoi vedere come si passa da un esempio a un test, guarda le correzioni per [abbreviazioni italiane](https://github.com/uhfra/PDF2Study/pull/4), [accessibilità del quiz](https://github.com/uhfra/PDF2Study/pull/5) e [PDF con due colonne](https://github.com/uhfra/PDF2Study/pull/6).

## Prima della pull request

1. Controlla se il problema è già stato segnalato. Non allegare appunti privati.
2. Descrivi il comportamento osservato e quello atteso. Includi un test o una procedura riproducibile.
3. Esegui `npm test`. Se tocchi il programma web, esegui anche `npm run build` e verifica l’HTML generato.
4. Mantieni locale l’elaborazione dei documenti. Evita telemetria, servizi esterni e caricamenti automatici.

## English

Contributions in English are welcome. Check [open issues](https://github.com/uhfra/PDF2Study/issues) and related pull requests before starting. If you are trying the API, you can [share a reproducible integration problem](https://github.com/uhfra/PDF2Study/issues/new?template=integration.md). Provide a synthetic reproduction, explain the user-visible change and run the test suite. Rebuild the standalone HTML if your change affects the browser app. Keep document processing local.
