---
name: Bauer
house: bauer
herd:
  in: [{ name: "Lämmer", amount: 2 }, { name: "Kälber", amount: 1 }, { name: "Ferkel", amount: 3 }]
  out: [{ name: "geschlachtet", amount: 2 }, { name: "verkauft", amount: 3 }, { name: "Schaf als Zins", amount: 1 }]
  why: { reason: "Angenommen nach der Zahl der Tiere je Rang (Schritt 18). Der Bestand bleibt von Jahr zu Jahr gleich, deshalb geht so viel weg, wie dazukommt.", sources: [] }
money:
  in: [{ name: "ein Schaf und zwei Schweine", amount: 20 }, { name: "Butter, Wolle, Eier", amount: 9 }]
  out: [{ name: "Zins", amount: 25 }, { name: "Salz und Eisen", amount: 4 }]
  why: { reason: "Angenommen. Ein Schaf bringt 8 Pfennige und ein Schwein 6, so stehen sie um 1150 in den Listen von Werden. Zins nach Rützkausen um 1150, dort 20 bis 38 Pfennige je Hof. Für Düssel um 1303 ist beides nicht belegt.", sources: [lacomblet-1857-werden] }
rent: Zins
work:
  hands: 3.5
  days: [{ name: "Haus, Garten, Spinnen", amount: 330 }, { name: "Vieh", amount: 230 }, { name: "Acker", amount: 200 }, { name: "Holz und Heu", amount: 60 }, { name: "Dienste und Fuhren", amount: 12 }]
  why: { reason: "Angenommen mit 250 Arbeitstagen im Jahr und 3,5 Menschen, die voll arbeiten. Kinder zählen zum Teil. Der Acker braucht rund 20 Tage je Hektar, angenommen.", sources: [] }
---
