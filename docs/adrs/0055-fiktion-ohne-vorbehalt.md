# ADR 0055: Die Oberfläche erzählt, die Kelle legt frei

Datum: 2027-01-02 · Status: Akzeptiert

## Kontext

Urbarium verhält sich zur historischen Karte wie ein historischer Roman zu einer Abhandlung (ADR 0040). Ein Roman
sagt nicht auf jeder Seite, dass er erfunden ist. Die Karte tut das bisher: „Erfunden. So könnte 1303 jemand hier
gelebt haben“, „Angenommen“, „Mühle, hochgerechnet“, „Rekonstruiert“ hinter fast jedem Eintrag der Liste.

Zugleich sollen alle nachsehen können, was belegt ist. Beides steht heute auf derselben Ebene.

## Entscheidung

Bastians Vorgabe vom 2.1.2027:

1. **Was die Karte zeigt, ist so gewesen.** An der Oberfläche steht kein „könnte“, „hätte“, „angenommen“ oder
   „erfunden“.
2. **Ein Symbol führt in die Tiefe: die Kelle der Archäologen.** Man kratzt an der Oberfläche und dringt zur
   historischen Wahrheit vor. Dort stehen Belege, Quellen, Wahrscheinlichkeit und was erfunden ist.
3. **In Karte, Luftbild und Schrägsicht sitzt es immer links oben** und schaltet auf den Plan um.
4. **Die Kelle gilt für alles,** auch auf Karteikarten von Menschen, Orten und Dingen. Dort öffnet sie die Belege.
5. **Am Anfang wird sie einmal groß eingeführt** und kratzt dabei die Oberfläche weg. Ob auf der Startseite oder als
   Overlay über der Karte, ist noch offen.

### Was sich dadurch an anderen ADRs ändert

| ADR | Bisher | Jetzt |
| --- | --- | --- |
| [0022](0022-belegt-oder-rekonstruiert.md) | Das Overlay beginnt mit „Belegt“ oder „Rekonstruiert“, Listen nennen das Wort auch | Beides steht erst in der Tiefe |
| [0039](0039-bewohner.md) | Wer erfunden ist, ist überall sofort erkennbar | Erkennbar nach einem Tipp auf das Symbol |
| [0040](0040-vier-ansichten.md) | Der Plan ist eine von vier Ansichten | Der Plan ist die Tiefe der drei anderen |

Unverändert bleibt, was erfunden werden darf und was nicht (ADR 0040). In den Daten steht die Herkunft weiter an jeder
Angabe. Die Oberfläche nennt keine Quelle und kein „belegt“, wo es keins gibt.

## Alternativen

- **Jede Angabe kennzeichnen,** wie bisher. Ehrlich, aber niemand kann in die Welt eintauchen.
- **Halbes Haus und halbe Person,** links gestickt, rechts gestrichelt ergänzt. Das Symbol zeigt dann, was man öffnet,
  und jede Art von Eintrag bräuchte ihr eigenes. Die Kelle zeigt, was man tut.
- **Gelüpfte Ecke.** Gut für ein ganzes Bild, weniger für den Text zu einem Menschen.
- **Gar nicht kennzeichnen.** Dann sähe Erfundenes aus wie Geschichte, und niemand könnte es prüfen.

## Konsequenzen

- Die Texte auf Karteikarten, in Listen, Beschriftungen und Ansichten müssen durchgesehen werden. Herkunft und Quellen
  ziehen hinter das Symbol.
- Das Symbol braucht einen Namen in Worten und einen sichtbaren Zustand (ADR 0013).
- Die Entscheidung ist noch nicht umgesetzt.

## Offen

- Ob die Kelle „Freilegen“ und „Zudecken“ heißt. So lautet der Vorschlag.
- **Orte ohne Plan.** Einen Plan gibt es nur für Düssel und Schöller. Was das Symbol sonst auf der Karte tut, ist nicht
  entschieden.
- Wie es in Wirtschaft und Statistik aussieht. Dort steht heute „Das ist ein Modell, keine Überlieferung“
- Ob der Plan aus dem Umschalter verschwindet
- Was mit dem Schalter „Nur Belegtes zeigen“ und den gestrichelten Rändern der Karte geschieht
- Startseite oder Overlay für die Einführung. Geteilte Links führen an der Startseite vorbei, an einem Overlay beim
  ersten Besuch nicht
- Ob die Einführung sagt, dass vieles erfunden ist, so wie „Roman“ auf dem Umschlag steht
