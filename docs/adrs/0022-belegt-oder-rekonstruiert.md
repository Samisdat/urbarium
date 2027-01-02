# ADR 0022: Belegt oder rekonstruiert

Datum: 2026-12-24 · Status: Akzeptiert

Teilweise abgelöst durch [ADR 0055](0055-fiktion-ohne-vorbehalt.md): Die Herkunft steht nicht mehr an der Oberfläche,
sondern hinter einem Symbol.

## Kontext

Ziel ist ein Google Maps für 1300. Wo immer möglich, ist die Karte historisch
korrekt, sonst plausibel. Nutzer sollen einen guten Eindruck von Landschaft,
Städten, Dörfern und Weilern bekommen und nachvollziehen können, was belegt
und was Rekonstruktion ist.

## Entscheidung

Meine Vorgabe am 2026-12-24: Intern unterscheide ich genau, für Nutzer breche ich
es herunter.

### Intern: sieben Arten

| Art | Bedeutung | Beispiel | Geregelt in |
| --- | --- | --- | --- |
| belegt | Quellen der Zeit nennen es, oder es steht noch | Abteikirche Werden | ADR 0008, 0019 |
| erschlossen | Alte Quellen nennen es, Details fehlen | Mühle, von der nur der Ort bekannt ist | ADR 0008, 0019 |
| zurückgeschrieben | Aus viel jüngerer Zeit auf 1300 übertragen | Weiler und Wege der Karte von 1846 | dieser ADR |
| hochgerechnet | Es gab es sicher, die Stelle ist unbekannt | Köhlerei, Fischteich | ADR 0020 |
| ergänzt | So sah es üblicherweise aus | Häuser eines Dorfs, Strohdächer | dieser ADR |
| erfunden | Könnte so gewesen sein, keine Quelle nennt es | Name und Leben eines Bauern | ADR 0039 |
| weggelassen | Heute da, damals nicht | Kalktagebau, Autobahn | ADR 0021 |

- Die Art berechnet der Build, niemand trägt sie ein.
- **Zurückgeschrieben** ist ein Ort, den erst Quellen nach 1500 nennen, und
  jede Linie, deren Verlauf nur aus der Karte von 1846 stammt.
- **Zurückgeschrieben** gilt auch für Bauten, die noch stehen, um 1300 aber
  anders aussahen. Die Existenz ist dann belegt, die Zeichnung zeigt den Stand
  um 1300. Beispiel: Der Kölner Dom war um 1300 eine Baustelle.

### Für Nutzer: zwei Wörter

- **Belegt** ist nur die erste Art. Alles andere heißt **Rekonstruiert**.
- Listen und Ebenen nennen nur diese beiden Wörter.
- Das Overlay beginnt mit einem der beiden Wörter, nennt dann die genaue Art
  und erklärt sie in einem Satz.
- Der Schalter **„Nur Belegtes zeigen“** blendet jede Rekonstruktion aus, auch
  Wald und Feld. Er sagt dazu, wie viel übrig bleibt.
- Wer aus der Liste etwas Rekonstruiertes öffnet, bekommt die ganze Karte
  zurück.
- Weggelassenes steht unter „Anders als heute“.

### Typisch ergänzt

Die Zeichnung eines Hofs oder Dorfs zeigt nie, wie genau dieser Ort aussah.
Trotzdem soll sie zur Zeit passen:

- Bauernhäuser haben Strohdächer statt bunter Ziegel.
- Kirche, Herrenhof und Turm behalten harte Dächer.
- Jede solche Wahl braucht auf Dauer eine Quelle. Bis dahin sagt die Seite,
  dass es eine Annahme ist.

## Konsequenzen

- Ungeprüftes ist nie belegt (ADR 0010). Bis zu den ersten Urteilen bleibt die
  Karte mit eingeschaltetem Schalter leer. Das ist gewollt und wird erklärt.
- Der Rand auf der Karte zeigt weiter drei Stufen: durchgehend heißt belegt,
  gestrichelt und gepunktet heißen rekonstruiert.
- Bei Gebäuden zeigt der Plan, was belegt ist. Luftbild und Schrägsicht
  kennzeichnen nichts und haben keinen Schalter ([ADR 0040](0040-vier-ansichten.md)).

## Offen

- Quelle für Dächer und Bauweise auf dem Land um 1300 in unserer Gegend.
- Wie ein Weiler aufgebaut war: Zahl der Gebäude, Gärten, Zäune.
- Vergangenes: aufgegebene Höfe, die auf keiner jüngeren Karte stehen.
