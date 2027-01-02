# Schritt 19: Szene

Aus den Daten wird eine Liste von Dingen mit Ort, Maßen und Herkunft. Luftbild, 3D und Plan entstehen alle aus ihr.

| | |
| --- | --- |
| Art | Rechnen. Gleiche Eingaben ergeben gleiche Dateien. |
| Gebiet | Je Blatt von 10 × 10 km |
| Braucht | alle Schritte von [01](01-gelaende.md) bis [18](18-landnutzung.md) |
| Ergebnis | Eine Teilszene je Hof, Burg, Kirche und Dorf in `data/scenes` |
| Stand | Fertig für die Dörfer Düssel und Schöller. Der Rest des Urblatts fehlt. |

## Was in der Szene steht

Kein fertiges 3D-Modell, sondern Angaben, die sich lesen und vergleichen
lassen. Zum Beispiel: Haus, Stelle, 16 × 7,5 m, First 7 m, Stroh, ergänzt.

| Ansicht | Was sie aus den Daten macht |
| --- | --- |
| Schrägsicht in 3D | Körper auf dem Gelände |
| Luftbild | dieselben Körper von oben, mit Schatten |
| Plan | Umrisse von oben wie in einem Grabungsbericht, das heutige Dorf blass darunter |
| Karte | eigene Zeichen an denselben Stellen, nicht aus der Szene abgeleitet |

Nur der Plan zeigt bei Gebäuden, was belegt und was erfunden ist. Luftbild und
Schrägsicht kennzeichnen nichts ([ADR 0040](../adrs/0040-vier-ansichten.md)).

## Stand: Düssel

| Datei | Inhalt |
| --- | --- |
| `data/settlements/duessel.md` | die Häuser mit Rang, Gewerk, Gespann und Stelle |
| `data/scenes/duessel.json` | Name, Mitte, Rand, Tag, Felder und Herden |
| `data/scenes/duessel/*.json` | je Teil eine Datei mit allen Dingen, ihrer Herkunft und dem Grund |

- **Von Hand** (`by: hand`): Kirche, Hof zu Düssel, das Haus der Herren von Düssel darauf,
  Pfarrhof, Wege und Bäche.
- **Nach Regeln gewürfelt** (`by: los`): die übrigen zehn Höfe. Das Los hängt nur
  am Namen des Hofs, ein neuer Nachbar ändert also keinen anderen.
- `pnpm --filter @urbarium/scene draw` zeichnet Höfe, die noch keine Datei haben.
  Mit einem Namen dahinter wird genau dieser Hof neu gezeichnet.
- `pnpm --filter @urbarium/tiles aerial` rechnet daraus das Luftbild. Es braucht
  einen C++-Compiler. Ein Test wird rot, wenn Bild und Szene nicht zusammenpassen.
- Schrägsicht und Plan entstehen erst im Browser aus derselben Szene. Der Boden der
  Schrägsicht ist das Luftbild ohne Häuser und Bäume, so zeigen beide dieselben Felder.

Die Tests prüfen: Nichts liegt auf etwas anderem, jeder Hof hat einen Zugang zum
Weg, Steinhäuser gibt es nur bei Kirche, Fronhof und Rittersitz, Belegtes nennt seine Quelle,
Werkstätten sind als hochgerechnet markiert, und Feuer steht weit weg von Strohdächern.

Noch nicht gemacht:

- Wald und einzelne Bäume draußen legt noch das Luftbild selbst fest. Sie stehen
  nicht als Dinge in der Szene, und der Plan zeigt sie nicht. Die Felder stehen in
  `data/furlongs` ([Schritt 18](18-landnutzung.md)).
- Das heutige Dorf blass im Plan. Dafür fehlen die Gebäudedaten des Landes.
- Nummern an den belegten Personen. Sie stehen nur in der Liste.

### Schöller, das zweite Dorf

Gebaut am 1.1.2027 mit denselben Regeln. Sechs Haushalte hat Bastian gewählt, in den Daten stehen 4 bis 7.

| Teil | Wie sicher | Grundlage |
| --- | --- | --- |
| Bergfried | belegt, Maße angenommen | Der Turm steht noch. KuLaDig, Clemen 1894, S. 255 |
| Ringmauer | erschlossen | Clemen: Der Turm saß in einer Ecke einer fast quadratischen Mauer. Welche Ecke, ist angenommen |
| Kirchturm | belegt, Maße angenommen | 12. Jahrhundert, fünf Geschosse. Clemen 1894, S. 254 |
| Langhaus | erschlossen | Wikipedia nennt es höchstwahrscheinlich romanisch, Clemen setzt es ins 18. Jahrhundert |
| Straßen, Bach | erschlossen | von heute abgelesen, TopPlusOpen |
| Haupthaus, Ställe, Höfe, Felder, Herden | ergänzt | frei angenommen |

- **Kein Graben,** denn keine gelesene Quelle nennt einen.
- **Keine Mühle.** Die Schöller Mühle ist erst 1688 genannt ([KuLaDig](https://www.kuladig.de/Objektansicht/KLD-298055)).
- **Korn:** Rund 59 ha in drei Feldern. Burg 135 %, Bauern und Pfarrer 106 bis 115 %, Kötter 31 bis 35 %
  des Bedarfs, ähnlich wie in Düssel.
- **Südlich und östlich** liegen heute Steinbrüche. Die Höhen dort sind geschätzt.

### Das Vieh

Die Tiere des Dorfs weiden in drei Herden, jede mit einem Hirten. Wie viele es sind,
folgt aus dem Rang der Höfe ([Schritt 18](18-landnutzung.md)). Was auf den Hofplätzen
steht, zählt mit.

| Herde | Tiere | Ort am 12. August | Warum dort |
| --- | --- | --- | --- |
| Kühe | 23 | Wiese östlich der Düssel | Das Heu ist eingebracht, das Gras wächst nach |
| Schafe | 90 | Brache im Norden | Sie fressen Unkraut und düngen |
| Schweine | 41 | am Wald im Nordwesten | Auf Wiesen wühlen sie zu viel, Eicheln gibt es erst im Herbst |

- Die Orte stehen von Hand in `herds` in `data/scenes/duessel.json`.
  `pnpm --filter @urbarium/scene draw` legt die Herde einmal aus. Ändert sich ein Hof,
  wird ein Test rot. Dann die Datei der Herde löschen und neu zeichnen.
- Keine Herde steht im stehenden Korn, auch das prüft ein Test.
- Die zufälligen Tiere, die das Luftbild früher auf die Weide streute, sind weg.
- **Stoppeln:** Das Roggenfeld liegt fast ganz außerhalb des Bilds, deshalb weidet dort
  niemand.
- **Fehlt noch:** Pferde und Gänse außerhalb der Höfe, das Vieh des Einzelhofs, Hunde
  und der Pferch auf der Brache.

| Beleg | Quelle | Gelesen |
| --- | --- | --- |
| Fronhöfe stellten zum Hüten eigene Leute ab, später gab es Dorfhirten je Tierart. Vieh kam auf Wiesen, Weiden und Brache, sein Dung war geschätzt. Schweine gingen morgens in den Laubwald. Ohne Jahrhundert | [Mittelalter-Lexikon, Hirt](https://www.mittelalter-lexikon.de/wiki/Hirt) | Zusammenfassung |
| Dorfherden weideten unter Gemeindehirten auch auf den Wiesen, Schweine durften dort nicht hin. Mittelalter und frühe Neuzeit | [Naturschutz und Landschaftsplanung 2020](https://www.nul-online.de/magazin/e-paper-archiv/article-1594854-202007/mittelalterlich-fruehneuzeitliche-beweidung-der-wiesen-mitteleuropas-.html) | nur Suchtreffer |
| Rinder in Höxter im 12. Jahrhundert: 94 bis 107 cm hoch, für die Zeit eher klein | [Archäologische Informationen](https://journals.ub.uni-heidelberg.de/index.php/arch-inf/article/download/15759/9627) | nur Suchtreffer |
| Schweine: 65 bis 75 cm hoch, im Aussehen dem Wildschwein nah | [Burg Vechta](http://www.mittelalter-zentrum.eu/PDF/knochenfunde.pdf) | nur Suchtreffer |

Ob Düssel 1303 schon gemeinsame Hirten hatte, ist angenommen.

## Der Plan

Der Plan sagt mit seinen Linien, wie sicher etwas ist. Vorbild sind die Pläne in
Grabungsberichten.

| Linie | Bedeutung | Beispiel |
| --- | --- | --- |
| durchgezogen, kräftig | belegt | Langhaus von St. Maximin |
| lang gestrichelt | erschlossen | Kirchhof, Weg |
| kurz gestrichelt | ergänzt, frei angenommen | Häuser, Zäune, Gräben |
| blasse Fläche | heute | Gebäude und Straßen von heute |

- **Die Linienart trägt die Aussage, die Farbe hilft nur.** So bleibt der Plan
  auch ohne Farbe lesbar (ADR 0013).
- **Immer dabei:** Legende, Maßstab, Nordpfeil, Kreuze mit Koordinaten und der
  Satz „Rekonstruktion, kein Grabungsplan“.
- **Punkte in einem Wohnhaus** stehen für Pfosten.
- **Immer hell**, wie gedruckte Grabungspläne. Eine dunkle Fassung gibt es nicht.

### Belegte Personen

- **Mit Nummer:** Eine Quelle verbindet die Person mit einem Ort im Plan. Das
  heißt nicht, dass sie dort wohnte.
- **Ohne Nummer:** Die Person ist belegt, ihre Stelle ist unbekannt. Sie steht nur
  in der Liste, nie an einem ergänzten Haus.
- **Immer mit Jahr.** Personen aus anderer Zeit sind erlaubt, das Jahr zeigt den
  Abstand zu 1303.
- **Erfundene Bewohner** (ADR 0039) stehen nicht in dieser Liste.

### Probe: Dorf Düssel

![Schematischer Plan von Düssel um 1300. In der Mitte die Kirche St. Maximin mit rundem Kirchhof, östlich davon der Hof zu Düssel mit einem Graben und einem Speicher aus Stein. Sieben angenommene Höfe und der Pfarrhof liegen an den Wegen, Nachbarn teilen sich eine Zaunlinie. Eine Mühle an der Düssel und eine Schmiede am Holzer Bach sind hochgerechnet. Darunter stehen Legende und fünf Einträge zu belegten Personen.](plan-duessel.svg)

| Person | Jahr | Quelle | Gelesen |
| --- | --- | --- | --- |
| Hermann von Schöller, Unterpächter des Hofs | 1182 | [Denkmalsatzung Düssel](https://www.wuelfrath.net/fileadmin/user_upload/pdf/satzung_denkmalbereich-duessel_01.pdf), S. 7 | aus zweiter Hand |
| Gerhard von Düssel, Ordensritter in Horst an der Lippe | 1298 | [Bürgerverein Düssel](https://bv-duessel.de/dorfrundgang/geschichtliches/), [Pfarrei](https://www.kath-wuelfrath.de/st-maximin-2/) | aus zweiter Hand |
| Johann von Düssel, schenkt der Pfarrkirche ein Grundstück am Weiher | 1353 | [Bürgerverein Düssel](https://bv-duessel.de/dorfrundgang/geschichtliches/) | aus zweiter Hand |
| Gerhard „aufm Eigen“, gibt vier Malter Getreide an den Hof Kalkofen | Nachtrag im Urbar des 12. Jh. | Buhlmann, [Der Hof Galp](http://www.michael-buhlmann.de/PDF_Texte/mbhp_bgw21_pdf.pdf), S. 9. Den Ort Düssel hat Buhlmann ergänzt | Übersetzung |
| Pfarrer und Vikar, ohne Namen | um 1300 | Liber valoris, siehe `data/places/duessel.md` | im Repo |

- **Frei gewählt:** die Stellen aller Höfe und des Pfarrhofs. Es sind neun
  Haushalte, weil der Acker kaum mehr ernährt
  ([ADR 0044](../adrs/0044-neun-haushalte.md)). In den Daten stehen 9 bis 13.
- **Hof zu Düssel um 1300:** ein Hof mit Graben, noch keine Burg (Entscheidung vom
  29.12.2026, #96). Der Speicher aus Stein steht in der Südwestecke, wo später die
  Herreninsel abgetrennt wurde. [KuLaDig](https://www.kuladig.de/Objektansicht/KLD-262070)
  setzt die Burg Ende des 13. oder ins 14. Jahrhundert. Graben, Speicher und
  Bauten sind angenommen.
- **Zäune:** Jeder Hof hat seinen eigenen, Nachbarn teilen sich eine Linie. Auch
  das ist angenommen.
- **Kirche:** Die Achse folgt dem heutigen Bau. Wo das alte Langhaus genau darin
  liegt, ist angenommen.
- **Bäche und Wege** sind von heute abgelesen (TopPlusOpen).
- **Kein heutiges Dorf im Bild,** weil Kartenbilder von TopPlusOpen nicht ins Repo
  gehören. Dafür braucht es die Gebäudedaten des Landes.
- **Von Hand gezeichnet:** Die Probe war die Vorlage. Der Plan auf der Website kommt
  aus der Szene. Am 31.12.2026 ist die Probe an die Szene angeglichen, der Kalkofen liegt
  außerhalb des Ausschnitts.

## Regeln

Was wo steht, sagen Regeln, nicht der Code. Beispiel Kirchhof: Ein Weg führt
zur Kirche. Um die Kirche liegen Gräber. Auf dem Weg liegen keine.

Es gibt vier Arten:

| Art | Bedeutung | Beispiel |
| --- | --- | --- |
| `führt zu` | verbindet zwei Dinge | Weg vom Tor des Kirchhofs zur Kirchentür |
| `umgibt` | füllt eine Fläche rundherum | Gräber um die Kirche, dichter nahe der Kirche |
| `liegt an` | braucht die Nähe | Mühle am Bach, Garten am Haus |
| `meidet` | hält zusätzlich Abstand | Bienenstand vom Weg, Kalkofen vom Strohdach |

**Grundsatz: Auf einer Fläche liegt nur ein Ding.** Kein Haus im Fluss, kein
Bienenstand auf der Straße, kein Grab auf dem Weg. Das gilt für alles, auch für
Arten, die später dazukommen. Niemand muss dafür eine Regel schreiben.

Erlaubt ist nur, was als Ausnahme eingetragen ist:

| Ausnahme | Warum |
| --- | --- |
| Brücke, Furt und Fähre auf Wasser und Weg | Dort treffen sich beide |
| Wehr im Bach | Es staut das Wasser für einen Graben |
| Wassermühle und Steg am Ufer | Das Mühlrad braucht das Wasser |
| Schiffsmühle auf dem Fluss | Sie schwimmt |
| Baumkrone über Weg, Zaun oder Dach | Der Stamm steht daneben |
| Vieh auf Weide und Brache | Dort gehört es hin |

`meidet` braucht es nur noch, wenn etwas mehr Abstand halten soll: Bienen vom
Weg, der Kalkofen vom Strohdach, die Gerberei oberhalb eines Brunnens.

**Gräber meiden den Kirchweg:** Neben ihm bleiben auf jeder Seite 3 m frei, vor der
Kirchentür 5 m. Das ganze Kirchspiel geht hier zur Messe, trägt Särge und steht danach
zusammen. Die Maße sind meine Annahme, ein Test prüft sie. Auch dass die Tür im Turm lag, ist
angenommen. Das Luftbild zeigt genau die Gräber und den Weg aus der Szene. Bis zum
1.1.2027 malte es eigene.

- **Reihenfolge:** Festes zuerst, Füllendes zuletzt: Wasser, Gebäude, Wege,
  Zäune und Mauern, Gärten, Gräber und Bäume. Was schon liegt, hat Vorrang, und
  alles Spätere weicht aus.
- **Belegtes weicht nie.** Steht eine Kirche nachweislich an einer Stelle, muss
  der ergänzte Weg um sie herum.
- **Findet etwas keinen Platz, fällt es weg** und steht im Protokoll. Es wird
  nicht hineingezwängt.
- **Gewohnheit ist kein Gesetz.** Eine Regel kann „immer“ oder „meistens“
  sagen. Gräber halten immer Abstand vom Weg, aber nur meistens nach Osten.
- **Jede Regel hat eine Begründung**, mit Quelle oder als eigene Annahme, wie
  die Regeln in `data/rules`.

So könnte eine Regel aussehen, das Format ist noch offen:

```yaml
name: Kirchhof
around: pfarrkirche
steps:
  - path: { from: tor, to: kirchentuer }
  - fill: graeber
    facing: { direction: osten, strength: meistens }
```

Dass Gräber nicht auf dem Weg liegen, steht dort nicht. Es folgt aus dem
Grundsatz. Ein einziger Test prüft ihn für alle Arten zugleich: Überdecken sich
zwei Dinge ohne Ausnahme, bricht der Lauf ab.

## Reicht das Wasser für die Mühle?

Ja, wenn der Ablauf die Stufe südlich der Straße nutzt. Gerechnet mit dem Höhenraster in
`packages/tiles/input`, alles grob.

| | Wert | Grundlage |
| --- | --- | --- |
| Einzugsgebiet oberhalb | etwa 15 km² | aus den Höhen gerechnet |
| Wasser im Mittel, im trockenen August | 180 und 45 l/s | Annahme, kein Messwert für Düssel gefunden |
| Wasserstand im Burggraben | etwa 148,3 m | das Ufer liegt an der tiefsten Stelle bei 148,5 m |
| Fallhöhe mit Ablauf bis südlich der Straße | etwa 2,5 m | vorher 1 m |
| Leistung am Rad | im Mittel 1,5 bis 2,2 kW, im August 0,4 bis 0,6 kW | Wirkungsgrad 35 bis 50 %, Annahme |
| Mehl für das Dorf | etwa 45 kg am Tag | Annahme |

- **Der Zulauf beginnt rund 500 m vor dem Burggraben.** An der Stelle, wo er vorher abzweigte, liegt der
  Talboden tiefer als der Graben. Ein niedriges Wehr aus Brettern hebt das Wasser dort um etwa einen halben Meter, auch das ist angenommen. Am Ende liegt er gut einen Meter tief im Boden.
- **Belegt** sind nur Zulauf, Schütz und Mühle aus späterer Zeit. Dass Bach, Burggraben und Mühle schon
  um 1303 so verbunden waren, ist angenommen. Bei Burg Morenhoven steht die Mühle zwischen
  Burggraben und Bach, genannt ist sie aber erst 1381 oder 1386.
- **Unsicher:** Die Höhen sind auf etwa 1 m genau, und südlich des Dorfs sind Steinbrüche
  herausgerechnet.

Quelle zu Morenhoven: [KuLaDig](https://www.kuladig.de/Objektansicht/O-136791-20150819-12), im Auszug gelesen.

## Baukasten je Landschaft

Ein Hof in der Börde sieht anders aus als einer bei Düssel. Welche Bausteine
gelten, sagt die Landschaft, in der er liegt.

| Landschaft | Siedlung | Hof | Flur | Stand |
| --- | --- | --- | --- | --- |
| Börde | Dorf mit Kirche, teils noch lockere Hofgruppen | mehrere Gebäude, teils mit Keller | offene Äcker, wenig Wald | gestützt |
| Rheinebene | Dörfer auf trockenen Terrassen | wie Börde | Acker oben, Weide in der Aue, Wein | Hof angenommen |
| Sandstreifen am Bergrand | wenige Höfe | klein | Heide, Wald | angenommen |
| Niederrhein | Einzelhöfe, in der Rheinaue auf aufgeschütteten Hügeln | großes Wohnstallhaus | Acker hoch, Vieh in der Aue | Siedlung gestützt |
| Hellweg und Ruhr | Dörfer auf Anhöhen | großes Wohnstallhaus | viel Getreide | Siedlung gestützt, kaum datiert |
| Emscher und Lippe | Einzelhöfe, kleine Gruppen | Wohnstallhaus, Graben um den Hof | Bruch, Weide | Hof gestützt, für große Bauern |
| Niederberg | kleine Kirchdörfer, Weiler, Höfe | Wohnstallhaus, Scheune, Speicher | Acker und Wald gemischt | übertragen |
| Bergische Hochfläche | Weiler, Höfe | wie Niederberg, kleiner | Hafer, Roggen, Vieh | teils gestützt |
| Sauerland | Weiler, Kirchdörfer | Wohnstallhaus | viel Wald, Eisen | Hof angenommen |
| Eifelrand | Weiler, Dörfer | offen | Wald, Vieh | angenommen |

- **Überall gleich:** Holzgerüst, Wände aus Flechtwerk und Lehm, Dächer aus Stroh
  oder Schilf. Pfosten in der Erde und Gerüste auf Schwellen stehen um 1300
  nebeneinander.
- **Niederberg ist übertragen:** Ein ausgegrabener Hof um 1300 fehlt dort noch.
  Düssel liegt in dieser Landschaft.
- **Kein fertiges Hallenhaus:** Es kommt erst zwischen dem 13. und 15. Jahrhundert
  auf. Um 1300 stehen einfachere Wohnstallhäuser.
- **Einzelhöfe im Sauerland:** Die Quellen widersprechen sich, ob sie häufig waren.

**Grenzen:** Im Quadrat von 60 × 60 km folgen sie aus Höhe und Boden (Schritte 01
und 02), je km². Die Grenzen zu Hellweg und Sauerland sind im Entwurf vom
28.12.2026 von Hand gezogen. Außerhalb gibt es bisher nur eine grobe Schätzung
je 10 km.

## Rang des Hofes

Ganze Häuser aus Stein gab es auf dem Land fast nur bei reichen Höfen. Dann muss
es diese Höfe auch geben. Jeder Hof bekommt deshalb einen Rang, bevor sein Haus gewählt wird.

| Rang | Anteil der Haushalte | Ausstattung | Stein |
| --- | --- | --- | --- |
| Kötter | 45 % | kleines Haus, Garten, kaum Vieh | keiner |
| Bauer | 41 % | Wohnstallhaus, kleine Scheune | selten ein kleiner Keller |
| Großer Bauer | 12 % | großes Haus, Scheune, Speicher, Pferde | Nebenbau auf Steinfundament oder Keller, manchmal ein Sockel am Haus |
| Fronhof oder Rittersitz | 2 % | mehrere große Bauten, Graben oder Mauer | bei etwa jedem vierten ein Speicher aus Stein, in Einzelfällen ein großes Steinhaus |

**Anteile und Ausstattung sind eigene Annahmen.** Für die Fronhöfe gibt es einen
Anhalt:

| Grundherrschaft | Fronhöfe | Abhängige Höfe | Anteil Fronhöfe |
| --- | --- | --- | --- |
| Werden, 25 Hofverbände, Mitte des 12. Jh. | 38 | 1.240 | 3,0 % |
| davon 7 Verbände um Werden und Velbert | 9 | 284 | 3,1 % |
| Gerresheim, um 1212 bis 1232 | 12 | 264 Hufen | 4,3 % |

- **Zählung:** Ein Verband mit zwei Namen, etwa Einern-Kalkofen, zählt als zwei
  Fronhöfe. Verbände ohne Zahl oder mit Zahlen aus anderer Zeit fehlen.
- **Umrechnung:** Kötter fehlen in solchen Listen oft. Rechnet man die
  angenommenen 45 % dazu, bleiben etwa 2 % aller Haushalte.
- **Grenzen:** Rittersitze sind nicht gezählt, und eine Hufe ist nicht immer ein Hof.

Auf dem Blatt 360-5680 mit rund 430 Haushalten ergäben sich etwa 9 Höfe des
obersten Rangs, 2 davon mit Steinspeicher.

Für die **großen Bauern** gibt es nur eine kleine Probe: das Zehntregister des
Hofs Barkhofen, vor 1415. Von 18 Gütern geben 16 zwischen 10 und 20 Bündel
Getreide, zwei dagegen 40 und 45. Das sind 11 % der Güter, also etwa 6 % aller
Haushalte. Die angenommenen 12 % sind damit eher zu hoch. Die Probe ist klein und
hundert Jahre zu jung, deshalb bleibt der Wert vorerst. Die Abgaben je Hof in den
Urbaren (#8, #6) sollen das prüfen.

1. **Belegtes zuerst.** Nennt eine Quelle einen Fronhof oder Rittersitz, steht der
   Rang fest.
2. **Den Rest würfelt jeder Hof für sich.** Guter Boden, die Nähe der Kirche und
   der Fernstraße erhöhen die Chance. Die Anteile gelten im Mittel, nicht genau.
3. **Der Rang bestimmt alles Weitere:** Gebäude, Vieh, Gesinde, Ackerfläche und
   die Biografien (ADR 0039).
4. **Stein kommt aus der Nähe:** in Niederberg Kalk, auf der Hochfläche und im
   Sauerland Grauwacke, am Rhein Tuff. Wo er fehlt, bleibt es häufiger beim
   Speicher aus Holz. Auch das ist eine Annahme.
5. **Rang und Besitzer sind zwei Angaben.** Auf einem Fronhof saß oft ein
   Verwalter, der Hof gehörte einem Stift oder Herrn. Auch ein Verwalter konnte
   reich sein: Den Steinbau in Weitmar errichtete laut Grabung wohl der
   Bewirtschafter des Hofs.

## Kleinigkeiten

Luftbild und 3D sollen zeigen, wie sich das Leben angefühlt haben kann. Das
unterscheidet die Karte von einer archäologischen Zeichnung. Flächendeckend
belegen lässt sich davon nichts. Alles hier ist **ergänzt** und steht **nie im
Plan**.

| Wo | Was |
| --- | --- |
| Am Haus | Misthaufen, Brennholz, Hackklotz, Leiter, Bank, Regenfass, Rauch aus dem Giebel |
| Im Hof | Brunnen, Backofen, Schweinekoben, Abort, Hühner, Gänse, Hund, Wagen, Karren, Pflug, Egge, Schleifstein |
| Garten | Kohl, Lauch, Bohnen, Kräuter, Hopfen am Zaun, Bienenkörbe unter einem Dach |
| Obstwiese | Apfel, Birne, Pflaume, Haselnuss, Holunder, darunter Schafe |
| Arbeit | Flachs zum Trocknen, Leinen auf der Bleiche, Webhaus, Eicheln im Wasser, Kohlenmeiler |
| Feld | Heuhaufen, Garben, Grenzsteine, Pflugspuren, Hirte mit Herde, Gatter |
| Am Bach | Waschplatz, Steg, Tränke, Reusen, Kopfweiden |
| Dorf | Linde, Wegkreuz, Pfützen, Trampelpfade, Schmiede etwas abseits |

1. **Der Rang entscheidet.** Der Kötter hat Hühner und ein Beet, der große Bauer
   Pferde und Wagen.
2. **Ein fester Tag im Jahr:** der 12. August 1303
   ([ADR 0043](../adrs/0043-tag-im-jahr.md)). Sonst stehen Garben neben Apfelblüten.
   Was nicht das ganze Jahr da ist, nennt seinen Zeitraum.
3. **Nähe hat Gründe.** Der Backofen steht weg vom Strohdach, die Bienen stehen
   weg vom Weg, der Mist liegt nah am Stall.
4. **Nicht jeder hat alles.** Jeder Hof würfelt für sich, und manches ist kaputt
   oder halb fertig.

**Nicht in die Szene:** Schornsteine auf Bauernhäusern, Kartoffeln, Mais,
Sonnenblumen, Glasfenster in Bauernhäusern, schnurgerade Beete.

### Anhaltspunkte

| Was | Quelle | Gelesen |
| --- | --- | --- |
| Was ein Schultheiß bei der Übergabe dalassen muss: vier Pferde, zwei Kühe mit Kälbern, ein Eber, eine Sau mit fünf Ferkeln, ein Hahn, zwei Hennen, Wagen und Pflüge | Zinsrolle Gerresheim, undatierter Abschnitt, Harleß S. 132 bis 134, siehe `data/places/derner-hof.md` | im Repo |
| Flachs, Hühner und ein Schwein als Abgaben | Buhlmann, [Der Hof Galp](http://www.michael-buhlmann.de/PDF_Texte/mbhp_bgw21_pdf.pdf), S. 11 und 23, 12. und 15. Jh. | beide Stellen |
| Brunnen, Schmiede, Eicheln im Wasser, Reste von Pflaume, Pfirsich, Fenchel und Bohnenkraut | Grabung Dorsten, siehe unten | größter Teil |
| Backofen, Abort und Schweinekoben mit Abstand zum Zaun, Hopfen über dem Zaun | [Sachsenspiegel, Landrecht II, 51 und 52](http://reppichau.de/index.php/home/kunstprojekt-sachsenspiegel/sachsenspiegel-landrecht-ii). Sächsisches Recht, hier nur ein Vergleich | nur Überschriften |

Alles Übrige ist Annahme.

## Belege für Baukasten und Rang

„Auszug“ heißt: nur Teile gelesen. Vor der Aufnahme in `data` muss jede Stelle
nachgelesen und als Quelle angelegt werden.

| Aussage | Quelle | Gelesen |
| --- | --- | --- |
| Pier, 12. Jh.: Pfostenbauten mit Keller, viele Hofeinheiten | [Rünger](https://www.archaeologie-stiftung.de/media/projekte/projekte_251_300/263_ruenger/KB_263_Ruenger.pdf) | Kurzbericht |
| Pier: noch kein geschlossenes Dorf | [Universität Bonn](https://www.vfgarch.uni-bonn.de/forschung-europa/aktuelle-projekte/von-der-spaetantike-zum-hohen-mittelalter.-landschaftsarchaeologische-untersuchungen-im-raum-inden-pier) | Auszug |
| Niederrhein: Einzelhöfe auf aufgeschütteten Hügeln. Ohne Zeitangabe, das einzige Beispiel liegt in der Rheinaue | [KuLaDig](https://www.kuladig.de/Objektansicht/A-EK-20080619-0010) | Seite |
| Hellweg: Dörfer auf Anhöhen mit Löss, nur „frühe Siedlungsphasen“ genannt | [KuLaDig](https://www.kuladig.de/Objektansicht/A-P363N410-20090626-0003) | Seite |
| Dorsten, 12./13. Jh.: Wohnstallhaus etwa 28 × 7 m, Graben um den Hof. Die Bewohner standen etwas über dem Durchschnitt, also ein großer Bauer | [LWL-Archäologie](https://www.lwl-archaeologie.de/media/filer_public/75/22/7522895f-c814-4547-93d5-1b30efade942/ein_hochmittelalterlicher_bauernhof_dorsten_pfeffer.pdf) | größter Teil |
| Bergisches Land: Dörfer auf den Höhen, Weiler am Hang, Vieh wichtiger als Acker. Kaum datiert | [Freilichtmuseum Kommern](https://kommern.lvr.de/de/baugruppen/bergisches_land/bergisches_land_1.html) | Seite |
| Sauerland: Weiler und Kirchdörfer | [LWL](https://www.lwl-dlbw.de/media/filer_public/64/36/6436702a-a186-4c40-8f2f-c84e256292fd/kulturlandschaftslicher_fachbeitrag_zur_regionalplanung_regierungsbezirk_arnsberg.pdf) | Auszug |
| Wein bis Rheinberg, 1003 | [KuLaDig](https://www.kuladig.de/Objektansicht/Drucken/KLD-256253) | Seite |
| Westfalen: Wechsel vom Pfosten- zum Ständerbau, 11. bis 14. Jh. | [Speckmann](https://www.gefao.de/fileadmin/user_upload/Dokumente/Publikationen/AiO09/Speckmann.pdf) | Aufsatz |
| Huckingen: Steinspeicher etwa 7 × 7 m, vorläufig spätes 12. Jh., auf dem Land eine Ausnahme, auch Kalk aus Wülfrath | [Stadt Duisburg](https://duisburg.de/vv/oe/Dezernat-VII/63/2/6/denkmalschutz.php.media/82682/DU-Denkmalthemen-3.pdf) | Aufsatz |
| Gödinghoven: Hof des Stifts Gerresheim mit mittelalterlichem Steinspeicher, ob schon 1300, ist offen | [KuLaDig](https://www.kuladig.de/Objektansicht/KLD-265554) | Seite |
| Vilich-Müldorf, Mitte bis letztes Drittel des 12. Jh.: zwei kleine Bauten auf Steinfundament, 7,5 × 2,9 m und 5,2 × 3 m, neben Pfostenbauten. Rang unbekannt. Die Bauweise setzt sich auf dem Land erst im 13. Jh. durch | El-Kassem, Maass und Sambale, [Archäologie im Rheinland 2013](https://journals.ub.uni-heidelberg.de/index.php/air/article/download/90826/85537), S. 172 bis 175 | Aufsatz |
| Weitmar: Oberhof der Abtei Werden, Graben seit dem 12. Jh. Steinbau von 27 × 13 m und Kapelle, spätestens erste Hälfte des 13. Jh. | Eggenstein und Essling-Wintzer, [Archäologie in Westfalen-Lippe 2014](https://journals.ub.uni-heidelberg.de/index.php/aiw/article/download/33929/27616), S. 166 bis 169 | Aufsatz |
| Gerresheim: 12 Fronhöfe und 264 Hufen | [Buhlmann](http://www.michael-buhlmann.de/Gerresheim_Quellen/1212_1232.htm) | Seite |
| Werden: Hofverbände mit Zahl der Höfe, Mitte des 12. Jh. Zehntregister Barkhofen, vor 1415 | Buhlmann, [Der Hof Galp](http://www.michael-buhlmann.de/PDF_Texte/mbhp_bgw21_pdf.pdf), S. 6 und 23, nach Kötzschke | beide Stellen |

## Einmal würfeln, dann festhalten

Wer wiederkommt, soll die Karte wiedererkennen. Deshalb wird für jedes Ding nur
**einmal** gewürfelt. Das Ergebnis steht danach in einer Datei im Repo, und jedes
Rendern liest nur noch diese Datei.

1. **Belegtes wird nie gewürfelt.**
2. **Gewürfelt wird nur, was in der Datei fehlt.** Was dort steht, bleibt.
3. **Neue Regeln gelten nur für neue Höfe.** Ändert sich etwa der Anteil der großen
   Bauern, bleiben die alten Höfe, wie sie sind. Die Anteile stimmen dann nicht
   mehr genau, das ist gewollt.
4. **Neu gewürfelt wird nur auf ausdrücklichen Wunsch,** für einzelne Höfe oder ein
   Blatt.
5. **Ein neuer Beleg ersetzt das Gewürfelte.** Der Lauf meldet jede Änderung.
6. **Von Hand ändern ist erlaubt.** Der Eintrag sagt, ob er gewürfelt oder von Hand
   gesetzt ist. Beides bleibt „ergänzt“.
7. **Passt etwas Festgehaltenes nicht mehr,** weil dort zum Beispiel ein belegter
   Weg dazukommt, meldet der Lauf das und fragt. Er würfelt nicht still neu.

| Steht in der Datei | Folgt fest aus der Koordinate |
| --- | --- |
| Rang, Gebäude mit Maßen und Stelle, Zäune, Vieh, Kleinigkeiten | Bäume im Wald, Grashalme, Feldstreifen, Farbton eines Dachs |

Was aus der Koordinate folgt, ändert sich nur, wenn der Renderer sich ändert.

## Damit eine Änderung klein bleibt

1. **Jedes Ding würfelt für sich.** Der erste Wurf hängt nur an der Kennung des
   Dings. Ein neuer Nachbar ändert nichts.
2. **Kleine Einheiten.** Hof, Burg, Kirche und Dorf sind eigene Teilszenen.
   Bäume und Feldstreifen hängen an ihrer Koordinate.
3. **Jede Kachel kennt ihre Zutaten.** Sie wird nur neu gerechnet, wenn sich in
   ihr oder knapp daneben etwas geändert hat. Der Rand zählt wegen der Schatten.
4. **Handarbeit bleibt.** Eine von Hand gestaltete Teilszene ersetzt die Regel.

## Ablauf

1. Für jeden Ort nachsehen, ob es eine Teilszene von Hand gibt.
2. Festgehaltenes lesen. Nur für Höfe ohne Eintrag Landschaft und Rang bestimmen.
3. Alle anderen nach den Regeln auslegen, in ihrer Reihenfolge: Kirche mit
   Kirchhof, Herrenhof, Höfe nach der Zahl der Haushalte, Gassen zum Wegenetz.
4. Bäume, Hecken und Feldstreifen aus der Landnutzung ableiten.
5. Zu jedem Ding die Herkunft festhalten: belegt, erschlossen oder ergänzt.
6. Neue Entscheidungen festhalten und Änderungen melden.
7. Betroffene Kacheln neu rechnen.

## Fertig, wenn

- [ ] **Regel:** Keine zwei Dinge überdecken sich, außer eine Ausnahme erlaubt es.
- [ ] **Regel:** Alle Abstände mit `meidet` und „immer“ sind eingehalten.
- [ ] **Regel:** Jedes Ding nennt seine Herkunft.
- [ ] **Regel:** Jeder Hof hat eine Landschaft und einen Rang.
- [ ] **Regel:** Ganze Steinbauten stehen nur auf einem Fronhof oder Rittersitz. Fundamente und Keller aus Stein gibt es auch auf kleineren Höfen.
- [ ] **Regel:** Keine Kleinigkeit steht im Plan, und jede ist in den Daten als ergänzt eingetragen.
- [ ] **Regel:** Alles in der Szene passt zum 12. August. Was nicht das ganze Jahr da ist, nennt seinen Zeitraum.
- [ ] **Regel:** Benachbarte Höfe haben eine gemeinsame Zaunlinie.
- [ ] **Regel:** Im Plan passt jede Linienart zur Herkunft des Dings.
- [ ] **Regel:** Keine belegte Person steht an einem ergänzten Haus.
- [ ] **Regel:** Ein zusätzlicher Hof ändert nur Kacheln in seiner Umgebung.
- [ ] **Regel:** Ein zweiter Lauf ergibt dieselbe Szene und ändert keine Datei.
- [ ] **Regel:** Eine geänderte Regel ändert keinen Hof, der schon festgehalten ist.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Alles davon im Repo (#121). Der Prototyp vom 28.12.2026 würfelt alle Höfe in
  einer Reihe aus, ein neuer Hof ändert dort alle folgenden
- Format und Ort der Regeln, vermutlich neben `data/rules`
- Format und Ort der festgehaltenen Entscheidungen, vermutlich eine Datei je Blatt
- Regeln für Dörfer und Höfe (#101)
- Geprüfte Anteile der Ränge und ein ausgegrabener Hof in Niederberg
- Die Berechnung der Landschaften im Repo, bisher nur ein Entwurf
- Die Zeiträume im Jahr und der Regler mit zehn Tagen (ADR 0043)
- Heutige Gebäude des Landes als Eingabe für den Plan, mit Lizenz geprüft
