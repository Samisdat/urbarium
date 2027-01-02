---
name: Burg Hardenberg
place: burg-hardenberg
kind: burg
stage: 2
houses:
  - id: burg-hardenberg-burg
    name: Burg Hardenberg
    knights: { family: von-hardenberg, wifeFrom: offen }
    rank:
      value: fronhof
      basis: annahme
      reason: "Die Herren von Hardenberg erscheinen 1145, die Burg selbst wird erst 1354 genannt. Gerechnet ist sie wie Burg Schöller mit eigenem Hof."
      sources: [clemen-1894-mettmann, kuladig-hardenberg]
      accepted: "2027-01-02"
  - id: burg-hardenberg-kotten-1
    name: Erster Kotten
    rank: &koetter
      value: koetter
      basis: annahme
      reason: "Angenommen. Leute, die auf dem Hof der Burg arbeiten."
      sources: []
      accepted: "2027-01-02"
  - id: burg-hardenberg-kotten-2
    name: Zweiter Kotten
    rank: *koetter
lords: []
ties:
  - name: "Verkauf an Berg"
    reason: "Heinrich von Hardenberg verkauft 1354 Haus und Ländereien an Gerhard von Berg. 1303 gehörte beides also wohl noch der Familie."
    sources: [kuladig-hardenberg]
open:
  - question: "Stand die Burg 1303 schon?"
    proposal: "Ja, als Annahme. Die Familie heißt seit 1145 so, genannt wird die Burg 1354."
    accepted: "2027-01-02"
  - question: "Wie viele Pferde und Ritter hat sie?"
    proposal: "Wie Burg Schöller: drei Pferde für einen Ritter. Der Hafer dafür steckt in der Rechnung."
---
