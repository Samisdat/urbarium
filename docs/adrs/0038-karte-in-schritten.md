# ADR 0038: Eine Karte in festen Schritten

Datum: 2026-12-28 · Status: Vorgeschlagen

## Kontext

Die Karte wächst in Ausbaustufen (Meilensteine „stage 01“ bis „stage 10“). Jede
Stufe braucht dieselben Schichten: Gelände, Boden, Wasser, Straßen, Orte und
Nutzung. Bisher ist nur bei Bächen und Wald aufgeschrieben, wie sie entstehen.
Ich will die Grundlage reproduzierbar haben und jede Stufe auf dieselbe Weise
erzeugen.

Meine erste Reihenfolge hatte 13 Schritte mit dem Wald an fünfter Stelle. Das
Modell verteilt den Wald aber nach der Entfernung zu Höfen und Orten. Außerdem
fehlten Kirchen, Grundherren, kleine Wege und die offene Flur.

## Entscheidung

- **20 Schritte und einer für die Rohdaten**, immer in derselben Reihenfolge.
  Die Anleitungen stehen in [`docs/steps`](../steps/README.md), eine Datei je
  Schritt, alle gleich aufgebaut.
- **Der Wald entsteht in zwei Schritten.** Schritt 5 sammelt Hinweise. Schritt
  18 berechnet Wald, Acker, Wiese und Weide, wenn alle Höfe bekannt sind.
- **Reproduzierbar heißt zweierlei.** Gerechnetes ist bei gleichen Eingaben
  gleich. Bei Gelesenem stehen Quellenliste und Vorgehen fest.
- **Eine Szene für Luftbild und 3D** entsteht in Schritt 19. Sie ist eine
  Liste von Dingen mit Maßen und Herkunft, kein fertiges Modell. Die Karte
  behält ihre eigenen Zeichen (ADR 0006).
- **Änderungen bleiben klein.** Jeder Hof ist eine eigene Teilszene mit eigenem
  Zufall, und nur betroffene Kacheln werden neu gerechnet.
- **Einmal würfeln, dann festhalten.** Was für einen Hof gewürfelt wurde, steht
  danach im Repo und wird nur noch gelesen. So erkennt man die Karte wieder. Neue
  Regeln gelten nur für neue Höfe, neu gewürfelt wird nur auf Wunsch. Ein neuer
  Beleg ersetzt das Gewürfelte.
- **Regeln legen die Szene aus**, als lesbare Daten mit Begründung: Ein Weg führt
  zur Kirche, Gräber umgeben sie. Auf einer Fläche liegt grundsätzlich nur ein
  Ding, Ausnahmen wie eine Brücke sind eingetragen. Ein Test prüft das für
  alles, auch für Arten, die später dazukommen.
- **Erst prüfen, dann rendern.** Schritt 20 fragt, ob die Landwirtschaft eines
  Blatts ihre Menschen ernährt, Abgaben und Dienste leistet und ihren Überschuss
  loswird, und ob seine Rechte in der Szene zu sehen sind. Bei einem Fehler wird
  nicht gerendert. Die Fehler sind die Rückmeldung für die nächste Runde.
- **Mengen je Blatt.** Der Anteil Wald gilt je Blatt, nicht für das ganze
  Gebiet. Sonst verschiebt ein neuer Hof weit entfernt den Wald.
- **Gebiet:** Zusammenhängendes wie Flüsse und Fernstraßen für die ganze
  Stufe, Kleinteiliges wie Höfe je Blatt von 10 × 10 km.
- **Korrekturen liegen getrennt** vom Berechneten und werden danach angewendet.
- **Ergänzt wird in einem eigenen Schritt** nach allem Belegten und vor der
  Landnutzung, denn auch ergänzte Höfe brauchen Acker.
- **Abnahme** über Treffer am Referenzgebiet, automatische Regeln und eine
  Stichprobe, die bei 60 Einträgen beginnt und sinkt.
- **Zwei Referenzgebiete:** Düssel für das Hügelland und das Blatt 340-5680 um
  Kaiserswerth für die Rheinebene. Gemessen wird in beiden getrennt.
- **Rohdaten** liegen als eigene Kopie in R2, die Prüfsummen in Git.

## Alternativen

- **Alles auf Knopfdruck.** Quellen zu lesen lässt sich nicht so festlegen,
  dass immer dasselbe herauskommt.
- **Ergänzen in jedem Schritt.** Erfundenes würde dann die nächsten Schichten
  beeinflussen, bevor alles Belegte bekannt ist.
- **Der Wald ohne Höfe.** Einfacher, aber ungenauer.
- **Bei jedem Lauf aus der Kennung neu berechnen.** Braucht keine Dateien, aber eine
  geänderte Regel würde viele Höfe auf einmal verändern.
- **Ein 3D-Modell als Grundlage, auch für die Karte.** In einem Modell geht
  verloren, was belegt ist. Es lässt sich in Git kaum vergleichen, und von oben
  gesehen ergibt es ein Luftbild, keine Karte.

## Konsequenzen

- Das Repo wächst mit jedem fertigen Blatt um die festgehaltenen Entscheidungen.
  Die Anteile auf der Karte können von den aktuellen Regeln abweichen.
- ADR 0035 ändert sich: Ein von Hand berichtigter Bach wird eine Korrektur. Das
  Skript überspringt ihn nicht mehr.
- Einige Schritte haben noch kein Skript. Jede Anleitung nennt, was fehlt.
- Die Quellenlisten in Fassung 1 sind seit dem 2026-12-31 freigegeben. Eine neue
  Quelle heißt neue Fassung und neue Freigabe.

## Offen

- Ob auch die Stellen aus Schritt 16 festgehalten werden. ADR 0020 berechnet sie
  bei jedem Lauf, dieselbe Überlegung spricht dagegen
- Grenze von 3 Fehlern je 60 und die Stufen 40, 30 und 20
- Format der Szene und ihrer Regeln
- Ob der Anteil Wald je Blatt verschieden sein soll, etwa Ebene und Hügelland
- Trefferquoten für Wälder und Höfe, bisher gesetzt
- Wie die Bäche in der Rheinebene entstehen. Das Verfahren aus ADR 0035 taugt
  dort kaum, Kaiserswerth wird das zeigen
