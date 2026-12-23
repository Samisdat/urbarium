# ADR 0013: WCAG AA mit Aufwands-Gate

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Karten sind sehr visuell, ihre Barrierefreiheit ist nicht trivial. urbarium
ist ein Feierabendprojekt mit wenigen erwarteten Besuchern. Mehrere Hundert
Orte lassen sich nicht sinnvoll einzeln per Tab erreichen.

## Entscheidung

- Ziel ist WCAG 2.2 AA nach bewährten Mustern.
- Karte und Liste zeigen dieselben Orte und teilen sich die Auswahl. Die
  Liste hat Suche und Filter und ist der vollständige Weg für Tastatur und
  Screenreader.
- Die Karte ist per Tastatur schieb- und zoombar. Pfeiltasten von Ort zu Ort
  und angesagte Himmelsrichtungen gehören nicht in Version 1.
- Ändert sich der Ausschnitt, wird die Liste erst erneuert, wenn die Karte
  ruht. Der fokussierte Ort wird nie entfernt.

## Aufwands-Gate

Wird der Aufwand an einer Stelle unverhältnismäßig, wird dort nicht still
weitergebaut und nicht still weggelassen. Bastian wird informiert, mit:

- betroffenes WCAG-Kriterium und wer davon betroffen ist
- geschätzter Aufwand
- einfachere Alternative und was dabei verloren geht

Bastian entscheidet. Bewusste Lücken stehen danach in diesem ADR.

## Konsequenzen

- Alles, was die Karte zeigt, muss auch die Liste und die Infokarte in Text
  sagen, zum Beispiel Stufe und Grundherr.
- Für die 3D-Ansicht gilt dieselbe Liste als Textweg.

## Bewusste Lücken

Bisher keine.
