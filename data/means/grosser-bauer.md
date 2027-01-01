---
name: Großer Bauer
house: grosser-bauer
herd:
  in: [{ name: "Lämmer", amount: 6 }, { name: "Kälber", amount: 2 }, { name: "Ferkel", amount: 6 }]
  out: [{ name: "geschlachtet", amount: 4 }, { name: "verkauft", amount: 9 }, { name: "Schaf als Zins", amount: 1 }]
  why: { reason: "Angenommen nach der Zahl der Tiere je Rang (Schritt 18). Der Bestand bleibt von Jahr zu Jahr gleich, deshalb geht so viel weg, wie dazukommt.", sources: [] }
money:
  in: [{ name: "Schafe und Schweine", amount: 42 }, { name: "Wolle und Butter", amount: 18 }]
  out: [{ name: "Zins", amount: 40 }, { name: "Salz, Eisen, Gesinde", amount: 20 }]
  why: { reason: "Angenommen. Ein Schaf bringt 8 Pfennige und ein Schwein 6, so stehen sie um 1150 in den Listen von Werden. Zins nach Rützkausen um 1150, dort 20 bis 38 Pfennige je Hof. Für Düssel um 1303 ist beides nicht belegt.", sources: [lacomblet-1857-werden] }
rent: Zins
work:
  hands: 4.5
  days: [{ name: "Haus, Garten, Spinnen", amount: 330 }, { name: "Vieh", amount: 380 }, { name: "Acker", amount: 400 }, { name: "Holz und Heu", amount: 90 }, { name: "Dienste und Fuhren", amount: 20 }]
  hired: 100
  why: { reason: "Angenommen mit 250 Arbeitstagen im Jahr und 4,5 Menschen, die voll arbeiten. Kinder zählen zum Teil. Der Acker braucht rund 20 Tage je Hektar, angenommen. Was die eigenen Hände nicht schaffen, machen Tagelöhner.", sources: [] }
---
