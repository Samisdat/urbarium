# ADR 0052: Eine Regel verbindet die Dörfer, keine Liste

Datum: 2027-01-02 · Status: Akzeptiert

## Kontext

Fünf Dörfer haben eine Wirtschaft, und jedes hat offene Enden: keine Mühle, kein Schmied, zu wenig Lohnarbeit. Von
rund 430 Haushalten auf dem Urblatt sind erst 46 im Modell. Wer heute von Hand festlegt, wer für wen mahlt, liegt
falsch, sobald der nächste Hof dazukommt.

## Entscheidung

| Wofür | Regel | Höchstens |
| --- | --- | --- |
| Mühle und Schmied | Wer keine im Dorf hat, geht zur nächsten | 2 Stunden |
| Tagelohn | Kötter ohne genug Arbeit gehen zum nächsten Dorf, das noch Korn für Lohn hat | 1 Stunde |
| Hirte, Kalkbrenner | bleiben, wie sie sind | |

- **Der Weg ist die Luftlinie mal 1,25, bei vier Kilometern in der Stunde.** Beides angenommen.
- **Erst das eigene Dorf, dann die Nachbarn.** Lohn gibt es nur aus Korn, das ein Hof übrig hat.
- **Die Arbeitstage von Schmied und Müller folgen der Kundschaft.** Vorher waren sie überall gleich, auch in Dörfern
  mit wenigen Pferden.
- **Kommt ein Dorf dazu, rechnet sich alles neu.** Niemand pflegt Paare.
- **Die Ansicht sagt, dass das Ergebnis vorläufig ist,** solange die Höfe dazwischen fehlen.

## Alternativen

- **Paare von Hand festlegen.** Genauer, wo eine Quelle einen Mühlenbann nennt. Für 1303 ist hier keiner gefunden.
- **Erst alle Höfe anlegen, dann verbinden.** Die Regel wäre lange ungeprüft.

## Konsequenzen

- Nennt eine Quelle, wohin ein Dorf zur Mühle musste, braucht die Regel eine Ausnahme.
- Kommt jemand dazu, ändern sich beide Dörfer. Deshalb rechnet die Seite alle Dörfer auf einmal.
- Die hochgerechnete Mühle in Düssel mahlt vorerst für vier Dörfer, mit den neun übrigen Siedlungen für
  zehn Orte. Das schafft kein Müller. Erwartet sind auf dem Urblatt etwa fünf Mühlen.

## Offen

- Der Weg kostet noch keine Arbeitstage
- Ob eine Mühle so viel schafft, ist nicht geprüft
- Hirte und Lohn über Dorfgrenzen, Märkte und Städte
