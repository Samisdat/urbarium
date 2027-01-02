# ADR 0053: Eine sechste Ansicht zählt, gestickt wie in Bayeux

Datum: 2027-01-02 · Status: Akzeptiert

## Kontext

Die Wirtschaft ([ADR 0050](0050-wirtschaft.md)) zeigt, wer wem etwas gibt. Sie sagt nicht, wie viele Menschen
es waren, wie alt sie wurden, was im Stall stand und womit die Tage vergingen. Ich brauche diese Zahlen auch
zur Kontrolle: In einem normalen Jahr soll niemand verhungern, und niemand soll große Überschüsse anhäufen.

Zehn Entwürfe gingen voraus. Ausgewählt habe ich fünf, mit dem Wunsch, näher an den Teppich von Bayeux zu
rücken.

## Entscheidung

### Fünf Blätter

| Blatt | Zeigt |
| --- | --- |
| Menschen | Alle stehen nebeneinander, geordnet nach Haus, Alter, Beruf oder Geschlecht. Wer angetippt wird, sagt, wer er ist |
| Vorrat | Ein Bogen je Gut, mit Anzahl oder umgerechnet auf zehn Menschen |
| Arbeit | Alle Arbeitstage eines Jahres als ein Streifen, darunter jede Arbeit als Szene |
| Jahr | Die Arbeiten jedes Monats |
| Zählbuch | Jede Zahl mit ihrer Herkunft |

- **Der Ort ist derselbe wie in der Wirtschaft.** Dazu kommt „Alle Orte“.
- **Eine Figur ist ein Mensch**, auch bei allen Orten zusammen.
- **Lücken bleiben sichtbar.** Ein Gut ohne Zahl bekommt einen gepunkteten Bogen und keine Null. Menschen, von denen
  nur die Anzahl bekannt ist, stehen ungefärbt da.
- **Die Herkunft hat sechs Stufen:** gerechnet, angenommen, erfunden, gezeichnet, Sammelzahl und fehlt. „Gezeichnet“
  heißt: in der Szene gezählt, aber in keinem Konto.

### Die Optik

- **Vorbild ist der Teppich von Bayeux**, wie schon beim Land ([ADR 0024](0024-staedte.md)): Wolle auf Leinen, alle im
  Profil, dunkler Rand, große Hände, Beine der abgewandten Seite in anderer Farbe, Bäume und Häuser zwischen den
  Szenen, darüber eine Zeile in Großbuchstaben.
- **Alle Figuren sind neu gezeichnet.** Keine Szene ist nachgestickt.
- **Die Farbe der Kleider bedeutet nichts.** Größe, Stock und Tonsur sagen etwas, und jede Figur hat einen Namen in
  Worten (ADR 0013).
- **Die Motive liegen bei den anderen** in `packages/tiles/src/embroidery`, damit Karte und Ansicht sie teilen können.

### Der Kalender

Nur die Schweinemast und die Honigernte haben im Almanach eine Quelle für ihre Jahreszeit. Alle anderen Monate sind
angenommen, und so steht es in jeder Zeile. Er gilt für alle Orte gleich.

## Alternativen

- **Balken und Kreise.** Genauer abzulesen, aber kein Mensch wäre darin zu erkennen.
- **Eine Figur für zehn Menschen**, sobald alle Orte zu sehen sind. Spart Platz, aber niemand wäre mehr antippbar.
- **Ein Teil der Wirtschaft statt einer eigenen Ansicht.** Dort geht es um Bewegung zwischen Kassen, hier um Bestand.

## Konsequenzen

- Jeder neue Posten in `data/means` muss einer Arbeit zugeordnet werden. Ein Test zählt nach.
- Für 429 von 549 Menschen fehlen Alter und Geschlecht, bis ihre Dörfer Bewohner bekommen (ADR 0051).
- Auf einem breiten Bildschirm hat der Umschalter sechs Einträge. Für einen siebten ist kaum Platz.

## Offen

- Holz und Heu in einzelne Arbeiten teilen, ebenso Vieh. Acker, Haus und Kleidung sind seit dem 2.1.2027 geteilt
  ([Rechnung](../arbeitszeit.md))
- Mengen für Holz und Kalk, Tage für das Köhlern
- Quellen für den Kalender
- Wie viele Tage in welchem Monat anfallen
- Blatt und Ordnung stehen noch nicht in der Adresse
