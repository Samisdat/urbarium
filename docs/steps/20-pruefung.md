# Schritt 20: Wirtschaft prüfen

Bevor ein Blatt gerendert wird, muss seine Landwirtschaft aufgehen: Sie ernährt die Leute, leistet Abgaben und Dienste und erklärt ihren Überschuss. Auch die Rechte eines Orts müssen in der Szene zu sehen sein.

| | |
| --- | --- |
| Art | Rechnen. Gleiche Eingaben ergeben gleiche Dateien. |
| Gebiet | Je Blatt von 10 × 10 km |
| Braucht | [15 Grundherren und Gerichte](15-grundherren-und-gerichte.md), [18 Landnutzung](18-landnutzung.md), [19 Szene](19-szene.md) |
| Ergebnis | Ein Bericht je Blatt mit Fehlern und Warnungen. Er ändert nichts an den Daten. |

## Eingaben

- Haushalte mit Rang, dazu Tagelöhner und Handwerker aus dem Modell
- Flächen aus Schritt 18, Vieh und Gebäude aus Schritt 19
- Rechte aus dem Kopf der Ortsdateien (`rights`) und aus `data/trade`
- Abgaben und Dienste aus den Nennungen, die auf dem Blatt liegen
- Handel aus `data/trade`, dazu die Ausnahmen mit Begründung

## Ablauf

1. **Mengen prüfen, bevor die Szene ausgelegt wird.** Nach Schritt 18 stehen Ränge und Flächen fest. Ein Fehler ist dann noch billig.
2. **Nach Schritt 19 noch einmal prüfen,** diesmal mit dem, was wirklich in der Szene steht.
3. Fehler und Warnungen ausgeben. Bei einem Fehler wird das Blatt nicht gerendert.
4. Ursache beheben: eine Annahme ändern oder eine Ausnahme mit Begründung eintragen. **Belegtes bleibt.** Das Skript korrigiert nichts von selbst.

## Welcher Beleg zählt

Belege haben ein Jahr, und die wenigsten stammen genau von 1303. Das gilt für Abgaben, Dienste und Rechte gleich:

| Beleg | Gilt als | Fehlt das Nötige in der Szene |
| --- | --- | --- |
| Von 1250 bis 1350 | Beleg für 1303 | Fehler |
| Vor 1250 | Annahme, dass es weiter galt, solange nichts dagegen spricht | Warnung |
| Nach 1350, ausdrücklich als alt bestätigt | wie ein Beleg vor 1250 | Warnung |
| Nach 1350 sonst | Hinweis | nur eine Zeile im Bericht |

- **Dagegen spricht** eine jüngere Quelle, nach der es endete, etwa ein Verkauf, eine Befreiung oder eine Zahlung in Geld. Dann zählt die jüngere Quelle.
- **Bei einem Zeitraum gilt der ungünstigste Fall** (ADR 0025): Nur wenn er ganz zwischen 1250 und 1350 liegt, zählt er als Beleg für 1303. Reicht er darüber hinaus, zählt er wie ein Beleg vor 1250.
- **Beispiel für alt bestätigt:** Graf Engelbert III. bestätigt 1355 die alte Freiheit Wetter.
- **Ohne ältere Belege ginge es nicht.** Alle zwölf Dienste, die am 29.12.2026 im Repo stehen, stammen von etwa 1150 oder 1225.

## Fünf Fragen

### 1. Werden alle satt?

- Gerechnet wird je Rang und für das ganze Blatt, für ein schlechtes, ein mittleres und ein gutes Jahr.
- Von der Ernte gehen ab: Saat, Zehnt, Hafer für die Pferde und der Zins an den Grundherrn.
- Ein Kötter darf Mangel haben, wenn Lohn oder Handwerk ihn deckt. Die Arbeit und das Korn dafür müssen auf dem Blatt vorhanden sein.

### 2. Können die Abgaben geleistet werden?

Zu jeder Abgabe gehört ein Erzeuger in der Szene. Fehlt er, ist das ein Fehler oder eine Warnung, [je nach Jahr des Belegs](#welcher-beleg-zählt).

| Abgabe | Braucht |
| --- | --- |
| Wachs, Honig | Imker oder Zeidler |
| Käse, Butter | Kühe, Schafe oder Ziegen |
| Schweine | Schweine, dazu Mast im Wald oder Futter |
| Lämmer, Wolle | Schafe |
| Hühner, Eier | Hühner |
| Malz, Bier | Gerste oder Hafer |
| Mehl | Mühle |
| Holz, Holzkohle | Niederwald, bei Kohle auch Köhler |
| Zehnt | alles, was der Hof erzeugt |

- **Art und Menge zählen.** Sechs Mastschweine im Jahr brauchen mehr als ein Schwein in der Szene.
- **Geprüft wird, wo der Hof steht,** nicht beim Empfänger. Höfe liefern über Blattgrenzen hinweg.

### 3. Können die Dienste geleistet werden?

Ein Dienst braucht Tiere, Gerät und Zeit. Fehlt etwas davon, ist das ein Fehler oder eine Warnung, [je nach Jahr des Belegs](#welcher-beleg-zählt).

| Dienst | Braucht |
| --- | --- |
| Pflügen | Zugtiere **und** Pflug |
| Fuhren | Zugtiere **und** Wagen, dazu einen fahrbaren Weg zum Ziel |
| Reiten, Botengänge | Pferd, zu Fuß nur Leute |
| Ernten, Mähen, Heuen | Leute mit Sichel oder Sense |
| Dreschen | Leute und Scheune |
| Holz schlagen und liefern | Wald, Axt, Zugtiere und Wagen |
| Hüten | Hirte |
| Backen, Brauen | Backofen oder Braustelle, dazu Holz |
| Beherbergen | Platz, Futter und Essen für Gäste und Pferde |

- **Tiere allein reichen nicht.** Ein Gespann ohne Pflug reicht genauso wenig wie ein Pflug ohne Gespann.
- **Gemeinsame Gespanne sind erlaubt,** wenn in der Szene steht, welche Höfe sich zusammentun.
- **Die Tage zählen mit.** Wer für den Herrn pflügt, muss daneben sein eigenes Land schaffen.
- **Auch der Empfänger wird geprüft.** Pflugdienste brauchen Herrenland. Liegt der Fronhof auf dem Blatt, muss er genug Acker haben und die Leute verpflegen können, wenn die Quelle das sagt.

Beispiele aus dem Repo:

| Hof | Dienst | Jahr | Folge für die Szene |
| --- | --- | --- | --- |
| Sonnborn | Fünf Hufen pflügen an drei Vormittagen, mit zwei weiteren ernten sie sechs Tage. Dafür gibt es Brot, Heringe und Käse | um 1225 | Gespann und Pflug bei den Hufen, Vorräte am Hof |
| Kalkhoven | Alle müssen jederzeit mit Pferden und Wagen bereitstehen. Jede Woche ein Wagen Holz für die Küche und einer zum Brauen | um 1150 | Pferde, Wagen und Wald, auch für die Hufen in Rützkausen und Flandersbach |
| Hetterscheidt | Der Schultheiß gibt dem Abt dreimal Quartier | um 1150 | Platz und Futter am Hof |

### 4. Sind die Rechte zu sehen?

Ein Recht setzt etwas voraus. Fehlt es in der Szene, ist das ein Fehler oder eine Warnung, [je nach Jahr des Belegs](#welcher-beleg-zählt).

| Recht | Braucht |
| --- | --- |
| Markt | Marktplatz, dazu einen Weg, auf dem Leute und Vieh kommen |
| Münze | Münzstätte und Münzer |
| Stapel | Hafen oder Fernstraße, dazu Platz zum Lagern und Verkaufen |
| Brückenzoll | Brücke mit Weg |
| Rheinzoll, Landzoll | Zollstelle am Rhein oder an der Straße |
| Fähre | Fluss, Boot und Anlegestellen auf beiden Ufern |
| Schutz für Juden | jüdische Haushalte am Ort |
| Öffnungsrecht, Offenhaus | Burg |
| Befestigung | Burg, Mauer oder Graben, auch als Baustelle |
| Gericht | Gerichtsstätte |
| Richten über Leben und Tod | Richtstätte, meist am Rand |
| Oberhof | Fronhof und Höfe, die zu ihm gehören |
| Pfarrei | Kirche mit Kirchhof |
| Mühlenbann | Mühle |
| Holz und Schweinemast im Wald | Wald in Reichweite |
| Fischerei | Gewässer, Netze oder Reusen |
| Bergbau | Grube |

- **Ein Recht hat ein Jahr** (ADR 0018). Danach richtet sich, wie streng geprüft wird.
- **Ein Recht zeigt, was erlaubt war,** nicht immer, was geschah. Wurde es nie genutzt, steht das als Ausnahme mit Grund in der Liste.
- **Umgekehrt gibt es eine Warnung:** Eine Münze, ein Zoll oder ein Markt in der Szene, aber kein Recht dazu in den Daten.
- **Jüdische Haushalte** brauchen besondere Sorgfalt (ADR 0039). Ein Schutzbrief belegt Menschen am Ort, aber keine Synagoge und kein eigenes Viertel.

Beispiele aus dem Repo:

| Ort | Recht | Jahr | Folge für die Szene |
| --- | --- | --- | --- |
| Wipperfürth | Der Graf von Berg darf seine Münze hierher verlegen | 1275 | Münzstätte, oder eine Ausnahme, falls er es nicht tat |
| Essen | Gericht, Münze und die Juden bleiben der Äbtissin vorbehalten | 1292 | Gerichtsstätte, Münzstätte, jüdische Haushalte |
| Köln | Stapelrecht | 1259 | Hafen, Lager und Verkaufsplätze |
| Witten | Fähre über die Ruhr, geteilt unter zwei Brüdern | 1321 | Fähre mit Anlegestellen, das Gericht bekommt einer allein |
| Oefte | Die Burg wird Offenhaus des Kölner Erzbischofs | 1377 | für 1303 kein Fehler, das Recht ist jünger |

### 5. Wohin geht der Überschuss?

Zu viel ist genauso verdächtig wie zu wenig. Was nach Eigenbedarf, Saat, Futter, Vorrat und Abgaben übrig bleibt, braucht einen Abnehmer:

1. **Austausch auf dem Blatt:** Lohn für Kötter und Gesinde, Handwerker, Pfarrer, Burg
2. **Der Grundherr:** Der Fronhof sammelt Abgaben und liefert sie weiter
3. **Ein Markt in Reichweite,** belegt oder angenommen
4. **Fernhandel,** wenn er belegt oder begründet ist

- Das gilt je Ware, nicht nur für Korn: Vieh, Wolle, Käse, Wachs, Holz, Eisen, Kalk.
- Bleibt etwas ohne Abnehmer, stimmt eine Annahme nicht: zu viel Acker, zu viel Vieh, zu hohe Erträge oder zu wenige Menschen.
- **Abgaben beweisen keinen Überschuss.** Sie waren Pflicht (ADR 0029).
- **Ein Zolltarif zeigt, womit gehandelt wurde,** nicht wie viel (ADR 0028). Beispiel: der Samstagsmarkt in Gerresheim um 1350 mit Zoll auf Pferde, Rinder, Schweine und Schafe (`data/trade/marktzoll-gerresheim-1350.md`).

## Fehler oder Warnung

| Befund | Folge |
| --- | --- |
| Im mittleren Jahr reicht das Korn nicht | Fehler |
| Eine Abgabe hat keinen Erzeuger, Beleg von 1250 bis 1350 | Fehler |
| Einem Dienst fehlen Tiere, Gerät, Leute oder Zeit, Beleg von 1250 bis 1350 | Fehler |
| Ein Recht ist in der Szene nicht zu sehen, Beleg von 1250 bis 1350 | Fehler |
| Dasselbe bei einem Beleg vor 1250 oder einem später als alt bestätigten | Warnung |
| Dasselbe bei einem anderen Beleg nach 1350 | Hinweis im Bericht |
| Mehr als 25 % einer Ware ohne Abnehmer | Fehler |
| 10 bis 25 % einer Ware ohne Abnehmer | Warnung |
| Im schlechten Jahr reicht das Korn nicht | Warnung |
| Münze, Zoll oder Markt in der Szene, aber kein Recht dazu | Warnung |

Die Grenzen von 10 und 25 % sind Vorschläge.

**Ausnahmen** stehen in einer Liste, jede mit Ware, Grund und wenn möglich Quelle. Beispiele: Salz und Heringe kamen von weit her, Wachs konnte gekauft oder in Geld gezahlt werden. Was nicht auf der Liste steht, gilt als Fehler. Erfundener Handel heißt dort „angenommen“ und bekommt keine Datei in `data/trade`.

## Die Schleife

Die Prüfung ist billig, das Rendern teuer. Deshalb dient sie als Rückmeldung:

1. Ein neuer Beleg kommt in die Daten, zum Beispiel ein Münzrecht.
2. Die Prüfung schlägt fehl: Recht vorhanden, Münzstätte fehlt.
3. Die Szene wird ergänzt.
4. Die Prüfung läuft wieder. Erst wenn sie besteht, wird gerendert, und nur die Kacheln, die sich ändern.

Damit das auch ein Agent kann, ohne zu schummeln:

- **Jeder Fehler nennt** den Beleg mit Quelle, den Ort, was fehlt und welche Regel das verlangt.
- **Geändert werden nur Annahmen.** Ein Beleg wird nie gelöscht oder umgedeutet, damit die Prüfung besteht.
- **Regeln und Ausnahmen ändert kein Agent allein.** Sonst ist die Ausnahme der bequemste Weg zu Grün. Beides braucht Bastians Freigabe.
- **Festgehaltenes bleibt.** Neu gewürfelt wird nur, was der Beleg betrifft ([Schritt 19](19-szene.md)).
- **Nach drei Versuchen ist Schluss.** Dann fragt der Agent, statt weiter zu probieren. Die Zahl ist ein Vorschlag.
- **Ein neuer Beleg gilt höchstens als vermutet,** bis Bastian ihn geprüft hat (ADR 0010).

## Probe von Hand: Blatt Düssel

Gerechnet am 29.12.2026 für 2.600 Menschen in 431 Haushalten, mit den Werten je Rang aus [Schritt 18](18-landnutzung.md). Ein Drittel liegt brach. Zins, Milch, Fleisch und Garten fehlen noch.

| Ernte je Saatkorn | Kötter | Bauer | Großer Bauer | Fronhof | Mangel | Überschuss | Rest, Anteil der Ernte |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 3 | 23 % | 60 % | 119 % | 348 % | 334 t | 49 t | −26 % |
| 4 | 34 % | 119 % | 239 % | 617 % | 192 t | 230 t | 3 % |
| 5 | 46 % | 179 % | 358 % | 885 % | 157 t | 519 t | 20 % |

Die Prozente je Rang sagen, wie viel vom eigenen Bedarf an Korn gedeckt ist.

- **Im mittleren Jahr geht es fast genau auf.** Die Kötter brauchen 192 t mehr, als sie ernten, die anderen haben 230 t übrig. Ohne Lohn und Austausch hungern die Kötter.
- **Im guten Jahr** bleiben 362 t übrig. Dafür braucht es einen Vorrat, Zins oder einen Markt.
- **Wachs:** Das Modell setzt etwa einen Imker auf das Blatt. An 14 Orten im Repo sind Wachszinsige genannt, der nächste zu Düssel ist im Kirchspiel Mettmann.
- **Hetterscheidt** schuldet Roggen, Gerste, Hafer und sechs Mastschweine. Der Beleg stammt von etwa 1150. Fehlt etwas davon in der Szene, gibt es eine Warnung.

| Annahme | Wert | Quelle | Gelesen |
| --- | --- | --- | --- |
| Korn je Kopf und Jahr | 250 kg | [Mittelalter-Lexikon, Getreide](https://www.mittelalter-lexikon.de/wiki/Getreide): mehr als 250 kg | Auszug |
| Saat | 150 kg je ha | [Nachrichtenblatt der Denkmalpflege](https://journals.ub.uni-heidelberg.de/index.php/nbdpfbw/article/view/11659/5512): etwa 1,5 dt | Auszug |
| Ernte je Saatkorn | 3, 4 und 5 | [Mittelalter-Lexikon, Ernteertrag](https://www.mittelalter-lexikon.de/wiki/Ernteertrag): in Mitteleuropa später 4,0 | Auszug |
| Hafer je Pferd und Jahr | 400 kg | eigene Annahme | – |
| Zehnt | ein Zehntel der Ernte | eigene Annahme zur Höhe | – |

## Probe von Hand: Dorf Düssel

Gerechnet am 31.12.2026 mit den Streifen aus `data/furlongs/duessel.json`, vierfacher
Ernte und den Werten oben. Saat, Zehnt und Hafer für die Pferde sind abgezogen. Neun
Haushalte, die drei Höfe vom Rang Bauer halten je ein Pferd
([ADR 0044](../adrs/0044-neun-haushalte.md)).

| Hof | Acker | Ertrag | Bedarf | gedeckt |
| --- | --- | --- | --- | --- |
| Hof zu Düssel | 30,9 ha | 8,0 t | 6,2 t | 131 % |
| Großer Hof an der Westgasse | 14,2 ha | 3,7 t | 3,1 t | 119 % |
| Zwei Bauern und der Pfarrer, je | 7,0 bis 7,5 ha | 1,8 bis 1,9 t | 1,9 t | 96 bis 102 % |
| Vier Kötter, je | 1,9 bis 2,1 ha | 0,5 t | 1,5 t | 33 bis 37 % |
| Zusammen | 74,5 ha | 19,4 t | 21,0 t | 93 % |

- **Der Hof überlebt mit eigenen Feldern und hat 1,9 t übrig.** Für eine Pacht von rund
  5 t an St. Gereon braucht er trotzdem Korn von anderen.
- **Das kommt von abhängigen Höfen.** Dass es sie gab, ist belegt, wo sie lagen und wie
  viel sie gaben, nicht. Angenommen sind fünf Bauern und zwei große Bauern in Ober- und
  Unterdüssel mit 90 ha. Sie haben 6,0 t übrig und geben 4,2 t, wenn die Bauern wie in Düssel je ein Pferd halten.
- **Den Köttern fehlen 4,0 t.** Der Hof hat nach der Pacht noch 0,9 t für Lohn, der große
  Bauer 0,6 t. Rund 2,5 t müssen aus Handwerk oder Arbeit außerhalb kommen.

Die Beziehungen stehen in `data/deliveries`:

| Datei | Von | An | Menge |
| --- | --- | --- | --- |
| `hofesverband-duessel.md` | Ober- und Unterdüssel | Hof zu Düssel | 4,2 t |
| `pacht-hof-duessel.md` | Hof zu Düssel | Stift St. Gereon | 7,7 t |
| `dienstlehen-duessel.md` | zwei Höfe des Grafen von Berg | Herren von Düssel | 3,5 t |

- Hierher gehört nur, was keine Quelle mit einer Menge nennt. Alles andere steht als
  `dues` bei seinem Ort.
- `pnpm check:data` lehnt eine Lieferung ab, wenn die Höfe dahinter sie nicht übrig
  haben. Ein Test prüft dasselbe für den Hof zu Düssel mit seinen Streifen.

## Probe von Hand: Voller Acker

Seit dem 1.1.2027 zählt für jeden Hof der Acker nach seinem Rang: 10, 20 und 45 ha
([ADR 0044](../adrs/0044-neun-haushalte.md), Nachtrag). Die Tabelle oben zeigt nur den gezeichneten Teil.

| Was nach Abgaben, Gewerken und Lohn übrig ist | schlechte Ernte | mittlere | gute |
| --- | --- | --- | --- |
| Düssel, alle Haushalte | −10,1 t | +0,1 t | +10,3 t |
| Schöller, alle Haushalte | −6,1 t | +1,0 t | +8,1 t |

- **Ein Zehntel verdirbt im Speicher.** Der Anteil steht in der [Kalorienbilanz](../kalorien-bilanz.md). Gezählt wird
  er für das, was ein Haushalt selbst isst und verfüttert. Was er nach der Ernte weitergibt, lagert er nicht.
- **Die Pacht des Hofs zu Düssel** folgt dem vollen Acker: 170 kg je Hektar, bei 45 ha 7,7 t.
- **Im mittleren Jahr reicht das Korn gerade so.** Die Kötter kommen mit Gewerk und Lohn auf 100 %, die meisten
  Bauern auf 115 %, der Hof zu Düssel auf 118 %, der große Hof an der Westgasse auf 142 %. Die Prozente zählen vor
  dem Lohn, den sie an die Kötter zahlen.
- **Was noch nicht aufgeht,** steht in `data/estimates/open-grain.json`: Den Herren von Düssel fehlen 0,35 t, dem Hof
  östlich der Düssel 0,11 t, und drei Kötter müssten 2 bis 25 Tage mehr arbeiten, als sie haben. Das bleibt sichtbar.
- **Im schlechten Jahr** fehlt überall Korn. Große Höfe stellen dann niemanden ein, und die Kötter kommen nur auf
  14 bis 52 %.
- **Der größere Acker braucht fremde Hände.** Gerechnet sind rund 20 Tage je Hektar. Was ein großer Hof selbst
  nicht schafft, machen die Kötter, und die brauchen den Lohn.
- **Wo der nicht gezeichnete Acker lag, ist offen.** In Düssel sind es rund 28 ha, in Schöller rund 19 ha.

## Probe von Hand: Rützkausen

Das erste Dorf ohne Szene ([ADR 0051](../adrs/0051-doerfer-in-stufen.md)). Acht Haushalte, 48 Menschen, 74 ha Acker.

| Ernte | schlecht | mittel | gut |
| --- | --- | --- | --- |
| Korn übrig | −5,8 t | +0,9 t | +7,5 t |

- **Im mittleren Jahr werden alle satt.** Die Bauern kommen auf 117 %, der große Bauer auf 145 %, die Kötter mit Lohn
  auf 100 %. Die Prozente zählen vor dem Lohn, den die Höfe zahlen.
- **Die Kötter leben fast nur vom Tagelohn.** Jeder braucht rund 250 Tage, das sind alle, die er hat.
- **Der Zins ist zum ersten Mal echt,** je Hof aus der Liste von Werden um 1150, zusammen 158,5 Pfennige. Zwei Höfen
  fehlen dafür 5,5 und 2,5 Pfennige, weniger als ein Schwein wert ist.
- **Nach außen gehen** 3,0 t Zehnt an einen unbekannten Herrn, 0,8 t Mahllohn und 0,3 t an einen Schmied. Wer das ist,
  klärt Stufe 3.

## Probe von Hand: Wülfrath und Sonnborn

| Korn übrig | schlecht | mittel | gut |
| --- | --- | --- | --- |
| Wülfrath, 12 Haushalte, 72 Menschen | −9,2 t | −0,3 t | +8,5 t |
| Sonnborn, 10 Haushalte, 69 Menschen | −4,3 t | +5,8 t | +15,8 t |

- **In Wülfrath fehlt den vier Köttern noch etwas.** Sie kommen auf 94 bis 96 %. 1,1 t Mahllohn gehen aus dem Dorf, und
  für 67 Tage gibt es keinen Arbeitgeber. Beides hängt an den Nachbarn und gehört in Stufe 3.
- **In Sonnborn werden alle satt,** weil der Fronhof viel Lohn zahlt.
- **Der Fronhof hätte 4,8 t übrig.** Der Zehnt aus dem Umland ist groß, sein Drittel sind rund 3 t. Was über ein
  Viertel seines Bedarfs hinausgeht, bekommt seit dem 2.1.2027 das Stift.
- **Im Geld fehlen dem Fronhof 24 Pfennige,** die zwei Schilling für die Äbtissin. Korn, das er verkauft, zählt noch nicht.
- **Der Schmied in Sonnborn** müsste 54 Tage mehr arbeiten, als er hat, der in Wülfrath 38. Ihr Gewerk nimmt 120 Tage,
  bringt bei so wenigen Pferden aber kaum Korn.

### Was die Quelle zum Fronhof hergibt

Harleß druckt auf S. 126 und 127 eine Liste um 1225, die er auf Sonnborn bezieht. Gelesen ist nur der erkannte Text,
und der maschinell. Die Beträge sind am Scan zu prüfen.

- **Fünfzehn Zahler, zusammen rund 355 Pfennige,** etwa zweieinhalb Mark. Die Beinamen weisen ins Umland: Krutscheid,
  Lüntenbeck, Gruiten, Cronenberg, Unterbach und wohl Schöller.
- **Drei Vormittage pflügen** fünf Hufen, **sechs Tage mähen** fünf Leute mit zwei weiteren.
- **Malz** liefert der Hof, dazu jeder der fünf. Es ist nicht gerechnet, weil das Maß Sester hier offen ist.

## Probe von Hand: Nachbarschaft

Seit dem 2.1.2027 rechnet das Modell die fünf Dörfer zusammen ([ADR 0052](../adrs/0052-nachbarschaft.md)). Die
Tabellen oben gelten für jedes Dorf allein. Vorläufig, denn die meisten Höfe dazwischen fehlen noch.

| Von | Nach | Wofür | Menge im mittleren Jahr | Weg |
| --- | --- | --- | --- | --- |
| Wülfrath | Düssel | Mühle | 1,1 t | 50 Minuten |
| Rützkausen | Düssel | Mühle | 0,8 t | 100 Minuten |
| Schöller | Düssel | Mühle und Schmied | 1,1 t | 50 Minuten |
| Rützkausen | Wülfrath | Schmied | 0,3 t | 55 Minuten |
| Wülfrath | Düssel | Tagelohn | 13 Tage | 50 Minuten |

- **Im mittleren Jahr findet jeder Kötter Arbeit.** In Wülfrath fehlten vorher 67 Tage.
- **Düssel gewinnt am meisten:** 3,0 t übrig statt 0,1 t. Der Mahllohn kommt aus drei Dörfern, die Hälfte geht an den
  Hof zu Düssel. Der Müller arbeitet dafür 271 Tage im Jahr.
- **Sonnborn liegt für sich,** der nächste Nachbar ist Düssel, gut eine Stunde entfernt. Es hat Mühle und Schmied selbst.
- **Im schlechten Jahr hilft kein Nachbar,** weil dann niemand Korn für Lohn übrig hat.

## Probe von Hand: Das Urblatt mit vierzehn Orten

Dazu kommen die neun übrigen benannten Siedlungen, zusammen sind es 83 von geschätzt 430 Haushalten. Die Tabelle
darüber galt für fünf Orte.

| Ort | Korn übrig im mittleren Jahr |
| --- | --- |
| Düssel | 5,0 t |
| Sonnborn | 2,7 t |
| Hetterscheidt | 2,5 t |
| Schöller | 1,0 t |
| Katernberg | 0,7 t |
| Rützkausen | 0,6 t |
| Neviges, Wülfrath, Flandersbach, Schlingensiepen, Burg Hardenberg | 0 t |
| Allerbaum, Hänschesheide, Rehfuß | je −0,1 t |

- **Kein Haushalt deckt weniger als 90 % seines Bedarfs,** und nur in Wülfrath fehlt noch ein Tag Lohnarbeit.
- **Eine Mühle in Düssel reicht nicht.** Zehn Orte mahlen dort, dem Müller fehlen 163 Arbeitstage. Die nächste Mühle
  fehlt am ehesten im Norden: Neviges geht 110 Minuten, Flandersbach und Hetterscheidt erreichen keine in zwei Stunden.
- **Ein Hof für sich hält zwei Pferde,** und das reicht knapp nicht. Mit einem Nachbarn am Pflug ginge es auf.
- **Niemand sammelt große Überschüsse an.** Die Fronhöfe in Sonnborn und Hetterscheidt behalten ein Viertel ihres
  Jahresbedarfs als Vorrat, je rund 3,3 t gehen an den Grundherrn. Für Hetterscheidt sind um 1150 große
  Kornlieferungen an die Abtei belegt. Das Viertel ist angenommen. Nur der Müller in Düssel hat noch zu viel, weil er
  für zehn Orte mahlt.

**Nachtrag vom 2.1.2027:** Mit der zweiten Mühle in Neviges ([ADR 0052](../adrs/0052-nachbarschaft.md)) und fünf statt
sechs Menschen je Kötterfamilie ([ADR 0039](../adrs/0039-bewohner.md)) bleiben in Düssel 4,2 t, in Sonnborn 2,9, in
Neviges 2,8, in Hetterscheidt 2,7, in Schöller 1,6, in Rützkausen 1,5 und in Wülfrath 1,2 t. Die vier Kötter in Düssel
brauchen noch rund 375 Tage Lohnarbeit statt 600.

**Ist das übrige Korn zu viel?** Mit den Helfern (ADR 0052) bleiben in Düssel 3,8 t und auf allen 14 Orten zusammen
17,8 t. Das klingt nach viel, ist aber der Vorrat für ein schlechtes Jahr:

- Die Höfe der Grundherren und die großen Bauern behalten höchstens gut ein Viertel ihres Jahresbedarfs, ein Bauer
  höchstens ein Sechstel.
- Nach einer schlechten Ernte ist es weg. Dann fehlen dem Hof zu Düssel 1,7 t, einem großen Bauern 0,4 t.
- Ausreißer sind die beiden Müller in Düssel und Neviges. Sie behalten je 0,65 t, fast die Hälfte ihres Jahresbedarfs,
  und auch nach einer schlechten Ernte noch 0,5 t.

## Probe von Hand: Gewerke und Tagelohn

Seit dem 1.1.2027 stehen die Löhne der Gewerke in `data/crafts`. Gerechnet wird in Korn.

| Gewerk | Lohn | bringt in Düssel | eigene Tage |
| --- | --- | --- | --- |
| Müller | ein Sechzehntel des Korns für die Menschen, die Hälfte davon geht an den Hof zu Düssel | 0,5 t | 80 |
| Schmied | 30 kg Korn je Pferd | 0,5 t | 120 |
| Hirte | 10 kg je Rind, 4 kg je Schwein, 1,5 kg je Schaf | 0,6 t | 120 |
| Kalkbrenner | 0,2 t von einem Bauherrn außerhalb | 0,2 t | 40 |

Belegt ist, dass es solche Löhne gab, meist für spätere Zeit. Mengen und Tage sind angenommen.

- **Ein Tag Lohn sind 5 kg Korn, angenommen.** Zum Vergleich: Für England 1299 ist gerechnet, dass
  eine Familie von fünf mit drei Acres, rund 1,2 ha, 130 Tage im Lohn arbeiten musste
  ([Horrell, Humphries und Weisdorf 2022](https://eprints.lse.ac.uk/110503/3/Horrell_beyond_the_male_breadwinner_published.pdf), Auszug).
  Mit unseren Werten wären es dort rund 190 Tage, unser Lohn ist also eher zu niedrig.
- **Die offene Forderung:** Die vier Kötter in Düssel brauchen rund 600 Tage Lohnarbeit. Im mittleren Jahr gibt es
  sie im Dorf, im schlechten fehlt für rund 750 Tage ein Arbeitgeber.
- **Die Zahl steht je Dorf in `data/estimates/open-work.json`.** Kommt ein Hof oder ein Dorf dazu,
  das Arbeit gibt, ändert sie sich und ein Test wird rot, bis sie neu festgehalten ist.

## Probe von Hand: Vieh, Geld und Arbeitstage

Seit dem 1.1.2027 stehen sie in `data/means`, eine Datei je Art von Haushalt. Die Tabelle zeigt die Summen.

| Haushalt | Tiere, die dazukommen | Geld ein und aus | Arbeitstage, davon vergeben |
| --- | --- | --- | --- |
| Kötter | 0,4 Ferkel, 6 Küken | 8 und 8 Pfennige | 625, davon 409 |
| Bauer | 4,6 | 29 und 29 Pfennige | 875, davon 852 |
| Großer Bauer | 11,2 | 65 und 60 Pfennige | 1125, davon 1258 |
| Hof des Grundherrn | 37 | 170 und 170 Pfennige | 3125, davon 3170 |
| Pfarrhof | 4,6 | 84 und 84 Pfennige | 875, davon 910 |
| Ritter | keine | siehe unten | 750, davon 714 |

- **Alles hier ist angenommen.** Gestützt sind nur zwei Preise und die Höhe des Zinses, beide um 1150 und
  aus den Listen von Werden: ein Schaf für acht, ein Schwein für sechs Pfennige.
  Der Preis für Käse ist aus England übertragen, [siehe unten](#weniger-schweine-mehr-käse).
- **Mehr Tage als Hände** haben großer Bauer, Pfarrhof und der Hof des Grundherrn. Den Rest machen Tagelöhner.
- **Geprüft wird, dass es aufgeht:** Kein Haushalt gibt mehr Tiere, Geld oder Tage weg, als er hat.
- **Wer den Zins bekam, ist offen.** Für das Dorf Düssel ist kein Grundherr belegt.
- **Die Tage der Gewerke und der Lohnarbeit kommen dazu.** Sie stehen in `data/crafts` oder werden gerechnet.

## Probe: Fleisch, Wolle, Heu und Holz

Gerechnet am 2.1.2027 für 84 Haushalte mit 522 Menschen in vierzehn Orten. Die Annahmen stehen in `data/animals.json` und
`data/activities.json`, das Ergebnis in `data/estimates/stores.json`.

| Gut | Ergebnis | Urteil |
| --- | --- | --- |
| Fleisch | 8,1 t, rund 16 kg je Mensch im Jahr | reicht |
| Käse und Butter | 6,0 und 0,8 t, davon 2,3 t Käse verkauft | eher zu hoch, die Husbandry nennt Sollwerte |
| Wolle | 417 kg geschoren, 377 kg gebraucht | geht auf, wenn die Hälfte der Kleidung aus Leinen ist |
| Flachs | 377 kg von 1,3 ha, rund 150 m² je Haushalt | passt in den Garten |
| Heu | 417 t von 278 ha Wiese, 3,3 ha je Haushalt | knapp: Auf dem Blatt sind 15 % Wiese angenommen, das sind 3,5 ha je Haushalt |
| Holz | 575 t von 288 ha Niederwald, 3,4 ha je Haushalt | geht: 20 % Wald sind 4,6 ha je Haushalt, drei Viertel davon wären Niederwald |

- **Zwei Fehler sind behoben.** Der große Bauer verkaufte neun Tiere und bekam Geld für sechs. Der Fronhof verkaufte 28 und
  bekam Geld für 18. Jetzt geht jede Tierart für sich auf, und der Erlös muss zum Preis passen.
- **Was der Fronhof nicht isst und nicht verkauft,** geht an seinen Herrn: 13 Schafe und vier Schweine im Jahr. Angenommen.
- **Dem großen Bauern bleiben fünf Pfennige im Jahr.** Wofür er sie ausgab, ist offen.
- **Flachs ist für unsere Höfe um 1303 nicht belegt, sondern angenommen.** Davor und danach ist er in der weiteren Gegend
  genannt, siehe unten. Der Anteil von Leinen, der Ertrag und die Arbeit sind ebenfalls angenommen. Nur aus Wolle hätten die
  Schafe 55 % der Kleidung gedeckt.
- **Wolle ist ungleich verteilt:** Kötter haben keine Schafe, den Bauern fehlt knapp ein Kilo im Jahr, die Fronhöfe haben
  übrig. Wer wem Wolle gab, ist offen.
- **Für den Flachs fehlen den Köttern Tage,** in Düssel bis zu 27 im Jahr, in Neviges bis zu 39. Davor ging es dort fast auf.
- **Für die Mast** reicht der Wald neben dem Niederwald nicht, wenn jedes Schwein einen Hektar braucht. Auch das ist offen.
- **Nicht gerechnet:** Holz zum Bauen, für Zäune und Kalk, dazu das Holz, das Rützkausen und Kalkhoven der Abtei schulden.

### Was spricht für Flachs?

| Wann | Wo | Was | Gelesen |
| --- | --- | --- | --- |
| 1149 | Köln | Zunft der Weber von Bettzeug und Schleiern, also von Leinen | Hansisches Lexikon, Auszug |
| um 1150 | Kalkhoven und Einern | „stipulas lini“ an die Abtei Werden. Dass es 40 Bündel sind, ist gedeutet | Lacomblet, noch nicht in solarsteinn geprüft |
| 1387 | Rheindahlen und Bracht | Marktordnung mit Abgaben auf Flachs, Garn und Leinentuch | Krüger, Auszug |
| 1387 | Dülken | Ein Pfennig Abgabe je Bund Flachs | Krüger, Auszug |

- **Zwischen 1250 und 1350 ist in der Gegend nichts gefunden.** Die beiden jüngeren Belege liegen links des Rheins.
- **Nach den [Regeln für Belege](#welcher-beleg-zählt)** stützt der ältere die Annahme, der jüngere ist nur ein Hinweis.
- **Noch nachzusehen:** der ganze Aufsatz von Krüger, die Werdener Urbare bei Kötzschke und eine Latrine von etwa 1300 in einem
  Kloster in Nordrhein-Westfalen (Kalis, Meurers-Balke und Zerl 2019). Ob dort Lein gefunden wurde, ist offen.

## Probe: Haben die Höfe zu viel Vieh?

Gerechnet am 2.1.2027. Auslöser war eine Hochrechnung: Verkauften alle Höfe im großen Quadrat so viel wie diese vierzehn
Orte, kämen auf jeden Städter rund 60 kg Fleisch im Jahr.

**Der Bestand ist nicht zu groß.** Verglichen ist er mit Suffolk 1283 ([Slavin 2015](http://onala.free.fr/kowaleski2015.pdf),
maschinelle Zusammenfassung), in Großvieh je 100 Acres gesätes Land und mit Slavins Formel:

| | Großvieh je 100 Acres |
| --- | --- |
| Kötter im Modell | 19 |
| Bauer im Modell | 31 |
| Großer Bauer im Modell | 35 |
| Fronhof im Modell | 36 |
| Herrenhöfe in Suffolk | 48 |
| Bauern in Suffolk | 103 |

| Tiere je Haushalt | Pferde | Rinder | Schafe | Schweine |
| --- | --- | --- | --- | --- |
| Bauer im Modell | 1 | 3 | 5 | **4** |
| Besteuerte Haushalte in Suffolk, 1283 | 0,9 | 3,4 | 11,5 | **1,2** |
| Besteuerte Haushalte in sechs anderen Grafschaften, um 1290 bis 1330 | – | 1 bis 2 | etwa 5 | – |

**Falsch war, wie schnell die Schweine nachwachsen.** Ausgewachsen waren sie erst nach zwei bis drei Jahren
([Almanach](../../data/almanac/schweine.md)). Bei gleichbleibendem Bestand können also im Jahr nur etwa zwei von fünf
geschlachtet oder verkauft werden. Das Modell rechnete mit drei von vier:

| Schweine im Jahr | Bestand | vorher | jetzt |
| --- | --- | --- | --- |
| Kötter | 1 | 1 | 0,4 |
| Bauer, Pfarrer | 4 | 3 | 1,6 |
| Großer Bauer | 8 | 6 | 3,2 |
| Fronhof | 20 | 15 | 8 |

- **Damit kämen die Städter auf rund 34 kg.** Das passt besser zusammen.
- **Offen bleibt der Bestand:** Im Bergischen gab es mehr Wald für die Mast als in Suffolk, vier Schweine je Hof sind deshalb
  möglich, aber nicht belegt.

### Weniger Schweine, mehr Käse

Mit weniger Schweinen fehlt Geld, dem Bauern 8,4 Pfennige im Jahr für den Zins. Bastian hat am 2.1.2027 entschieden, dass
mehr Käse verkauft wird.

| Haushalt | fehlte | Käse dafür | von |
| --- | --- | --- | --- |
| Bauer | 8,4 Pfennige | 34 kg | 76 kg |
| Pfarrhof | 3,4 Pfennige | 14 kg | 76 kg |
| Fronhof | 42 Pfennige | 168 kg | 306 kg |
| Großer Bauer | nichts, sein Überschuss schrumpft | – | 127 kg |

- **Der Preis ist angenommen, ein Viertelpfennig je Kilogramm.** In England kosteten 80 Pfund Käse im späten 13. Jahrhundert
  40 Pence, ein Schwein 1338 zwischen 24 und 36 Pence ([Preisliste nach Dyer](https://medieval.ucdavis.edu/120D/Money.html)).
  Bei uns kostet ein Schwein sechs Pfennige, umgerechnet sind das 0,18 bis 0,28 Pfennige je Kilogramm Käse.
- **Über den Preis für Schafe gerechnet** wären es 0,5 bis 1,0 Pfennige. Dann müsste der Bauer nur 9 bis 16 kg verkaufen.
- **Am unteren Ende wird es eng:** Mit 0,18 Pfennigen wären es 46 kg. Gäbe eine Kuh nur halb so viel Käse wie in der
  Husbandry, bliebe einem Bauern schon bei unserem Preis fast nichts zum Essen.
- **Nicht getrennt** sind die neun Pfennige für „Butter, Käse, Eier“, die der Bauer schon vorher hatte. Darin steckt noch mehr
  Käse.
- **Der Kötter verkauft nichts,** ihm fehlt Fleisch: Er schlachtet nur noch etwa alle zweieinhalb Jahre ein Schwein.
- **Geprüft wird beides:** Kein Haus verkauft mehr Käse, als seine Kühe geben, und keins gibt mehr Schweine weg, als
  nachwachsen.
- **Noch zu suchen:** ein Preis für Käse aus dem Rheinland.

## Probe: Ist die Arbeit in den Spitzen zu schaffen?

Gerechnet am 2.1.2027, Ergebnis in `data/estimates/peaks.json`. Drei Wochen für das Heu, fünf für das Korn, sechs Tage
in der Woche. Was jeden Tag anfällt, geht weiter: Kochen, Waschen, Wasser, Kinder, Garten, Vieh und Dienste. Spinnen,
Weben, Holz und Dreschen warten. Die Brache wird vor oder nach dem Heu gepflügt.

| | Heuernte | Kornernte |
| --- | --- | --- |
| **Zehn Stunden am Tag** | reicht überall: in acht Orten fehlt niemand, in sechs helfen die Kötter | **in sieben von vierzehn Orten fehlen Hände:** Düssel, Schöller, Neviges und die vier Orte ohne Kötter |
| **Zwölf Stunden am Tag** | niemandem fehlt jemand | reicht überall: in acht Orten fehlt niemand, in sechs brauchen große Bauern 20 Tage Hilfe und Pfarrer fünf. Die Kötter haben genug frei |

- **Es geht, aber nur mit längeren Tagen.** Zwölf Stunden hat Bastian am 2.1.2027 angenommen, ebenso drei Wochen für das Heu
  und fünf für das Korn. Ende Juli ist es rund 15 Stunden hell.
- **Die Kornernte ist die Engstelle,** nicht das Heu.
- **Düssel ist am knappsten besetzt:** Die Kötter haben in fünf Wochen 133 Tage frei, 25 davon werden gebraucht.
- **Nicht gerechnet:** ein verregneter Sommer, Krankheit und Dienste, die der Herr gerade zur Ernte verlangt.

## Probe von Hand: Die Ritter und ihre Pferde

Seit dem 1.1.2027 wohnt eine Familie von Düssel auf dem Hof ([ADR 0039](../adrs/0039-bewohner.md)).
Sie hat drei Pferde: Streitross, Reitpferd und Packpferd. Zahl angenommen.

| Was | Bedarf im Jahr | Woher |
| --- | --- | --- |
| Korn für 6 Menschen, mit dem Pferdeknecht | 1,5 t | Dienstlehen |
| Hafer für das Streitross | 1,0 t | Dienstlehen |
| Hafer für Reitpferd und Packpferd | 0,8 t | Dienstlehen |
| Heu für 3 Pferde | rund 3,3 t, das sind 2,2 ha Wiese | Wiesen an der Düssel |
| Brennholz | 9 t, wie ein großer Bauer | Niederwald des Dorfs, jetzt 40 statt 36 ha |

- **Dienstlehen:** Ministerialen bekamen Güter und lebten von den Abgaben der Bauern darauf
  ([Wikipedia](https://de.wikipedia.org/wiki/Ministeriale)). Oft waren es etwa drei Hufen
  ([Mittelalter-Lexikon](https://www.mittelalter-lexikon.de/wiki/Ministerialen)). Im Modell sind das
  zwei große Höfe mit zusammen 40 ha. Sie haben 4,2 t übrig und geben 3,5 t.
- **Hafer:** In den Ställen des englischen Königs bekam ein Streitross im 14. Jahrhundert etwa 5,4 kg
  am Tag, ein Zugpferd rund 2,2 kg
  ([Baker 2020](https://medievalwarhorse.exeter.ac.uk/2020/12/28/feeding-englands-royal-horses-in-the-fourteenth-century/)).
  Gerechnet ist das halbe Jahr im Stall, im Sommer stehen sie auf der Weide. Für das Zugpferd kommen
  so die 400 kg heraus, mit denen wir ohnehin rechnen.
- **Heu:** 6 kg je Pferd und Tag für ein halbes Jahr, 1,5 t je Hektar. Beides angenommen. Im
  Ausschnitt um das Dorf liegen 129 ha Wiese, die Tiere des Dorfs brauchen davon grob 45 ha.
- **Burg Schöller** hat dieselben drei Pferde. Dort reicht der eigene Acker knapp, mit den Löhnen der
  Gewerke nicht mehr.
- **Offen:** Das Dienstlehen hat noch keinen Ort auf der Karte.

### Geld für Pferde und Rüstung

Korn allein kauft kein Streitross. Gerechnet ist in Mark Silber, rund 234 g
(`data/purses/von-duessel.md`, `pnpm check:data` lehnt ab, wer mehr ausgibt, als er bekommt).

| Posten | Preis | hält | im Jahr |
| --- | --- | --- | --- |
| Streitross | 12 Mark | 8 Jahre | 1,5 Mark |
| Reitpferd | 3 Mark | 10 Jahre | 0,3 Mark |
| Packpferd | 2 Mark | 10 Jahre | 0,2 Mark |
| Rüstung und Waffen | 10 Mark | 20 Jahre | 0,5 Mark |
| Sattelzeug und Reparaturen | 0,4 Mark | 1 Jahr | 0,4 Mark |
| Lohn für den Pferdeknecht | 0,3 Mark | 1 Jahr | 0,3 Mark |
| Kleidung, Wein, Salz und Feste | 1 Mark | 1 Jahr | 1,0 Mark |
| Reisen im Dienst | 0,4 Mark | 1 Jahr | 0,4 Mark |
| Zusammen | | | 4,6 Mark |

- **Einkommen: 5 Mark als Burglehen vom Grafen.** So viel musste nach dem Kölner Dienstrecht ein
  Lehen wert sein, damit der Dienstmann mit über die Alpen ziehen musste. 1362 bekamen zwei Brüder
  auf dem Sparrenberg 6 Mark im Jahr. Für die von Düssel ist nichts belegt.
- **Ein neues Streitross kostet 2,4 Jahreseinkommen.** Stirbt es zu früh, hat die Familie Schulden.
  Im Dienst verlorene Pferde ersetzte oft der Herr, nach Worringen sind solche Zahlungen belegt.
- **Belegt ist nur der Preis der Pferde,** und der nicht am Rhein. Alle anderen Posten sind angenommen.
- **Mark ist nicht gleich Mark:** Um 1300 war die gezahlte Mark in Pfennigen weniger wert als die Mark
  Silber. Das ist nicht gerechnet, die 5 Mark sind also eher zu hoch.
- **Burg Schöller** hat noch keine Rechnung in Geld.

## Fertig, wenn

- [ ] **Regel:** Kein Fehler ist offen.
- [ ] **Regel:** Jede Ausnahme nennt Ware und Grund.
- [ ] **Regel:** Jede Abgabe auf dem Blatt ist einer Ware zugeordnet. Unbekannte Waren sind ein Fehler.
- [ ] **Regel:** Zu jedem Dienst, der von 1250 bis 1350 belegt ist, sind Tiere, Gerät, Leute und Tage vorhanden.
- [ ] **Regel:** Jede Warnung zu einem älteren Beleg ist behoben oder im Protokoll begründet.
- [ ] **Regel:** Jedes Recht, das von 1250 bis 1350 belegt ist, ist in der Szene zu sehen oder steht mit Grund in den Ausnahmen.
- [ ] **Regel:** Jeder Abnehmer liegt in Reichweite oder ist begründet.
- [ ] **Regel:** Der Bericht nennt jede Annahme, auf der er beruht.
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor, mit dem Bericht

## Was noch fehlt

- Das Skript (#138). Bisher werden nur die Lieferungen in `data/deliveries` geprüft
- Ober- und Unterdüssel als Orte auf der Karte. Bisher stehen sie nur in der Lieferung, die älteste bekannte Nennung ist 1363
- Abgaben und Dienste stehen erst bei Hetterscheidt als Felder (`dues` und `services`, ADR 0018), bei allen anderen Orten nur im Text der Nennungen
- `rights` kennt bisher nur `stadt`, `oberhof` und `gericht`. Markt, Münze, Fähre, Offenhaus und Schutz für Juden stehen nur im Text
- Pflug, Wagen und Gerät müssen in der Szene als Dinge vorkommen, nicht nur als Dekoration
- Alte Maße wie Malter, Scheffel und Sester in Kilogramm, je Gegend verschieden
- Wie weit ein Bauer Korn oder Vieh zum Markt brachte
- Garten, Obst und Flachs in der Bilanz, und ein Beleg für die Höhe des Zinses
- Bessere Quellen für Ertrag und Verbrauch, möglichst aus dem Rheinland
