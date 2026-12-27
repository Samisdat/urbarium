# ADR 0032: Flurnamen als Hinweis auf die Nutzung

Datum: 2026-12-25 · Status: Akzeptiert

## Kontext

Meine Frage am 2026-12-25: Lassen sich Flurnamen als Quelle erschließen?

Ein Flurname hält oft fest, was eine Stelle einmal war: Rott und Rath für eine
Rodung, Heide, Bruch für nassen Boden, Hardt und Busch für Wald, Kamp für ein
eingehegtes Feld. Das ist der Hinweis, der dem Modell für Wald und Feld fehlt
(ADR 0015, Offen: Ortsnamen auf -scheid, -rath und -heide).

Zwei Dinge machen Flurnamen schwierig:

- **Alter:** Die meisten sind erst in Katastern und Karten des 18. und 19.
  Jahrhunderts überliefert. Wie alt ein Name ist, steht dort nicht.
- **Deutung:** Was ein Name meint, sagt die Namenforschung, nicht der Name
  selbst. Viele Teile sind mehrdeutig.

## Entscheidung

### Ein Flurname ist ein Befund, nie ein Beleg

Ein Flurname wird ein Befund nach ADR 0016. Er hat zwei Glieder, und jedes
braucht eine eigene Quelle:

| Glied | Frage | Quelle |
| --- | --- | --- |
| Name | Hieß die Stelle so, und wann zuerst? | Karte oder Kataster, mit Jahr und Blatt |
| Deutung | Was bedeutet der Name für die Nutzung? | Namenforschung, mit Seite |

- Fehlt eine Quelle für die Deutung, ist sie eine eigene Annahme und verweist
  mit `method` auf den Artikel `flurnamen.md` (ADR 0031).
- Das Jahr des Namens ist die älteste Nennung. Meist liegt sie nach 1500. Nach
  ADR 0019 ist der Befund dann vermutet.
- Ein Flurname wirkt deshalb nur als Hinweis: Er verschiebt die Bewertung im
  Modell, legt aber keine Nutzung fest. Gleiches gilt nach ADR 0016 für jeden
  Befund, der nicht belegt ist.
- Eine Nennung vor 1350 in einer Urkunde macht aus dem Flurnamen einen
  gewöhnlichen Befund mit dieser Nennung.

### Namensteile

- Die Deutung steht nicht an jedem Flurnamen, sondern einmal je Namensteil in
  `data/name-parts`, zum Beispiel `rott.md`.
- Ein Namensteil nennt seine Nutzung, die Quelle der Deutung und seine Varianten
  in der Schreibung, etwa Rott, Rath, Rode.
- Ein Namensteil mit mehreren Deutungen, die sich ausschließen, wirkt nicht. Er
  bleibt in den Daten stehen, damit man sieht, dass er geprüft wurde.

### Woher die Namen kommen

| Quelle | Zugang | Lizenz | Stand |
| --- | --- | --- | --- |
| Uraufnahme 1846 | WMS des Landes, schon im Repo | dl-de/zero-2-0 | nur als Bild, Namen von Hand ablesen |
| Geografische Bezeichnungen aus ALKIS | INSPIRE-Dienst des Landes | zu prüfen | heutige Namen, Alter unbekannt |
| Urkataster um 1820 | Katasterämter und Landesarchiv | zu prüfen | ältere Namen, Zugang unklar |
| Flurnamenarchiv des LVR | Lesesaal in Bonn | zu prüfen | Sammlung mit Belegen, nicht online |
| OpenStreetMap | | ODbL | ausgeschlossen (ADR 0011) |

Für die Deutung ist Dittmaier, Rheinische Flurnamen (1963), das Standardwerk
für das Rheinland. Ein Digitalisat habe ich nicht gefunden.

### Anfang

Zuerst die Flurnamen auf den Blättern der Uraufnahme um Düssel, Schöller und
Gruiten. Sie sind erlaubt und liegen schon vor. Dazu eine Handvoll Namensteile,
die dort vorkommen.

## Konsequenzen

- Jeder Flurname ist Handarbeit: ablesen, verorten, Namensteil zuordnen.
- Der Grund je Zelle (ADR 0016) bekommt `flurname`, damit sichtbar bleibt,
  welche Stelle ein Name verschoben hat.
- Flurnamen kommen erst in die Daten, wenn dieser ADR angenommen ist.

## Offen

- Lizenz der geografischen Bezeichnungen aus ALKIS. Die Daten von Geobasis NRW
  stehen meist unter dl-de/zero-2-0, für diesen Dienst ist das nicht geprüft.
- Wo Dittmaier einzusehen ist und ob es Teile davon online gibt.
- Ob das Flurnamenarchiv des LVR Auskunft zu einzelnen Gemarkungen gibt.
- Wie groß die Fläche eines Flurnamens ist. Vorerst ein Kreis wie bei anderen
  Befunden (ADR 0016), später der Umriss der Flur.
