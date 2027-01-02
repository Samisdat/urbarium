---
name: Neviges
place: neviges
kind: kirchdorf
stage: 2
houses:
  - id: neviges-pfarrhof
    name: Haus des Geistlichen
    rank:
      value: pfarrhof
      basis: annahme
      reason: "Der Liber valoris nennt um 1300 eine Kapelle mit 5 Mark im Jahr. Dass ein Geistlicher dort wohnte, ist angenommen."
      sources: [binterim-mooren-1828]
      accepted: "2027-01-02"
  - id: neviges-grosser-hof
    name: Großer Hof
    rank:
      value: grosser-bauer
      basis: annahme
      reason: "Angenommen wie in Düssel."
      sources: []
      accepted: "2027-01-02"
  - id: neviges-hof-1
    name: Erster Hof
    rank: &bauer
      value: bauer
      basis: annahme
      reason: "Angenommen. Zahl und Lage der Höfe sind nicht belegt."
      sources: []
      accepted: "2027-01-02"
  - id: neviges-hof-2
    name: Zweiter Hof
    rank: *bauer
  - id: neviges-hof-3
    name: Dritter Hof
    rank: *bauer
  - id: neviges-hof-4
    name: Vierter Hof
    rank: *bauer
  - id: neviges-kotten-1
    name: Erster Kotten
    rank: &koetter
      value: koetter
      basis: annahme
      reason: "Angenommen. Mehr könnten die Höfe im Modell nicht mit ernähren."
      sources: []
      accepted: "2027-01-02"
    craft:
      value: schmied
      basis: annahme
      reason: "Angenommen. Eine Kapelle und die Burg Hardenberg zogen Leute an."
      sources: []
      accepted: "2027-01-02"
  - id: neviges-kotten-2
    name: Zweiter Kotten
    rank: *koetter
    craft:
      value: hirte
      basis: annahme
      reason: "Angenommen wie in Düssel und Schöller."
      sources: []
      accepted: "2027-01-02"
  - id: neviges-kotten-3
    name: Dritter Kotten
    rank: *koetter
    craft:
      value: mueller
      basis: annahme
      reason: "Angenommen. Um 1500 mahlte am Schloss Hardenberg ein Müller für den Herrn, bis mindestens 1502. Ob dort schon 1303 eine Mühle stand, ist nicht belegt. Ohne sie müsste die Mühle in Düssel für zehn Orte mahlen, und das schafft kein Müller."
      sources: [wz-muehle-neviges]
      accepted: "2027-01-02"
lords: []
ties:
  - name: "Burg Hardenberg"
    reason: "Die Burg liegt rund 700 m entfernt. Dass ihr das Dorf diente, ist plausibel, aber nicht belegt."
    sources: [kuladig-hardenberg]
open:
  - question: "Gehörte Neviges den Herren von Hardenberg?"
    proposal: "Offen lassen. Dafür ist noch nichts gelesen."
  - question: "Gab es 1303 eine Mühle?"
    proposal: "Ja, als Annahme. Belegt ist sie erst um 1500."
    accepted: "2027-01-02"
---
