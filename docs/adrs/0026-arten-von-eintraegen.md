# ADR 0026: Welche Arten von Einträgen es gibt

Datum: 2026-12-24 · Status: Akzeptiert

## Kontext

ADR 0018 kennt sieben Arten von Orten. Für eine Karte wie Google Maps reicht das
nicht, vor allem in Städten. Google selbst veröffentlicht eine
[Liste mit 478 Typen in 19 Kategorien](https://developers.google.com/maps/documentation/places/web-service/place-types),
erklärt die Typen aber nicht. Genau das soll hier anders sein.

Dieses ADR löst in ADR 0018 die Tabelle der Gruppen und die Abschnitte zu den
Arten ab. Die übrigen Regeln dort gelten weiter.

## Entscheidung

### Regeln

1. **Jeder Typ hat eine Definition in einem Satz.** Ohne Definition kein Typ.
2. **Ein Ort hat zu jeder Zeit genau eine Art** und beliebig viele Funktionen.
3. **In der Stadt eigener Ort, im Dorf Funktion.** Markt, Zoll, Münze, Herberge
   und Gericht sind ein eigener Eintrag, wenn ihre Stelle bekannt ist. Sonst sind
   sie eine Funktion des Orts, etwa „Dorf mit Markt“.
4. **Eine Art für Handwerk.** Es heißt `werkstatt` und trägt das Feld `craft`.
   Eine eigene Art bekommt nur, was man der Karte ansieht, etwa die Gerberei am
   Bach.
5. **Im Zweifel die allgemeinere Art.** `hof` statt `fronhof`, `werkstatt` ohne
   `craft`, wenn die Quelle nicht mehr sagt.
6. Eine Art kommt erst in den Code, wenn ein Eintrag sie braucht (wie ADR 0018).

### Siedlung

| Art | Bedeutung |
| --- | --- |
| `stadt` | Ort mit verliehenem Stadtrecht |
| `dorf` | ab 10 Höfen, oder kleiner mit Pfarrkirche |
| `weiler` | 3 bis 9 Höfe ohne Pfarrkirche |
| `hof` | ein oder zwei Höfe für sich |

Die Zahlen sind gesetzt und keine historische Regel. Ist die Zahl der Höfe
unbekannt, gilt die Art als vermutet.

### Herrschaft und Kirche

| Art | Bedeutung |
| --- | --- |
| `burg` | befestigter Wohnsitz eines Herrn |
| `ruine` | zerstörte oder verlassene Burg, deren Reste noch zu sehen sind |
| `stadthof` | größeres Anwesen eines Klosters oder Adligen in der Stadt |
| `pfarrkirche` | Kirche mit Taufe, Begräbnis und eigenem Sprengel |
| `kapelle` | Gotteshaus ohne Pfarrrechte |
| `kloster` | Gemeinschaft nach einer Ordensregel |
| `stift` | geistliche Gemeinschaft ohne volle Klosterregel |
| `beginenkonvent` | Haus für fromme Frauen ohne Klostergelübde |
| `synagoge` | Gebetshaus der jüdischen Gemeinde |
| `hospital` | Haus für Arme, Kranke und Pilger |
| `leprosenhaus` | Haus für Aussätzige außerhalb des Orts |
| `kirchhof` | Friedhof an der Pfarrkirche |
| `pfarrhaus` | Wohnhaus des Pfarrers |
| `domherrenhaus` | Wohnhaus eines Domherrn |

### Handwerk

| Art | Bedeutung |
| --- | --- |
| `werkstatt` | Ort eines Handwerks, das im Feld `craft` steht |
| `muehle` | Mahlwerk mit Wasser, Wind oder Tieren |
| `schmiede` | Werkstatt für Eisen |
| `gerberei` | macht Leder, braucht fließendes Wasser |
| `faerberei` | färbt Tuch oder Garn |
| `toepferei` | Werkstatt mit Brennofen für Geschirr |
| `brauhaus` | braut für andere, nicht nur für den Haushalt |
| `backhaus` | Ofen für mehrere Haushalte oder zum Verkauf |
| `badehaus` | öffentliches Bad gegen Geld |

### Handel

| Art | Bedeutung |
| --- | --- |
| `markt` | Platz mit regelmäßigem Verkauf, Feld `goods` für die Ware |
| `verkaufsbank` | fester Stand für eine Ware, etwa Fleisch oder Fisch |
| `verkaufshalle` | überdachter Verkaufsort für ein Gewerbe |
| `kramladen` | Laden für Kleinwaren und Gewürze |
| `apotheke` | verkauft Drogen, Gewürze und Arznei |
| `hafen` | Ufer, an dem Schiffe laden und löschen |
| `kran` | hebt schwere Waren aus dem Schiff |
| `kaufhaus` | Gebäude der Stadt oder eines Gewerbes zum Lagern und Verkaufen |
| `speicher` | privates Warenlager |
| `waage` | öffentliches Wiegen, oft gegen Gebühr |
| `muenze` | Ort, an dem Geld geprägt wird |
| `wechsler` | tauscht Geld |
| `geldverleiher` | verleiht gegen Zins oder Pfand |
| `rheinzoll` | Stelle, an der Schiffe anhalten und zahlen |
| `landzoll` | Abgabe an einer Straße, meist an Grenze, Brücke oder Furt |
| `herberge` | Schlafplatz für Reisende und Händler |
| `weinschenke` | schenkt Wein aus |
| `gildehaus` | Versammlungshaus von Kaufleuten oder Handwerkern |
| `geburhaus` | Haus der Nachbarschaft oder Pfarrgemeinde |

Marktzoll und Torzoll bleiben Funktionen von Markt und Tor. Rhein- und Landzoll
brauchen Zollherr und Zeitraum, denn sie wurden oft verlegt.

### Landwirtschaft

| Art | Form | Bedeutung |
| --- | --- | --- |
| `fronhof` | Punkt | Haupthof eines Grundherrn, an den andere abgeben |
| `bauernhof` | Punkt | Hof mit eigenem Ackerland, meist als Hufe gerechnet |
| `kotten` | Punkt | kleine Stelle mit wenig Land |
| `zehntscheune` | Punkt | Lager für die Abgabe an die Kirche |
| `schaeferei` | Punkt | Stall und Pferch für eine Herde |
| `flachsroeste` | Punkt | Wassergrube, in der Flachs einweicht |
| `viehtraenke` | Punkt | Teich oder Bachstelle für das Vieh |
| `hecke` | Linie | Zaun aus Büschen um Felder oder Dorf |
| `acker` | Fläche | Getreide im Wechsel mit Brache |
| `wiese` | Fläche | wird für Heu gemäht, meist am Bach |
| `weide` | Fläche | Vieh frisst dort, oft gemeinsam genutzt |
| `garten` | Fläche | Gemüse, Kräuter und Flachs am Haus |
| `obst` | Fläche | Wiese mit Obstbäumen |
| `weinberg` | Fläche | Rebland, auch innerhalb der Kölner Mauern |
| `hutewald` | Fläche | Wald, in dem Schweine Eicheln fressen |
| `niederwald` | Fläche | wird alle paar Jahre für Brennholz und Kohle geschlagen |
| `heide` | Fläche | abgeweidetes, mageres Land |

### Rohstoffe

| Art | Bedeutung |
| --- | --- |
| `koehlerei` | Platz mit Kohlenmeilern |
| `kalkofen` | brennt Kalk |
| `ziegelei` | Lehmgrube mit Ziegelofen |
| `steinbruch` | Abbau von Bau- oder Kalkstein |
| `bergwerk` | Abbau von Erz oder Kohle |
| `fischteich` | angelegter Teich mit Damm |
| `imkerei` | Bienenstand oder Waldbienen |

### Verkehr

| Art | Bedeutung |
| --- | --- |
| `furt` | Stelle, an der man durchs Wasser kommt |
| `faehre` | Übersetzen mit dem Boot |
| `bruecke` | fester Übergang |

Straße, Weg, Fluss und Bach bleiben Linien wie bisher.

### Freie Plätze

| Art | Bedeutung |
| --- | --- |
| `gericht` | Ort, an dem Gericht gehalten wird |
| `richtstaette` | Ort der Hinrichtung |

### Häuser in der Stadt

Wohnhäuser sind keine Orte in der Liste, sondern Teil der gezeichneten Stadt
(ADR 0024). Die Steuerliste von 1286 nennt Holzhaus, Steinhaus, Häuschen,
Mietkammer, Wohnung über einem Tor und Hofstelle. Diese Unterschiede soll die
Zeichnung zeigen.

## Was sich gegenüber ADR 0018 ändert

- **Stadt** war nur ein Recht, der Ort blieb ein Dorf. Jetzt ist sie eine Art,
  die ab dem Jahr des Rechts gilt. Das Recht bleibt der Beleg.
- **Stift und Kloster** werden getrennt, ebenso **Pfarrkirche und Kapelle**.
- **Dorf und Weiler** bekommen Zahlen.
- Aus fünf Gruppen werden acht.

## Anhang: Handwerke für `craft`

Die Liste gilt für Köln um 1300. Die Belege stammen aus automatisch erkanntem
Text und aus zweiter Hand. Geprüft hat sie noch niemand.

### Bis 1300 belegt

| Handwerk | Beleg |
| --- | --- |
| Weber, Garnspinner | Marktstände um 1150 (Kuske 1913, S. 85), Weber auch 1286 |
| Bettdeckenweber | 1149 (Zunfturkunde) |
| Drechsler | um 1180 (Zunfturkunde) |
| Hutmacher | 1225 (Zunfturkunde) |
| Goldschmied | Schmelztiegel aus dem 13. Jahrhundert, Unter Goldschmied |
| Bäcker, Brauer, Müller, Schmied, Bader, Tuchbereiter | Steuerliste 1286 |
| Kürschner, Gerber, Schuhmacher, Gürtelmacher, Kesselschläger, Steinmetz | Steuerliste 1286 |
| Barbier, Zimmermann, Fassbinder, Helmmacher | Steuerliste 1286, Nr. 236, 320, 319 und 517 |
| Fleischer, Fischer | Steuerliste 1286, Nr. 81 und 828 |
| Fischhändler | Lachsbänke seit 1180 (Kuske 1913, S. 111) |
| Wundarzt, Metmacher, Wäscherin, Koch, Bote | Steuerliste 1286, Nr. 20, 813, 852, 855 und 330 |

Die Steuerliste gilt nur für das Kirchspiel St. Kolumba. Die Deutung der
lateinischen Wörter ist teils unsicher: `calcifex` meint eher den Schuhmacher
als den Kalkbrenner, `cerdo` eher den Gerber.

### Erst später oder ohne Jahr belegt

Diese Handwerke stehen in den Gaffeln ab 1396 oder bei Loesch. Um 1300 gab es sie
wahrscheinlich auch. Als Eintrag brauchen sie eine eigene Quelle oder die
Kennzeichnung als hochgerechnet (ADR 0020).

- **Tuch:** Leinen-, Seiden-, Barchent-, Tirtei- und Schleierweber, Tuchscherer,
  Färber, Waidhändler, Gewandschneider, Schneider, Garnmacher, Wappensticker,
  Goldspinnerin
- **Leder:** Weißgerber, Lederzurichter, Riemenschneider, Sattler, Taschen-,
  Beutel- und Handschuhmacher, Flickschuster
- **Metall:** Schlosser, Messer- und Blechschmied, Schwertfeger, Harnisch- und
  Panzermacher, Kannen-, Glocken- und Bronzegießer, Nadelmacher, Goldschläger
- **Bau und Holz:** Schreiner, Kistenmacher, Dachdecker, Pflasterer,
  Achsenmacher, Bildhauer, Bildschnitzer
- **Sonstige:** Maler, Glaser, Töpfer, Seiler, Korb-, Kamm- und Bürstenmacher,
  Kerzenmacher, Ölschläger, Mälzer, Apotheker, Buchbinder, Schiffer

**Nicht für 1300:** Geschützgießer.

## Anhang: Zollstellen im Quadrat

Seit dem 2026-12-24 als ungeprüfte Einträge angelegt.

| Ort | Art | Beleg |
| --- | --- | --- |
| Neuss | Rheinzoll | 1138 erstmals bezeugt, 1372 nach Zons verlegt |
| Kaiserswerth | Rheinzoll | 1174, um 1300 in Kölner Hand |
| Duisburg | Rheinzoll | 1184, Stelle um 1300 unklar |
| Monheim | Landzoll | vor 1257, Zollhaus bei St. Gereon |
| Beyenburg | Landzoll | erst 1336, nur nach Wikipedia |

Wikipedia nennt für Beyenburg auch das Jahr 1189. Diese Urkunde meint nach
anderen Seiten aber den Hof Steinhaus und nicht den Zoll.

Bei Zöllen steht im Feld `lord` der Zollherr. Das Overlay nennt ihn auch so.

König Albrecht I. ließ 1301 viele Zollstellen am Rhein schließen. Der Zeitschnitt
1300 liegt kurz davor.

## Quellen

- [Greving, Steuerlisten des Kirchspiels S. Kolumba](https://archive.org/stream/mitteilungenaus00hansgoog/mitteilungenaus00hansgoog_djvu.txt),
  darin die Liste von 1286
- [Loesch, Die Kölner Zunfturkunden, Band 2](https://archive.org/details/bub_gb_qXRKAAAAYAAJ), 1907
- Kuske, Die Märkte und Kaufhäuser im mittelalterlichen Köln, 1913
- [Altes Köln, Gaffeln, Gilden und Zünfte](https://altes-koeln.de/wiki/Gaffeln,_Gilden_und_Z%C3%BCnfte)
- [LVR, Rheinzölle im Mittelalter](https://www.rheinische-geschichte.lvr.de/Epochen-und-Themen/Themen/rheinzoelle-im-mittelalter/DE-2086/lido/62a6fc799b0124.18115382)
- [Kurze Geschichte der Stadt Monheim](https://www.monheim.de/fileadmin/user_upload/Media/Dokumente_NEU/10_Zentraler_Service/05_Archiv/2024-Kurze-Geschichte-der-Stadt-Monheim-am-Rhein-01-Web.pdf)

## Konsequenzen

- Im Code stehen vorerst nur die Arten, die ein Eintrag braucht. Neu sind
  `stadt`, `pfarrkirche`, `stift`, `rheinzoll` und `landzoll`.
- Seit dem 2026-12-25 gibt es auch die Arten `bergwerk`, `gericht` und `richtstaette`
  und das Recht `gericht`. Bei Gericht und Richtstätte steht im Feld `lord` der Gerichtsherr.
- Seit dem 2026-12-26 gibt es auch die Art `ruine`. Bastian möchte zerstörte Burgen auf
  der Karte sehen, etwa die Neue Isenburg, die 1288 fiel. Eine teilweise zerstörte Burg,
  die weiter genutzt wurde, bleibt eine `burg`.
- Ebenfalls seit dem 2026-12-26 gibt es die Art `synagoge`, zuerst für Köln. Ihr
  Zeichen ist ein Saalbau aus Stein mit angebauter Frauensynagoge. Es zeigt den Typ,
  nicht den Kölner Bau. Ein Davidstern fehlt mit Absicht, denn er wurde erst viel später
  zum allgemeinen Zeichen des Judentums.
- Der Build verlangt zu jeder Stadt das Recht mit seiner Nennung.
- Ist eine Art nur vermutet, steht der Grund in `kindAssumed` und im Overlay. Das
  gilt für Eller, Gruiten, Mettmann, Schöller und die Kirche in Stiepel.
- Allerbaum, Hänschesheide und Schöllersheide haben geschätzt höchstens zwei
  Höfe und werden vom Weiler zum Hof.
- Das Damenstift Herdecke bleibt ein `kloster`, weil es 1313 nach der Regel des
  heiligen Benedikt lebte.
- Die Art steht im Kopf der Datei. Urteile aus solarsteinn bleiben gültig.
- Der Filter auf der Karte folgt den acht Gruppen.
- Kirchen bekommen Felder für Einkünfte, Dekanat und Zahl der Vikare, sobald der
  Liber valoris ausgewertet ist.

## Offen

- **Abgleich mit dem Liber valoris.** Die Einträge selbst sind noch nicht
  gelesen, der Server der Universität Düsseldorf war am 2026-12-24 nicht
  erreichbar. Danach ist zu prüfen, ob eine Art fehlt.
- Keussen wertet die Schreinsbücher des 13. Jahrhunderts aus und dürfte weitere
  Handwerke nennen. Auch Band 1 von Loesch fehlt noch.
- Kran, Waage, Wechsler und Weinschenken sind für Köln um 1300 noch nicht belegt.
- Pfeiffer, „Rheinische Transitzölle im Mittelalter“, für weitere Zollstellen.
- Eigene Zeichen für die übrigen neuen Arten.
