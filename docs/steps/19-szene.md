# Schritt 19: Szene

Aus den Daten wird eine Liste von Dingen mit Ort, Maßen und Herkunft. Luftbild und 3D entstehen beide aus ihr.

| | |
| --- | --- |
| Art | Rechnen. Gleiche Eingaben ergeben gleiche Dateien. |
| Gebiet | Je Blatt von 10 × 10 km |
| Braucht | alle Schritte von [01](01-gelaende.md) bis [18](18-landnutzung.md) |
| Ergebnis | Eine Teilszene je Hof, Burg, Kirche und Dorf. Das Format ist noch offen. |

## Was in der Szene steht

Kein fertiges 3D-Modell, sondern Angaben, die sich lesen und vergleichen
lassen. Zum Beispiel: Haus, Stelle, 16 × 7,5 m, First 7 m, Stroh, ergänzt.

| Ansicht | Was sie aus den Daten macht |
| --- | --- |
| 3D | Körper auf dem Gelände |
| Luftbild | dieselben Körper von oben, mit Schatten |
| Karte | eigene Zeichen an denselben Stellen, nicht aus der Szene abgeleitet |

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
| Wassermühle und Steg am Ufer | Das Mühlrad braucht das Wasser |
| Schiffsmühle auf dem Fluss | Sie schwimmt |
| Baumkrone über Weg, Zaun oder Dach | Der Stamm steht daneben |
| Vieh auf Weide und Brache | Dort gehört es hin |

`meidet` braucht es nur noch, wenn etwas mehr Abstand halten soll: Bienen vom
Weg, der Kalkofen vom Strohdach, die Gerberei oberhalb eines Brunnens.

- **Reihenfolge:** Festes zuerst, Füllendes zuletzt: Wasser, Gebäude, Wege,
  Zäune und Mauern, Gärten, Gräber und Bäume. Was schon liegt, hat Vorrang, und
  alles Spätere weicht aus.
- **Belegtes weicht nie.** Steht eine Kirche nachweislich an einer Stelle, muss
  der ergänzte Weg um sie herum.
- **Findet etwas keinen Platz, fällt es weg** und steht im Protokoll. Es wird
  nicht hineingezwängt.
- **Gewohnheit ist kein Gesetz.** Eine Regel kann „immer“ oder „meistens“
  sagen. Gräber liegen immer neben dem Weg, aber nur meistens nach Osten.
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

## Baukasten je Landschaft

Ein Hof in der Börde sieht anders aus als einer bei Düssel. Welche Bausteine
gelten, sagt die Landschaft, in der er liegt.

| Landschaft | Siedlung | Hof | Flur | Stand |
| --- | --- | --- | --- | --- |
| Börde | Dorf mit Kirche, teils noch lockere Hofgruppen | mehrere Gebäude, teils mit Keller | offene Äcker, wenig Wald | gestützt |
| Rheinebene | Dörfer auf trockenen Terrassen | wie Börde | Acker oben, Weide in der Aue, Wein | Hof angenommen |
| Sandstreifen am Bergrand | wenige Höfe | klein | Heide, Wald | angenommen |
| Niederrhein | Einzelhöfe, oft auf aufgeschütteten Hügeln | großes Wohnstallhaus | Acker hoch, Vieh in der Aue | Siedlung gestützt |
| Hellweg und Ruhr | Dörfer auf Anhöhen | großes Wohnstallhaus | viel Getreide | Siedlung gestützt |
| Emscher und Lippe | Einzelhöfe, kleine Gruppen | Wohnstallhaus, Graben um den Hof | Bruch, Weide | Hof gestützt |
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

Stein gab es auf dem Land fast nur bei reichen Höfen. Dann muss es diese Höfe
auch geben. Jeder Hof bekommt deshalb einen Rang, bevor sein Haus gewählt wird.

| Rang | Anteil der Haushalte | Ausstattung |
| --- | --- | --- |
| Kötter | 45 % | kleines Haus, Garten, kaum Vieh |
| Bauer | 40 % | Wohnstallhaus, kleine Scheune |
| Großer Bauer | 12 % | großes Haus auf Steinsockel, Scheune, Speicher, Pferde |
| Fronhof oder Rittersitz | 3 % | mehrere große Bauten, Graben oder Mauer, etwa jeder vierte mit Steinspeicher |

**Anteile und Ausstattung sind eigene Annahmen.** Auf dem Blatt 360-5680 mit rund
430 Haushalten ergäben sie etwa 13 Höfe des obersten Rangs, 3 davon mit
Steinspeicher. Die Urbare von Werden und Gerresheim (#8, #6) sollen das prüfen.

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
   Verwalter, der Hof gehörte einem Stift oder Herrn.

## Belege für Baukasten und Rang

„Auszug“ heißt: nur Teile gelesen. Vor der Aufnahme in `data` muss jede Stelle
nachgelesen und als Quelle angelegt werden.

| Aussage | Quelle | Gelesen |
| --- | --- | --- |
| Pier, 12. Jh.: Pfostenbauten mit Keller, viele Hofeinheiten | [Rünger](https://www.archaeologie-stiftung.de/media/projekte/projekte_251_300/263_ruenger/KB_263_Ruenger.pdf) | Kurzbericht |
| Pier: noch kein geschlossenes Dorf | [Universität Bonn](https://www.vfgarch.uni-bonn.de/forschung-europa/aktuelle-projekte/von-der-spaetantike-zum-hohen-mittelalter.-landschaftsarchaeologische-untersuchungen-im-raum-inden-pier) | Auszug |
| Niederrhein: Einzelhöfe auf aufgeschütteten Hügeln | [KuLaDig](https://www.kuladig.de/Objektansicht/A-EK-20080619-0010) | Auszug |
| Hellweg: Dörfer auf Anhöhen mit Löss | [KuLaDig](https://www.kuladig.de/Objektansicht/A-P363N410-20090626-0003) | Auszug |
| Dorsten, 12./13. Jh.: Wohnstallhaus etwa 28 × 7 m, Graben um den Hof | [LWL-Archäologie](https://www.lwl-archaeologie.de/media/filer_public/75/22/7522895f-c814-4547-93d5-1b30efade942/ein_hochmittelalterlicher_bauernhof_dorsten_pfeffer.pdf) | erster Teil |
| Bergisches Land: Dörfer auf den Höhen, Weiler am Hang, Vieh wichtiger als Acker. Kaum datiert | [Freilichtmuseum Kommern](https://kommern.lvr.de/de/baugruppen/bergisches_land/bergisches_land_1.html) | Seite |
| Sauerland: Weiler und Kirchdörfer | [LWL](https://www.lwl-dlbw.de/media/filer_public/64/36/6436702a-a186-4c40-8f2f-c84e256292fd/kulturlandschaftslicher_fachbeitrag_zur_regionalplanung_regierungsbezirk_arnsberg.pdf) | Auszug |
| Wein bis Rheinberg, 1003 | [KuLaDig](https://www.kuladig.de/Objektansicht/Drucken/KLD-256253) | Auszug |
| Westfalen: Wechsel vom Pfosten- zum Ständerbau, 11. bis 14. Jh. | [Speckmann](https://www.gefao.de/fileadmin/user_upload/Dokumente/Publikationen/AiO09/Speckmann.pdf) | Aufsatz |
| Huckingen: Steinspeicher etwa 7 × 7 m, vorläufig spätes 12. Jh., auf dem Land eine Ausnahme, auch Kalk aus Wülfrath | [Stadt Duisburg](https://duisburg.de/vv/oe/Dezernat-VII/63/2/6/denkmalschutz.php.media/82682/DU-Denkmalthemen-3.pdf) | Aufsatz |
| Gödinghoven: Hof des Stifts Gerresheim mit mittelalterlichem Steinspeicher, ob schon 1300, ist offen | [KuLaDig](https://www.kuladig.de/Objektansicht/KLD-265554) | Seite |
| Vilich-Müldorf: zwei Häuser mit Steinfundament auf einem Hof | [Archäologie im Rheinland 2013](https://journals.ub.uni-heidelberg.de/index.php/air/article/download/90826/85537) | Auszug |

## Damit eine Änderung klein bleibt

1. **Jedes Ding würfelt für sich.** Der Zufall hängt nur an der Kennung des
   Dings. Ein neuer Nachbar ändert nichts.
2. **Kleine Einheiten.** Hof, Burg, Kirche und Dorf sind eigene Teilszenen.
   Bäume und Feldstreifen hängen an ihrer Koordinate.
3. **Jede Kachel kennt ihre Zutaten.** Sie wird nur neu gerechnet, wenn sich in
   ihr oder knapp daneben etwas geändert hat. Der Rand zählt wegen der Schatten.
4. **Handarbeit bleibt.** Eine von Hand gestaltete Teilszene ersetzt die Regel.

## Ablauf

1. Für jeden Ort nachsehen, ob es eine Teilszene von Hand gibt.
2. Für jeden Hof Landschaft und Rang bestimmen.
3. Alle anderen nach den Regeln auslegen, in ihrer Reihenfolge: Kirche mit
   Kirchhof, Herrenhof, Höfe nach der Zahl der Haushalte, Gassen zum Wegenetz.
4. Bäume, Hecken und Feldstreifen aus der Landnutzung ableiten.
5. Zu jedem Ding die Herkunft festhalten: belegt, erschlossen oder ergänzt.
6. Betroffene Kacheln neu rechnen.

## Fertig, wenn

- [ ] **Regel:** Keine zwei Dinge überdecken sich, außer eine Ausnahme erlaubt es.
- [ ] **Regel:** Alle Abstände mit `meidet` und „immer“ sind eingehalten.
- [ ] **Regel:** Jedes Ding nennt seine Herkunft.
- [ ] **Regel:** Jeder Hof hat eine Landschaft und einen Rang.
- [ ] **Regel:** Ein Steinspeicher steht nur auf einem Fronhof oder Rittersitz.
- [ ] **Regel:** Ein zusätzlicher Hof ändert nur Kacheln in seiner Umgebung.
- [ ] **Regel:** Ein zweiter Lauf ergibt dieselbe Szene.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Alles davon im Repo (#121). Der Prototyp vom 28.12.2026 würfelt alle Höfe in
  einer Reihe aus, ein neuer Hof ändert dort alle folgenden
- Format und Ort der Regeln, vermutlich neben `data/rules`
- Regeln für Dörfer und Höfe (#101)
- Geprüfte Anteile der Ränge und ein ausgegrabener Hof in Niederberg
- Die Berechnung der Landschaften im Repo, bisher nur ein Entwurf
- Regeln für die Fiktion (#95)
