# ADR 0051: Dörfer entstehen in Stufen, Wirtschaft vor Bildern

Datum: 2027-01-01 · Status: Akzeptiert

## Kontext

Düssel und Schöller stehen. Für das große Quadrat ist der Weg dorthin zu teuer: Höfe und Felder
sind von Hand gesetzt, und jede Korrektur kostete ein neues Luftbild. Das Rechnen dauert dagegen
nur Sekunden. Bastian will die billigen Entscheidungen zuerst und danach immer komplexere.

## Entscheidung

| Stufe | Ergebnis | Kosten |
| --- | --- | --- |
| 1 Steckbrief | `data/settlements`, eine Datei je Siedlung, bis zum 2.1.2027 `data/profiles` ([ADR 0054](0054-drei-schichten.md)) | eine Fragerunde |
| 2 Wirtschaft | Kassen, Hofblätter und Rechnungsbuch ohne Szene | Sekunden |
| 3 Nachbarschaft | Lohn, Mühle, Abgaben und Wege zwischen Dörfern | Sekunden |
| 4 Plan | Höfe, Wege und Felder nach Regeln | ein Blick von Bastian |
| 5 Bewohner | gewürfelt | Sekunden, dazu einzelne neue Sätze |
| 6 Bilder | Luftbild und Schrägsicht | Minuten |

- **Mehrere Dörfer laufen zusammen.** Erst wenn alle eine Stufe geschafft haben, beginnt die nächste.
- **Zurück kostet nur die Stufen darunter.** Geht die Wirtschaft nicht auf, ändert sich der Steckbrief.
- **Ein Dorf darf auf jeder Stufe stehen bleiben.** Die meisten Orte im großen Quadrat brauchen kein Luftbild.
- **Der Acker folgt dem Rang** (ADR 0044, Nachtrag). Ab Stufe 4 bekommt er einen Platz auf der Karte.
- **Im mittleren Jahr muss jedes Dorf alle ernähren,** sonst steht die Lücke im Test, bis Bastian entscheidet. Große Überschüsse
  soll dann auch niemand ansammeln. Ein Fronhof behält ein Viertel seines Jahresbedarfs, der Rest geht an seinen Herrn.
- **Im Steckbrief steht zu jeder offenen Frage ein Vorschlag,** damit Bastian nur abweichen muss.

### Stufe 2: Wirtschaft ohne Szene

- **Der Steckbrief wird zur Liste der Häuser.** `stage: 2` schaltet ihn in der Ansicht Wirtschaft frei, dazu hat jedes
  Haus einen Namen. Gerechnet wird mit demselben Code wie für Düssel und Schöller.
- **Einzelhöfe hüten ihre Tiere selbst.** Ein Dorfhirte hätte dort keinen Lohn, Rützkausen hat deshalb keinen.
- **Kleine Höfe pflügen gemeinsam** und halten je ein Pferd wie in Düssel, auch wenn sie verstreut liegen. Angenommen.
  Mit zwei Pferden fehlten jedem etwa 0,1 t Korn, und für den Lohn der Kötter bliebe nichts.
- **Zins aus einer Quelle geht vor.** Wo sie ihn je Hof nennt, steht er im Steckbrief statt des Werts nach Rang.
- **Im Kirchdorf und am Fronhof hütet ein Hirte für alle,** und der Pfarrer pflügt mit den Bauern.
- **Gehört das Land mehreren Herren,** nennt der Steckbrief den Herrn je Haus. Die bekannten stehen in einem Kasten, die
  unbekannten im nächsten.
- **In einer Burg lebt eine Ritterfamilie** mit drei Pferden wie in Schöller, `knights` nennt sie.
- **Ein Fronhof sammelt für seinen Herrn:** Zehnt, Zins und Dienste aus Dorf und Umland gehen an den Hof. Er behält
  seinen Teil vom Zehnt, der Zins geht ganz weiter. Das steht im Steckbrief unter `estate`.

## Alternativen

- **Jedes Dorf für sich fertig bauen,** wie bisher. Zeigt schnell ein Bild, aber jede Regel wird dreimal geändert.
- **Alles sofort für das ganze Quadrat rechnen.** Ohne drei geprüfte Beispiele wüsste niemand, ob die Regeln taugen.

## Konsequenzen

- ADR 0044 rechnet zuerst den Acker und setzt danach die Zahl der Höfe. Im Steckbrief ist es umgekehrt.
  Passt der Acker in Stufe 4 nicht, ändert sich die Zahl der Haushalte noch einmal.
- Je Dorf und Stufe werden Zeit, Handgriffe und Rückfragen notiert (#187).

## Offen

- Ab wie vielen Dörfern eine Stichprobe die Fragerunde ersetzt
