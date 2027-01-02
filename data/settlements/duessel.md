---
name: Düssel
place: duessel
kind: kirchdorf
stage: 6
houses:
  - id: hof-nordwest
    name: Großer Hof an der Westgasse
    rank:
      value: grosser-bauer
      basis: annahme
      reason: "Stelle frei angenommen. Das Dorf hat neun Haushalte, weil sein Acker kaum mehr ernährt."
      sources: [uraufnahme-1846]
      accepted: "2026-12-31"
    byname: von der Westgasse
    site:
      at: [364311, 5680802]
      angle: -28
      access: [[364300, 5680774.6], [364303.6, 5680781.2], [364306.2, 5680786.1], [364310.1, 5680795.7]]
  - id: hof-hintergasse
    name: Hof an der Hintergasse
    rank: &bauer
      value: bauer
      basis: annahme
      reason: "Stelle frei angenommen. Das Dorf hat neun Haushalte, weil sein Acker kaum mehr ernährt."
      sources: [uraufnahme-1846]
      accepted: "2026-12-31"
    byname: von der Hintergasse
    team: [hof-strasse, pfarrhof]
    site:
      at: [364383, 5680827]
      angle: 7
      fenced: false
      access: [[364408, 5680816], [364399.5, 5680816], [364389, 5680817.5], [364384.5, 5680823]]
  - id: kotten-ost-1
    name: Kotten an der Kirchgasse
    rank: &koetter
      value: koetter
      basis: annahme
      reason: "Stelle frei angenommen. Das Dorf hat neun Haushalte, weil sein Acker kaum mehr ernährt."
      sources: [uraufnahme-1846]
      accepted: "2026-12-31"
    craft:
      value: kalkbrenner
      basis: annahme
      reason: "Vom eigenen Feld allein kann ein Kötter nicht leben. Dass gerade dieser den Kalk brennt, ist angenommen."
      sources: []
      accepted: "2027-01-02"
    byname: der Kalkbrenner
    site:
      at: [364424.5, 5680826]
      angle: -8
      fenced: false
      access: [[364404.6, 5680828], [364411, 5680828], [364419, 5680828.6]]
  - id: kotten-ost-2
    name: Kotten im Osten
    rank: *koetter
    craft:
      value: hirte
      basis: annahme
      reason: "Vom eigenen Feld allein kann ein Kötter nicht leben. Dass gerade dieser die Tiere des Dorfs hütet, ist angenommen."
      sources: []
      accepted: "2027-01-02"
    byname: der Hirte
    site:
      at: [364421, 5680844]
      angle: -8
      fenced: false
      access: [[364399.4, 5680847], [364407, 5680847], [364415, 5680847.4]]
  - id: hof-strasse
    name: Hof an der Straße
    rank: *bauer
    byname: von der Straße
    team: [hof-hintergasse, pfarrhof]
    site:
      at: [364340, 5680714]
      angle: 137
      access: [[364357, 5680744], [364348.7, 5680727.7], [364345, 5680723.7], [364341.9, 5680720.4]]
  - id: kotten-bach
    name: Kotten am Bach
    rank: *koetter
    craft:
      value: schmied
      basis: annahme
      reason: "Der Kotten liegt der Schmiede am nächsten. Vom eigenen Feld allein kann ein Kötter nicht leben."
      sources: []
      accepted: "2027-01-02"
    byname: der Schmied
    site:
      at: [364268, 5680694]
      angle: 65
      access: [[364293, 5680693], [364278.8, 5680691.2], [364273.8, 5680693.5]]
  - id: kotten-sued
    name: Kotten im Süden
    rank: *koetter
    craft:
      value: mueller
      basis: annahme
      reason: "Der Kotten liegt der Mühle am nächsten. Vom eigenen Feld allein kann ein Kötter nicht leben."
      sources: []
      accepted: "2027-01-02"
    byname: der Müller
    site:
      at: [364433, 5680680]
      angle: 172
      mirror: true
      access: [[364436, 5680699.6], [364436.5, 5680690.6], [364435.7, 5680685.2]]
  - id: hof-duesselaue
    name: Hof östlich der Düssel
    rank:
      value: bauer
      basis: annahme
      reason: "Hofstelle der Uraufnahme von 1846. Ob es sie 1303 schon gab, ist unbekannt."
      sources: [uraufnahme-1846]
      accepted: "2026-12-31"
    byname: jenseits der Düssel
    work:
      mann: "Er bewirtschaftet Land, das für sich liegt, und muss sich nicht nach den drei Feldern des Dorfs richten."
    site:
      at: [364637, 5680666]
      angle: 180
      alone: true
      access: [[364641, 5680740], [364636, 5680712], [364634, 5680682], [364634, 5680676.5], [364634, 5680672]]
  - id: hof-zu-duessel
    name: Hof zu Düssel
    rank:
      value: fronhof
      basis: annahme
      reason: "Oberhof des Stifts St. Gereon. 1303 wohnen dort in unserer Annahme der Meier und die Herren von Düssel. Dass der Hof hier lag, ist erschlossen, Graben und Bauten sind angenommen."
      sources: [denkmalsatzung-duessel]
      accepted: "2026-12-31"
    byname: der Meier
    work:
      mann: "Er leitet den Hof für das Stift St. Gereon, teilt die Arbeit ein und sammelt die Abgaben."
      frau: "Sie leitet das Haus, teilt die Mägde ein und verwahrt die Schlüssel zu den Vorräten."
  - id: haus-duessel
    name: Haus der Herren von Düssel
    rank:
      value: rittersitz
      basis: annahme
      reason: "Die Herren von Düssel sind 1298 zum ersten Mal genannt, und Haus Düssel war ihr Stammsitz. Dass sie schon 1303 hier wohnten, ist angenommen."
      sources: [clemen-1894-mettmann, kuladig-haus-duessel]
      accepted: "2027-01-02"
    knights: { family: von-duessel, wifeFrom: Eller }
    byname: von Düssel
    work:
      mann: "Er ist Ritter und dient dem Grafen von Berg. Einige Wochen im Jahr hält er Wache auf einer Burg des Grafen. Dafür bekommt er Geld und die Abgaben von zwei Höfen. Den Hof, auf dem er wohnt, führt der Meier für das Stift."
      frau: "Sie führt den Haushalt der Familie. Mit der Frau des Meiers teilt sie sich Brunnen, Backofen und Mägde."
      knecht: "Er ist Pferdeknecht. Er füttert und putzt die drei Pferde, hält Sattelzeug und Waffen in Ordnung und schläft im Stall. Zieht der Ritter fort, führt er das Packpferd."
  - id: pfarrhof
    name: Pfarrhof
    rank:
      value: pfarrhof
      basis: annahme
      reason: "Der Liber valoris nennt um 1300 einen Pfarrer und einen Vikar. Wo sie wohnten, ist unbekannt."
      sources: [binterim-mooren-1828]
      accepted: "2026-12-31"
    team: [hof-hintergasse, hof-strasse]
lords:
  - lord: st-gereon
    share: "der Hof zu Düssel"
    basis: aussage
    mention: hof-duessel#1182
ties: []
open: []
---
