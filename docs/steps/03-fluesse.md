# Schritt 03: Flüsse

Rhein, Ruhr, Wupper und die anderen Flüsse liegen so, wie sie um 1300 vermutlich liefen.

| | |
| --- | --- |
| Art | Lesen. Quellenliste und Vorgehen sind fest, das Ergebnis kann abweichen. |
| Gebiet | Das ganze Gebiet der Ausbaustufe |
| Braucht | [01 Gelände](01-gelaende.md) |
| Ergebnis | `data/lines/*.geojson` mit `kind: fluss`. |

## Quellenliste, Fassung 1

Freigegeben von Bastian am 2026-12-31.

In dieser Reihenfolge durchgehen. Ist die Liste durch, ist die Suche zu Ende.

1. Straßer 1989 (`strasser-1989`) für den Rhein
2. Uraufnahme
3. Höhen und Talböden aus den Schritten 1 und 2

## Ablauf

1. Liste der Flüsse des Gebiets festlegen und in das Protokoll schreiben.
2. Für jeden Abschnitt die Quellen in der Reihenfolge der Liste ansehen. Die erste, die den Lauf um 1300 zeigt, zählt.
3. Linie in `data/lines` zeichnen, mit `kind: fluss`, `ground` und `width`.
4. Alte Arme und Inseln als eigene Linien, nicht als Teil des Hauptlaufs.

## Fertig, wenn

- [ ] **Regel:** Kein Fluss läuft bergauf.
- [ ] **Regel:** Abschnitte schließen aneinander an.
- [ ] **Regel:** Kein Ort liegt im Fluss, außer eine Quelle setzt ihn dorthin (#82).
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Rhein zwischen Köln und Duisburg (#106)
- Erft, Anger, Dhünn, Lenne, Volme und die Düssel außerhalb des Ausschnitts
