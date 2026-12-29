# Modell: Einwohner, Berufe und Landschaften um 1300

Wie viele Menschen lebten im großen Quadrat, wovon, und in welcher Landschaft?
Das Quadrat misst 120 × 120 km: East 287000 bis 407000, North 5612000 bis
5732000 (EPSG:25832).

**Alle Zahlen sind Schätzungen von Claude und ungeprüft.** Sie stehen in
`data/model` und lassen sich dort ändern. Die Karte benutzt sie noch nicht.

## Benutzen

| Befehl | Wirkung |
| --- | --- |
| `pnpm --filter @urbarium/tiles model` | schreibt `data/estimates/people.json` und `landscapes.json` neu |
| `pnpm --filter @urbarium/tiles model 360-5680` | zeigt die erwarteten Berufe eines Blatts |

Ein Blatt misst 10 × 10 km und heißt nach seiner Ecke im Südwesten, Ost und Nord
in Kilometern. 360-5680 enthält Düssel, Wülfrath und Neviges. Passen Annahmen und
Ergebnis nicht zusammen, wird der Test `estimates` rot.

## Einwohner

- **Land:** Fläche mal Menschen je km², je Landschaft (`landschaften.json`)
- **Städte:** 54 Orte, einzeln geschätzt (`staedte.json`)

| | Einwohner |
| --- | --- |
| Land | 421.184 |
| Kleinstädte unter 3.000 | 37.800 |
| Mittelstädte ab 3.000 | 38.000 |
| Köln | 40.000 |
| **Zusammen** | **rund 540.000**, realistisch 400.000 bis 700.000 |

### Gegenprobe

| Weg | Ergebnis | Grundlage |
| --- | --- | --- |
| Kirchen um 1300 | 380.000 bis 420.000 | [869 Kirchen im Erzbistum Köln](https://www.erzbistum-koeln.de/erzbistum/erzbistum_im_ueberblick/geschichte_zeitstrahl/von_den_roemern_bis_zu_den_staufern/index.html), je 525 Menschen. Mit 333 bis 600 je Kirche 250.000 bis 480.000 |
| Niederlande um 1300 | 430.000 bis 590.000 | Van Bavel, 30 bis 41 Menschen je km², nur im Suchauszug gelesen |
| Zählung um 1820, zurückgerechnet | rund 700.000 | eher zu hoch, weil Berg und Mark bis 1820 durch Gewerbe wuchsen |

Die drei Wege bestätigen die Größenordnung, nicht die genaue Zahl. Der Vergleich
mit den Kirchen von 13 Dekanaten passt im Muster (Korrelation 0,71). Rechts des
Rheins hat das Modell aber etwa 1.000 Menschen je Kirche, in der Börde 400 bis
570. Entweder lebten dort weniger Menschen, oder die Kirchspiele waren größer.

## Berufe

104 Berufe in `berufe.json`:

- `rates`: Menschen je 10.000 Einwohner auf dem Land, in Klein- und Mittelstädten und in Köln
- `main`: Anteil, der überwiegend davon lebte. Der Rest hatte daneben Hof oder Garten
- `low`, `high`: Faktoren für die untere und die obere Grenze
- `spread`: was den Beruf an einen Ort bindet, zum Beispiel Erz oder Fernstraße (`verteilung.json`)
- `visibility`: ob die Quellen den Beruf über- oder unterschätzen. Hebammen und Köhler fehlen fast ganz, Ritter und Kaufleute stehen überall
- `paris1292`: Rate der Pariser Steuerliste zum Vergleich

Eine erwartete Zahl von 0,1 heißt: In einem von zehn solchen Blättern gab es
einen. Wo im Blatt jemand wohnte, sagt das Modell nicht.

### Woran die Raten geprüft sind

| Quelle | Wofür |
| --- | --- |
| [Steuerliste Paris 1292](https://heraldry.sca.org/names/parisbynames.html) | Verhältnis der Gewerbe in einer Großstadt |
| [Clark, England 1381](https://faculty.econ.ucdavis.edu/faculty/gclark/papers/England%201381.pdf) | Berufe auf dem Land, als obere Grenze |
| [Langdon, Mühlen](https://scholarworks.iu.edu/journals/index.php/tmr/article/view/15972/22090) | Müller |
| [Nürnberger Meisterliste 1363](https://www.mittelalter-lexikon.de/wiki/Handwerker) | Meister in der Stadt |
| [Kölner Gaffeln und Zünfte](https://altes-koeln.de/wiki/Gaffeln,_Gilden_und_Z%C3%BCnfte), [Mittelalter-Lexikon](https://www.mittelalter-lexikon.de/wiki/Berufe) | ob Berufe fehlen |

## Landschaften

`landscapes.json` nennt für jeden km² im Quadrat von 60 × 60 km eine Landschaft,
abgeleitet aus dem Median von Höhe und Bodenwert.

- **Grundlage sind heutige Daten:** `heights-square.png` und `soil.png`, siehe [Eingaben](../packages/tiles/input/README.md).
- **Die Schwellen sind Annahmen,** gewählt nach Augenschein.
- **Von Hand gezogen:** die Grenzen zu Hellweg und Sauerland und ein grober Lauf des Rheins.
- **Außerhalb fehlen die Daten.** Dort bleibt es bei der groben Einteilung je Blatt.

Das Modell der Einwohner benutzt diese feinere Einteilung noch nicht. Es kennt
eigene, gröbere Landschaften, etwa ein Bergisches Land statt Niederberg und
Hochfläche.

## Was noch fehlt

- Quellen als Einträge in `data/sources` und Prüfung der Annahmen
- eine Einteilung für beide Rechnungen
- Handwerker auf Orte im Blatt verteilen, zuerst auf Kirchdörfer und Straßen
