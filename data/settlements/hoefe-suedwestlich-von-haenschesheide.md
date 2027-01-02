---
name: Höfe südwestlich von Hänschesheide
kind: weiler
stage: 2
houses:
  - id: hoefe-suedwestlich-von-haenschesheide-hof
    name: Hof
    at: [363095, 5681076]
    rank:
      value: bauer
      basis: regel
      rule: einzelhof
      reason: "Hochgerechnet. Der Boden reicht für einen ganzen Hof, und 1846 stand an dieser Stelle einer."
      sources: [uraufnahme-1846, bodenkarte-bk50]
  - id: hoefe-suedwestlich-von-haenschesheide-erster-kotten
    name: Erster Kotten
    at: [362763, 5681266]
    rank: &koetter
      value: koetter
      basis: regel
      rule: einzelhof
      reason: "Hochgerechnet. Nah an einem Hof, der Arbeit gibt, und 1846 stand an dieser Stelle ein Haus."
      sources: [uraufnahme-1846, bodenkarte-bk50]
  - id: hoefe-suedwestlich-von-haenschesheide-zweiter-kotten
    name: Zweiter Kotten
    at: [362631, 5681149]
    rank: *koetter
lords: []
ties: []
open: []
---
