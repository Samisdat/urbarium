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
- Mengen aus `data/periods/1303.md`

## Ablauf

1. Mengen prüfen: Anteil Wald, Acker je Hof. Sie sind Annahmen und stehen in `data/periods/1303.md`.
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

Wie viel ein Hof hat, hängt am Rang ([Schritt 19](19-szene.md)). Ein Reicher hat von
allem mehr. Die Zahlen sind Startwerte und eigene Annahmen, Bastian hat sie am
29.12.2026 so freigegeben. [Schritt 20](20-pruefung.md) prüft, ob sie aufgehen:

| | Kötter | Bauer, Pfarrer | Großer Bauer | Fronhof |
| --- | --- | --- | --- | --- |
| Garten | 0,1 ha | 0,2 ha | 0,35 ha | 0,8 ha |
| Obst | 1 bis 3 Bäume | 0,3 ha | 0,8 ha | 1,5 ha |
| Acker | 0 bis 4 ha | 10 ha | 20 ha | 45 ha |
| Pferde | 0 | 2 | 4 | 6 |
| Pflug | keiner | 1 | 1 bis 2 | 3 |
| Wagen oder Karren | Handkarren | 1 | 2 | 3 |
| Kühe | 0 bis 1 | 2 bis 4 | 4 bis 6 | 12 |
| Schweine | 1 | 4 | 8 | 20 |
| Schafe | 0 | 5 | 15 | 60 |
| Holz im Jahr | 4 t | 6 t | 9 t | 20 t |

- **Kötter:** Etwa die Hälfte hat nur einen Garten, die anderen 1 bis 4 ha. Schritt
  20 rechnet mit 2 ha im Mittel, das ist eher zu viel. Viele arbeiten zusätzlich im
  Tagelohn oder im Handwerk. Ihre Häuser stehen am Dorfrand oder auf schlechterem
  Boden. Das Wort ist erst ab dem 14. Jahrhundert belegt
  ([Wikipedia](https://de.wikipedia.org/wiki/Kossate), Auszug).
- **Pferde:** Im Dorf Düssel halten die drei Höfe vom Rang Bauer nur eins und pflügen
  gemeinsam ([ADR 0044](../adrs/0044-neun-haushalte.md)).
- **Pflug und Wagen** gehören zum Rang, weil Dienste sie voraussetzen. Ihre Zahl hat
  Bastian noch nicht bestätigt, sie ist ein Vorschlag vom selben Tag.

Für das Dorf Düssel ergibt das etwa 120 ha, also Felder bis rund 800 m um den Ort,
wenn dort gut die Hälfte des Landes Acker ist.

| Beleg | Quelle | Gelesen |
| --- | --- | --- |
| Bei drei Zelgen sollte ein voller Hof in jeder etwa gleich viel Land haben, in Gemengelage | [Historisches Lexikon der Schweiz, Zelgensysteme](https://hls-dhs-dss.ch/de/articles/013702/) | Auszug |
| Münsterland: Kämpe in eigener Bewirtschaftung, oft bei Einzelhöfen | [LWL, Mittelalterliche Landwirtschaft](https://www.lwl.org/westfalen-regional-download/PDF/056n_Mittelalt_Landwirtschaft.pdf) | Auszug |

**Für Düssel und das Niederbergische fehlt ein Beleg.** Wie weit Streifenfluren um
1300 schon ausgebildet waren, ist in der Forschung umstritten.

## Was liegt wo?

Reihenfolge: erst der Beleg, dann der Rang, dann das Gelände, dann der Bedarf. Nur
was dann noch offen ist, wird gewürfelt. Die Summe je Blatt muss aufgehen.

| Nutzung | Gelände | Gewürfelt wird |
| --- | --- | --- |
| Garten, Obst | direkt am Haus | Beete, Baumarten |
| Wiese | Talboden, nasser Boden | Kopfweiden |
| Acker | guter Boden, sanfter Hang | Nutzung der mittleren Böden |
| Weide | staunass, mager, dazu die Brache | Hecken, einzelne Bäume |
| Niederwald | nah am Dorf, sonst steil und mager | Alter jedes Schlags, bis 20 Jahre ([ADR 0046](../adrs/0046-niederwald.md)) |
| Wald für die Schweinemast | flacher, weiter weg | alte Eichen und Buchen |

- **Zwischen Zaun und Acker** liegt immer Garten, Wiese oder Weide.
- **Jeder Hof hat einen Weg** vom Tor zum nächsten Weg.
- **Dächer aus Stroh.** Reet nur, wo es wächst: an Altarmen und in der Rheinebene.

### Form der Felder

Gepflügt wurde mit dem Beetpflug, der die Erde immer zur selben Seite wirft. Wenden
kostet Mühe. Deshalb:

- **Lang und schmal,** nicht quadratisch. In der Mitte jedes Beets wächst ein Rücken.
- **An beiden Enden ein Streifen zum Wenden.** Mit Ochsen gepflügte Beete sind oft
  leicht geschwungen, mit Pferden weniger.
- **Klare Grenzen zum Vieh:** Hecke, Zaun oder Rain. Eine Wiese ragt nur dann ins
  Feld, wenn dort eine nasse Mulde oder ein Hang liegt.
- **Einzelhof:** eingehegte Kämpe, darin lange Beete. Ein eingehegter Weg führt das
  Vieh zur Weide.

#### Zehn Regeln

Bastian hat sie am 31.12.2026 freigegeben, dazu drei gemeinsame Felder für das
Dorf und eigene Äcker für die Einzelhöfe. Um Düssel hält das Luftbild sie ein.

| Nr. | Regel | Stützt sich auf |
| --- | --- | --- |
| 1 | Ein Streifen ist 15 bis 20 m breit und meist 150 bis 300 m lang. Unter 100 m nur, wo das Gelände nichts anderes zulässt | Breite belegt, Länge gerechnet |
| 2 | 6 bis 15 Streifen liegen im Bündel, gleiche Richtung, fast gleiche Länge. Keiner ragt heraus | Annahme |
| 3 | Alle enden an einer Linie. Dort liegt quer ein Streifen zum Wenden, 6 m bei Pferden, 10 m bei Ochsen | Wendestreifen belegt, Breite angenommen |
| 4 | Zur Wiese hin steht Hecke, Zaun oder Rain, gerade oder leicht gebogen. Im Dorf umschließt der Zaun das ganze besäte Feld, nicht jedes Bündel | Zaun belegt, Form gerechnet |
| 5 | Wege schneiden die Felder zu, dazwischen bleibt ein Rain. An einer Weggabel darf ein Feld spitz zulaufen | Très Riches Heures, März |
| 6 | Der Bach formt die Wiese, nicht den Acker | Annahme |
| 7 | Am Hang laufen Streifen eher quer zum Gefälle. Ein Loch im Feld gibt es nur an nassen Mulden und Steilhängen | Annahme |
| 8 | Im Dorf trägt ein Bündel eine Frucht. Am 12. August: Roggenstoppel, reifer Hafer, gepflügte Brache | gerechnet, für Düssel nicht belegt |
| 9 | Bäume stehen am Rand, am Rain oder zwischen zwei Beeten, nie mitten im Beet | Annahme |
| 10 | Am Einzelhof ist jeder Block umhegt und innen in Beete geteilt | aus dem Münsterland übertragen |

Gerechnet ist mit einer Simulation: 2 Pferde, 3,2 km/h, 40 s je Wende, Furche
24 cm, 6 Stunden am Tag. Tempo und Wendezeit sind angenommen, der Arbeitstag ist
so gewählt, dass die Leistung zu Walter of Henley passt (0,35 ha am Tag).

- **Länge:** Bei 50 m dauert ein Hektar 59 % länger als bei 200 m. Darüber ändert
  sich kaum noch etwas.
- **Rand:** Ein ausgefranster Rand kostet nur etwa 1 % mehr Zeit, aber bei 2 ha
  72 % mehr Zaun.
- **Pflug:** Einer mit zwei Pferden schafft im Modell etwa 23 ha.

| Beleg | Quelle | Gelesen |
| --- | --- | --- |
| Ein Tag am Pflug sind 3½ Roods, also 0,35 ha, in England um 1280 | [Walter of Henley](https://sites.uwm.edu/carlin/?p=306) | Auszug |
| Besäte Felder bekamen einen Zaun gegen das Vieh, nach der Ernte weidete es auf den Stoppeln, in der Schweiz | [Historisches Lexikon der Schweiz, Zelgensysteme](https://hls-dhs-dss.ch/de/articles/013702/2014-02-05/) | Auszug |
| Beete in Westfalen meist 15,5 bis 19,5 m breit, bis 500 m lang, teils rund 1 km | [Bergmann 2014](https://karolinum.cz/data/clanek/5497/Praehist_2_31_2014_585-612.pdf), S. 592 bis 595 | Auszug |
| Kämpe im Münsterland 100 bis 300 m groß, Eingesätes wird gegen das Vieh umzäunt | [Pfister, Traditionelle Nutzungssysteme](https://www.wiwi.uni-muenster.de/wisoge/sites/wisoge/files/downloads/skripte/landwirtschaft_neu/s04_traditionelle_nutzungssysteme.pdf) | Auszug |
| Umgekehrtes S durch das Wenden mit Ochsen, in England | [Universität Nottingham](https://nottingham.ac.uk/manuscriptsandspecialcollections/learning/laxton/theme2/arablefarming.aspx) | Auszug |
| Niederberg: Flurnamen deuten auf Hecken, vermutlich Kämpe mit Viehtriften | [LVR und LWL, Fachbeitrag Kulturlandschaft](https://www.lwl.org/walb-download/pdf/KuLEP/Teil3.pdf) | nur Suchtreffer |

### Stand: die Felder um Düssel

| Datei | Inhalt |
| --- | --- |
| `zones` in `data/scenes/duessel.json` | von Hand: wo die drei Felder des Dorfs liegen |
| `data/furlongs/duessel.json` | gerechnet: Bündel mit Richtung, Zahl der Streifen und im Dorf dem Hof je Streifen |
| `data/scenes/duessel/zaun-am-korn.json` | gerechnet: Zaun um das stehende Korn |

- `pnpm --filter @urbarium/tiles furlongs` rechnet beides neu, danach `aerial`.
- **Zustand je Streifen** (`states`): Stoppeln, Garben, reif, Unkraut oder gepflügt. Er
  gilt für den Tag der Szene, das Bild und die Karte eines Streifens lesen denselben Wert.
- **Brache:** In jedem Bündel ist ein Teil noch grün, von der anderen Seite her wird
  gepflügt. Die Schafe stehen nur im Grünen, das prüft ein Test. Wie weit das Pflügen
  am 12. August war, ist angenommen.
- **Antippen:** Jeder Streifen öffnet eine Karte mit Frucht, Hof, Grundherr, Größe,
  Ernte, Zehnt und Fruchtfolge.
- **Dorf:** Die Streifen werden reihum vergeben, nach dem Anteil je Rang. Jeder Hof
  liegt so in allen drei Feldern zwischen den Nachbarn.
- **Außerhalb:** Eigene Blöcke dort, wo das Modell Acker schätzt, mit geraden Kanten.
  Welchem Hof sie gehören, steht noch nirgends.
- **Weide und Wald** sind gemeinsam und haben deshalb keine Grenzen je Hof.

> Dieser Abschnitt beschreibt den Stand mit elf Höfen. Daraus wurde am 31.12.2026
> [ADR 0044](../adrs/0044-neun-haushalte.md): neun Haushalte und ein gemeinsames
> Gespann. Die neue Bilanz steht in [Schritt 20](20-pruefung.md#probe-von-hand-dorf-düssel).

**Der Acker reicht nicht.** Nach dem Rang bräuchten die elf Höfe im Dorf rund 123 ha. Zwischen
Bächen, Wald und Hang fanden sich 72 ha bis gut 1 km vom Dorf. Alle Höfe haben deshalb
nur etwa 60 % der Fläche aus der Tabelle oben. Entweder sind die Werte je Rang zu
hoch, oder es lebten weniger Höfe im Dorf, oder der Fronhof hatte Land weiter weg.

#### Hatte der Hof zu Düssel Land weiter weg?

Geprüft am 31.12.2026. **Für Düssel nicht belegt, deshalb nicht eingezeichnet.**

| Frage | Befund | Quelle | Gelesen |
| --- | --- | --- | --- |
| Ist die Größe des Dorfs gesichert? | Nein. 9 bis 13 Haushalte sind von rund 20 Gebäuden auf der Uraufnahme zurückgeschätzt | `data/places/duessel.md` | – |
| Sind 45 ha für den Hof plausibel? | Ja. Fronhöfe von Werden in Westfalen hatten 4 bis 5 Hufen, der Barkhof 200 Morgen, etwa 60 ha | [Rösener](https://www.lwl.org/westfaelische-geschichte/txt/wz-9390.pdf), S. 13 | Zusammenfassung |
| Hatte er andere Höfe unter sich? | Ja, er gilt 1182 als Oberhof eines Verbands. Welche Höfe das waren, steht dort nicht | [Denkmalsatzung](https://www.wuelfrath.net/fileadmin/user_upload/pdf/satzung_denkmalbereich-duessel_01.pdf), S. 7 | Zusammenfassung |
| Pflügte er selbst weit weg? | Eher nicht. Wo der Besitz verstreut lag, zog Werden nur Abgaben ein | Rösener, S. 13 | Zusammenfassung |
| Bewirtschaftete er 1303 noch alles selbst? | Offen. Im 13. Jahrhundert wurde Herrenland anderswo verpachtet oder aufgeteilt | Rösener, S. 33 bis 36 | Zusammenfassung |

Ferne Höfe gab es also, aber ihre Bauern bestellten sie selbst und lieferten ab. Korn
kam eher als Abgabe ins Dorf als von eigenen Äckern des Hofs.

**Was zum Leben fehlt**, gerechnet mit den Werten aus [Schritt 20](20-pruefung.md) für
75 Menschen und 20 Pferde im Dorf, ein Drittel brach, Saat und Zehnt abgezogen:

| Ernte je Saatkorn | Ertrag von 72 ha | Bedarf | gedeckt | Acker, der reichen würde |
| --- | --- | --- | --- | --- |
| 3 | 12,3 t | 26,8 t | 46 % | 157 ha |
| 4 | 18,8 t | 26,8 t | 70 % | 103 ha |
| 5 | 25,3 t | 26,8 t | 95 % | 76 ha |

Im mittleren Jahr fehlen 8 t Korn oder rund 30 ha. Für die Menschen allein reicht es
genau, die Lücke ist das Futter der Pferde. Die 123 ha nach Rang enthalten
schon einen Überschuss. Abgaben an den Hof schließen die Lücke nicht, denn sie fehlt
bei den Bauern und Köttern ([Schritt 20](20-pruefung.md#probe-von-hand-dorf-düssel)).
Die Urkunde von 1182 (Joerres 1893) ist noch nicht gelesen, sie könnte die
abhängigen Höfe nennen.

### Bäume im Feld

Einzelne Bäume sind plausibel. Einen Beleg aus der Gegend gibt es noch nicht.

| Beleg | Quelle | Gelesen |
| --- | --- | --- |
| Bäume außerhalb des Waldes gab es in England auch dort, wo Dörfer offene Felder hatten. In Norfolk brachten sie 1255 bis 1327 regelmäßig Geld | [Rackham 1989](https://cdn.odi.org/media/documents/950.pdf), S. 14 | Auszug |
| Grenzen in der Flur wurden im Mittelalter oft mit Bäumen markiert | [Neue Landschaft](https://neuelandschaft.de/artikel/welche-bedeutung-haben-alte-baeume-fuer-kulturgeschichte-und-historische-ereignisse-11936) | nur Suchtreffer |

Ob Bäume auch mitten zwischen Streifen standen, sagt keine der beiden. Deshalb steht
im Luftbild nur selten einer dort, die meisten stehen am Rand.

### Was dabei noch nicht aufgeht

Gerechnet für das Blatt Düssel mit 431 Haushalten:

- **Wald:** Brennholz braucht bei 2 t Zuwachs je Hektar rund 1.250 ha Niederwald, die
  Mast bei einem Hektar je Schwein fast 1.500 ha. Angenommen sind nur etwa 2.000 ha
  Wald. Entweder teilen sich beide Flächen, oder die Zahlen sind zu hoch.
- **Heu:** 1.000 ha Wiese geben bei 1,5 t je Hektar nur etwa 0,6 t je Großvieh. Das
  ist wenig für einen Winter. Vermutlich ist der Viehbestand zu groß.

## Fertig, wenn

- [ ] **Treffer:** Zur Probe einmal ohne die Wälder von 1846 rechnen. Sie müssen dann deutlich öfter im berechneten Wald liegen, als der Zufall erwarten lässt. Mit ihnen wäre der Vergleich ein Zirkelschluss. Den Grenzwert legt der erste Lauf fest.
- [ ] **Regel:** Die Mengen treffen die Vorgabe je Blatt auf einen Prozentpunkt genau.
- [ ] **Regel:** Kein Acker im Talboden, kein Wald auf einem Hof.
- [ ] **Regel:** Belegte Befunde sind eingehalten.
- [ ] **Regel:** Jeder Hof hat einen Weg, und kein Acker reicht bis an seinen Zaun.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Die Mengen gelten heute für das ganze Gebiet. Ein neuer Hof kann so weit entfernt Wald verschieben. Sie müssen je Blatt gelten
- Die Rechnung läuft im Feinen nur um Düssel (`COVERAGE`)
- Die Höfe von 1846 zählen heute alle mit, ergänzte Höfe noch nicht
- Das Modell gibt jedem Hof gleich viel Acker (`arablePerFarm`, 10 ha). Es muss
  nach Rang unterscheiden
- Die Felder gibt es erst um Düssel. Für das restliche Blatt fehlen die feinen Höhen
- Welchem Einzelhof welcher Block gehört, steht noch nirgends
