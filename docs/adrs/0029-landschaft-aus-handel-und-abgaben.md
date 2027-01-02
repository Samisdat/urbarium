# ADR 0029: Aus Handel und Abgaben auf die Landschaft schließen

Datum: 2026-12-25 · Status: Vorgeschlagen

## Kontext

Meine Idee: Höfe versorgten sich im Grundsatz selbst, Überschüsse wurden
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
| Bergbausiedlung | Niederwald | 100 ha | Holzertrag aus einer Quelle, Bedarf je Haus angenommen |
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
- Zweiter Befund ist die Bergbausiedlung an der Silberkaule. Sie und drei weitere
  Bergwerke sind auch Orte.
- **Bergwerke sind um 1300 unsicher.** Die Blüte lag im 12. und 13. Jahrhundert, aus
  dem 14. kennt Gechter in der Region keine Grube. Der Grund steht in
  `kindAssumed`.
- Die Karte um Düssel ändert sich nicht, alle Befunde liegen außerhalb.

## Offen

- **Weitere Verhüttungsplätze.** Bekannt, aber noch ohne brauchbare Lage oder Zeit:
  - Kerspetalsperre: zwei Floßöfen, der ältere von 1205 bis 1300. Er kann knapp
    außerhalb des Quadrats liegen.
  - Asmannskotten bei Wermelskirchen: Tutlies und Stapel, Archäologisches
    Korrespondenzblatt 22, 1992, S. 137 ff.
  - Wermelskirchen, Odenthal, Kürten, Overath und Engelskirchen: Gechter 2012 nennt
    nur die Gemeinden. Lagen könnten in seinem Überblick von 2002 stehen
    (Schriftenreihe des Geschichtsvereins Rösrath 32, S. 25 bis 42)
    oder in den Grabungsberichten zur Großen Dhünntalsperre. Rech 1994 ist gelesen
    und nennt keine einzelnen Plätze.
- **Handel mit Eisen aus dem Bergischen:** Rech hält es für wahrscheinlich, dass die
  Barren von 6 bis 10 cm Länge von den Verhüttungsplätzen aus verhandelt wurden. Ohne
  Jahr, Kaufmann und Ort ist das kein Beleg für `data/trade`.
- **Bergbau in Wülfrath:**
  - Drozdzewski, Juch und Heckmann, Hochmittelalterliches Bleibergwerk in
    Wülfrath-Rützkausen entdeckt: S. 164 ist gelesen, S. 162 und 163 fehlen online.
    Offen sind Stelle, Zahl und Tiefe der Schächte.
  - Schächte des 13. Jahrhunderts, die beim Kalkabbau gefunden wurden (Gechter,
    S. 419). Welcher Steinbruch gemeint ist, steht dort nicht.
  - Die Nennung eines Silberbergwerks von 1301: Lütsch 1980, S. 28 lesen und die
    Urkunde suchen. Lütsch nennt einen Hof Eigen. Wesoly sucht ihn 1996 im
    Oberbergischen, ein Ort Eigen lag aber am Steinbruch Rohdenhaus, wo später das
    Bergwerk zutage kam. Gegen 1301 spricht, dass der Bericht Aschenbergs Taschenbuch
    für 1804 anführt. Aschenberg ist für erfundene bergische Geschichte bekannt. Ob
    1301 auf ihn zurückgeht, ist ungeprüft.
- **Fischteiche:** Vorbild für Größe, Staumauer und Flechtzaun ist der ausgegrabene
  Teich der Abtei Werden (`brand-2012-werden`), rund 460 Jahre älter.
- **Abgaben auswerten:** zuerst die Urbare der Abtei Werden.
- **Quellen für die Annahmen** bei Schweinen, Schafen und Pferden.
- Eigene Zeichnung für Niederwald und Hutewald.
