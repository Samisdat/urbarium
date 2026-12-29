# Schritt 02: Böden

Für jede Stelle ist bekannt, wie gut und wie nass der Boden ist.

| | |
| --- | --- |
| Art | Rechnen. Gleiche Eingaben ergeben gleiche Dateien. |
| Gebiet | Das ganze Gebiet der Ausbaustufe |
| Braucht | [00 Rohdaten](00-rohdaten.md) |
| Ergebnis | `packages/tiles/input/soil.png` (Wertzahl, Grundwasser, Staunässe) und `valleys.png` (Talböden). |

## Eingaben

- Bodenkarte aus Schritt 0

## Ablauf

1. `soil.png` und `valleys.png` entstehen beim Laden der Bodenkarte. Beide nach `packages/tiles/input` kopieren.
2. Stellen mit Wertzahl 0 ansehen. Dort hat der Mensch den Boden verändert, sie sagen nichts über 1300.
3. Quellenvermerk in `data/sources/bodenkarte-bk50.md` prüfen (ADR 0011).

## Fertig, wenn

- [ ] **Regel:** Das Raster deckt das Gebiet lückenlos ab.
- [ ] **Regel:** Der Quellenvermerk steht auf der Seite.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Ein Artikel in `data/methods`, der erklärt, was die Bodenkarte über 1300 sagen kann
- Böden außerhalb von NRW (#118)
