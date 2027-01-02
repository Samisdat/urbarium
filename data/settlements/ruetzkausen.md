---
name: Rützkausen
place: ruetzkausen
kind: weiler
stage: 2
houses:
  - id: ruetzkausen-adalbert
    name: Adalberts Hof
    rank:
      value: grosser-bauer
      basis: annahme
      reason: "Adalbert zahlt um 1150 am meisten, zusammen 37 und einen halben Pfennig und ein Lamm. Dass sein Hof um 1303 noch der größte ist, ist angenommen. Der Hof heißt hier nach ihm, der Name ist von uns."
      sources: [lacomblet-1857-werden]
      accepted: "2027-01-02"
    rent: { value: 37.5, basis: aussage, mention: ruetzkausen#um 1150, payer: Adalbert }
  - id: ruetzkausen-sigebodo
    name: Sigebodos Hof
    rank: &bauer
      value: bauer
      basis: annahme
      reason: "Die übrigen fünf Zahler von etwa 1150. Alle müssen mit Pferden und Wagen dienen, es sind also Bauern und keine Kötter. Die Höfe heißen hier nach ihnen, die Namen sind von uns. Der Zins ist die Summe aller Pfennige von damals."
      sources: [lacomblet-1857-werden]
      accepted: "2027-01-02"
    rent: { value: 30.5, basis: aussage, mention: ruetzkausen#um 1150, payer: Sigebodo }
  - id: ruetzkausen-walbert
    name: Walberts Hof
    rank: *bauer
    rent: { value: 27.5, basis: aussage, mention: ruetzkausen#um 1150, payer: Walbert }
  - id: ruetzkausen-wendelburg
    name: Wendelburgs Hof
    rank: *bauer
    rent: { value: 23, basis: aussage, mention: ruetzkausen#um 1150, payer: Wendelburg }
  - id: ruetzkausen-liudolf
    name: Liudolfs Hof
    rank: *bauer
    rent: { value: 20.5, basis: aussage, mention: ruetzkausen#um 1150, payer: Liudolf }
  - id: ruetzkausen-heinrich
    name: Heinrichs Hof
    rank: *bauer
    rent: { value: 19.5, basis: aussage, mention: ruetzkausen#um 1150, payer: Heinrich }
  - id: ruetzkausen-kotten-1
    name: Erster Kotten
    rank: &koetter
      value: koetter
      basis: annahme
      reason: "Angenommen. In 150 Jahren kamen wohl kleine Stellen dazu. 1832 heißt ein Wohnplatz „Im obersten Leimkotten“."
      sources: [wikipedia-ruetzkausen]
      accepted: "2027-01-02"
  - id: ruetzkausen-kotten-2
    name: Zweiter Kotten
    rank: *koetter
lords:
  - lord: abtei-werden
    share: "alle sechs Höfe"
    basis: aussage
    mention: ruetzkausen#um 1150
    reason: "Sie gehören um 1150 zum Hof Kalkhoven der Abtei. Ob das 1303 noch galt, ist offen."
ties:
  - name: "Zins an den Hof Kalkhoven"
    reason: "Je Hof Pfennige und ein Lamm oder Schaf, um 1150."
    sources: [lacomblet-1857-werden]
  - name: "Holz für die Abtei"
    reason: "Jeder der sechs liefert einen Wagen Holz im Jahr, dazu Fuhren nach Bedarf."
    sources: [lacomblet-1857-werden]
  - name: "Kirche in Wülfrath"
    reason: "Rützkausen gehört spätestens ab 1300 zum Kirchspiel Wülfrath. Dort wird getauft, geheiratet und begraben."
    sources: [kuladig-kirche-wuelfrath]
open:
  - question: "Gab es 1303 Arbeit am Silberberg?"
    proposal: "Nein. Eine Urkunde von 1301 soll ein Silberbergwerk nennen, der Bearbeiter des Städteatlas bezweifelt den Abbau. Die Schächte sind von 1012 bis 1180."
    accepted: "2027-01-01"
  - question: "Lagen die Höfe beisammen oder verstreut?"
    proposal: "Verstreut, als Einzelhöfe mit eigenem Land. Dafür spricht der Name für einen ganzen Bezirk, belegt ist es nicht."
    accepted: "2027-01-01"
  - question: "Wer bekommt den Zehnt?"
    proposal: "Offen lassen."
---
