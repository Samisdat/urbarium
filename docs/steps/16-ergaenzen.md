# Schritt 16: Ergänzen

Die Lücken sind mit plausiblen Rekonstruktionen geschlossen. Alles davor ist belegt oder erschlossen, alles hier ist hochgerechnet.

| | |
| --- | --- |
| Art | Rechnen. Gleiche Eingaben ergeben gleiche Dateien. |
| Gebiet | Je Blatt von 10 × 10 km |
| Braucht | [10 Dörfer und Weiler](10-doerfer.md), [11 Höfe](11-hoefe.md), [12 Bergwerke und Hütten](12-bergwerke.md), [13 Mühlen](13-muehlen.md), [14 Zollstellen](14-zollstellen.md), [15 Grundherren und Gerichte](15-grundherren-und-gerichte.md) |
| Ergebnis | `data/projections/*.md` und die berechneten Stellen. |

## Eingaben

- Alles aus den Schritten 1 bis 15
- Dichten aus der Literatur, sonst eigene Annahmen
- ADR 0020 für das Verfahren

## Ablauf

1. Festlegen, was es sicher gab, aber fehlt: Höfe, Mühlen, Köhler, Fischteiche, Kalköfen.
2. Je Sache eine Datei in `data/projections` mit Vorkommen, Dichte und Platzierung.
3. Belegte Einträge auf die Anzahl anrechnen. Nur der Rest wird ergänzt.
4. Platzieren lassen. Gleiche Daten ergeben immer dieselben Stellen.
5. Keine Personen und keine Urkunden erfinden. Bewohner kommen erst danach (ADR 0039).

## Fertig, wenn

- [ ] **Regel:** Jeder ergänzte Eintrag trägt den Vermerk.
- [ ] **Regel:** Keine Ergänzung verdrängt etwas Belegtes.
- [ ] **Regel:** Ein zweiter Lauf ergibt dieselben Stellen.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- `data/projections` gibt es noch nicht (ADR 0020)
- Regeln für die Fiktion (#95)
- Verfahren für Mühlen (#49, #50)
