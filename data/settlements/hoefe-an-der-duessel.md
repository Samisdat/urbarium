---
name: Höfe an der Düssel
kind: weiler
stage: 2
houses:
  - id: hoefe-an-der-duessel-hof
    name: Hof
    at: [364904, 5681544]
    placed: &placed
      basis: wurf
      lot: aufgegebene-hoefe-1303
      reason: "Gewürfelt. 1846 stand hier nichts, der Hof wurde später aufgegeben. Nähe zum Bach und Mulden erhöhten nur die Chance."
      sources: [uraufnahme-1846, geobasis-dgm]
    rank:
      value: bauer
      basis: regel
      rule: einzelhof
      reason: "Hochgerechnet. Hier liegt Land für einen ganzen Hof."
      sources: [bodenkarte-bk50]
  - id: hoefe-an-der-duessel-kotten
    name: Kotten
    at: [364392, 5681544]
    placed: *placed
    rank:
      value: koetter
      basis: regel
      rule: einzelhof
      reason: "Hochgerechnet. Höchstens 600 m von einem Hof, der Arbeit gibt."
      sources: [bodenkarte-bk50]
lords: []
ties: []
open: []
---
