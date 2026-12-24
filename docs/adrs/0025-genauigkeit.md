# ADR 0025: Wie genau ein Beleg in Zeit und Raum ist

Datum: 2026-12-24 · Status: Akzeptiert

## Kontext

Ein Beleg kann sicher und trotzdem ungenau sein. Die Stadtrechte von Düsseldorf
sind auf den Tag datiert, der Hof Rehfuß gehört nur „seit dem 14. Jahrhundert“
zu Aprath. Bisher stand beides als ein Jahr in den Daten, etwa „um 1350“, und
der Build rechnete damit wie mit einem genauen Jahr.

## Entscheidung

Bastian am 2026-12-24: Zu jedem Beleg gehört seine zeitliche und räumliche
Auflösung.

### Zeit

Jede Nennung hat ein erstes und ein letztes mögliches Jahr. Nennt die Quelle ein
Jahr, sind beide gleich. Bei „um“ sind `from` und `to` Pflicht. Wie Wörter in
Jahre übersetzt werden, steht in `daten/README.md`.

**Gerechnet wird mit dem ungünstigsten Fall:** Nur wenn der ganze Zeitraum im
Fenster des Zeitschnitts liegt, spricht die Nennung direkt für die Karte. „13.
Jahrhundert“ kann 1201 heißen und zählt für 1300 wie eine Nennung davor.

### Raum

`resolution` sagt, was die Quelle nennt:

| Wert | Bedeutung | Größenordnung |
| --- | --- | --- |
| `bau` | ein Gebäude, eine Brücke, ein Haus auf der Karte von 1846 | 25 m |
| `anlage` | Hof, Burg, Stift oder Kloster als Ganzes | 100 m |
| `ort` | Dorf, Weiler oder Stadt, auch über eine Familie, die danach heißt | 500 m |
| `kirchspiel` | Kirchspiel oder Zehntbezirk | 3 km |
| `gebiet` | Amt, Herrschaft, Landstrich | 10 km oder mehr |

Die Meter sind Größenordnungen, keine Messwerte.

### Zwei verschiedene Fragen

- **Raum der Quelle:** Wie genau sagt die Quelle, was sie meint?
- **Lage auf der Karte:** Wie sicher ist unser Punkt? Das bleibt bei ADR 0019.

Eine Urkunde kann einen Hof klar nennen, ohne dass jemand weiß, wo er stand.
Deshalb ändert `resolution` keine Prozentzahl. Das Overlay nennt bei der Lage die
genaueste alte Quelle, damit man beides vergleichen kann.

### Im Datenmodell

```yaml
precision:
  '1182': { resolution: anlage }
  um 1290: { from: 1276, to: 1300, resolution: anlage }
```

Der Block steht im Kopf der Datei, die Abschnitte bleiben unverändert. Urteile
aus solarsteinn gelten also weiter. Fehlt ein Eintrag, bricht der Build ab.

## Konsequenzen

- Zwei Orte sinken: Benrath von 90 auf 70 und Rehfuß von 90 auf 60, jeweils nach
  Prüfung der Quellen. Bei Rehfuß gilt das auch für den Grundherrn.
- Die Einträge für alle 33 Orte hat Claude aus dem Text der Nennungen abgeleitet.
  Geprüft hat sie noch niemand.

## Offen

- solarsteinn sieht nur die Abschnitte, nicht den Kopf. Wie die Genauigkeit
  geprüft wird, ist noch zu klären.
- Linien haben noch keine Nennungen und damit keine Auflösung. Die Kölnische
  Landstraße ist für 1065 bezeugt, aber nur als Strecke zwischen Werden und Köln.
- Befunde zur Landnutzung (ADR 0016) brauchen dasselbe, sobald es welche gibt.
- In Städten (ADR 0024) fehlt eine Stufe für die Straße.
