# ADR 0008: Belegt, erschlossen, vermutet

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Für 1300 ist vieles nur ungefähr bekannt. Nur Belegtes zu zeigen, ließe
große Teile der Karte leer. Lücken unmarkiert zu füllen, machte Echtes und
Erfundenes ununterscheidbar.

## Entscheidung

Jeder Eintrag trägt eine von drei Stufen. Die Stickerei zeigt sie an:

| Stufe | Darstellung | Beispiel |
| --- | --- | --- |
| belegt | durchgehender Rand | Pfarrkirche im Liber valoris |
| erschlossen | gestrichelter Rand | Hof aus einer Liste von 1220 |
| vermutet | gepunkteter Rand | Verlauf der Kölnischen Landstraße |

Geändert und von Bastian bestätigt am 2026-12-23: Vorher blieben
erschlossene und vermutete Dinge ohne Farbe. Solange fast alles vermutet ist,
ging damit die Optik der gestickten Buchseite verloren. Jetzt ist jedes Motiv
farbig, nur der Rand zeigt die Stufe. Liste und Ebenenschalter nennen seit
ADR 0022 nur noch „Belegt“ oder „Rekonstruiert“.

### Regel für die Stufe

Seit ADR 0019 folgt die Stufe aus einer Wahrscheinlichkeit in Prozent. Der Kern
dieser Regel gilt weiter.

- **belegt**: Eine Quelle von 1250 bis 1350 nennt es, oder es wird davor und
  danach genannt (Klammer).
- **erschlossen**: Es wird nur davor oder nur danach genannt.
- **vermutet**: Es gibt keine direkte Quelle, nur Indizien.

### Denkmäler als Anker

Steht ein Bau heute noch und ist er in Teilen nachweislich vor 1350
entstanden, ist die Klammer geschlossen: Existenz und Lage gelten als belegt.
Die Datierung braucht eine Quelle. Der Eintrag in einer Denkmalliste allein
reicht nicht, er sagt nichts über das Alter.

### Existenz und Lage

Dass es etwas gab und wo es lag, wird getrennt eingestuft. Die Karte zeigt
die schwächere der beiden Stufen, die Infokarte nennt beide. Beispiel: Die
Kölnische Landstraße ist seit 1065 bezeugt, ihr Verlauf ist umstritten. Sie
erscheint deshalb als vermutet.

### Einträge

- Jeder Eintrag nennt Jahr, Quelle und eine kurze Begründung der Stufe.
- Zierde wie Bäume, Tiere und Reiter ist erlaubt, aber nie anklickbar.

## Konsequenzen

- Die Stufen sind ohne Farbe unterscheidbar.
- Die Karte kann auf „nur Belegtes“ gefiltert werden (ADR 0022).
- Ohne Quelle oder Begründung kommt kein Eintrag in die Daten.

## Offen

- Wie weit die beiden Nennungen einer Klammer auseinanderliegen dürfen.
