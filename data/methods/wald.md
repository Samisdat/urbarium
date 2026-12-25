---
title: Wie wir den Wald von 1300 schätzen
summary: Keine Karte zeigt den Wald um 1300. Wir setzen eine Menge aus der Forschung an und verteilen sie nach Hinweisen im Gelände.
sources: [bork-1998, mies-2000, uraufnahme-1846, geobasis-dgm]
adrs: ['0015', '0016', '0029']
---

# Wie wir den Wald von 1300 schätzen

Eine Karte des Waldes um 1300 gibt es nicht. Auch Pollenprofile, aus denen
sich der Wald einer Gegend ablesen ließe, fehlen im Bergischen Land
weitgehend. Ließen wir den Wald weg, sähe die Karte falsch aus. Deshalb
schätzen wir ihn. Keine einzelne Waldfläche auf der Karte ist belegt, und
deshalb lässt sich auch keine antippen.

## Wie viel Wald

Wir setzen 20 % der Fläche als Wald an.

- Bork nennt für Mitteleuropa um 1300 rund 15 % Wald. Wir kennen die Zahl
  bisher nur aus zweiter Hand (`bork-1998`).
- Im Bergischen lagen die Weiler mit wenigen Höfen zwischen Waldstreifen
  (`mies-2000`, S. 20). Deshalb setzen wir etwas mehr an als Bork.
- Plausibel sind 15 bis 30 %. Um Düssel bedeckt der Wald der Uraufnahme von
  1846 etwa 16 % (`uraufnahme-1846`).

Die Zahl steht in `data/periods/1300.md`. Ändert sie sich, rechnet sich die
Karte neu.

## Wo der Wald steht

Um Düssel, Schöller und Gruiten teilen wir das Land in Felder zu 32 m. Für
jedes Feld zählen drei Hinweise:

1. **Dort war 1846 Wald.** Das ist der stärkste Hinweis. Wald, der 1846
   stand, kann älter sein. Wald, der damals schon gerodet war, fehlt dafür.
2. **Der Hang ist steil.** Wir nehmen an, dass steile Hänge eher Wald blieben
   als Acker wurden. Die Hänge kommen aus dem Geländemodell (`geobasis-dgm`).
3. **Der nächste Hof ist weit.** Ab etwa 600 m von einem Hof zählt dieser
   Hinweis voll.

Wir gewichten die Hinweise, glätten sie, damit zusammenhängende Wälder
entstehen, und nehmen die besten Felder, bis 20 % erreicht sind. Vorher
bekommen Bachtäler Wiese: Was bis 3 m über dem nächsten Bach liegt, sehen wir
als nass an.
Die Gewichte sind eine eigene Annahme. Sie stehen in
`packages/tiles/src/landuse.ts`.

## Das ganze Quadrat

Außerhalb von Düssel kennen wir weder die Höfe noch den Wald von 1846. Hier
rechnen wir gröber, mit Feldern zu 50 m:

- Die Menge ist dieselbe, 20 % der Fläche.
- Wald steht nur auf den steilsten Hängen.
- In der flachen Rheinebene fehlt er deshalb, obwohl es dort sicher Wald gab.
  Das ist eine bekannte Schwäche.

## Was Quellen ändern

Wenn eine Quelle etwas über eine Stelle sagt, schlägt sie das Modell:

- **Ein Befund** legt fest, dass dort Wald war oder nicht. Er steht in
  `data/findings`.
- **Eine Tätigkeit** braucht Wald in der Nähe. Eine Eisenhütte brauchte
  Holzkohle aus Niederwald, die Schweinemast Eicheln und Bucheckern aus
  Hutewald. Die Regeln dafür stehen in `data/rules`. Mehrere ihrer Zahlen sind
  noch eigene Annahmen, die Dateien sagen, welche.
- Die Gesamtmenge bleibt dabei gleich. Was ein Befund an Wald verdrängt,
  entsteht an der nächstbesten Stelle.

## Was noch fehlt

- Die Bodenkarte. Sie wäre der wichtigste Hinweis, vor allem auf Löss und auf
  nasse Böden.
- Der Wald der Uraufnahme für das ganze Quadrat. Das Land bietet ihn als
  Datensatz an, die Lizenz ist noch zu prüfen.
- Ortsnamen auf -scheid, -rath und -heide, die auf Rodung oder Heide deuten.
- Eigene Zeichen für Niederwald und Hutewald. Bisher sehen alle Wälder gleich
  aus.
