# Schritt 19: Szene

Aus den Daten wird eine Liste von Dingen mit Ort, Maßen und Herkunft. Luftbild und 3D entstehen beide aus ihr.

| | |
| --- | --- |
| Art | Rechnen. Gleiche Eingaben ergeben gleiche Dateien. |
| Gebiet | Je Blatt von 10 × 10 km |
| Braucht | alle Schritte von [01](01-gelaende.md) bis [18](18-landnutzung.md) |
| Ergebnis | Eine Teilszene je Hof, Burg, Kirche und Dorf. Das Format ist noch offen. |

## Was in der Szene steht

Kein fertiges 3D-Modell, sondern Angaben, die sich lesen und vergleichen
lassen. Zum Beispiel: Haus, Stelle, 16 × 7,5 m, First 7 m, Stroh, ergänzt.

| Ansicht | Was sie aus den Daten macht |
| --- | --- |
| 3D | Körper auf dem Gelände |
| Luftbild | dieselben Körper von oben, mit Schatten |
| Karte | eigene Zeichen an denselben Stellen, nicht aus der Szene abgeleitet |

## Damit eine Änderung klein bleibt

1. **Jedes Ding würfelt für sich.** Der Zufall hängt nur an der Kennung des
   Dings. Ein neuer Nachbar ändert nichts.
2. **Kleine Einheiten.** Hof, Burg, Kirche und Dorf sind eigene Teilszenen.
   Bäume und Feldstreifen hängen an ihrer Koordinate.
3. **Jede Kachel kennt ihre Zutaten.** Sie wird nur neu gerechnet, wenn sich in
   ihr oder knapp daneben etwas geändert hat. Der Rand zählt wegen der Schatten.
4. **Handarbeit bleibt.** Eine von Hand gestaltete Teilszene ersetzt die Regel.

## Ablauf

1. Für jeden Ort nachsehen, ob es eine Teilszene von Hand gibt.
2. Alle anderen nach Regel auslegen: Kirche mit Kirchhof, Herrenhof, Höfe nach
   der Zahl der Haushalte, Gassen zum Wegenetz.
3. Bäume, Hecken und Feldstreifen aus der Landnutzung ableiten.
4. Zu jedem Ding die Herkunft festhalten: belegt, erschlossen oder ergänzt.
5. Betroffene Kacheln neu rechnen.

## Fertig, wenn

- [ ] **Regel:** Kein Gebäude steht im Wasser, auf einem Weg oder in einem anderen.
- [ ] **Regel:** Jedes Ding nennt seine Herkunft.
- [ ] **Regel:** Ein zusätzlicher Hof ändert nur Kacheln in seiner Umgebung.
- [ ] **Regel:** Ein zweiter Lauf ergibt dieselbe Szene.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Alles davon im Repo (#121). Der Prototyp vom 28.12.2026 würfelt alle Höfe in
  einer Reihe aus, ein neuer Hof ändert dort alle folgenden
- Regeln für Dörfer und Höfe (#101)
- Regeln für die Fiktion (#95)
