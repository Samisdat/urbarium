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

## Was auf dem Urblatt zu erwarten ist

Gerechnet mit den Raten aus `data/model/berufe.json` für 2.600 Menschen. Die Raten sind
eigene Annahmen, die Spanne steht dort. In der Szene von Düssel stehen davon
Bienenstände und, hochgerechnet, je eine Mühle, Schmiede und ein Kalkofen.

| Sache | Erwartet | Belegt auf dem Blatt | Passt wohin |
| --- | --- | --- | --- |
| Mühle | etwa 5 | keine bis 1350. Die Aprather Mühle ist erst [1504](https://www.kuladig.de/Objektansicht/Drucken/BODEON-68641-15092016-254846) genannt | am Bach, mit Teich und Grundherr |
| Schmied | etwa 5, die meisten im Nebenerwerb | keiner | am Rand der Dörfer |
| Bienen | Körbe an vielen Höfen, dazu etwa 1 Imker | keiner | Garten, Waldrand |
| Köhler | etwa 2 | keiner | Niederwald am Wasser |
| Steinbruch, Kalkofen | etwa 1 oder mehr | Kalk aus Wülfrath im Steinspeicher von Huckingen, spätes 12. Jh. ([Schritt 19](19-szene.md)) | Kalkzug bei Wülfrath |
| Eisenschmelze | 0 bis 2 | keine | Wald mit Erz und Wasser |
| Bergwerk | 1 | Schächte bei Rützkausen, 1012 bis 1180 (`bergwerk-silberberg`) | steht schon in den Daten |

## Stand: Höfe in der Südwestecke

| Rang | Schon da | Hochgerechnet | Zusammen |
| --- | --- | --- | --- |
| Großer Bauer | 1 | 5 | 6 |
| Bauer | 8 | 14 | 22 |
| Kötter | 5 | 19 | 24 |

Dazu kommen Pfarrhof, Hof zu Düssel und das Haus der Herren von Düssel. Die Ecke misst 12,6 km².

- `pnpm --filter @urbarium/tiles farmsteads` zeichnet den Vorschlag nach `packages/tiles/download/hoefe.png`. Mit
  `schreiben` dahinter kommen die Höfe in `data/settlements`. Was dort steht, bleibt, ein zweiter Lauf ergänzt nur Fehlendes.
- **Reihenfolge:** große Bauern auf den besten Boden und 1 km auseinander, dann Bauern, zuletzt Kötter dort, wo einem Hof
  Hände fehlen: zwei an einem großen Hof, einer an einem Bauernhof.
- **Hofstellen von 1846** für 31 der 38 Höfe, mindestens 25 m neben Wegen und Bächen. Die übrigen sieben stehen unter
  [Aufgegebene Höfe](#stand-aufgegebene-höfe).
- **Acker:** rund 444 ha in der Ecke sind vergeben, im Schnitt höchstens 260 m vom Hof. Das sind noch keine Felder.
- **Siedlungen** sind höchstens 600 m breit. Ihre Namen folgen der Lage und sind von uns.
- **Woher die Zahl kommt** und was sie stützt, steht in `data/projections/einzelhof.md`.

### Stand: Aufgegebene Höfe

Nur Hofstellen von 1846 zu nehmen hieße, dass in 540 Jahren kein Hof verschwand. Deshalb stehen 7 der 38 Höfe auf
Plätzen, die 1846 leer waren: ein großer Bauer, drei Bauern, drei Kötter. Bastian hat den Anteil am 2. Januar 2027
angenommen, für Niederberg fehlt eine Zahl.

- **Die Plätze sind gewürfelt,** mit `pnpm --filter @urbarium/tiles abandoned`. In `data/settlements` steht das unter
  `placed`. Nähe zum Bach und Mulden erhöhen nur die Chance.
- **Das Gelände erklärt die Hofstellen kaum.** An einer Hälfte der 110 Stellen gelernt und an der anderen geprüft, lag der
  Trefferwert bei 0,60. Zufall wäre 0,50.
- **Bedingungen:** mindestens 130 m von jeder Hofstelle von 1846, nicht auf Streifen eines Dorfs, höchstens 13 % steil,
  35 m neben Wegen und Bächen. Ein Kotten liegt höchstens 600 m von einem Hof.

| Beleg | Quelle | Gelesen |
| --- | --- | --- |
| Lette im Münsterland: sechs aufgegebene Höfe an einem Esch. Hof Sievert wanderte in über tausend Jahren nur um einige Dutzend Meter | [LWL, Hofwüstungen im Münsterland](https://www.westfalen-regional.de/de/hofwuestungen_msl/) | Auszug |
| Metzkausen: 1672 etwa 55 Höfe, 1801 fast genauso viele | [metzkausen.de, Historisches](https://metzkausen.de/?page_id=145) | Auszug |
| Aufgegebene Höfe nach 1350: 5 bis 10 % in Finnland, über 40 % in Norwegen | [The historical archaeology of the medieval crisis in Scandinavia](https://www.academia.edu/35076963/The_historical_archaeology_of_the_medieval_crisis_in_Scandinavia) | nur Suchtreffer |

### Entwurf: Wege, Hofplätze und Felder

`pnpm --filter @urbarium/tiles layout` zeichnet `plan-ecke.png` und zwei Ausschnitte nach `packages/tiles/download`. In den
Daten steht davon noch nichts.

- **Wege:** 44 Höfe bekommen zusammen 13,7 km. Der leichteste Weg zählt: Steigung, nasser Boden, Acker und Furten kosten
  mehr. Wer später kommt, mündet in den Weg des Nachbarn, aber nie in dessen Hof.
- **Hofplätze** kommen aus den Vorlagen der Szene, das Tor zeigt zum Weg.
- **Felder:** Zwischen Nachbarn liegt eine gerade Grenze, weiter weg vom Haus, wer mehr Land braucht. Das Land dazwischen
  wird entlang der längsten Kante geteilt, also an Wegen, Bächen, Wald und Grenzen, bis ein Kamp 1,1 bis 3 ha groß ist.
  Reihum nimmt jeder Hof den nächsten freien. Im Schnitt 20 ha für große Bauern, 10 ha für Bauern und 2,5 ha für Kötter.
  Streifen nach den zehn Regeln aus [Schritt 18](18-landnutzung.md).
- **Ersetzt wird** der Acker außerhalb der Dörfer, der bisher keinem Hof gehört. Die Streifen der Dörfer bleiben.
- **Mühle:** Der Kotten am Mettmanner Bach ist eine, angenommen und von Bastian am 2. Januar 2027 bestätigt.

## Stand: die Szene von Düssel

| Sache | Stelle | Warum dort |
| --- | --- | --- |
| Mühle | südlich vom Hof zu Düssel, am Graben zur Düssel | Dort stand bis 1902 eine Mühle, vom Burggraben gespeist |
| Schmiede | am westlichen Dorfrand, an Straße und Bach | Eigene Regel: Feuer weg vom Stroh |
| Kalkofen mit Steinbruch | im Hang, rund 500 m südöstlich vom Dorf | Dort beginnt der Kalkzug |

- Die Belegkette steht in `data/projections`, die Teilszene nennt sie mit `projection`.
- Name und Liste tragen den Zusatz „hochgerechnet“, im Plan sind die Linien kurz
  gestrichelt.
- Gesetzt sind sie von Hand, nur in dieser Szene. Das Skript aus ADR 0020, das sie über
  das ganze Blatt verteilt, gibt es noch nicht.
- Für den Kalkofen ist die Szene um 256 m nach Osten gewachsen.

## Fertig, wenn

- [ ] **Regel:** Jeder ergänzte Eintrag trägt den Vermerk.
- [ ] **Regel:** Keine Ergänzung verdrängt etwas Belegtes.
- [ ] **Regel:** Ein zweiter Lauf ergibt dieselben Stellen.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Die Höfe auf dem Rest des Blatts, dafür fehlen Hofstellen (#87). Die Prozentzahlen aus ADR 0020 fehlen noch überall
- Zeichen für Hochgerechnetes auf der gestickten Karte
- Ein Befund zu einer ländlichen Schmiede aus der Gegend
- Regeln für die Fiktion (#95)
- Verfahren für Mühlen (#49, #50)
