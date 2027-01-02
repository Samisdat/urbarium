---
name: Rützkausen
place: ruetzkausen
kind: weiler
stage: 2
households:
  - house: grosser-bauer
    count: 1
    houses: [{ name: Adalberts Hof, rent: 37.5 }]
    reason: "Adalbert zahlt um 1150 am meisten, zusammen 37 und einen halben Pfennig und ein Lamm. Dass sein Hof um 1303 noch der größte ist, ist angenommen. Der Hof heißt hier nach ihm, der Name ist von uns."
    sources: [lacomblet-1857-werden]
  - house: bauer
    count: 5
    houses:
      - { name: Sigebodos Hof, rent: 30.5 }
      - { name: Walberts Hof, rent: 27.5 }
      - { name: Wendelburgs Hof, rent: 23 }
      - { name: Liudolfs Hof, rent: 20.5 }
      - { name: Heinrichs Hof, rent: 19.5 }
    reason: "Die übrigen fünf Zahler von etwa 1150. Alle müssen mit Pferden und Wagen dienen, es sind also Bauern und keine Kötter. Die Höfe heißen hier nach ihnen, die Namen sind von uns. Der Zins ist die Summe aller Pfennige von damals."
    sources: [lacomblet-1857-werden]
  - house: koetter
    count: 2
    houses: [{ name: Erster Kotten }, { name: Zweiter Kotten }]
    reason: "Angenommen. In 150 Jahren kamen wohl kleine Stellen dazu. 1832 heißt ein Wohnplatz „Im obersten Leimkotten“."
    sources: [wikipedia-ruetzkausen]
lords:
  - lord: abtei-werden
    share: "alle sechs Höfe"
    reason: "Sie gehören um 1150 zum Hof Kalkhoven der Abtei. Ob das 1303 noch galt, ist offen."
    sources: [lacomblet-1857-werden]
crafts: []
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
