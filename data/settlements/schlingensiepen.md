---
name: Schlingensiepen
place: schlingensiepen
kind: weiler
stage: 2
houses:
  - id: schlingensiepen-hof-1
    name: Erster Hof
    rank: &bauer
      value: bauer
      basis: annahme
      reason: "Drei bis fünf Hofstellen, grob nach der Karte von 1846 und für 1303 geschätzt."
      sources: [uraufnahme-1846]
      accepted: "2027-01-02"
  - id: schlingensiepen-hof-2
    name: Zweiter Hof
    rank: *bauer
  - id: schlingensiepen-hof-3
    name: Dritter Hof
    rank: *bauer
  - id: schlingensiepen-kotten
    name: Kotten
    rank:
      value: koetter
      basis: annahme
      reason: "Angenommen, die vierte Stelle."
      sources: []
      accepted: "2027-01-02"
lords: []
ties: []
open:
  - question: "Gab es den Ort 1303 schon?"
    proposal: "Ja, als Annahme. Belegt ist er erst auf der Karte von 1846. Ohne solche Orte bliebe das Urblatt fast leer."
    accepted: "2027-01-02"
---
