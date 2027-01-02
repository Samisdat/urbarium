---
name: Hof des Grundherrn
house: fronhof
herd:
  in: [{ name: "Lämmer", amount: 24 }, { name: "Kälber", amount: 5 }, { name: "Ferkel", amount: 15 }]
  out: [{ name: "geschlachtet", amount: 16 }, { name: "verkauft", amount: 28 }]
  why: { reason: "Angenommen nach der Zahl der Tiere je Rang (Schritt 18). Der Bestand bleibt von Jahr zu Jahr gleich, deshalb geht so viel weg, wie dazukommt.", sources: [] }
money:
  in: [{ name: "Schafe und Schweine", amount: 130 }, { name: "Wolle und Butter", amount: 40 }]
  out: [{ name: "Lohn für zehn Knechte und Mägde", amount: 130 }, { name: "Eisen, Salz, Reparaturen", amount: 40 }]
  why: { reason: "Angenommen. Ein Schaf bringt 8 Pfennige und ein Schwein 6, so stehen sie um 1150 in den Listen von Werden. Zins nach Rützkausen um 1150, dort 20 bis 38 Pfennige je Hof. Für Düssel um 1303 ist beides nicht belegt.", sources: [lacomblet-1857-werden] }
work:
  hands: 12.5
  days:
    - { name: Acker, amount: 900, parts: [{ name: "Pflügen", amount: 336 }, { name: "Säen und Eggen", amount: 45 }, { name: "Jäten", amount: 68 }, { name: "Mist fahren", amount: 63 }, { name: "Ernten", amount: 180 }, { name: "Einfahren", amount: 68 }, { name: "Dreschen", amount: 140 }] }
    - { name: Haus und Garten, amount: 456, parts: [{ name: "Kochen und Backen", amount: 74 }, { name: "Mälzen und Brauen", amount: 30 }, { name: "Putzen und Waschen", amount: 150 }, { name: "Wasser holen", amount: 132 }, { name: "Kinder", amount: 30 }, { name: "Garten", amount: 40 }] }
    - { name: Kleidung, amount: 494, parts: [{ name: "Spinnen", amount: 380 }, { name: "Weben", amount: 96 }, { name: "Nähen", amount: 18 }] }
    - { name: Vieh, amount: 1000 }
    - { name: Holz und Heu, amount: 300 }
    - { name: lange Fuhren, amount: 72 }
  hired: 100
  why: { reason: "Angenommen mit 250 Arbeitstagen im Jahr und 12,5 Menschen, die voll arbeiten. Kinder zählen zum Teil. Der Acker braucht rund 20 Tage je Hektar, gerechnet aus englischen Angaben für Pflügen, Ernten und Dreschen. Was die eigenen Hände nicht schaffen, machen Tagelöhner. Kleidung ist reichlicher als nötig. Die Rechnung steht in docs/arbeitszeit.md.", sources: [walkden-2026, devereaux-2025-haushalt, devereaux-2025-spinnen, husbandry-anonym, walter-of-henley, clark-2007, allen-2005] }
---
