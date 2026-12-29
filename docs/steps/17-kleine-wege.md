# Schritt 17: Kleine Wege

Jeder Ort und jeder Hof ist an das Wegenetz angeschlossen.

| | |
| --- | --- |
| Art | Rechnen. Gleiche Eingaben ergeben gleiche Dateien. |
| Gebiet | Je Blatt von 10 × 10 km |
| Braucht | [06 Fernstraßen](06-fernstrassen.md), [10 Dörfer und Weiler](10-doerfer.md), [11 Höfe](11-hoefe.md), [13 Mühlen](13-muehlen.md), [16 Ergänzen](16-ergaenzen.md) |
| Ergebnis | `data/lines` mit `kind: weg`. |

## Eingaben

- Fernstraßen aus Schritt 6
- Orte, Höfe und Mühlen, auch die ergänzten
- Wege der Uraufnahme
- Höhen, Flüsse und Bäche

## Ablauf

1. Wege der Uraufnahme je Blatt übernehmen, mit Grund `verlauf`.
2. Wege weglassen, die nur zu etwas führen, das es um 1300 nicht gab, etwa zu einer Fabrik oder Chaussee.
3. Was danach ohne Anschluss ist, mit dem nächsten Weg verbinden: wenig Steigung, Furt statt tiefem Wasser.

## Fertig, wenn

- [ ] **Regel:** Jeder Ort und jeder Hof erreicht eine Fernstraße.
- [ ] **Regel:** Kein Weg läuft im Bach, er quert ihn nur.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Wege der Uraufnahme außerhalb von Düssel (#89)
- Verbindung der Höfe ohne Weg hat noch kein Skript
