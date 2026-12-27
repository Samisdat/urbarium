# ADR 0035: Kleine Bäche aus Höhen und Boden vorzeichnen

Datum: 2026-12-27 · Status: Vorgeschlagen

## Kontext

Von Hand sind nur die Düssel und fünf Bäche um Düssel gezeichnet. Kleine Bäche
fehlen fast überall, und mit ihnen die Wiesen in den Tälern (ADR 0015). Alle
von Hand nach der Uraufnahme zu zeichnen dauert lange.

Geprüft wurden:

- **Nur Höhen:** trifft den Lauf bekannter Bäche schon gut, zeichnet aber auch
  Rinnen in Steinbrüchen und trockene Mulden.
- **Nur Talböden der Bodenkarte:** zeigt das Tal, aber weder Lauf noch Richtung.
- **Beides zusammen:** gewählt.

## Entscheidung

- `pnpm --filter @urbarium/tiles streams` berechnet Vorschläge nach
  `packages/tiles/download/baeche`. Der Lauf folgt den Höhen, ein Bach beginnt
  auf einem Talboden mit mindestens 0,15 km² Einzugsgebiet.
- Ein Mensch benennt sie, wirft falsche weg und legt den Rest nach
  `data/lines`. Dort sind es Linien wie jede andere. Wird eine nach der
  Uraufnahme berichtigt, bekommt sie `ground: tal` und verliert `method`.
- Bis dahin gilt `ground: annahme`, das sind höchstens 30 %.
- Linien dürfen mit `method` auf einen Artikel zeigen (ADR 0031). Daran erkennt
  das Skript auch, welche Bäche es selbst berechnet hat.
- Erster Schritt ist nur der fein gezeichnete Ausschnitt um Düssel.

## Konsequenzen

- 20 Bäche kommen dazu, ein weiterer ist verworfen, weil er durch Steinbrüche
  führt.
- Ein Test hält fest, dass die Rechnung die von Hand gezeichneten Gewässer
  wiederfindet: mindestens 95 % ihres Laufs höchstens 100 m entfernt.
- Die Wiesen folgen den neuen Bächen von selbst (ADR 0015).

## Offen

- **Abgleich** der 20 Bäche mit der Uraufnahme.
- **Ganzes Hügelland:** Das wären mehrere tausend Kilometer Bach. Einzelne
  Dateien und Einträge in der Liste taugen dafür nicht mehr.
- **Mühlen:** Aus Einzugsgebiet und Gefälle lässt sich die Wasserkraft
  abschätzen.
