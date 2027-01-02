---
name: Wülfrath
place: wuelfrath
kind: kirchdorf
stage: 2
houses:
  - id: wuelfrath-pfarrhof
    name: Pfarrhof
    rank:
      value: pfarrhof
      basis: annahme
      reason: "Der Liber valoris nennt um 1300 wohl den Pfarrer. Das Haus ist erschlossen."
      sources: [binterim-mooren-1828]
      accepted: "2027-01-02"
  - id: wuelfrath-gut-1
    name: Erstes Gut
    rank:
      value: grosser-bauer
      basis: annahme
      reason: "Angenommen. Das erste Gut zahlt um 1225 am meisten, 19 und einen halben Pfennig."
      sources: [harless-1868-heberegister]
      accepted: "2027-01-02"
    rent: { value: 19.5, basis: aussage, mention: wuelfrath#um 1225, payer: erstes Gut }
    lord: &herr
      value: stift-gerresheim
      basis: annahme
      reason: "Sie zahlen um 1225 an den Derner Hof des Stifts. Dass „Woylfroyde“ Wülfrath ist, ist eine Deutung von Claude."
      sources: [harless-1868-heberegister]
      accepted: "2027-01-02"
  - id: wuelfrath-gut-2
    name: Zweites Gut
    rank: &bauer
      value: bauer
      basis: annahme
      reason: "Zwei weitere Güter zahlen um 1225 an den Derner Hof. Die vier anderen Höfe sind angenommen, damit das Dorf im mittleren Jahr alle ernährt."
      sources: [harless-1868-heberegister]
      accepted: "2027-01-02"
    rent: { value: 3, basis: aussage, mention: wuelfrath#um 1225, payer: zweites Gut }
    lord: *herr
  - id: wuelfrath-gut-3
    name: Drittes Gut
    rank: *bauer
    rent: { value: 6, basis: aussage, mention: wuelfrath#um 1225, payer: drittes Gut }
    lord: *herr
  - id: wuelfrath-hof-4
    name: Vierter Hof
    rank: *bauer
  - id: wuelfrath-hof-5
    name: Fünfter Hof
    rank: *bauer
  - id: wuelfrath-hof-6
    name: Sechster Hof
    rank: *bauer
  - id: wuelfrath-hof-7
    name: Siebter Hof
    rank: *bauer
  - id: wuelfrath-kotten-1
    name: Erster Kotten
    rank: &koetter
      value: koetter
      basis: annahme
      reason: "Angenommen. Um die Kirche stehen spätestens um 1400 Häuser. Wie viele es 1303 waren, ist offen."
      sources: [kuladig-ortskern-wuelfrath]
      accepted: "2027-01-02"
    craft:
      value: schmied
      basis: annahme
      reason: "Angenommen. Eine Pfarrkirche für vier Honschaften zog Leute an, und der Schmied lag dort für alle am Weg."
      sources: [kuladig-kirche-wuelfrath]
      accepted: "2027-01-02"
  - id: wuelfrath-kotten-2
    name: Zweiter Kotten
    rank: *koetter
    craft:
      value: kalkbrenner
      basis: annahme
      reason: "Kalk aus Wülfrath steckt im Steinspeicher von Huckingen, vorläufig spätes 12. Jahrhundert. Wer ihn brannte, ist offen."
      sources: [duisburg-denkmalthemen-3]
      accepted: "2027-01-02"
  - id: wuelfrath-kotten-3
    name: Dritter Kotten
    rank: *koetter
    craft:
      value: hirte
      basis: annahme
      reason: "Angenommen wie in Düssel und Schöller."
      sources: []
      accepted: "2027-01-02"
  - id: wuelfrath-kotten-4
    name: Vierter Kotten
    rank: *koetter
lords:
  - lord: stift-gerresheim
    share: "drei Güter"
    basis: annahme
    reason: "Sie zahlen um 1225 an den Derner Hof des Stifts. Dass „Woylfroyde“ Wülfrath ist, ist eine Deutung von Claude."
    sources: [harless-1868-heberegister]
    accepted: "2027-01-02"
ties:
  - name: "Kirchspiel"
    reason: "Erbach, Püttbach, Flandersbach und Rützkausen gehören spätestens ab 1300 zur Kirche. Ihre Leute kommen sonntags her."
    sources: [kuladig-kirche-wuelfrath]
  - name: "Zins an den Derner Hof"
    reason: "28 und ein halber Pfennig und zwei Sester Hafer, um 1225."
    sources: [harless-1868-heberegister]
open:
  - question: "Gab es einen Markt?"
    proposal: "Nein. Freie Märkte bekam Wülfrath erst 1579."
    accepted: "2027-01-01"
  - question: "Wem gehörte das übrige Land und wer hatte den Zehnt?"
    proposal: "Offen lassen und so zeigen."
  - question: "Gab es ein Wirtshaus?"
    proposal: "Noch nicht. Bei einer Kirche für vier Honschaften ist eins plausibel, aber das Gewerk fehlt im Modell."
---
