# Schritt 05: Waldhinweise

Gesammelt ist, was für oder gegen Wald spricht. Der Wald selbst entsteht erst in Schritt 18.

| | |
| --- | --- |
| Art | Lesen. Quellenliste und Vorgehen sind fest, das Ergebnis kann abweichen. |
| Gebiet | Je Blatt von 10 × 10 km |
| Braucht | [02 Böden](02-boeden.md) |
| Ergebnis | `data/areas/wald.geojson` und Befunde in `data/findings`. |

## Quellenliste, Fassung 1

Freigegeben von Bastian am 2026-12-31.

In dieser Reihenfolge durchgehen. Ist die Liste durch, ist die Suche zu Ende.

1. Waldflächen der Uraufnahme
2. Wertzahl aus Schritt 2
3. Quellen zu Wald, Schweinemast und Rodung in `data/findings`
4. Flurnamen nach ADR 0032

## Ablauf

1. Waldflächen der Uraufnahme je Blatt erfassen, nach `data/areas`.
2. Quellenliste nach Wald, Rodung, Mast und Holzrechten durchgehen. Jeder Fund wird ein Befund in `data/findings` (ADR 0016).
3. Flurnamen nur als Hinweis eintragen, nie als Beleg.
4. Noch nichts verteilen und keinen Anteil festlegen.

## Fertig, wenn

- [ ] **Treffer:** Auf dem Referenzgebiet stimmen mindestens 90 % der Fläche mit den von Hand gezeichneten Wäldern überein. Der Wert ist gesetzt.
- [ ] **Regel:** Jede Waldfläche nennt ihr Blatt.
- [ ] **Regel:** Zwei belegte Befunde widersprechen sich nicht, sonst bricht das Gate ab.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Wälder der Uraufnahme außerhalb von Düssel (#88)
- Pollenprofile (#15) und Tierknochen (#14) als Maß für die Menge
