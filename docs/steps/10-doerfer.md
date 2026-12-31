# Schritt 10: Dörfer und Weiler

Eingetragen sind die Dörfer und Weiler mit Lage, Größe und Nennungen.

| | |
| --- | --- |
| Art | Lesen. Quellenliste und Vorgehen sind fest, das Ergebnis kann abweichen. |
| Gebiet | Je Blatt von 10 × 10 km |
| Braucht | [08 Städte](08-staedte.md), [09 Kirchen und Klöster](09-kirchen-und-kloester.md) |
| Ergebnis | `data/places/*.md` mit `kind: dorf` oder `weiler`. |

## Quellenliste, Fassung 1

Freigegeben von Bastian am 2026-12-31.

In dieser Reihenfolge durchgehen. Ist die Liste durch, ist die Suche zu Ende.

1. Orte mit Pfarrkirche aus Schritt 9
2. Lacomblet, Urkundenbuch, über das Ortsregister
3. Urbare der großen Grundherren (#6, #8)
4. Dittmaier, Siedlungsnamen (#11)
5. Uraufnahme für die Lage des Ortskerns

## Ablauf

1. Mit den Kirchorten beginnen, dann das Ortsregister je Blatt durchgehen.
2. Lage am alten Ortskern bestimmen, nicht am heutigen Mittelpunkt.
3. Art nach ADR 0026: Dorf ab 10 Höfen oder mit Pfarrkirche, Weiler mit 3 bis 9 Höfen.
4. Einwohner nach `data/methods/einwohner.md`.
5. Ist der Ort verschwunden, bleibt er mit seinem Ende eingetragen (#2).

## Fertig, wenn

- [ ] **Regel:** Kein Ort im Wasser und keiner in einem anderen.
- [ ] **Regel:** Jeder Ort hat mindestens eine Nennung und einen Grund für seine Lage.
- [ ] **Regel:** Orte, die erst nach 1500 genannt sind, gelten als vermutet.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Ortsregister von Lacomblet ist nicht systematisch durchgesehen
- Wüstungen (#2)
