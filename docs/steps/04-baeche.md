# Schritt 04: Bäche

Kleine Bäche liegen dort, wo Höhen und Talböden sie erwarten lassen.

| | |
| --- | --- |
| Art | Rechnen. Gleiche Eingaben ergeben gleiche Dateien. |
| Gebiet | Je Blatt von 10 × 10 km |
| Braucht | [01 Gelände](01-gelaende.md), [02 Böden](02-boeden.md), [03 Flüsse](03-fluesse.md) |
| Ergebnis | `data/lines/bach-*.geojson`. Das Warum steht in `data/methods/baeche.md`. |

## Eingaben

- Höhen, `valleys.png`, Flüsse aus Schritt 3
- Uraufnahme zum Vergleich

## Ablauf

1. Vorschläge rechnen:

   ```sh
   pnpm --filter @urbarium/tiles streams
   ```
2. Jeden Vorschlag mit der Uraufnahme vergleichen. Zeigt sie den Bach, wird der Grund zu `tal`.
3. Falsche Bäche und andere Läufe als Korrektur festhalten, nicht im Vorschlag ändern.
4. Bäche benennen. Ohne alten Namen bleibt eine Behelfsbezeichnung.

## Fertig, wenn

- [ ] **Treffer:** Mindestens 95 % des Laufs der von Hand gezeichneten Gewässer liegen höchstens 100 m neben einem berechneten (Test `streams.test.ts`).
- [ ] **Regel:** Jeder Bach mündet in ein anderes Gewässer oder verlässt das Gebiet.
- [ ] **Regel:** Kein Bach ist kürzer als 400 m.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Das Skript rechnet nur den Ausschnitt um Düssel (#90)
- In der Rheinebene taugt das Verfahren kaum, dort fehlt ein anderes
