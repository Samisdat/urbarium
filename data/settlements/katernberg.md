---
name: Katernberg
place: katernberg
kind: weiler
stage: 2
houses:
  - id: katernberg-adalbert
    name: Adalberts Hof
    rank: &bauer
      value: bauer
      basis: annahme
      reason: "Zwei Häuser zahlen um 1150 gleich viel, je 31 und einen halben Pfennig. Der zweite Name fehlt in der Liste. Der Hofname ist von uns."
      sources: [lacomblet-1857-werden]
      accepted: "2027-01-02"
    rent: { value: 31.5, basis: aussage, mention: katernberg#um 1150, payer: Adalbert }
  - id: katernberg-haus-2
    name: Zweites Haus
    rank: *bauer
    rent: { value: 31.5, basis: aussage, mention: katernberg#um 1150, payer: das zweite Haus }
lords:
  - lord: abtei-werden
    share: "beide Höfe"
    basis: aussage
    mention: katernberg#um 1150
    reason: "Sie gehören um 1150 zum Hof Kalkhoven der Abtei. Dass Katernberg bei Elberfeld gemeint ist, ist eine Deutung von Claude."
ties:
  - name: "Zins an den Hof Kalkhoven"
    reason: "Je Haus Pfennige und ein Wagen Holz, um 1150."
    sources: [lacomblet-1857-werden]
open:
  - question: "Kamen bis 1303 Kotten dazu?"
    proposal: "Nein. Zwei Höfe sind belegt, mehr nicht."
---
