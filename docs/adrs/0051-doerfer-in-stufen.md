# ADR 0051: Dörfer entstehen in Stufen, Wirtschaft vor Bildern

Datum: 2027-01-01 · Status: Vorgeschlagen

## Kontext

Düssel und Schöller stehen. Für das große Quadrat ist der Weg dorthin zu teuer: Höfe und Felder
sind von Hand gesetzt, und jede Korrektur kostete ein neues Luftbild. Das Rechnen dauert dagegen
nur Sekunden. Bastian will die billigen Entscheidungen zuerst und danach immer komplexere.

## Entscheidung

| Stufe | Ergebnis | Kosten |
| --- | --- | --- |
| 1 Steckbrief | `data/profiles`, eine Seite je Dorf | eine Fragerunde |
| 2 Wirtschaft | Kassen, Hofblätter und Rechnungsbuch ohne Szene | Sekunden |
| 3 Nachbarschaft | Lohn, Mühle, Abgaben und Wege zwischen Dörfern | Sekunden |
| 4 Plan | Höfe, Wege und Felder nach Regeln | ein Blick von Bastian |
| 5 Bewohner | gewürfelt | Sekunden, dazu einzelne neue Sätze |
| 6 Bilder | Luftbild und Schrägsicht | Minuten |

- **Mehrere Dörfer laufen zusammen.** Erst wenn alle eine Stufe geschafft haben, beginnt die nächste.
- **Zurück kostet nur die Stufen darunter.** Geht die Wirtschaft nicht auf, ändert sich der Steckbrief.
- **Ein Dorf darf auf jeder Stufe stehen bleiben.** Die meisten Orte im großen Quadrat brauchen kein Luftbild.
- **Der Acker folgt dem Rang** (ADR 0044, Nachtrag). Ab Stufe 4 bekommt er einen Platz auf der Karte.
- **Im mittleren Jahr muss jedes Dorf alle ernähren,** sonst steht die Lücke im Test, bis Bastian entscheidet.
- **Im Steckbrief steht zu jeder offenen Frage ein Vorschlag,** damit Bastian nur abweichen muss.

## Alternativen

- **Jedes Dorf für sich fertig bauen,** wie bisher. Zeigt schnell ein Bild, aber jede Regel wird dreimal geändert.
- **Alles sofort für das ganze Quadrat rechnen.** Ohne drei geprüfte Beispiele wüsste niemand, ob die Regeln taugen.

## Konsequenzen

- ADR 0044 rechnet zuerst den Acker und setzt danach die Zahl der Höfe. Im Steckbrief ist es umgekehrt.
  Passt der Acker in Stufe 4 nicht, ändert sich die Zahl der Haushalte noch einmal.
- Die Ansicht Wirtschaft muss ohne Szene auskommen.
- Je Dorf und Stufe werden Zeit, Handgriffe und Rückfragen notiert (#187).

## Offen

- Ab wie vielen Dörfern eine Stichprobe die Fragerunde ersetzt
