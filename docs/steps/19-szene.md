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

## Regeln

Was wo steht, sagen Regeln, nicht der Code. Beispiel Kirchhof: Ein Weg führt
zur Kirche. Um die Kirche liegen Gräber. Auf dem Weg liegen keine.

Es gibt vier Arten:

| Art | Bedeutung | Beispiel |
| --- | --- | --- |
| `führt zu` | verbindet zwei Dinge | Weg vom Tor des Kirchhofs zur Kirchentür |
| `umgibt` | füllt eine Fläche rundherum | Gräber um die Kirche, dichter nahe der Kirche |
| `liegt an` | braucht die Nähe | Mühle am Bach, Garten am Haus |
| `meidet` | hält Abstand | Gräber meiden Weg, Bäume und Gebäude |

- **Reihenfolge:** Festes zuerst, Füllendes zuletzt: Wasser, Gebäude, Wege,
  Zäune und Mauern, Gärten, Gräber und Bäume. Was schon liegt, hat Vorrang, und
  alles Spätere weicht aus.
- **Belegtes weicht nie.** Steht eine Kirche nachweislich an einer Stelle, muss
  der ergänzte Weg um sie herum.
- **Findet etwas keinen Platz, fällt es weg** und steht im Protokoll. Es wird
  nicht hineingezwängt.
- **Gewohnheit ist kein Gesetz.** Eine Regel kann „immer“ oder „meistens“
  sagen. Gräber liegen immer neben dem Weg, aber nur meistens nach Osten.
- **Jede Regel hat eine Begründung**, mit Quelle oder als eigene Annahme, wie
  die Regeln in `data/rules`.

So könnte eine Regel aussehen, das Format ist noch offen:

```yaml
name: Kirchhof
around: pfarrkirche
steps:
  - path: { from: tor, to: kirchentuer }
  - fill: graeber
    avoid: [weg, gebaeude, baum]
    distance: 0.5
    facing: { direction: osten, strength: meistens }
```

Jede Regel mit `meidet` wird zugleich ein Test: Liegt nach dem Lauf ein Grab
auf dem Weg, bricht er ab.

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
2. Alle anderen nach den Regeln auslegen, in ihrer Reihenfolge: Kirche mit
   Kirchhof, Herrenhof, Höfe nach der Zahl der Haushalte, Gassen zum Wegenetz.
3. Bäume, Hecken und Feldstreifen aus der Landnutzung ableiten.
4. Zu jedem Ding die Herkunft festhalten: belegt, erschlossen oder ergänzt.
5. Betroffene Kacheln neu rechnen.

## Fertig, wenn

- [ ] **Regel:** Kein Gebäude steht im Wasser, auf einem Weg oder in einem anderen.
- [ ] **Regel:** Alle Regeln mit `meidet` und „immer“ sind eingehalten, zum Beispiel kein Grab auf einem Weg.
- [ ] **Regel:** Jedes Ding nennt seine Herkunft.
- [ ] **Regel:** Ein zusätzlicher Hof ändert nur Kacheln in seiner Umgebung.
- [ ] **Regel:** Ein zweiter Lauf ergibt dieselbe Szene.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Alles davon im Repo (#121). Der Prototyp vom 28.12.2026 würfelt alle Höfe in
  einer Reihe aus, ein neuer Hof ändert dort alle folgenden
- Format und Ort der Regeln, vermutlich neben `data/rules`
- Regeln für Dörfer und Höfe (#101)
- Regeln für die Fiktion (#95)
