# Schritt 18: Landnutzung

Jede Stelle ist Wald, Acker, Wiese, Weide oder Obstgarten. Hier entsteht der Wald.

| | |
| --- | --- |
| Art | Rechnen. Gleiche Eingaben ergeben gleiche Dateien. |
| Gebiet | Je Blatt von 10 × 10 km |
| Braucht | [01 Gelände](01-gelaende.md), [02 Böden](02-boeden.md), [04 Bäche](04-baeche.md), [05 Waldhinweise](05-waldhinweise.md), [10 Dörfer und Weiler](10-doerfer.md), [11 Höfe](11-hoefe.md), [12 Bergwerke und Hütten](12-bergwerke.md), [16 Ergänzen](16-ergaenzen.md) |
| Ergebnis | Landnutzung im Modell, Kennzahlen in `data/estimates`. Das Warum steht in `data/methods/wald.md`. |

## Eingaben

- Waldhinweise aus Schritt 5
- Orte und Höfe, auch die ergänzten
- Boden, Gefälle, Wasser
- Mengen aus `data/periods/1300.md`

## Ablauf

1. Mengen prüfen: Anteil Wald, Acker je Hof. Sie sind Annahmen und stehen in `data/periods/1300.md`.
2. Rechnen: `pnpm --filter @urbarium/tiles render`
3. Ergebnis ansehen: Wo weicht es von den Waldhinweisen ab, und warum? Das Modell nennt den Grund je Zelle.
4. An den Rändern einen Streifen der Nachbarblätter mitrechnen, damit keine Sprünge entstehen.
5. Falsche Flächen nicht übermalen. Entweder fehlt ein Befund, oder die Korrektur bekommt eine Begründung.

## Wem gehören die Felder?

Am Hof liegen nur Garten, Obstwiese und höchstens ein kleiner eingehegter Kamp.
Für den Rest zählt die Siedlungsform:

| Siedlung | Lage der Äcker |
| --- | --- |
| Dorf | Drei große Felder um den Ort. Jeder Hof hat Streifen in allen dreien, zwischen denen der Nachbarn |
| Weiler und Einzelhof | Eigene Blöcke nah am Hof |
| Alle | Wiesen am Bach, Weide und Wald werden gemeinsam genutzt |

Wie viel Acker ein Hof hat, hängt am Rang ([Schritt 19](19-szene.md)). Die Zahlen
sind Annahmen:

| Hof | Acker |
| --- | --- |
| Fronhof, Beispiel Hof zu Düssel | 45 ha |
| Großer Bauer | 20 ha |
| Bauer, Pfarrer | 10 ha |
| Kötter | 2 ha |

Für das Dorf Düssel ergibt das etwa 120 ha, also Felder bis rund 800 m um den Ort,
wenn dort gut die Hälfte des Landes Acker ist.

| Beleg | Quelle | Gelesen |
| --- | --- | --- |
| Bei drei Zelgen sollte ein voller Hof in jeder etwa gleich viel Land haben, in Gemengelage | [Historisches Lexikon der Schweiz, Zelgensysteme](https://hls-dhs-dss.ch/de/articles/013702/) | Auszug |
| Münsterland: Kämpe in eigener Bewirtschaftung, oft bei Einzelhöfen | [LWL, Mittelalterliche Landwirtschaft](https://www.lwl.org/westfalen-regional-download/PDF/056n_Mittelalt_Landwirtschaft.pdf) | Auszug |

**Für Düssel und das Niederbergische fehlt ein Beleg.** Wie weit Streifenfluren um
1300 schon ausgebildet waren, ist in der Forschung umstritten.

## Fertig, wenn

- [ ] **Treffer:** Zur Probe einmal ohne die Wälder von 1846 rechnen. Sie müssen dann deutlich öfter im berechneten Wald liegen, als der Zufall erwarten lässt. Mit ihnen wäre der Vergleich ein Zirkelschluss. Den Grenzwert legt der erste Lauf fest.
- [ ] **Regel:** Die Mengen treffen die Vorgabe je Blatt auf einen Prozentpunkt genau.
- [ ] **Regel:** Kein Acker im Talboden, kein Wald auf einem Hof.
- [ ] **Regel:** Belegte Befunde sind eingehalten.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Die Mengen gelten heute für das ganze Gebiet. Ein neuer Hof kann so weit entfernt Wald verschieben. Sie müssen je Blatt gelten
- Die Rechnung läuft im Feinen nur um Düssel (`COVERAGE`)
- Die Höfe von 1846 zählen heute alle mit, ergänzte Höfe noch nicht
- Das Modell gibt jedem Hof gleich viel Acker (`arablePerFarm`, 10 ha). Es muss
  nach Rang unterscheiden
- Welcher Streifen welchem Hof gehört, steht noch nirgends
