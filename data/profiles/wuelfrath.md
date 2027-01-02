---
name: Wülfrath
place: wuelfrath
kind: kirchdorf
stage: 2
households:
  - house: pfarrhof
    count: 1
    houses: [{ name: Pfarrhof }]
    reason: "Der Liber valoris nennt um 1300 wohl den Pfarrer. Das Haus ist erschlossen."
    sources: [binterim-mooren-1828]
  - house: grosser-bauer
    count: 1
    houses: [{ name: Erstes Gut, rent: 19.5, lord: stift-gerresheim }]
    reason: "Angenommen. Das erste Gut zahlt um 1225 am meisten, 19 und einen halben Pfennig."
    sources: [harless-1868-heberegister]
  - house: bauer
    count: 6
    houses:
      - { name: Zweites Gut, rent: 3, lord: stift-gerresheim }
      - { name: Drittes Gut, rent: 6, lord: stift-gerresheim }
      - { name: Vierter Hof }
      - { name: Fünfter Hof }
      - { name: Sechster Hof }
      - { name: Siebter Hof }
    reason: "Zwei weitere Güter zahlen um 1225 an den Derner Hof. Die vier anderen Höfe sind angenommen, damit das Dorf im mittleren Jahr alle ernährt."
    sources: [harless-1868-heberegister]
  - house: koetter
    count: 4
    houses: [{ name: Erster Kotten }, { name: Zweiter Kotten }, { name: Dritter Kotten }, { name: Vierter Kotten }]
    reason: "Angenommen. Um die Kirche stehen spätestens um 1400 Häuser. Wie viele es 1303 waren, ist offen."
    sources: [kuladig-ortskern-wuelfrath]
lords:
  - lord: stift-gerresheim
    share: "drei Güter"
    reason: "Sie zahlen um 1225 an den Derner Hof des Stifts. Dass „Woylfroyde“ Wülfrath ist, ist eine Deutung von Claude."
    sources: [harless-1868-heberegister]
crafts:
  - trade: schmied
    reason: "Angenommen. Eine Pfarrkirche für vier Honschaften zog Leute an, und der Schmied lag dort für alle am Weg."
    sources: [kuladig-kirche-wuelfrath]
  - trade: kalkbrenner
    reason: "Kalk aus Wülfrath steckt im Steinspeicher von Huckingen, vorläufig spätes 12. Jahrhundert. Wer ihn brannte, ist offen."
    sources: [duisburg-denkmalthemen-3]
  - trade: hirte
    reason: "Angenommen wie in Düssel und Schöller."
    sources: []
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
