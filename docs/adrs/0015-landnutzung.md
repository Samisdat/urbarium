# ADR 0015: Wald und Feld schätzen

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Felder und Wälder prägten die Landschaft um 1300. Eine Karte davon gibt es
nicht, auch Pollenprofile fehlen im Bergischen Land weitgehend. Ohne Schätzung
bliebe die Karte leer oder zeigte zufällige Zierstücke.

## Entscheidung

Ein Modell in `packages/tiles/src/landuse.ts` teilt den Ausschnitt in Zellen zu
32 m. Die Menge kommt aus der Forschung, die Lage aus Hinweisen im Gelände.

| Nutzung | Menge | Lage |
| --- | --- | --- |
| Wiese | ergibt sich | bis 3 m über dem nächsten Bach, höchstens 170 m entfernt, oder hohes Grundwasser |
| Wald | 20 % der Fläche | Wald von 1846, Hang, Ferne zum nächsten Hof, magerer Boden |
| Acker | 10 ha je Hofstelle | flach und nah am Hof |
| Weide und Heide | Rest | |

- **Waldanteil:** Bork nennt rund 15 % für Mitteleuropa um 1300. Im Bergischen
  trennten Waldstreifen die Weiler (Mies 2000), deshalb 20 %. Plausibel sind 15
  bis 30 %. Der Wald von 1846 bedeckt hier 16 %.
- **Acker je Hof:** Ein voller Hof hatte in Westfalen etwa 30 Morgen, das sind
  je nach Morgen 6 bis 10 ha. Angesetzt ist der obere Wert, weil größere Güter
  nicht einzeln erfasst sind.
- **Hofstellen:** 110 Höfe der Uraufnahme. Wie viele um 1300 bestanden, ist
  unbekannt.
- Waldanteil und Acker je Hof stehen seit ADR 0023 in
  `data/periods/1300.md`, die Werte für Hang und Wasser als Konstanten in
  `ASSUMPTIONS`. Die Anteile landen beim
  Rendern in `data/estimates/land-use.json`, die Seite zeigt sie an.
- Die Fluren sind als Streifen in drei Farben gestickt, nach dem Bild der
  Dreifelderwirtschaft. Form, Größe und Farbe sind Zierde.

### Übersicht über das ganze Quadrat

Für die Stufen 3 und 4 rechnet `packages/tiles/src/overview.ts` gröber, mit
Zellen zu 50 m. Höfe und alte Wälder sind außerhalb von Düssel nicht erfasst.

- **Wald:** ebenfalls 20 % der Fläche, verteilt nach Boden (Gewicht 2), Hang (1)
  und starker Staunässe (1). Die Rheinebene bekommt 10 %, das Hügelland den
  Rest. Ohne eigenen Anteil bliebe die Ebene leer.
- **Ebene:** unter 70 m und weniger als 15 m Höhenunterschied im Umkreis von
  rund 400 m.
- **Wiese:** neben Flüssen und Bächen, dieselbe Regel wie oben, gerechnet vom
  Ufer, dazu Böden mit hohem Grundwasser (Stufe 1 und 2).
- **Felder:** keine. Leere Fläche heißt hier „nicht erfasst“, nicht „unbewohnt“.
- Um Düssel gilt weiter die feine Schätzung.

### Boden (2026-12-27)

Die Bodenkarte 1:50 000 liegt auf drei Werte verkürzt in
`packages/tiles/input/soil.png`. Um Düssel erklärt sie den Wald von 1846 besser
als der Hang: 67 gegen 55 % richtige Paare aus einer Stelle mit und einer ohne
Wald. Ein Modell aus Boden, Hang und Staunässe, auf einer Hälfte des Ausschnitts
gelernt, trifft in der anderen 62 bis 67 %. Nur das Gewicht des Bodens war dabei
in jeder Hälfte ähnlich. Die Gewichte sind deshalb gerundet und nicht genauer
gemeint. Einzelheiten stehen in `data/methods/wald.md`.

## Konsequenzen

- Wald und Feld gelten insgesamt als geschätzt. Keine einzelne Fläche ist ein
  Beleg, deshalb ist auch keine anklickbar.
- Die Flächen auf der Karte sind vereinfacht und weichen etwas von den Anteilen
  ab, je weiter man herauszoomt.

## Offen

- **Wiesen ohne Bach:** Die Schätzung kennt sie, gezeichnet werden Wiesen nur als
  Band an eingetragenen Gewässern. Sichtbar würden sie mit den Bächen selbst.
- **Bäche aus der Bodenkarte:** Talböden (Gley, Vega, Auenböden) folgen den
  Bächen eng. Um Düssel liegen je nach Bach 82 bis 100 % des Laufs höchstens 50 m
  von einem Talboden, zufällige Stellen nur zu 23 %. Zusammen mit den Höhen ließe
  sich das Bachnetz des Quadrats vorzeichnen.
- **Waldanteil der Ebene:** Die 10 % sind eine Annahme ohne Quelle.
- **Boden und Acker:** Die Wertzahl fließt noch nicht in die Lage der Äcker ein.
- **Wald für das ganze Quadrat:** Das Land bietet die Waldflächen der Uraufnahme
  als Datensatz an. Die Lizenz ist zu prüfen.
- **Ortsnamen** auf -scheid, -rath und -heide sind noch nicht ausgewertet.
- Höfe knapp außerhalb des Ausschnitts fehlen, am Rand entsteht dadurch etwas zu
  viel Wald.
- Bork ist nur aus zweiter Hand zitiert.
