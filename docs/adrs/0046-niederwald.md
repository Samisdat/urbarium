# ADR 0046: Niederwald in zwanzig Schlägen, Wald und Wiese als Flächen in den Daten

Datum: 2026-12-31 · Status: Akzeptiert

## Kontext

Im Luftbild war aller Wald gleich hoch, und niemand konnte ihn antippen. Der Renderer
las ihn direkt aus der Schätzung, die Karten wussten nichts davon. Bastian will Wald,
Wiese und Weide antippen können und den Niederwald sehen.

## Entscheidung

1. **`data/grounds` enthält Wald und Wiese als Flächen.** Das Skript `grounds.ts`
   schneidet sie aus der Schätzung (ADR 0015). Luftbild, Schrägsicht und Karten lesen
   dieselbe Datei. Was darin fehlt und kein Feld ist, gilt als Weide.
2. **Der Bedarf bestimmt die Größe.** Neun Haushalte verheizen gerechnet 63 t im Jahr
   ([Schritt 18](../steps/18-landnutzung.md)). Dazu kommen 8 t für die Kohle der
   Schmiede ([ADR 0047](0047-koehler-und-bienen.md)). Bei 2 t Zuwachs je Hektar sind
   das rund 36 ha.
3. **Zwanzig Schläge, jedes Jahr einer.** Jeder ist rund 1,8 ha groß und deckt ein Jahr.
4. **Der nächste Wald wird Niederwald,** weil Holz schwer ist. Der Rest bleibt Hochwald
   mit alten Eichen und Buchen.
5. **Nachbarn sind sieben Jahre auseinander.** So entsteht ein Flickenteppich. Keine
   Herde steht näher als 60 m an einem Schlag, der jünger als sechs Jahre ist.

| Aussage | Stützt sich auf |
| --- | --- |
| So viele Schläge wie Jahre, jedes Jahr einer | Waldwissen, Auszug |
| Junge Schläge waren für Vieh gesperrt, einzelne Eichen blieben stehen | LWL, Auszug |
| Niederwald im Bergischen | KuLaDig, Auszug, nicht für Düssel |
| 20 Jahre, 2 t je Hektar, Reihenfolge, sechs Jahre Sperre | Annahme |

## Verworfen

- **Alter nach der Reihe vergeben:** Dann sähe man eine Treppe statt eines Mosaiks.
- **Aller Wald als Niederwald:** Schweinemast und Bauholz brauchen alte Bäume.

## Konsequenzen

- Die Szene reicht jetzt je 256 m weiter nach Norden und Süden, damit man mehrere
  Schläge nebeneinander sieht. Das Luftbild wächst von 4,0 auf 6,9 MB.
- Holz für den Kalkofen ist nicht enthalten (ADR 0047).
- Nach Änderungen an Feldern oder Herden erst `furlongs`, dann `grounds`, dann `aerial`
  rechnen.
- Im Luftbild ist jetzt jede Stelle antippbar. Alle Karten zu Wald, Wiese und Weide
  beginnen mit „Angenommen“. ADR 0015 schloss das Anklicken geschätzter Flächen für die
  gestickte Karte aus, dort bleibt es dabei.
