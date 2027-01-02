# Schritt 06: Fernstraßen

Die Straßen, die eine Quelle nennt, sind mit ihren möglichen Verläufen eingetragen.

| | |
| --- | --- |
| Art | Lesen. Quellenliste und Vorgehen sind fest, das Ergebnis kann abweichen. |
| Gebiet | Das ganze Gebiet der Ausbaustufe |
| Braucht | [01 Gelände](01-gelaende.md), [03 Flüsse](03-fluesse.md) |
| Ergebnis | `data/roads/*.md` und `data/lines` mit `kind: strasse`. |

## Quellenliste, Fassung 1

Freigegeben von Bastian am 2026-12-31.

In dieser Reihenfolge durchgehen. Ist die Liste durch, ist die Suche zu Ende.

1. Viabundus ab Fassung 2.1, CC BY 4.0 mit Namensnennung (ADR 0011). Ältere Fassungen nicht
2. KuLaDig, Suche nach „Altstraße“ und den Namen der Straßen
3. Nennungen in Lacomblet, Urkundenbuch
4. Uraufnahme für den Verlauf

## Ablauf

1. Erst die Nennungen: je Straße eine Datei in `data/roads` (ADR 0027).
2. Straße in Stücke teilen, von einem Ende zum anderen.
3. Für jedes Stück alle Verläufe der Forschung festhalten, auch die nicht gezeichneten.
4. Verlauf auf der Uraufnahme nachzeichnen. Ist dort nur eine neue Chaussee zu sehen, bleibt der Grund `stationen`.
5. Furten, Brücken und Fähren als Punkte des Verlaufs prüfen: Dort muss die Straße das Wasser queren.

## Fertig, wenn

- [ ] **Regel:** Jede Linie mit `kind: strasse` hat eine Datei in `data/roads`.
- [ ] **Regel:** Stücke schließen aneinander an.
- [ ] **Regel:** Eine Straße läuft nicht im Fluss.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Krumme, Eggerath und Herzog sind nicht im Original gelesen
