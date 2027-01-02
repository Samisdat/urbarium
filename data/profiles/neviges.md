---
name: Neviges
place: neviges
kind: kirchdorf
stage: 2
households:
  - house: pfarrhof
    count: 1
    houses:
      - { name: Haus des Geistlichen }
    reason: "Der Liber valoris nennt um 1300 eine Kapelle mit 5 Mark im Jahr. Dass ein Geistlicher dort wohnte, ist angenommen."
    sources: [binterim-mooren-1828]
  - house: grosser-bauer
    count: 1
    houses:
      - { name: Großer Hof }
    reason: "Angenommen wie in Düssel."
    sources: []
  - house: bauer
    count: 4
    houses:
      - { name: Erster Hof }
      - { name: Zweiter Hof }
      - { name: Dritter Hof }
      - { name: Vierter Hof }
    reason: "Angenommen. Zahl und Lage der Höfe sind nicht belegt."
    sources: []
  - house: koetter
    count: 3
    houses:
      - { name: Erster Kotten }
      - { name: Zweiter Kotten }
      - { name: Dritter Kotten }
    reason: "Angenommen. Mehr könnten die Höfe im Modell nicht mit ernähren."
    sources: []
lords: []
crafts:
  - trade: schmied
    reason: "Angenommen. Eine Kapelle und die Burg Hardenberg zogen Leute an."
    sources: []
  - trade: hirte
    reason: "Angenommen wie in Düssel und Schöller."
    sources: []
  - trade: mueller
    reason: "Angenommen. Um 1500 mahlte am Schloss Hardenberg ein Müller für den Herrn, bis mindestens 1502. Ob dort schon 1303 eine Mühle stand, ist nicht belegt. Ohne sie müsste die Mühle in Düssel für zehn Orte mahlen, und das schafft kein Müller."
    sources: [wz-muehle-neviges]
ties:
  - name: Burg Hardenberg
    reason: "Die Burg liegt rund 700 m entfernt. Dass ihr das Dorf diente, ist plausibel, aber nicht belegt."
    sources: [kuladig-hardenberg]
open:
  - question: "Gehörte Neviges den Herren von Hardenberg?"
    proposal: "Offen lassen. Dafür ist noch nichts gelesen."
  - question: "Gab es 1303 eine Mühle?"
    proposal: "Ja, als Annahme. Belegt ist sie erst um 1500."
    accepted: '2027-01-02'
---
