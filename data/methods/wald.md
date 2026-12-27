---
title: Wie ich den Wald von 1300 schätze
summary: Keine Karte zeigt den Wald um 1300. Ich setze eine Menge aus der Forschung an und verteile sie nach Hinweisen im Gelände.
sources: [bork-1998, mies-2000, uraufnahme-1846, geobasis-dgm, bodenkarte-bk50]
adrs: ['0011', '0015', '0016', '0029']
---

# Wie ich den Wald von 1300 schätze

Eine Karte des Waldes um 1300 gibt es nicht. Auch Pollenprofile, aus denen
sich der Wald einer Gegend ablesen ließe, fehlen im Bergischen Land
weitgehend. Ließe ich den Wald weg, sähe die Karte falsch aus. Deshalb
schätze ich ihn. Keine einzelne Waldfläche auf der Karte ist belegt, und
deshalb lässt sich auch keine antippen.

## Wie viel Wald

Ich setze 20 % der Fläche als Wald an.

- Bork nennt für Mitteleuropa um 1300 rund 15 % Wald. Ich kenne die Zahl
  bisher nur aus zweiter Hand (`bork-1998`).
- Im Bergischen lagen die Weiler mit wenigen Höfen zwischen Waldstreifen
  (`mies-2000`, S. 20). Deshalb setze ich etwas mehr an als Bork.
- Plausibel sind 15 bis 30 %. Um Düssel bedeckt der Wald der Uraufnahme von
  1846 etwa 16 % (`uraufnahme-1846`).

Die Zahl steht in `data/periods/1300.md`. Ändert sie sich, rechnet sich die
Karte neu.

## Wo der Wald steht

Um Düssel, Schöller und Gruiten teile ich das Land in Felder zu 32 m. Für
jedes Feld zählen vier Hinweise:

1. **Dort war 1846 Wald.** Das ist der stärkste Hinweis. Wald, der 1846
   stand, kann älter sein. Wald, der damals schon gerodet war, fehlt dafür.
2. **Der Hang ist steil.** Ich nehme an, dass steile Hänge eher Wald blieben
   als Acker wurden. Die Hänge kommen aus dem Geländemodell (`geobasis-dgm`).
3. **Der nächste Hof ist weit.** Ab etwa 600 m von einem Hof zählt dieser
   Hinweis voll.
4. **Der Boden ist mager.** Dieser Hinweis ergänzt die anderen und zählt nur
   halb so viel wie der Wald von 1846. Mehr dazu im nächsten Abschnitt.

Ich gewichte die Hinweise, glätte sie, damit zusammenhängende Wälder
entstehen, und nehme die besten Felder, bis 20 % erreicht sind. Vorher
bekommen Bachtäler Wiese: Was bis 3 m über dem nächsten Bach liegt, sehe ich
als nass an. Dazu kommen Böden, in denen das Grundwasser nach der Bodenkarte
hoch steht.
Die Gewichte sind eine eigene Annahme. Sie stehen in
`packages/tiles/src/landuse.ts`.

## Was der Boden verrät

Gute Böden wurden eher gepflügt, magere und nasse blieben eher Wald. Das ist
eine Vermutung, und um Düssel konnte ich sie prüfen. Dort habe ich die
Bodenkarte (`bodenkarte-bk50`) mit dem Wald der Uraufnahme von 1846
verglichen (`uraufnahme-1846`). So viel Wald stand 1846 auf den Böden:

- **Parabraunerde aus Löss, sehr gut:** 2 %
- **Braunerde, eher mager:** 32 %
- **Boden mit starker Staunässe:** 63 %, er macht aber nur 3 % der Fläche aus
- **Im Durchschnitt:** 17 %

Der Boden sagt dabei mehr als der Hang, auf den ich mich vorher verlassen
habe. Nehme ich eine Stelle mit und eine ohne Wald und tippe auf den
schlechteren Boden, liege ich in 67 % der Fälle richtig. Tippe ich auf den
steileren Hang, sind es 55 %, also kaum mehr als geraten.

Wo das Grundwasser hoch steht, war 1846 kaum Wald, aber es lagen dort doppelt
so viele Höfe, wie die Fläche erwarten ließe. Das passt zu Höfen am Rand
feuchter Täler, mit den Wiesen vor der Tür.

## Das ganze Quadrat

Außerhalb von Düssel kenne ich weder die Höfe noch den Wald von 1846. Hier
rechne ich gröber, mit Feldern zu 50 m:

- **Menge:** Es bleibt bei 20 % der Fläche. Für die Rheinebene setze ich 10 %
  an, das Hügelland bekommt den Rest, rund 24 %.
- **Lage:** Magerer Boden zählt doppelt, ein steiler Hang und starke Staunässe
  zählen einfach.
- **Wiese:** Sie steht an Flüssen und Bächen und überall dort, wo das
  Grundwasser hoch steht.
- **Veränderter Boden:** Unter Städten, Halden und Tagebauen nennt die Karte
  keinen Wert, das betrifft rund 5 % der Fläche. Dort nehme ich den Boden der
  Umgebung.

Die 10 % für die Ebene sind eine eigene Annahme, eine Quelle dafür habe ich
noch nicht. Ohne sie bliebe die Ebene ganz ohne Wald, weil die Hügel so viele
magere Böden haben, dass sie die ganze Menge allein aufbrauchen. Als Ebene
zählt, was unter 70 m liegt und im Umkreis von rund 400 m weniger als 15 m
Höhenunterschied hat.

## Wie sicher das ist

- Geprüft ist der Zusammenhang von Boden und Wald nur um Düssel. Dass magerer
  Boden für Wald spricht, zeigt sich dort in jeder Teilfläche. Hang und
  Staunässe schwanken stark.
- Verglichen habe ich mit dem Wald von 1846. Ob er um 1300 genauso verteilt
  war, weiß ich nicht.
- Die Bodenkarte zeigt den Boden von heute. Seit 1300 wurde entwässert,
  gedüngt und abgetragen. Der Boden ist deshalb ein Hinweis, kein Beleg.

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

- Die Wiesen in den kleinen Tälern. Ich rechne sie mit und halte dort den Wald
  fern, gezeichnet sind aber nur die an eingetragenen Bächen und Flüssen.
- Eine Quelle für den Waldanteil der Rheinebene um 1300.
- Der Boden als Hinweis auf Äcker. Bisher zählen dort nur Hang und Nähe zum
  Hof.
- Der Wald der Uraufnahme für das ganze Quadrat. Das Land bietet ihn als
  Datensatz an, die Lizenz ist noch zu prüfen.
- Ortsnamen auf -scheid, -rath und -heide, die auf Rodung oder Heide deuten.
- Eigene Zeichen für Niederwald und Hutewald. Bisher sehen alle Wälder gleich
  aus.
