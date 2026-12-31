# ADR 0023: Tatsachen mit Datum, Karten als Zeitschnitt

Datum: 2026-12-24 · Status: Akzeptiert

## Kontext

Die Karte zeigt das Jahr 1300. Später sollen vielleicht andere Zeiten
dazukommen. Bisher standen 1300, das Fenster von 1250 bis 1350 und das Jahr
1500 fest im Code. Art, Lage und Einwohner eines Orts hatten kein Datum.

## Entscheidung

Ich habe am 2026-12-24 zugestimmt. Vier Dinge sind getrennt:

| Teil | Was es ist | Wo es steht |
| --- | --- | --- |
| Tatsache | Nennung mit Jahr und Quelle, gilt für jede Karte | `## Nennung …` in `data/places` |
| Annahme | Was sich ändern kann, mit Zeitraum | Kopf der Orte, Linien, Gelände |
| Zeitschnitt | Jahr einer Karte und was dafür gilt | `data/periods/1300.md` |
| Ergebnis | Prozent, Art, belegt oder rekonstruiert | berechnet, nie eingetragen |

Karte = Tatsachen + Annahmen + Zeitschnitt.

### Tatsachen

Wie genau eine Nennung in Zeit und Raum ist, steht im Kopf der Datei (ADR 0025).
Sie sagt aber nie, wie viel sie wert ist. Das hängt vom Zeitschnitt ab: Die
Uraufnahme von 1846 ist für 1840 ein direkter Beleg, dass es einen Ort gab. Für
1300 ist sie nur ein schwacher Hinweis.

### Annahmen

- `valid` nennt `from`, `until` oder beides und immer eine Begründung.
- `from` zählt mit, `until` nicht mehr. So schließen zwei Zeiträume ohne Lücke an.
- **Ohne `valid` gilt eine Annahme nur für 1300.** Dafür wurde sie geschrieben.
  So behauptet kein alter Eintrag etwas über 1600.
- Ein Ort steht nur auf der Karte, wenn für ihr Jahr Art und Lage bekannt sind.
  Eine Wüstung ist ein Ort, dessen letzte Art ein `until` hat.

### Zeitschnitt

Eine Datei nennt Jahr, Fenster, das Jahr, ab dem Quellen als sehr spät gelten,
und die Mengen für die Landnutzung. Eine Begründung ist Pflicht. Dichten für
Hochgerechnetes (ADR 0020) kommen dazu, sobald es gebaut ist.

## Konsequenzen

- Die Karte von 1300 ändert sich nicht.
- Eine zweite Karte braucht eine Datei in `data/periods` und Zeiträume an den
  Annahmen. Die Nennungen bleiben, wie sie sind, samt Urteilen aus solarsteinn.

**Seit dem 2026-12-31 zeigt die erste Karte 1303 statt 1300 (ADR 0041).** Wo hier
1300 steht, gilt jetzt 1303, auch für Annahmen ohne `valid`. Die Datei heißt
`data/periods/1303.md`.

## Offen

Erst nötig, wenn eine zweite Karte kommt:

- **Prozent für Lage und Verlauf:** Die Werte der Gründe `karte`, `verlauf` und
  `tal` sind für 1300 gedacht. Für 1840 wäre die Uraufnahme viel mehr wert.
- **Linien** gelten ohne Überrest immer als zurückgeschrieben, außer die Forschung
  hat ihren Verlauf rekonstruiert.
- **Lage:** Ein Ort hat nur eine. Zog er um, braucht es zwei Einträge.
- **Rechte** haben einen Anfang, aber kein Ende.
- **Quellen für `valid`:** Bisher ist nur die Begründung Pflicht.
- **Befunde** (ADR 0016) zählen je nach Jahr der Nennung anders, haben aber kein
  Ende.
- **Höhen, Hofstellen und alte Wälder** sind Eingaben für das Modell und haben
  keinen Zeitraum.
- **Seite:** Texte und Titel nennen 1300, Kacheln gibt es nur für ein Jahr. Ein
  Zeitregler ist nicht geplant.
