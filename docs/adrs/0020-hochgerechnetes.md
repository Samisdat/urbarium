# ADR 0020: Hochrechnen, was es gegeben haben muss

Datum: 2026-12-24 · Status: Vorgeschlagen

## Kontext

Köhlereien und Fischteiche sind für 1300 in unserem Gebiet kaum einzeln
nachweisbar. Trotzdem gab es sie sicher. Lassen wir sie weg, zeigt die Karte
eine falsche Landschaft. Zeichnen wir sie ohne Hinweis ein, täuschen wir einen
Fund vor.

ADR 0019 passt hier nicht: Dort ist unsicher, ob es einen Ort gab. Hier ist die
Sache fast sicher und nur die Stelle fast beliebig.

## Entscheidung

Es gibt eine eigene Art von Eintrag: **hochgerechnet**. Er hat keine Nennung,
sondern eine Belegkette aus drei Gliedern.

| Glied | Frage | Beleg | Prozentzahl |
| --- | --- | --- | --- |
| 1. Vorkommen | Gab es das hier um 1300? | Quelle zur Region oder zur Zeit | nach Grund, wie in ADR 0019 |
| 2. Hochrechnung | Wie viele auf der ganzen Fläche? | Quelle mit einer Dichte, sonst Annahme | nach Grund, wie in ADR 0019 |
| 3. Platzierung | Warum gerade hier? | Regel, etwa „im Wald, nah am Bach“ | wird berechnet |

### Die Platzierung

- Das Skript sucht alle Stellen, die zur Regel passen, und verteilt die Anzahl
  darauf. Gleiche Daten ergeben immer dieselben Stellen.
- Die Prozentzahl der Stelle ist die Chance, dass im Umkreis von 200 m
  wirklich eine lag: Anzahl × Kreisfläche ÷ passende Fläche. Bei 5 Teichen auf
  10 km² passender Fläche sind das rund 6 %.
- Sie darf klein sein. Genau das soll man sehen.

### Echte Funde gehen vor

- Ein Befund aus einer Quelle (ADR 0016) kommt an seine Stelle und zählt auf
  die Anzahl an. Ein hochgerechneter Eintrag fällt dafür weg.
- Sagt ein Befund „ist-nicht“, bleibt die Stelle frei.

### Vermerk

Jeder hochgerechnete Eintrag ist anklickbar und trägt oben im Overlay einen
Vermerk. Vorschlag:

> **Stellvertretend eingezeichnet.** Köhlereien gab es hier um 1300 sehr
> wahrscheinlich. Wo genau, weiß niemand. Diese Stelle ist plausibel, aber
> nicht belegt.

Darunter steht die Belegkette mit ihren drei Zahlen und Quellen. In der Liste
stehen sie gesammelt als „Stellvertretend“, nicht zwischen den Orten.

### Im Datenmodell

Eine Datei je Sache in `data/projections`, nicht je Stelle:

```yaml
name: Köhlerei
occurrence:
  ground: region
  sources: [id-der-quelle]
density:
  perSquareKilometre: 0.2 bis 0.5
  ground: angenommen
  sources: []
placement:
  usage: wald
  distanceToBrook: höchstens 300
  distanceToPlace: mindestens 500
  reason: Köhler brauchten Holz und Löschwasser.
```

Die Zahlen sind ein Beispiel für die Form, keine Daten. Geprüft wird die Datei
als Ganzes, nicht jede Stelle.

## Konsequenzen

- ADR 0008 verlangt für jeden Eintrag eine Nennung. Davon ist Hochgerechnetes
  ausgenommen, eine Quelle für das Vorkommen braucht es trotzdem.
- Auf der Karte muss man Hochgerechnetes ohne Antippen erkennen, auch ohne
  Farbe. Der gepunktete Rand ist schon vergeben.
- Wächst die Karte, wächst die Anzahl mit der Fläche.
- Die 110 Einzelhöfe von 1846 sind ein ähnlicher Fall und könnten später
  denselben Vermerk bekommen.

## Stand

Seit dem 31.12.2026 stehen Mühle, Schmiede und Kalkofen in der Szene von Düssel.
Bastian hat das mit dem Vermerk „hochgerechnet“ freigegeben. Abweichungen vom
Entwurf oben:

- Die Glieder in `data/projections` haben je einen Satz und Quellen. Zahlen und
  Prozente fehlen noch.
- Dazu kommt ein viertes Glied: warum das Ding so aussieht.
- Die Stellen sind von Hand gesetzt, ein Skript gibt es noch nicht.

## Offen

- Wie Hochgerechnetes auf der Karte aussieht. Der Schalter „Nur Belegtes
  zeigen“ (ADR 0022) blendet es in jedem Fall aus.
- Quellen für die Dichte. Ohne sie ist Glied 2 nur angenommen.
- **Bausteine für die Köhlerei** (ADR 0029): KuLaDig nennt bei Radevormwald und
  Hückeswagen einen Verhüttungsbezirk mit Waldschmieden des 13. Jahrhunderts in den
  Quellmulden der Bäche und Meilerplätzen in den Wäldern daneben
  ([Objekt](https://www.kuladig.de/Objektansicht/A-EK-20080730-0131)). Auch
  Gechter (2012, S. 418) setzt die Öfen an die Oberläufe der Bäche. Das belegt
  Vorkommen und Platzierung, aber keine Dichte.
- **Bausteine für die Eisenverhüttung** nach Rech (1994, S. 24):
  - Vorkommen: im Oberbergischen ist mit einer hohen Dichte zu rechnen. Eine Zahl
    nennt er nicht. Gründlich untersucht ist auch die Große Dhünntalsperre.
  - Platzierung: einzeln oder in Gruppen, in Quellmulden oder an schnell fließenden
    Bächen in der Talaue.
  - Erz: an der Dhünn Brauneisenstein, der in Knollen dicht unter der Oberfläche im
    Lehm lag. Gruben muss man dort also nicht zeichnen.
  - Aussehen: Schachtofen mit Steinmantel, innen rund 0,4 m weit und etwa 1 m hoch,
    mit Schlackengrube und Schmiede daneben.
- Kohlenmeiler standen nur kurz an einer Stelle. Gezeigt wird ein Platz, kein
  dauerhafter Betrieb.
