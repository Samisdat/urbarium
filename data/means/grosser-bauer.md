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
  days:
    - { name: Haus und Garten, amount: 211, parts: [{ name: "Kochen und Backen", amount: 37 }, { name: "Mälzen und Brauen", amount: 12 }, { name: "Putzen und Waschen", amount: 64 }, { name: "Wasser holen", amount: 53 }, { name: "Kinder", amount: 25 }, { name: "Garten", amount: 20 }] }
    - { name: Kleidung, amount: 139, parts: [{ name: "Spinnen", amount: 107 }, { name: "Weben", amount: 27 }, { name: "Nähen", amount: 5 }] }
    - { name: Vieh, amount: 380 }
    - { name: Acker, amount: 400, parts: [{ name: "Pflügen", amount: 150 }, { name: "Säen und Eggen", amount: 20 }, { name: "Jäten", amount: 30 }, { name: "Mist fahren", amount: 28 }, { name: "Ernten", amount: 80 }, { name: "Einfahren", amount: 30 }, { name: "Dreschen", amount: 62 }] }
    - { name: Holz und Heu, amount: 90 }
    - { name: Dienste und Fuhren, amount: 20 }
  hired: 120
  why: { reason: "Angenommen mit 250 Arbeitstagen im Jahr und 4,5 Menschen, die voll arbeiten. Kinder zählen zum Teil. Der Acker braucht rund 20 Tage je Hektar, gerechnet aus englischen Angaben für Pflügen, Ernten und Dreschen. Was die eigenen Hände nicht schaffen, machen Tagelöhner. Spinnen zählt zur Hälfte, weil es neben anderer Arbeit ging. Die Rechnung steht in docs/arbeitszeit.md.", sources: [walkden-2026, devereaux-2025-haushalt, devereaux-2025-spinnen, husbandry-anonym, walter-of-henley, clark-2007, allen-2005] }
---
