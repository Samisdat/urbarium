---
title: Wie ich aus Tätigkeiten auf das Land schließe
summary: Eine Eisenhütte brauchte Holzkohle, eine Herde Weide. Ich rechne aus, wie viel Land eine Tätigkeit brauchte, und lege es in ihre Nähe.
sources: [gechter-2012-bergbau, linzer-gespraeche-eisenzeit, chemie-schule-rennofen]
adrs: ['0016', '0029']
---

# Wie ich aus Tätigkeiten auf das Land schließe

Manche Quellen nennen keine Fläche, sondern eine Tätigkeit: Hier wurde Eisen
verhüttet, dort lebten Bergleute. Jede Tätigkeit brauchte Land. Das nutze ich,
um Wald, Weide und Feld besser zu verteilen.

## So gehe ich vor

1. Eine Quelle nennt eine Tätigkeit an einer Stelle. Das ist ein Befund in
   `data/findings`.
2. Eine Regel in `data/rules` sagt, wie viel Land diese Tätigkeit brauchte und
   in welchem Umkreis.
3. Das Modell legt diese Fläche in die Nähe, und zwar zuerst dorthin, wo sie
   ohnehin hinpasst. Die Gesamtmenge an Wald bleibt dabei gleich.

## Die Regeln

- **Eisenverhüttung:** 8 ha Niederwald für die Holzkohle. Der Bedarf an Kohle
  und der Ertrag des Waldes stammen aus Quellen. Wie viel Eisen ein Hof im Jahr
  machte, nehme ich an: 100 kg.
- **Bergbausiedlung:** 100 ha Niederwald für Brennholz. Den Holzertrag nennt
  eine Quelle. Den Bedarf von 6 t je Haus und Jahr nehme ich an.
- **Schweinemast:** 20 ha Hutewald, angenommen für 20 Schweine mit je einem
  Hektar.
- **Schafhaltung:** 15 ha Weide, angenommen für 30 Schafe mit je einem halben
  Hektar.
- **Pferdezucht:** 20 ha Weide nah am Hof, angenommen für zehn Pferde mit je
  zwei Hektar.

Jede Regel nennt in ihrer Datei, welche Zahl aus einer Quelle stammt und welche
meine Annahme ist.

## Was nicht zählt

- **Handel allein:** Woher eine gehandelte Ware kam, steht meist nicht dabei.
  Die Wolle in den Belegen kam aus England, nicht von hiesigen Schafen.
- **Abgaben als Menge:** Abgaben waren Pflicht. Sie zeigen, dass es etwas gab,
  nicht, wie viel übrig war.

## Was noch fehlt

- Quellen für Schweine, Schafe und Pferde.
- Weitere Plätze der Eisenverhüttung mit brauchbarer Lage und Zeit.
