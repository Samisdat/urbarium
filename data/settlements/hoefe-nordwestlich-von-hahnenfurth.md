---
name: Höfe nordwestlich von Hahnenfurth
kind: weiler
stage: 2
houses:
  - id: hoefe-nordwestlich-von-hahnenfurth-grosser-hof
    name: Großer Hof
    at: [360488, 5681192]
    placed: &placed
      basis: wurf
      lot: aufgegebene-hoefe-1303
      reason: "Gewürfelt. 1846 stand hier nichts, der Hof wurde später aufgegeben. Nähe zum Bach und Mulden erhöhten nur die Chance."
      sources: [uraufnahme-1846, geobasis-dgm]
    rank:
      value: grosser-bauer
      basis: regel
      rule: einzelhof
      reason: "Hochgerechnet. Hier liegt Land für einen großen Hof."
      sources: [bodenkarte-bk50]
  - id: hoefe-nordwestlich-von-hahnenfurth-hof
    name: Hof
    at: [360776, 5681064]
    placed: *placed
    rank:
      value: bauer
      basis: regel
      rule: einzelhof
      reason: "Hochgerechnet. Hier liegt Land für einen ganzen Hof."
      sources: [bodenkarte-bk50]
lords: []
ties: []
open: []
---
