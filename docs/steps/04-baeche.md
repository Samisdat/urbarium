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

1. Rechnen. Das Skript wendet die Korrekturen aus `data/fixes` an und schreibt nach `data/lines`:

   ```sh
   pnpm --filter @urbarium/tiles streams
   ```
2. Jeden Bach mit der Uraufnahme vergleichen. Zeigt sie ihn, kommt ihr Lauf als Korrektur mit `ground: tal` dazu.
3. Falsche Bäche streichen und Bäche benennen, auch das als Korrektur (Format in [`data/README.md`](../../data/README.md#berechnetes-korrigieren)). Ohne alten Namen bleibt eine Behelfsbezeichnung.
4. Noch einmal rechnen. Meldet das Skript eine Korrektur ohne Bach, erst klären, was sich geändert hat.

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
