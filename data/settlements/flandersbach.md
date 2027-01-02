---
name: Flandersbach
place: flandersbach
kind: weiler
stage: 2
houses:
  - id: flandersbach-hermann
    name: Hermanns Hof
    rank: &bauer
      value: bauer
      basis: annahme
      reason: "Sechs Zahler um 1150. Alle dienen mit Pferden und Wagen, es sind also Bauern. Die Höfe heißen hier nach ihnen, die Namen sind von uns. Der Zins ist die Summe aller Pfennige, Heribert gibt dazu vier Scheffel Gerste."
      sources: [lacomblet-1857-werden]
      accepted: "2027-01-02"
    rent: { value: 20.5, basis: aussage, mention: flandersbach#um 1150, payer: Hermann }
  - id: flandersbach-volkmar
    name: Volkmars Hof
    rank: *bauer
    rent: { value: 15.5, basis: aussage, mention: flandersbach#um 1150, payer: Volkmar }
  - id: flandersbach-gerhard
    name: Gerhards Hof
    rank: *bauer
    rent: { value: 15.5, basis: aussage, mention: flandersbach#um 1150, payer: Gerhard }
  - id: flandersbach-adalbert
    name: Adalberts Hof
    rank: *bauer
    rent: { value: 15.5, basis: aussage, mention: flandersbach#um 1150, payer: Adalbert }
  - id: flandersbach-razo
    name: Razos Hof
    rank: *bauer
    rent: { value: 15.5, basis: aussage, mention: flandersbach#um 1150, payer: Razo }
  - id: flandersbach-heribert
    name: Heriberts Hof
    rank: *bauer
    rent: { value: 11.5, basis: aussage, mention: flandersbach#um 1150, payer: Heribert }
  - id: flandersbach-kotten-1
    name: Erster Kotten
    rank: &koetter
      value: koetter
      basis: annahme
      reason: "Angenommen. In 150 Jahren kamen wohl kleine Stellen dazu."
      sources: []
      accepted: "2027-01-02"
  - id: flandersbach-kotten-2
    name: Zweiter Kotten
    rank: *koetter
lords:
  - lord: abtei-werden
    share: "alle sechs Höfe"
    basis: aussage
    mention: flandersbach#um 1150
    reason: "Sie gehören um 1150 zum Hof Kalkhoven der Abtei. Ob das 1303 noch galt, ist offen."
ties:
  - name: "Zins an den Hof Kalkhoven"
    reason: "Je Hof Pfennige, um 1150."
    sources: [lacomblet-1857-werden]
  - name: "Holz für die Abtei"
    reason: "Jeder der sechs liefert einen Wagen Holz im Jahr, dazu Fuhren nach Bedarf."
    sources: [lacomblet-1857-werden]
  - name: "Kirche in Wülfrath"
    reason: "Flandersbach gehört spätestens ab 1300 zum Kirchspiel Wülfrath."
    sources: [kuladig-kirche-wuelfrath]
open:
  - question: "Lagen die Höfe beisammen oder verstreut?"
    proposal: "Verstreut wie in Rützkausen, auch hier steht der Name für einen ganzen Bezirk."
---
