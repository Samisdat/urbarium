# Schritt 08: Städte

Eingetragen sind die Orte mit Stadtrecht, mit Mauer, Toren und Markt, soweit bekannt.

| | |
| --- | --- |
| Art | Lesen. Quellenliste und Vorgehen sind fest, das Ergebnis kann abweichen. |
| Gebiet | Das ganze Gebiet der Ausbaustufe |
| Braucht | [03 Flüsse](03-fluesse.md), [06 Fernstraßen](06-fernstrassen.md) |
| Ergebnis | `data/places/*.md` mit `kind: stadt` und `rights`. |

## Quellenliste, Fassung 1

Freigegeben von Bastian am 2026-12-31.

In dieser Reihenfolge durchgehen. Ist die Liste durch, ist die Suche zu Ende.

1. Rheinischer Städteatlas, Blatt der Stadt
2. KuLaDig, Stadtkern
3. Für Köln: Keussen (#9)
4. Urkunde des Stadtrechts, meist Lacomblet

## Ablauf

1. Liste der Städte im Gebiet mit dem Jahr des Stadtrechts anlegen. Städte ab 1351 gehören nicht hinein.
2. Je Stadt Art und Recht eintragen, mit der Nennung, die es belegt.
3. Umriss der Mauer um 1300 aus dem Städteatlas erschließen, nicht abzeichnen (ADR 0011).
4. Einwohner nach `data/methods/einwohner.md`.
5. Einzelne Häuser und Gewerbe nur, wenn das Viertel an der Reihe ist (ADR 0024).

## Fertig, wenn

- [ ] **Regel:** Jede Stadt hat eine Nennung ihres Rechts nicht nach 1350.
- [ ] **Regel:** Vor dem Stadtrecht ist der Ort ein Dorf.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Städte stehen heute als `dorf` mit Recht in den Daten
- Probe am Bachviertel (#104)
- Umrisse von Mauern haben noch kein Datenformat
