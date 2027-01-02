# Wie viel Arbeit macht ein Hof?

Gerechnet am 2.1.2027. Bisher standen „Acker“ und „Haus, Garten, Spinnen“ als je eine angenommene Zahl in
`data/means`. Hier steht, woraus sie bestehen. Ein Arbeitstag hat zehn Stunden, ein Jahr 250 Arbeitstage ohne
Sonntage und Feiertage. Beides ist angenommen.

## Acker: 20 Tage je Hektar

Dreifelderwirtschaft, zwei Drittel sind besät. Ein Acre sind 0,4 ha.

| Arbeit | Tage je ha | Bauer, 10 ha | Grundlage |
| --- | --- | --- | --- |
| Pflügen | 7,5 | 75 | Walter of Henley: 7/8 Acre am Tag, drei Furchen für Wintergetreide. Für Sommergetreide eine, dazu zwei Leute am Pflug, angenommen |
| Ernten und Binden | 4 | 40 | Anonymous Husbandry: fünf Leute schaffen zwei Acre am Tag |
| Dreschen | 3,1 | 31 | Clark 2007: 5,1 Bushel Weizen am Tag in England 1209 bis 1349. Ein Bushel Roggen mit 25 kg angenommen |
| Säen und Eggen | 1 | 10 | angenommen |
| Jäten | 1,5 | 15 | angenommen |
| Mist fahren | 1,4 | 14 | angenommen |
| Einfahren | 1,5 | 15 | angenommen |
| **Zusammen** | **20** | **200** | |

**Gegenprobe:** 20 Tage je Hektar sind rund 8 je Acre. Karakacili fand auf acht Gütern in Huntingdonshire 8 bis 14,
Allen rechnet für 1300 mit 12 (beide bei Allen 2005). Das Modell liegt also am unteren Rand, aber im Rahmen. Die
angenommenen Posten habe ich so gewählt, dass die alte Summe bleibt.

## Haus, Garten und Kleidung: 350 Tage

Ein Hof mit sechs Menschen, davon drei Kinder.

| Arbeit | Tage | Grundlage |
| --- | --- | --- |
| Kochen und Backen | 37 | Walkden 1725 bis 1730: eine Stunde am Tag kochen, dreieinhalb in der Woche backen |
| Putzen und Waschen | 64 | Walkden: eine halbe Stunde am Tag und zehn in der Woche |
| Wasser holen | 53 | Devereaux: zweieinhalb Stunden je Mensch und Woche |
| Kinder | 25 | Walkden: eine Stunde am Tag, ohne Stillen |
| Mälzen und Brauen | 12 | angenommen |
| Garten | 20 | angenommen |
| Spinnen | 107 | Devereaux: 90 Stunden je Quadratyard, dazu 3,5 fürs Kämmen. Gespinst nur zur Hälfte gezählt |
| Weben | 27 | Devereaux: 12 Stunden je Quadratyard |
| Nähen | 5 | Devereaux: 2 Stunden je Quadratyard |
| **Zusammen** | **350** | bisher 330 |

- **Stoff:** 18,75 m² im Jahr für sechs Menschen. Das ist das Nötigste, gute Kleidung braucht doppelt so viel.
- **Was jeden Tag anfällt, zählt nur an Arbeitstagen.** An 115 Sonn- und Feiertagen kommt es dazu.
- **Spinnen zählt zur Hälfte,** weil es beim Hüten, Kochen und Aufpassen ging. Die Hälfte ist angenommen.
- **Ohne diesen Abzug** und mit den höheren Werten von Devereaux wären es rund 840 Tage. So viele Hände hat kein Hof.
- **Spindel und Gewichtswebstuhl** sind vorausgesetzt. Mit Spinnrad und Trittwebstuhl ging es zwei- bis dreimal so
  schnell. Was es um 1303 im Bergischen gab, ist offen.

## Die anderen

| Haushalt | Haus und Garten | Kleidung | Was das heißt |
| --- | --- | --- | --- |
| Bauer, großer Bauer | 211 | 139 | das Nötigste |
| Kötter, 5 Menschen | 165 | 117 | das Nötigste |
| Hof des Grundherrn, 15 Menschen | 456 | 494 | etwa das Anderthalbfache des Nötigsten |
| Pfarrhof | 186 | 4 | kauft Stoff, angenommen |
| Ritter | 217 | 83 | geschätzt |

**Die Kötter** hatten zuerst sechs Menschen und nur 62 Tage für Kleidung, weniger als die Hälfte des Nötigsten. Bastian
hat am 2.1.2027 entschieden, sie auf fünf zu verkleinern ([ADR 0039](adrs/0039-bewohner.md)). Sie brauchen jetzt weniger
Korn und rund 60 Tage weniger Lohnarbeit, und das reicht für den Stoff. Ihre Werte sind aus denen des Bauern auf fünf
Menschen heruntergerechnet. Wer noch Tage frei hat, hilft
gegen Korn aus, wo Hände fehlen ([ADR 0052](adrs/0052-nachbarschaft.md)). Nur dem Hirten in Neviges fehlen noch 13 Tage.

## Wie sicher ist das?

- **Der Acker ist gut gestützt,** aber mit englischen Zahlen, zum Teil Sollwerten für Gutsverwalter.
- **Der Haushalt ist schwach gestützt:** eine einzelne Familie aus Lancashire im 18. Jahrhundert und ein Modell aus
  einem Blog. Für 1300 habe ich keine Stundenangaben gefunden.
- **Gelesen** sind fast alle Quellen nur als maschinelle Zusammenfassung oder Auszug aus der Suche.
- **Vieh** ist noch nicht geteilt. Holz zählt 6,7 Tage je Tonne, Heu 6,5 Tage je Hektar Wiese,
  Flachs einen Tag je Kilogramm Faser. Das ist überwiegend angenommen und kommt zu den Tabellen oben dazu.
