# Schritt 00: Rohdaten

Alle Karten und Messdaten liegen in einem festen Stand vor, den jeder spätere Lauf wieder verwenden kann.

| | |
| --- | --- |
| Art | Rechnen. Gleiche Eingaben ergeben gleiche Dateien. |
| Gebiet | Das ganze Gebiet der Ausbaustufe |
| Braucht | nichts |
| Ergebnis | `packages/tiles/download`, nicht in Git. Kopie in R2, Prüfsummen in Git. |

## Eingaben

- Digitales Geländemodell, Geobasis NRW (`geobasis-dgm`), dl-de/zero-2-0
- Uraufnahme (`uraufnahme-1846`), dl-de/zero-2-0
- Bodenkarte 1:50 000 (`bodenkarte-bk50`), dl-de/by-2-0, mit Quellenvermerk

## Ablauf

1. Auf dem Mac ausführen. Aus der Cloud sind die Dienste des Landes nicht erreichbar.
2. Probe holen und ansehen:

   ```sh
   pnpm --filter @urbarium/tiles download probe
   ```
3. Alles holen, jeder Aufruf macht dort weiter, wo der letzte aufgehört hat:

   ```sh
   pnpm --filter @urbarium/tiles download
   pnpm --filter @urbarium/tiles download boden
   ```
   Für ein einzelnes Blatt genügt:

   ```sh
   pnpm --filter @urbarium/tiles download blatt 360-5680
   ```
4. Prüfsummen kontrollieren:

   ```sh
   cd packages/tiles/download && shasum -c SHA256SUMS
   ```
5. Die Dateien unverändert nach R2 kopieren, in einen Ordner mit dem Datum des Abrufs. Ein Ordner wird nie überschrieben.
6. Prüfsummen und Datum des Abrufs in Git ablegen.

## Fertig, wenn

- [ ] **Regel:** Jede Datei stimmt mit ihrer Prüfsumme überein.
- [ ] **Regel:** Kein Blatt fehlt, kein Bild ist leer.
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Kopie nach R2 und Ablage der Prüfsummen (nach #83)
- Höhen und Uraufnahme für das ganze Quadrat (#85)
- Prüfsummen für die Bodenkarte, `SHA256SUMS` enthält sie noch nicht
