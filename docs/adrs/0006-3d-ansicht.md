# ADR 0006: 3D als zweite Ansicht derselben Daten

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Für Düssel gibt es eine 3D-Studie mit three.js auf Basis der offenen
Höhendaten von NRW. Sie legt ein Kartenbild über das Gelände und stellt
Häuser darauf. Dieser Weg soll offen bleiben.

## Entscheidung

- 2D und 3D sind zwei Ausgaben derselben Daten. Höhen, Wege, Flüsse und Orte
  liegen als eigene Daten vor, nie nur im Bild.
- Version 1 ist 2D für das ganze Quadrat und 3D nur für Düssel.
- Die Bodenkacheln dienen in 3D als Textur. Live-Ebenen werden auf das
  Gelände gezeichnet, ein Ebenenschalter wirkt in beiden Ansichten.
- Ort und Ausschnitt stehen in der URL und gelten für beide Ansichten.

## Konsequenzen

- Bodenkacheln bleiben frei von stehenden Dingen (ADR 0005).
- Ein Höhenraster von 50 m für das ganze Quadrat hat 1,44 Millionen Punkte,
  mit 16 Bit je Punkt knapp 3 MB unkomprimiert.
- three.js wird nur geladen, wenn jemand die 3D-Ansicht öffnet.
