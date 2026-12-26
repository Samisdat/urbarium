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
| Wiese | ergibt sich | bis 3 m über dem nächsten Bach, höchstens 170 m entfernt |
| Wald | 20 % der Fläche | Wald von 1846, Hang, Ferne zum nächsten Hof |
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

- **Wald:** ebenfalls 20 % der Fläche, aber nur nach dem Hang verteilt. In der
  flachen Rheinebene fehlt er deshalb, obwohl es auch dort Wald gab.
- **Wiese:** neben Flüssen und Bächen, dieselbe Regel wie oben, gerechnet vom
  Ufer.
- **Felder:** keine. Leere Fläche heißt hier „nicht erfasst“, nicht „unbewohnt“.
- Um Düssel gilt weiter die feine Schätzung.

## Konsequenzen

- Wald und Feld gelten insgesamt als geschätzt. Keine einzelne Fläche ist ein
  Beleg, deshalb ist auch keine anklickbar.
- Die Flächen auf der Karte sind vereinfacht und weichen etwas von den Anteilen
  ab, je weiter man herauszoomt.

## Offen

- **Boden:** Die Bodenkarte 1:50 000 (dl-de/by-2-0) fehlt noch. Seit
  2026-12-27 lädt `download boden` sie als Datei (`packages/tiles/input`),
  eingebaut ist sie nicht. Sie ist der wichtigste fehlende Hinweis, vor
  allem für Löss und Staunässe. ADR 0011 muss dafür dl-de/by-2-0 aufnehmen.
- **Wald für das ganze Quadrat:** Das Land bietet die Waldflächen der Uraufnahme
  als Datensatz an. Die Lizenz ist zu prüfen.
- **Ortsnamen** auf -scheid, -rath und -heide sind noch nicht ausgewertet.
- Höfe knapp außerhalb des Ausschnitts fehlen, am Rand entsteht dadurch etwas zu
  viel Wald.
- Bork ist nur aus zweiter Hand zitiert.
