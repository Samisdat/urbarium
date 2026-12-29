# Schritt 11: Höfe

Bekannt ist, wo um 1300 Höfe lagen oder gelegen haben können.

| | |
| --- | --- |
| Art | Lesen und Rechnen. |
| Gebiet | Je Blatt von 10 × 10 km |
| Braucht | [04 Bäche](04-baeche.md), [10 Dörfer und Weiler](10-doerfer.md) |
| Ergebnis | Genannte Höfe in `data/places`, Hofstellen in `data/farms`. |

## Eingaben

- Urbare und Heberegister (#6, #8)
- Uraufnahme, Gebäude außerhalb der Orte

## Ablauf

1. Erst die genannten Höfe: je Hof eine Datei in `data/places` mit Grundherr und Inhaber.
2. Dann die Hofstellen der Uraufnahme erkennen lassen, als Vorschlag je Blatt.
3. Einen genannten Hof mit seiner Hofstelle verbinden, wenn der Name passt.
4. Nicht kürzen: Wie viele der Hofstellen um 1300 schon bestanden, entscheidet erst Schritt 16.

## Fertig, wenn

- [ ] **Treffer:** Die Erkennung findet mindestens 90 % der 110 von Hand abgelesenen Hofstellen, und höchstens 10 % ihrer Treffer sind falsch. Beide Werte sind gesetzt und nach dem ersten Lauf zu prüfen.
- [ ] **Regel:** Keine Hofstelle im Wasser oder auf einer Fernstraße.
- [ ] **Regel:** Zwei Hofstellen liegen mindestens 30 m auseinander.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Erkennung der Hofstellen (#87)
- Urbare von Werden und Gerresheim (#8, #6)
