# ADR 0006: 3D als zweite Ansicht derselben Daten

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Für Düssel gibt es eine 3D-Studie mit three.js auf Basis der offenen
Höhendaten von NRW. Sie legt ein Kartenbild über das Gelände und stellt
Häuser darauf. Dieser Weg soll offen bleiben.

## Entscheidung

- 2D und 3D sind zwei Ausgaben derselben Daten. Höhen, Wege, Flüsse und Orte
  liegen als eigene Daten vor, nie nur im Bild.
- 3D ist eine **Schrägsicht für die ganze Karte**. Man schiebt sie wie die
  Karte, der Rest lädt im Hintergrund nach. Kein abgeschnittenes Modell und
  keine Ansicht auf Augenhöhe.
- Der Boden wird **im Browser aus Daten gemalt**, nicht aus Bildkacheln. Häuser,
  Zäune und Bäume kommen aus der Szene ([Schritt 19](../steps/19-szene.md)).
- Ein Ebenenschalter wirkt in beiden Ansichten.
- Ort und Ausschnitt stehen in der URL und gelten für beide Ansichten.

## Konsequenzen

- Bodenkacheln bleiben frei von stehenden Dingen (ADR 0005).
- Ein Höhenraster von 50 m für das ganze Quadrat hat 1,44 Millionen Punkte,
  mit 16 Bit je Punkt knapp 3 MB unkomprimiert.
- three.js wird nur geladen, wenn jemand die 3D-Ansicht öffnet.
- Entferntes wird vereinfacht: Kleinigkeiten entfallen, Bäume werden gröber.
- Gemalt wird in einem Worker, damit das Schieben nicht wartet.

## Geändert am 2026-12-29

Vorher war 3D nur für Düssel geplant, mit den Bodenkacheln als Textur. Ein
Prototyp mit rund 5 × 6 km um Düssel hat gezeigt, dass mehr geht
(`prototypes/oblique`, PR #127):

- Die Daten wiegen im Schnitt 25 KB je km², unkomprimiert. Für 60 × 60 km sind
  das hochgerechnet 90 MB, geladen wird nur, was man ansieht.
- Auf meinem Handy lief es gut, mit einem kurzen Einbruch auf 27 Bilder pro
  Sekunde. Das war ein Blick auf die Anzeige, keine feste Messung.

Ziel sind mindestens 40 Bilder pro Sekunde und kein Bild über 50 ms (#99).
