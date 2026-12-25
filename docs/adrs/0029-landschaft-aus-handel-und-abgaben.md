# ADR 0029: Aus Handel und Abgaben auf die Landschaft schließen

Datum: 2026-12-25 · Status: Vorgeschlagen

## Kontext

Bastians Idee: Höfe versorgten sich im Grundsatz selbst, Überschüsse wurden
gehandelt. Dann sagt, was geliefert oder gehandelt wurde, auch etwas über das Land.
ADR 0016 kann das schon ausdrücken, kannte aber nur Wald ohne nähere Angabe und nur
die Pferdezucht als Tätigkeit.

## Entscheidung

### Was als Hinweis zählt

- **Funde und Abgaben am Ort** werden Befunde. Sie hängen an einer Stelle.
- **Handel allein wird kein Befund.** Die Herkunft der Ware ist meist nicht genannt
  (ADR 0028). Die Wolle in unseren Belegen kam aus England.
- **Abgaben sind kein Maß für den Überschuss.** Sie waren Pflicht. Sie zeigen, dass
  es etwas gab, nicht wie viel.

### Arten von Wald

- **`niederwald`**: alle paar Jahre geschlagen, für Brennholz und Kohle.
- **`hutewald`**: Weide unter Eichen und Buchen.
- Beide sind auch `wald`. „Wald“ und „Niederwald“ an derselben Stelle widersprechen
  sich nicht, „kein Wald“ und „Niederwald“ schon.
- „Kein Niederwald“ schließt anderen Wald nicht aus.
- Auf der Karte sehen alle Wälder vorerst gleich aus.

### Regeln

| Tätigkeit | Nutzung | Fläche | Grundlage |
| --- | --- | --- | --- |
| Eisenverhüttung | Niederwald | 8 ha | Kohlebedarf aus Quellen, Menge an Eisen angenommen |
| Schweinemast | Hutewald | 20 ha | angenommen |
| Schafhaltung | Weide | 15 ha | angenommen |

Braucht eine Tätigkeit Wald, nimmt das Modell zuerst Stellen, die ohnehin nach Wald
aussehen. Der Waldanteil insgesamt bleibt gleich (ADR 0015).

### Weitere Änderungen

- Befunde brauchen jetzt `precision` wie Orte (ADR 0025).
- Tätigkeiten wirken auch in der Übersicht für das ganze Quadrat.

## Konsequenzen

- Erster Befund ist die Verhüttung in Strünken an der Dhünn. Der Hof gehörte 1340
  St. Gereon und ist auch als Ort eingetragen.
- Die Karte um Düssel ändert sich nicht, Strünken liegt außerhalb.

## Offen

- **Weitere Verhüttungsplätze.** Bekannt, aber noch ohne brauchbare Lage oder Zeit:
  - Kerspetalsperre: zwei Floßöfen, der ältere von 1205 bis 1300. Er kann knapp
    außerhalb des Quadrats liegen.
  - Asmannskotten bei Wermelskirchen: Tutlies und Stapel, Archäologisches
    Korrespondenzblatt 22, 1992, S. 137 ff.
  - Wermelskirchen, Odenthal, Kürten, Overath und Engelskirchen: Gechter, nur die
    Orte sind bekannt. Aufsätze liegen bei der UB Heidelberg, die Seite sperrt
    automatische Zugriffe.
- **Abgaben auswerten:** zuerst die Urbare der Abtei Werden.
- **Quellen für die Annahmen** bei Schweinen, Schafen und Pferden.
- Eigene Zeichnung für Niederwald und Hutewald.
