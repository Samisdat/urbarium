# ADR 0044: Neun Haushalte im Dorf Düssel, Bauern teilen sich ein Gespann

Datum: 2026-12-31 · Status: Akzeptiert

## Kontext

Die Szene hatte elf Haushalte im Dorf. Ihr Acker von rund 72 ha ernährte sie nicht:
Bauern und Pfarrer deckten 64 bis 72 % ihres Bedarfs an Korn, die Kötter 29 bis 37 %.
Im mittleren Jahr fehlten 7 bis 8 t ([Schritt 20](../steps/20-pruefung.md)).

- **Die Zahl elf war nie belegt.** In den Daten stehen 9 bis 13 Haushalte, geschätzt
  aus rund zwanzig Gebäuden auf der Uraufnahme von 1846.
- **Der Acker ist die festere Größe.** Bäche, Wald und Hang lassen im Modell bis gut
  1 km um das Dorf nicht mehr zu.
- **Zwei Pferde je Bauer** waren ein Startwert von uns. Sie fressen 0,8 t Hafer im
  Jahr, das Korn von rund 3 ha Acker.

## Entscheidung

Bastian hat den Umbau am 31.12.2026 freigegeben.

1. **Das Dorf hat neun Haushalte:** den Hof zu Düssel, einen großen Bauern, zwei
   Bauern, den Pfarrer und vier Kötter. Dazu kommt wie bisher der Einzelhof östlich
   der Düssel mit eigenem Land.
2. **Der Hof im Norden und der Hof im Süden fallen weg.** Beide lagen am Rand und waren
   frei erfunden. So bleiben Kern, Kirche und Gassen, wie sie sind.
3. **Ihr Land geht an alle anderen,** nach dem Anteil je Rang.
4. **Die beiden Bauern und der Pfarrer halten je ein Pferd** und pflügen gemeinsam.
   In der Szene steht das als `team`.

Freigegeben war „je zwei Bauern mit einem gemeinsamen Gespann“. Es sind aber drei
Höfe. Deshalb teilen sich alle drei die drei Pferde, und je zwei ziehen den Pflug. Ihre
21,6 ha schafft ein Pflug, er kommt im Modell auf etwa 23 ha
([Schritt 18](../steps/18-landnutzung.md)).

### Was sich dadurch ändert

| Hof | Gedeckt vorher | Gedeckt jetzt |
| --- | --- | --- |
| Hof zu Düssel | 106 % | 131 % |
| Großer Hof an der Westgasse | 98 % | 119 % |
| Bauern und Pfarrer | 64 bis 72 % | 96 bis 102 % |
| Kötter | 29 bis 37 % | 33 bis 37 % |

- **Das Dorf** erntet 19,4 t und braucht 21,0 t. Es fehlen 1,6 t statt 7 bis 8 t.
- **Mit Abgaben und Pacht** gehen 1,0 t mehr hinaus als herein, dann fehlen 2,6 t.
- **Die Lücke liegt nur noch bei den Köttern.** Ihnen fehlen zusammen 4,0 t. Der Hof und
  der große Bauer können davon rund 1,4 t als Lohn in Korn zahlen. Den Rest müssen sie
  mit Handwerk oder Arbeit außerhalb verdienen, etwa in Schmiede, Mühle und Kalkofen.

### Nachtrag vom 1.1.2027: Der Acker folgt dem Rang

Von Bastian angenommen. In einem normalen Jahr soll jeder im Dorf satt werden, wenn auch ungleich. Mit dem
gezeichneten Acker ging das nicht auf ([Kalorienbilanz](../kalorien-bilanz.md)).

- **Gerechnet wird mit 10, 20 und 45 ha** je Bauer, großem Bauern und Hof des Herrn, für Kötter mit 2 ha. Das sind
  die Werte aus [Schritt 18](../steps/18-landnutzung.md).
- **Was nicht gezeichnet ist, liegt weiter draußen** und steht so auf der Karteikarte. Es bekommt später einen Platz.
- **Die neun Haushalte bleiben.** Die Tabelle oben gilt nur noch für den gezeichneten Acker.
- **Der Hof östlich der Düssel** hat damit auch eine Bilanz.
- **Ein Zehntel des Korns verdirbt im Speicher,** und die Pacht des Hofs zu Düssel steigt mit dem Acker auf 7,7 t. Damit
  sind die Höfe nicht mehr zu reich. Was seitdem fehlt, steht in `data/estimates/open-grain.json` und wird nicht mit
  angepassten Werten verdeckt.

## Verworfen

- **Abgaben als Lösung:** Sie gehen an den Hof und helfen den Bauern nicht.
- **Eigenes Land des Hofs weiter weg:** für Düssel nicht belegt.
- **Bessere Ernte:** Fünffacher Ertrag würde fast reichen, wäre aber nur für dieses
  Dorf günstiger gerechnet als für den Rest des Blatts.

## Konsequenzen

- Die Zahl der Haushalte folgt hier aus dem Acker. Das ist eine Rechnung mit eigenen
  Annahmen und **kein Beleg**. In `data/places/duessel.md` bleibt 9 bis 13.
- Neun ist das untere Ende der Spanne. Ein Beleg für mehr Höfe oder mehr Acker geht vor.
- Dass sich Bauern in Düssel Gespanne teilten, bleibt angenommen. Belegt ist es nur
  anderswo, siehe unten.
- Bekommt ein Dorf eine Szene, wird zuerst der Acker gerechnet und danach die Zahl der
  Höfe gesetzt.

## Belege für geteilte Gespanne

| Beleg | Spricht | Quelle | Gelesen |
| --- | --- | --- | --- |
| In Ostwestfalen-Lippe stellte der Egetkötter beim Pflugdienst ein Pferd und spannte mit einem anderen zusammen. Der Dreispänner stellte mit zwei anderen ein volles Gespann | dafür, aber ohne Jahr, wohl jünger, und für Dienste beim Herrn | [NHV Ahnenforschung](http://nhv-ahnenforschung.de/Quellen/status2.htm) | Auszug |
| England: Wer kein eigenes Gespann hatte, durfte sich zum Pflugdienst mit bis zu sieben anderen zusammentun | dafür | [Technology, labour and productivity](https://www.researchgate.net/publication/322733065_Technology_labour_and_productivity_potential_in_peasant_agriculture_England_c1000_to_1348) | Auszug |
| Cuxham in England, 1288/89: kaum gemeinsames Pflügen erkennbar | dagegen | [Langdon 1982](https://www.bahs.org.uk/AGHR/ARTICLES/30n1a3.pdf) | Auszug |

Zu dritt mit je einem Pferd kommt also vor. Wie üblich das im Alltag war, ist offen.
