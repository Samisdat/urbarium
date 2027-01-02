---
name: Höfe nordöstlich von Mettmann
kind: weiler
stage: 2
houses:
  - id: hoefe-nordoestlich-von-mettmann-hof
    name: Hof
    at: [360625, 5681530]
    rank:
      value: bauer
      basis: regel
      rule: einzelhof
      reason: "Hochgerechnet. Der Boden reicht für einen ganzen Hof, und 1846 stand an dieser Stelle einer."
      sources: [uraufnahme-1846, bodenkarte-bk50]
  - id: hoefe-nordoestlich-von-mettmann-erster-kotten
    name: Erster Kotten
    at: [360684, 5681471]
    rank: &koetter
      value: koetter
      basis: regel
      rule: einzelhof
      reason: "Hochgerechnet. Nah an einem Hof, der Arbeit gibt, und 1846 stand an dieser Stelle ein Haus."
      sources: [uraufnahme-1846, bodenkarte-bk50]
  - id: hoefe-nordoestlich-von-mettmann-zweiter-kotten
    name: Zweiter Kotten
    at: [360362, 5681412]
    rank: *koetter
lords: []
ties: []
open: []
---
