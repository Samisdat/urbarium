# ADR 0024: Städte mit Straßen, Häusern und Gewerbe

Datum: 2026-12-24 · Status: Vorgeschlagen

## Kontext

Eine Stadt ist heute ein einziger Punkt. Bastian möchte dort näher an Google
Maps heran: Straßen, Gebäude und Einträge wie „Gerberei“.

Köln eignet sich als Anfang. Die Schreinsbücher verzeichnen Hausbesitz schon um
1300, und Hermann Keussen hat sie 1910 in „Topographie der Stadt Köln im
Mittelalter“ ausgewertet. Die ganze ummauerte Stadt liegt im Quadrat, am
Severinstor allerdings nur knapp 50 m vom Rand entfernt.

## Vorschlag

### Probe: das Bachviertel

Die erste Probe ist die Gegend zwischen Waidmarkt und Weyerstraße, heute
Blaubach und Rothgerberbach. Dort arbeiteten Färber und Gerber am Duffesbach.
Erst wenn sie überzeugt, folgen weitere Viertel, danach andere Städte.

### Drei Ebenen

| Ebene | Form | Belegt, wenn | Sonst |
| --- | --- | --- | --- |
| Straße | Linie | eine Quelle der Zeit sie nennt | zurückgeschrieben aus einem jüngeren Plan |
| Haus | Fläche | eine Quelle der Zeit es an dieser Stelle nennt | ergänzt |
| Gewerbe | Punkt | eine Quelle der Zeit es für dieses Haus nennt | hochgerechnet |

- Ergänzte Häuser füllen Lücken und sind nicht anklickbar. Belegte sind es.
- Ein Straßenname wie „unter den Lohgerbern“ belegt das Gewerbe in der Straße,
  aber nicht in einem bestimmten Haus. So ein Eintrag ist hochgerechnet
  (ADR 0020) und sagt das auch.
- Heutige Straßennamen stehen höchstens zur Orientierung dabei. „Blaubach“ und
  „Rothgerberbach“ heißen die Straßen amtlich erst seit etwa 1812.

### Gewerbe

`gewerbe` wird eine eigene Gruppe, wie in ADR 0018 vorgesehen. Die ersten Arten
sind `gerberei` und `faerberei`. Weitere kommen dazu, wenn eine Quelle sie
braucht. Filter wie „Handwerk“ oder „Markt“ folgen, sobald es genug Einträge
gibt.

### Zoom

Heute endet die Karte bei 1 m je Pixel. Für Städte kommen zwei Stufen dazu:

| Stufe | Meter pro Pixel | Kacheln je Quadratkilometer |
| --- | --- | --- |
| 7 | 0,5 | rund 4 |
| 8 | 0,25 | rund 15 |

Sie entstehen nur dort, wo eine Stadt eingetragen ist.

### Quellen

- **Keussen 1910**, zwei Bände mit Plänen. Er starb 1943, das Werk ist seit 2014
  gemeinfrei. An einzelnen Plänen können andere mitgearbeitet haben, das ist
  vor dem Nachzeichnen zu prüfen (ADR 0011).
  [Band 1](https://doi.org/10.58016/retro_991022557829706476_012195),
  [Band 2](https://doi.org/10.58016/retro_991053928279706476_012194)
- **Schreinsbücher** selbst nur als Fakten mit Signatur. Sie erfassen nicht alle
  Häuser.
- Höhen und heutige Straßen vom Land NRW, nicht aus OpenStreetMap.

## Konsequenzen

- Orte und Häuser brauchen getrennte Dateien. Ein Viertel hat leicht hunderte
  Häuser, dafür ist eine Datei je Haus zu viel.
- Alle Einträge müssen über die Liste erreichbar bleiben (ADR 0013). Bei
  hunderten Häusern braucht sie eine Gliederung nach Straßen.
- Namen von Besitzern sind Personen aus der Zeit um 1300, kein Datenschutzfall.

## Offen

- Ob die Zeichnung im Stil der Buchseite so nah noch wirkt. Das zeigt ein
  Entwurf, bevor Daten entstehen.
- Welche Häuser und Gewerbe Keussen am Bach um 1300 nennt. Das Digitalisat war
  am 2026-12-24 nicht erreichbar.
- Wie weit südlich des Severinstors die Karte reichen muss, damit die Stadt
  nicht am Rand klebt.
