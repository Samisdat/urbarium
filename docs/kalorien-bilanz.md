# Wird ein Bauer satt? Kalorien für ein Jahr

Gerechnet am 1.1.2027. Bastian will, dass in einem normalen Jahr alle Bewohner eines Dorfs satt werden, wenn
auch ungleich. Diese Seite prüft das zuerst an einem Hof, dann an fünf Dörfern. Das Modell rechnet seitdem
mit dem vollen Acker, wie unten empfohlen.

## Der Hof

Ein Bauer mit Frau, drei Kindern und einem Knecht. 7,5 ha Acker, so viel zeigen die Felder von Düssel im Mittel.
Ein Pferd, drei Rinder, vier Schweine, fünf Schafe, sechs Hühner, 0,2 ha Garten, 0,3 ha Obstwiese.

**Bedarf: 14.000 kcal am Tag**, 5,1 Millionen im Jahr. Dyer rechnet 11.000 für zwei Eltern und drei Kinder
([Schofield 2023](https://informahealthcare.com/doi/abs/10.1080/03044181.2023.2250952), Fn. 11). Der Knecht mit 3.000 ist ergänzt.

| Was | Menge im Jahr | Mio. kcal | Anteil am Bedarf | Grundlage |
| --- | --- | --- | --- | --- |
| Korn, auch als Bier | 1,2 t nach allen Abzügen | 3,69 | 72 % | Modell, siehe unten |
| Milch, Käse, Butter | von zwei Kühen | 0,40 | 8 % | Husbandry: je Kuh von Mai bis Ende September rund 38 kg Käse und 5 kg Butter, dazu etwas Wintermilch |
| Garten mit Erbsen und Bohnen | etwa 60 kg Hülsenfrüchte, 400 kg Gemüse | 0,30 | 6 % | angenommen |
| Fleisch und Speck | zwei Schweine, selten ein altes Schaf oder Rind | 0,22 | 4 % | Schlachtgewicht 35 bis 40 kg, `zuechtungskunde-schwein` |
| Obst | etwa 300 kg Äpfel und Birnen, zum Teil gedörrt | 0,15 | 3 % | angenommen |
| Nüsse, Honig, Beeren, Fisch | wenig | 0,08 | 2 % | angenommen |
| Eier | rund 500 | 0,03 | unter 1 % | Husbandry: 115 je Henne, hier weniger |
| **Zusammen** | | **4,87** | **95 %** | |

**Vom Korn:** 3,0 t Ernte, davon gehen ab: Saat 0,75 t, Zehnt 0,3 t, Hafer für das Pferd 0,4 t, Gewerke 0,19 t.
Vom Rest verderben 10 % (Broadberry, bei Schofield Fn. 59). Ein Kilo bringt im Mittel 3.000 kcal, angenommen für
Roggen, Hafer und Gerste ohne Spelzen.

Die Husbandry ist ein englisches Lehrbuch des 13. Jahrhunderts und nennt Sollwerte, keine gemessenen
([Übersetzung Lamond 1890](https://sites.uwm.edu/carlin/?p=315)). Wirkliche Erträge lagen eher darunter.

### Durch das Jahr

Tausend kcal im Monat. Im Sommer braucht die Familie mehr, weil sie schwerer arbeitet.

| Monat | Bedarf | ohne Korn gedeckt | aus Korn | Kornvorrat danach |
| --- | --- | --- | --- | --- |
| September | 419 | 134 | 285 | 3400 |
| Oktober | 433 | 119 | 314 | 3086 |
| November | 398 | 102 | 296 | 2790 |
| Dezember | 398 | 91 | 307 | 2483 |
| Januar | 398 | 73 | 326 | 2158 |
| Februar | 360 | 63 | 297 | 1861 |
| März | 433 | 62 | 371 | 1490 |
| April | 432 | 69 | 362 | 1128 |
| Mai | 446 | 100 | 346 | 782 |
| Juni | 440 | 118 | 322 | 459 |
| Juli | 476 | 124 | 353 | 107 |
| August | 476 | 122 | 354 | 0 |

- **Der Vorrat reicht bis Anfang August,** also bis zur neuen Ernte. Der Hof geht knapp auf, ohne Reserve.
- **Februar bis April sind am schmalsten:** kaum Milch, kein frisches Gemüse, das Fleisch geht zu Ende.
- **Mit 10 ha,** dem Wert aus [Schritt 18](steps/18-landnutzung.md), wären es 130 %.

Wie sich Milch, Eier und Gemüse auf die Monate verteilen, ist geschätzt.

### Die anderen

| Haushalt | Acker | gedeckt | Kornvorrat reicht bis |
| --- | --- | --- | --- |
| Großer Bauer, 6 Menschen | 15 ha | 132 % | zur nächsten Ernte |
| Kötter, 6 Menschen | 2 ha | 36 % | Mitte Dezember |
| Kötter, 4 bis 5 Menschen | 2 ha | 49 % | Ende Januar |

Seit dem 2.1.2027 rechnet das Modell mit fünf Menschen je Kötterfamilie ([ADR 0039](adrs/0039-bewohner.md)).
Der Kötter isst also gut die Hälfte des Jahres von dem, was er verdient.

## Stimmen die Annahmen?

| Annahme | Urteil | Beleg |
| --- | --- | --- |
| In einem normalen Jahr hungert ein normaler Bauer nicht | gestützt | Mittlere Höfe konnten ihre Familie in normalen Zeiten selbst versorgen ([HLS, Subsistenzwirtschaft](https://hls-dhs-dss.ch/de/articles/013835/)). Für ärmere Leute in England um 1300 gilt die Lage dagegen als dauernd unsicher (Schofield 2023) |
| 1303 war ein normales Jahr | durch Baumringe gestützt | siehe unten |
| Ein Bauer holt kaum Kalorien von außen | gestützt | Mittlere Höfe kauften wenig, vor allem Salz und Metall. Kleinbauern kauften Nahrung oder bekamen sie als Lohn (HLS) |
| Im Dorf reicht es für alle, auch wenn es ungleich verteilt ist | Ziel des Modells, kein Beleg | Große Höfe hatten hohe Überschüsse (HLS). Hungersnöte trafen zuerst, wer Korn kaufen musste ([HLS, Hungersnöte](https://hls-dhs-dss.ch/de/articles/016226/2011-02-16/)) |

**Zu 1303:** Baumringe zeigen ein kühles, eher trockenes Jahr mit normalem Regen im Frühjahr. Unter 99 Jahren
liegt der Regen auf Platz 40, die Sommerwärme auf Platz 9 von unten. Die Hungerjahre 1315 und 1316 sind in
derselben Reihe deutlich zu erkennen, 1303 ist weit davon weg ([ADR 0041](adrs/0041-das-jahr-der-karte.md)).
Berichte zum Sommer 1303 fehlen nördlich der Alpen (Bauch u. a. 2020). Eine Ernte vom Niederrhein ist nicht
gefunden, eine Hungersnot auch nicht.

## Was heißt das für die Dörfer?

Alle Nahrung gegen den Bedarf aller Menschen, umgerechnet in Korn:

| | heute, Acker zu drei Vierteln | voller Acker nach Rang | drei Viertel, aber kleinere Kötterfamilien |
| --- | --- | --- | --- |
| Düssel | 92 % | 126 % | 102 % |
| Schöller | 92 % | 128 % | 98 % |
| Rützkausen | 93 % | 126 % | 100 % |
| Wülfrath | 77 % | 99 % | 88 % |
| Sonnborn | 94 % | 124 % | 103 % |

- **Garten und Vieh schließen die Lücke nicht.** Die 250 kg Korn je Kopf im Modell decken schon nur rund
  80 % des Bedarfs, der Rest war stillschweigend vorausgesetzt.
- **Der fehlende Acker ist der Grund.** Für den Rang sind 10, 20 und 45 ha freigegeben, gezeichnet sind rund 73 %.
- **Haushalte:** Für England um 1300 sind im Mittel 5,8 Menschen geschätzt
  ([Cambridge, English familial demography](https://www.cambridge.org/core/journals/social-science-history/article/english-familial-demography-c-1300-a-reconstruction/42D2F954F759E4BD06CF2354FED6B5A1)).
  Dass Kötter kleinere Familien hatten, ist plausibel, hier aber nicht belegt.
- **Ertrag:** Das Modell rechnet mit dem Vierfachen der Saat. Ein Wert vom Niederrhein um 1300 ist nicht gefunden.

Für Wülfrath galten hier noch vier Bauern und sechs Kötter. Im Steckbrief sind es jetzt sechs
Bauern und vier Kötter, damit auch dieses Dorf alle ernährt.

In Düssel sind 1,0 t Abgaben abgezogen, die mehr hinaus- als hineingehen, in Schöller der Hafer der Ritterpferde.
Der Zehnt der 37 Häuser in Sonnborn fehlt.

## Wie sicher ist das?

- Gut gestützt sind der Bedarf, der Anteil des Korns und die Ordnung der Posten.
- Angenommen sind Garten, Obst, Nüsse, Fisch und die Verteilung auf die Monate, zusammen rund ein Zehntel.
- Fast alle Zahlen stammen aus England. Die Quellen habe ich als maschinelle Zusammenfassung oder Auszug gelesen.
