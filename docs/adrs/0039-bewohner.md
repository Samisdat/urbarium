# ADR 0039: Jeder Bewohner hat einen Namen und ein Leben

Datum: 2026-12-28 · Status: Akzeptiert

Teilweise abgelöst durch [ADR 0055](0055-fiktion-ohne-vorbehalt.md): Die Herkunft steht nicht mehr an der Oberfläche,
sondern hinter einem Symbol.

## Kontext

Um 1300 lebten im großen Quadrat geschätzt mehrere hunderttausend Menschen. Beim
Namen kennen wir wohl nur wenige Prozent, meist Kölner, Adlige und Geistliche.
Bauern, Gesinde, Frauen und Kinder fehlen fast ganz. Von den 46 Personen in
`data/people` sind 4 Frauen.

Urbarium soll sich zur historischen Karte verhalten wie ein historischer Roman zu
einer Abhandlung. Deshalb soll jeder Bewohner einen Namen und eine Biografie
haben, auch wenn keine Quelle ihn nennt. Bisher erfindet das Projekt keine
Personen.

## Entscheidung

### Bewohner werden berechnet

- **Niemand schreibt Biografien einzeln.** Aus den Häusern und der geschätzten
  Einwohnerzahl entstehen Haushalte, daraus Menschen mit Alter, Ehe, Kindern,
  Todesfällen, Arbeit und Abgaben.
- **Einmal würfeln, dann festhalten** (ADR 0038). Name, Alter, Familie, Arbeit und
  Ereignisse stehen danach im Repo, getrennt von `data/people`. Hadwig heißt beim
  nächsten Besuch noch Hadwig, auch wenn sich die Regeln ändern.
- **Jeder Haushalt würfelt für sich**, mit Zufall aus seiner ID. Ein neuer Hof
  ändert die Bewohner der anderen Höfe nicht.
- **Haushalte sind verbunden**, etwa durch Heirat und Patenschaft. Kommt ein Hof
  dazu oder fällt einer weg, dürfen sich nur diese Verbindungen ändern.
- **Der Text entsteht aus diesen Daten**, erst beim Öffnen. Die Formulierung darf sich
  mit einer besseren Vorlage ändern, das Leben dahinter nicht.
- **Geprüft werden Regeln und eine Stichprobe**, nicht jede Biografie.
- **Namen** folgen den Häufigkeiten in Quellen der Gegend. Mehrere Heinriche in
  einem Dorf sind richtig. Der erste Vorrat kommt aus den Gerresheimer Listen
  (#122).

### Jede Angabe sagt, woher sie kommt

| Angabe | Beispiel | Art |
| --- | --- | --- |
| Steht in der Quelle | Adolf von dem Bongart ist 1304 Zeuge für Altenberg | belegt |
| Muss es gegeben haben | seine Mutter, Name unbekannt | erschlossen |
| Könnte so gewesen sein | sie hieß Hadwig | erfunden |

- **„Erfunden“ ist eine neue Art** neben den sechs anderen aus ADR 0022. Für Nutzer bleibt
  es bei „Belegt“ und „Rekonstruiert“.
- **Die Kennzeichnung steht an der Angabe**, nicht nur an der Person: „Hadwig, Name
  erfunden“.
- **Wer ganz erfunden ist, ist überall sofort erkennbar:** im Overlay, in der
  Suche und bei geteilten Links. „Nur Belegtes zeigen“ blendet ihn aus.

### Belegte Personen dürfen ergänzt werden

- **Erlaubt:** Eltern, Ehepartner, Geschwister und Kinder, ungefähres Alter und
  Alltag, der zum Stand passt.
- **Nicht erlaubt:** Taten, Ämter, Besitz und Charakter. Das liest sich schnell wie
  Geschichte.
- **Nicht erlaubt:** Verwandtschaft zwischen zwei Belegten, die keine Quelle nennt.
- **Quellen gehen vor.** Starb jemand laut Quelle ohne Erben, bekommt er keine Kinder.
- **Ergänzungen liegen getrennt** von `data/people`. Findet sich der echte Name,
  ersetzt er den erfundenen, und die übrige Familie bleibt.

### Erfundene Familie auf einem belegten Sitz (Nachtrag vom 1.1.2027)

Auf Burg Schöller wohnt eine erfundene Ritterfamilie. So hat Bastian es entschieden. Die Herren von
Schöller sind 1265 und 1314 belegt, für 1303 ist kein Name gefunden. Dafür gelten diese Regeln:

- **Auf der Karte steht es dabei:** Die Familie ist belegt, diese Menschen sind es nicht.
- **Keine Verwandtschaft mit belegten Personen** und kein Rufname, den eine Quelle mit dem Ort verbindet.
- **Eigene Sätze.** Ritter bekommen nur Sätze mit `estate: ritter`, alle anderen nie.
- **Findet sich ein echter Name für 1303,** ersetzt er den erfundenen.

Auch in Düssel wohnt seit dem 1.1.2027 eine erfundene Ritterfamilie, nach Bastians Bedingung
„wenn die seit 1298 belegt sind". Den Nachtrag hat er am selben Tag angenommen. Es gelten dieselben
Regeln, dazu kommt:

- **Belegt ist die Familie, nicht der Wohnsitz von 1303.** Clemen (S. 236) und das Gutachten von
  1993 nennen sie für 1298, KuLaDig seit dem Ende des 13. Jahrhunderts (KLD-262070). Eine zweite
  Seite von KuLaDig (KLD-245866) lässt ihren Besitz erst im 14. Jahrhundert beginnen.
- **Sie hat ein eigenes Haus auf dem Hof.** Eberhard bleibt Meier, sein Haushalt bleibt, wie er ist.
  Das Haus ist angenommen, ohne Turm, denn eine Burg ist für 1303 nicht belegt.
- **Sie lebt von einem Dienstlehen des Grafen** und nicht vom Hof, auf dem sie wohnt (Teil der Art
  `rittersitz` mit `host`). Dienstleute bekamen solche Güter, für die von Düssel ist keins gefunden.
  Korn, Hafer, Heu und Holz stehen in [Schritt 20](../steps/20-pruefung.md).
- **Geld bekommt sie als Burglehen** vom Grafen, angenommen sind 5 Mark im Jahr für Pferde und Rüstung.
- **Ein Pferdeknecht gehört zum Haus.** Alle anderen Knechte und Mägde gehören zum Hof des Stifts.
- **Der Hof bleibt beim Stift.** Ob die Familie ihn 1303 vom Stift hatte, ist offen. Später heißt er
  Lehen des Stifts. Dann bekäme sie auch, was nach der Pacht übrig bleibt.

### Ein Amt für einen Erfundenen (Nachtrag vom 1.1.2027)

In Düssel hat Arnold vom Großen Hof 1303 das Amt des Honnen. Bastian hat das am 1.1.2027 entschieden.

- **Das Amt ist für das Bergische belegt, für Düssel nicht.** Beides steht auf der Karteikarte des Dorfs.
- **Der Inhaber ist erfunden** und wird auch so genannt. Ein belegter Mensch bekommt weiterhin kein Amt dazu.
- **Der Meier kann es nicht sein.** Er vertritt das Stift, der Honne die Bauern.

### Mehr Männer als Frauen (Nachtrag vom 2.1.2027)

In Düssel leben 42 Männer und Jungen und 33 Frauen und Mädchen. Bastian wollte das begründet haben und hat
diese Regeln am 2.1.2027 angenommen.

- **Auf zwei Knechte kommt eine Magd.** Rund um Basel waren 1497 zwei Drittel des Gesindes Männer
  (`hls-gesinde`). Der Überschuss in Düssel kommt zu zwei Dritteln daher, der Rest aus dem Pfarrhof und aus Zufall.
- **Ein Überschuss auf dem Land ist belegt, aber später und anderswo:** Im Umland von Zürich kamen 1467 auf 100 Männer
  82 Frauen, in der Stadt 127 (`hls-haushalt`). In Düssel sind es 79.
- **Die Ursache ist umstritten** (`kowaleski-2014`). Am besten gestützt ist der Weg junger Frauen in die Stadt. Dazu
  kommt, dass arme Frauen in Steuerlisten fehlen. Der echte Überschuss war vielleicht kleiner.
- **Jede zweite Tochter, die auszieht, geht in eine Stadt,** von den Söhnen jeder vierte. In Warboys in England gingen im
  frühen 15. Jahrhundert fast die Hälfte der abgewanderten Frauen in Städte (`servile-migration-england`). Der
  Wert für Söhne ist angenommen. In Düssel und Schöller ist noch keine Tochter alt genug und ausgezogen.
- **Gesinde ist meist jung:** drei von vier sind 15 bis 26, die anderen bis 44. Ledige bis Anfang zwanzig sind für
  England belegt (`historytoday-girls`), lebenslanger Dienst kommt auch vor (`hls-gesinde`). Die Anteile sind angenommen.
- **Neu gewürfelt ist nur fremdes Gesinde über 26.** Namen und Herkunft blieben, Alter und Geschichten sind neu. Familien,
  Kinder und Geistliche sind unverändert, bis auf eine Patin und eine Erzählung, die zum Alter nicht mehr passten.

### Kleinere Familien bei den Köttern (Nachtrag vom 2.1.2027)

Bastian hat am 2.1.2027 entschieden, dass eine Kötterfamilie fünf Menschen hat statt sechs.

- **Der Grund ist die Arbeitszeit.** Mit sechs Menschen brauchten sie bis zu 250 Tage Lohnarbeit, und für Kleidung blieb
  weniger als die Hälfte des Nötigsten ([Rechnung](../arbeitszeit.md)). Belegt ist die kleinere Familie nicht.
- **Sechs erfundene Jungen sind gestrichen,** je einer pro Kotten: Adolf (1), Wilhelm (4), Pilgrim (7) und Dietrich (10) in
  Düssel, Adolf (8) und Rutger (1) in Schöller. Sie gelten nicht als gestorben, es gab sie nie.
- **Auf keinen verwies jemand** als Pate, Geschwister oder in einer Erzählung. Das Alter ist verteilt, damit nicht alle
  Kleinkinder fehlen. Jungen sind es, weil es in Düssel mehr Männer als Frauen gab.
- **Seitdem** leben in Düssel 71 Menschen, 38 Männer und Jungen und 33 Frauen und Mädchen. Auf 100 Männer kommen 87
  Frauen statt 79. In Schöller leben 43. Die Zahlen im Abschnitt davor sind der Stand vorher.

### Alltag: Freude und Not

Das Bild vom dunklen Mittelalter bringt jeder schon mit. Die Biografien sollen
dagegen arbeiten, ohne Krankheit, Hunger und Unfreiheit zu verschweigen.

1. **Kein Leben besteht nur aus Leid.** Jeder hat mindestens etwas Schönes, und keine
   Biografie beginnt mit dem Leid. Was es ist, wird gewürfelt (ADR 0048).
2. **Nicht jeder besitzt ein Lieblingsding, und nicht jeder spricht von der Kirchweih.**
   Beides sind zwei von hundert Themen. Was jemand besitzt, passt zum Stand.
3. **Jedes Kirchspiel hat einen Festkalender.** Alle seine Leute feiern dieselbe
   Kirchweih. Die Juden in Köln haben ihre eigenen Feste.
4. **Gefühle dürfen erfunden sein, Gegenstände und Bräuche brauchen einen Beleg.**
   Fehlt er, gelten sie als Annahme und sind so gekennzeichnet. Belegte Personen
   bekommen Feste und Dinge, aber keine erfundenen Gefühle.
5. **Not ist so häufig, wie die Quellen sagen,** nicht häufiger, weil es
   mittelalterlicher klingt, und nicht seltener, weil es freundlicher ist.

Ob eine Biografie etwas Schönes enthält und die Regeln einhält, prüft ein Test. Ob sie
lebendig klingt, entscheidet die Stichprobe.

| Was | Beleg | Wie gut passt er? |
| --- | --- | --- |
| Tanz um einen Widder, Maibaum in Aachen, Kirchweih in Anrath | Cäsarius von Heisterbach | aus dem Rheinland, aber vor 1250 |
| Eine Witwe in Duisburg braut Bier | Cäsarius von Heisterbach | aus der Gegend, aber vor 1250 |
| Haus für Hochzeiten der Juden in Köln | Urkunde von 1300 | passt |
| Bauern sollen nur billiges graues Tuch tragen | Bayerischer Landfriede 1244 | andere Gegend. Das Verbot spricht dafür, dass manche mehr trugen |
| Kleidung und Schmuck, die Frauen vererben | Sachsenspiegel | anderes Rechtsgebiet, vor 1250 |
| Kegeln | Kegel und drei Holzkugeln vom Altenberg bei Müsen | 13. Jahrhundert, etwas östlich vom großen Quadrat, aber eine Bergbausiedlung |
| Würfel und Spielsteine | Funde in der ganzen Siedlung auf dem Altenberg | wie oben. Die Ausgräber denken an wohlhabendere Leute |
| Halbhoher Schnürschuh aus Kalbleder | Grube Bliesenbach bei Engelskirchen | aus dem großen Quadrat, wohl 13. Jahrhundert |
| Teure Hochzeitsessen mit vielen Gästen | Zürich schränkt sie 1304 ein | Zeit passt, aber eine Stadt in anderer Gegend |
| Messer mit Griffschalen aus Geweih | Fund aus Soest | nahe, aber 14. oder 15. Jahrhundert |
| Tonfiguren, kleine Gefäße und Murmeln für Kinder | Stadtarchäologie Münster, ab dem 12. Jahrhundert | Zeit passt, aber eine Stadt |
| Schuljungen essen sich in den Bäumen eines Kölner Dechanten an Kirschen satt | Cäsarius von Heisterbach | aus Köln, aber vor 1250 |
| Tonpuppen für Kinder | Funde aus Konstanz | andere Gegend, nur im Auszug gelesen |
| Maultrommel | Fund aus Soest | nahe, aber 14. oder 15. Jahrhundert |

Was vor 1250 belegt ist, gilt um 1300 als Annahme, solange nichts dagegen spricht.

### Grenzen für Erfundene

- **Die Biografie endet im Jahr der Karte.** Von der Hungersnot ab 1315 weiß niemand.
  Belegte behalten auch ihre späteren Nennungen.
- **Niemand bekommt eine Verbindung aus Rufname und Ort, die eine Quelle nennt.**
  Sonst sieht er aus wie ein Belegter.
- **Erfundene belegen nichts.** Sie machen keinen Ort wahrscheinlicher und zählen
  bei keiner Schätzung mit.

## Alternativen

- **Nur belegte Personen zeigen.** Dann bliebe die Mehrheit unsichtbar, und die
  Karte zeigte eine Welt aus Rittern.
- **Biografien von einem Sprachmodell schreiben lassen und einchecken.** Lebendiger,
  aber nicht zu prüfen und bei jeder Änderung am Ort veraltet.
- **Freude und Not frei würfeln.** Einfacher, aber dann bestehen manche Leben nur aus
  Unglück, und genau die bleiben im Gedächtnis.
- **Belegte gar nicht ergänzen.** Einfacher, aber sie stünden ohne Mütter,
  Ehefrauen und Kinder da.

## Konsequenzen

- ADR 0022 hat eine siebte Art, „erfunden“.
- ADR 0030 gilt weiter für `data/people`. Dort steht nur Belegtes und Erschlossenes.
- Schritt 16 erfindet weiter keine Personen. Bewohner brauchen die fertigen Höfe
  und kommen danach.
- Der Prototyp für Düssel (#123) hat entschieden: Die Bewohner sind
  [Schritt 21](../steps/21-bewohner.md).
- Die Regeln zum Alltag stehen seit dem Prototyp in ADR 0048.

## Stand des Prototyps

Seit dem 31.12.2026 haben alle 69 Menschen in der Szene von Düssel Namen und Biografie
(#123). Gewürfelt hat sie einmal das Skript `people.ts`, danach werden sie nur gelesen.

| Regel | Wert | Grundlage |
| --- | --- | --- |
| Haushalt | 6 Menschen, Kötter 5, auf dem Hof zu Düssel 15 | Startwert aus Schritt 18, Annahme |
| Heirat | Männer mit 23 bis 29, Frauen mit 17 bis 23 | Annahme. Für die Zeit vor 1348 gelten verlässliche Zahlen als kaum möglich (Campop, Cambridge) |
| Geburten | alle 2 bis 4 Jahre, bis die Mutter 42 ist | Annahme |
| Tod vor dem 14. Geburtstag | 40 % | Annahme zwischen den genannten 29 bis 38 % aus Gräbern und den oft behaupteten 50 % |
| Kinder verlassen das Haus | bei Köttern mit 13, sonst mit 17 | Annahme |
| Frau aus dem Dorf selbst | 60 %, sonst aus Wülfrath, Gruiten, Schöller oder Mettmann | Annahme |

- **Verbunden** sind die Häuser durch Geschwister, Paten und Kinder, die auf einem
  anderen Hof dienen.
- **Vier Kötter haben ein Handwerk:** Schmied, Müller, Kalkbrenner und Hirte. Es sind die
  Häuser, die am nächsten an der Werkstatt liegen, beim Kalkofen und Hirten frei gewählt.
- **Johann, Gerhard, Hermann und Ludwig heißt niemand,** weil Quellen Männer mit diesen
  Namen schon mit Düssel verbinden. Johann war um 1300 häufig und fehlt deshalb.
- **Belegte Personen** haben noch keine erfundenen Verwandten. Für Düssel kennen wir um
  1303 niemanden mit Rufnamen, der hier wohnte.
- **Der Köhler** hat noch keinen Namen, er gehört zu keinem Haushalt.

## Offen

- Quellen für Haushaltsgröße, Heiratsalter und Kindersterblichkeit um 1300. Aus
  Gräbern sind für Kinder 29 bis 38 % genannt, die Zahl gilt als unsicher
- Belege für Hochzeiten von Bauern, Geschenke, Liebe, gute Messer und Spielzeug auf
  dem Land. Bisher gibt es sie nur aus Städten, aus anderer Zeit oder gar nicht, auf
  dem Hof ist also alles Annahme
- Peter Blickle, „Die Bauernhochzeit im Mittelalter“, nur gedruckt, noch nicht gelesen
- Der Grabungsbericht zum Gehöft bei Rheinbach (Bonner Jahrbücher), noch nicht
  gelesen. Dort könnten Kleinfunde von einem echten Hof stehen
- Ob Bauern das „cultrum latinum“ aus dem Landfrieden von 1244 zur Kirche tragen
  durften oder zu Hause lassen mussten
- Neidharts Lieder erzählen von Liebe, Tanz und einem geraubten Spiegel im Dorf. Sie
  sind Spott für den Hof und deshalb Anregung, kein Beleg
- Kirchweihtage und Patrone der einzelnen Kirchspiele
- Ob sich berechnete Texte lebendig genug lesen
- Wie stark sich Kurzformen wie Druda und Tilo von den Formen der Quellen abheben
- Bewohner von Städten und Klöstern, dafür reicht der Vorrat aus Gerresheim nicht
- Das jüdische Viertel in Köln. Dort sind viele Besitzer belegt, erfundene
  Nachbarn brauchen besondere Sorgfalt

## Quellen

- [Kaufmann 1888](https://lessing.ub.uni-duesseldorf.de/download/pdf/8097340.pdf),
  Auswahl aus Cäsarius von Heisterbach, in Auszügen gelesen. Die Kirschen stehen
  etwa auf S. 72
- [Zeiler, Garner und Golze 2018](https://www.altertumskommission.lwl.org/media/filer_public/02/26/0226dd47-884f-47aa-a573-42aa3790eed4/maw_1_2018.pdf),
  Der Altenberg bei Müsen, S. 14 und 25, in Auszügen
- [Weisgerber 1996](https://www.bergbaumuseum.de/fileadmin/forschung/zeitschriften/der-anschnitt/1996/1996-01/anschnitt-1-1996-gerd-weisgerber-mittelalterliche-bergbau-funde-aus-der-grube-bliesenbach-im-oberbergischen-kreis.pdf),
  Funde aus der Grube Bliesenbach, S. 9 bis 16, in Auszügen
- [Historisches Lexikon der Schweiz](https://hls-dhs-dss.ch/de/articles/027286),
  Artikel „Hochzeit“, zu Zürich 1304
- [Stadtarchäologie Soest](https://westfalen.museum-digital.de/object/26476), Messer
  mit Geweihgriffschalen
- [Stadt Münster](https://www.stadt-muenster.de/ms/ausgrabungen-stubengasse/topftrends_topftrends_spaet.html),
  Ausgrabung Stubengasse, zum Spielzeug
- [Bayerischer Landfriede 1244](https://www.uibk.ac.at/de/archaeologien/forschen/arbeitsgemeinschaften/abt/kleiderordnungen/bayr_landfriede/),
  Abschnitt über die Bauern
