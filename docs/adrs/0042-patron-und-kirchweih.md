# ADR 0042: Patron und Kirchweih einer Kirche

Datum: 2026-12-29 · Status: Vorgeschlagen

## Kontext

Die Bewohner einer Karte sollen feiern (ADR 0039), und das ganze Kirchspiel am
selben Tag. Dafür braucht jede Kirche einen Festtag. Eigentlich ist das der
Jahrestag ihrer Weihe. Der ist rund um Düssel bisher nur für Haan bekannt. Den
Patron kennt man öfter, meist aber erst aus späterer Zeit.

## Entscheidung

1. **Patron und Kirchweih sind Abschnitte bei der Kirche**, wie der Kirchhof
   (ADR 0034). So lassen sie sich in solarsteinn prüfen.
2. **Der Festtag eines Heiligen steht einmal**, in `data/saints`.
3. **Ist der Tag der Weihe überliefert, ist er die Kirchweih.** Sonst nimmt der
   Build den Festtag des Patrons an und sagt das dazu.
4. **Ohne Patron und Weihetag gibt es keine Kirchweih.** `pnpm check:data` nennt
   die Kirchen, denen der Patron fehlt.
5. **Wochentag und Abstand zu Ostern** rechnet der Build für das Jahr der Karte
   aus, im julianischen Kalender.

### Die Zahl

| Grund | Bedeutung | Geprüft |
| --- | --- | --- |
| `zeitgenoessisch` | Eine Quelle bis 1350 nennt den Patron | 90 |
| `spaeter` | Der Patron ist erst danach genannt | 60 |
| `inschrift` | Der Tag der Weihe ist überliefert | 80 |
| `patronstag` | Kirchweih nur aus dem Patron erschlossen | 30 |

Alle Werte sind gesetzt. Ungeprüft zählt wie überall die Hälfte, und die Art der
Quelle zählt mit (ADR 0031).

## Alternativen

- **Die heutige Kirmes nehmen.** In Haan liegt sie Ende September und passt weder
  zum Tag der Weihe noch zum Patron.
- **Die Kirchweih auch ohne Weihetag eintragen.** Dann stünde derselbe Tag in
  vielen Dateien und sähe belegt aus.
- **Einen Tag würfeln, wo der Patron fehlt.** Das kommt frühestens mit den
  Bewohnern und gehört dann nicht zu den belegten Daten.

## Offen

- Die Festtage stehen bei Grotefend, dort für alle Bistümer. Ein Abgleich mit dem
  Kölner Kalender fehlt
- Ob die später genannten Patrone um 1300 schon galten
- Ob ein Fest unter der Woche am Tag selbst oder am Sonntag gefeiert wurde
