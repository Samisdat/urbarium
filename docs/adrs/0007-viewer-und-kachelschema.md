# ADR 0007: Eigener Viewer in UTM 32 mit Stop-Gate

Datum: 2026-12-23 · Status: Akzeptiert, vorbehaltlich Stop-Gate

## Kontext

Der Viewer lädt Kacheln, schiebt, zoomt und setzt die Orte an ihre Stelle.
Geprüft wurden Leaflet (verwaltet sein DOM selbst und passt schlecht zu
React), OpenLayers (kann alles Nötige, ist aber groß) und ein eigener Viewer.

## Entscheidung

- Eigener Viewer in React, Gesten über `d3-zoom`.
- Koordinaten bleiben durchgehend in EPSG:25832. Aus Koordinate wird Pixel
  mit einer Subtraktion und einer Multiplikation.
- Der Ausschnitt ist Zustand der Anwendung, steht in der URL und gilt für 2D
  und 3D (ADR 0006).

### Kachelschema

Ursprung ist die Nordwestecke des Quadrats: Ost 335 000, Nord 5 703 000.
Kacheln haben 1024 px Kantenlänge.

| Stufe | Meter pro Pixel | Kacheln für das ganze Quadrat |
| --- | --- | --- |
| 0 | 64 | 1 |
| 1 | 32 | 2 × 2 |
| 2 | 16 | 4 × 4 |
| 3 | 8 | 8 × 8 |
| 4 | 4 | 15 × 15 |
| 5 | 2 | nur in fertigen Gebieten |
| 6 | 1 | nur in fertigen Gebieten |

Die Stufen 0 bis 4 ergeben zusammen 310 Kacheln je Kachelebene.

Gerendert werden alle Stufen 0 bis 6. `SHOWN` in `packages/grid` legt fest,
welches Gebiet die Stufen 0 bis 4 zeigen. Ganz herausgezoomt zeigt die Karte
160 m je Pixel, so passt das ganze Quadrat auf ein Handy. Näher herangezoomt bleibt
außerhalb der fertigen Gebiete Stufe 4 stehen.

### Fertige Gebiete

Die Stufen 5 und 6 gibt es für die Gebiete in
`packages/grid/src/finished.json`. Ein neues Blatt ist dort ein Eintrag, am
Code ändert sich nichts. Viewer, Einwohnerzahl und Landnutzung lesen dieselbe
Liste.

- **Gebiete dürfen sich überschneiden.** Dann gilt der Eintrag, der weiter oben
  steht. Gezählt wird gemeinsamer Boden nur einmal.
- **Jedes Gebiet braucht feine Höhen.** Fehlen sie, bricht das Rendern ab.
- **An der Grenze zweier Gebiete ist ein Schnitt zu sehen,** denn Wald und Äcker
  werden je Gebiet geschätzt. Das ist noch offen.

### Luftbild

Das Luftbild (ADR 0040) nutzt dasselbe Raster mit den Stufen 6 bis 8, also bis 0,25 m
pro Pixel. Es gibt es nur für Orte mit fertiger Szene, zuerst Düssel. Seine Kacheln
liegen getrennt unter `/aerial`.

## Stop-Gate

Der Prototyp aus ADR 0005 umfasst Schieben, Pinch-Zoom, Tastatur und eine
schaltbare Ebene, mehr nicht. Ich teste ihn auf meinem Handy. Der eigene
Viewer bleibt nur, wenn alle Punkte erfüllt sind:

- Schieben und Pinch-Zoom laufen ohne sichtbares Ruckeln.
- Ein Tipp auf einen Ort trifft auch nach dem Zoomen den richtigen.
- Tastatur und VoiceOver erreichen jeden Ort über die Liste (ADR 0013), der
  Fokus geht beim Schieben nicht verloren.

Scheitert ein Punkt und lässt sich nicht mit überschaubarem Aufwand beheben,
wechseln wir zu OpenLayers. Das Kachelschema bleibt dann bestehen.

## Konsequenzen

- Überlappende Beschriftungen, Tastatur und Fokus lösen wir selbst.
- Kacheln passen nicht in übliche Webkarten, weil sie nicht in Web Mercator
  liegen.
