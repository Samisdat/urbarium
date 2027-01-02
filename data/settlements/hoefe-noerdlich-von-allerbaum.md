---
name: Höfe nördlich von Allerbaum
kind: weiler
stage: 2
houses:
  - id: hoefe-noerdlich-von-allerbaum-erster-hof
    name: Erster Hof
    at: [361738, 5681954]
    rank: &bauer
      value: bauer
      basis: regel
      rule: einzelhof
      reason: "Hochgerechnet. Der Boden reicht für einen ganzen Hof, und 1846 stand an dieser Stelle einer."
      sources: [uraufnahme-1846, bodenkarte-bk50]
  - id: hoefe-noerdlich-von-allerbaum-erster-kotten
    name: Erster Kotten
    at: [361841, 5682051]
    rank: &koetter
      value: koetter
      basis: regel
      rule: einzelhof
      reason: "Hochgerechnet. Nah an einem Hof, der Arbeit gibt, und 1846 stand an dieser Stelle ein Haus."
      sources: [uraufnahme-1846, bodenkarte-bk50]
  - id: hoefe-noerdlich-von-allerbaum-zweiter-hof
    name: Zweiter Hof
    at: [362075, 5681940]
    rank: *bauer
  - id: hoefe-noerdlich-von-allerbaum-dritter-hof
    name: Dritter Hof
    at: [361841, 5681632]
    rank: *bauer
  - id: hoefe-noerdlich-von-allerbaum-zweiter-kotten
    name: Zweiter Kotten
    at: [362002, 5681749]
    rank: *koetter
lords: []
ties: []
open: []
---
