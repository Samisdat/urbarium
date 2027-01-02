# ADR 0050: Eine fünfte Ansicht zeigt, wer wovon lebt

Datum: 2027-01-01 · Status: Akzeptiert

## Kontext

Korn, Abgaben, Gewerke und Lohn stehen im Modell ([Schritt 20](../steps/20-pruefung.md)), aber niemand
kann sie im Zusammenhang sehen. Ich brauche das zur Kontrolle, und für Nutzer erklärt es, wie ein Dorf
funktionierte: dass Korn aus dem Dienstlehen kommt und der Zehnt nach Köln geht.

Zwei Runden mit je zehn Entwürfen gingen voraus. Der ersten fehlten klare Einheiten.

## Entscheidung

### Der Weg

| Ebene | Zeigt |
| --- | --- |
| Region | Dorf, Hof des Grundherrn und Ritter als getrennte Kassen, mit allem, was dazwischen fließt |
| Dorf | jeden Haushalt: Wie viel von dem, was er braucht, hat er? |
| Hofblatt | vier Konten mit Zugang und Abgang: Korn, Vieh, Geld und Arbeit |

- **Ein Schema statt einer Karte.** Wo ein Hof liegt, zeigen die anderen Ansichten.
- **Das Hofblatt ist eine Karteikarte** wie alle anderen und öffnet sich am selben Platz.
- **Ein Rechnungsbuch** zeigt alle Zahlen in einer Tabelle, zur Kontrolle und für alle, die tiefer wollen.
- **Die Ernte ist umschaltbar:** schlecht, mittel, gut. Sie gilt für alle Ebenen.
- **Ein Spielbrett je Haushalt** steht in den anderen Ansichten auf der Karteikarte des Hofs und führt
  zum Hofblatt.

### Was die Ansicht sagen darf

- **Sie ist ein Modell, keine Überlieferung.** Das steht im Text der Ansicht, die Gründe stehen im Hofblatt.
- **Was offen ist, heißt offen.** Fehlt den Köttern Lohnarbeit, bleibt die Lücke sichtbar und wird nicht mit
  einem erfundenen Arbeitgeber gefüllt. Seit dem Nachtrag zu ADR 0044 gibt es sie nur noch nach schlechten Ernten.
- **Die Kassen bleiben getrennt.** Der Hof gehört dem Stift, die Ritter leben vom Grafen.
- **Ein Test prüft, dass alles aufgeht:** Was über die Grenze einer Kasse fließt, passt zu dem, was ihren
  Haushalten bleibt.

## Alternativen

- **Ströme auf der Karte zeichnen.** Köln und Essen liegen weit außerhalb, und die Höfe lägen unter den Pfeilen.
- **Alles auf einer Seite.** Auf dem Handy nicht lesbar.
- **Nur das Rechnungsbuch.** Zur Kontrolle genug, aber niemand sonst versteht daran das Dorf.

## Konsequenzen

- Jede Art von Haushalt braucht eine Datei in `data/means`, sonst schlägt der Build fehl.
- Gehören Grundherr und Zehnt in einem Dorf verschiedenen Herren, braucht die Zeichnung einen Kasten mehr.
  Bis dahin schlägt der Build fehl.
- Die Zeichnung sagt nichts, was nicht auch als Liste in Worten dasteht (ADR 0013).

## Offen

- Wege für Abgaben: Ein Tag Fahrt ist ein Tag ohne andere Arbeit
- Die Tage, die das Amt des Honnen kostet (ADR 0039)
- Garten, Milch, Eier und Fleisch in der Bilanz
- Ebene und Erntejahr stehen noch nicht in der Adresse
