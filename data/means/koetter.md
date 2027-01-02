---
name: Kötter
house: koetter
herd:
  in: [{ name: "Ferkel", amount: 1 }, { name: "Küken", amount: 6 }]
  out: [{ name: "geschlachtet", amount: 1 }, { name: "Hühner gegessen", amount: 5 }, { name: "Huhn als Zins", amount: 1 }]
  why: { reason: "Angenommen nach der Zahl der Tiere je Rang (Schritt 18). Der Bestand bleibt von Jahr zu Jahr gleich, deshalb geht so viel weg, wie dazukommt.", sources: [] }
money:
  in: [{ name: "Eier und Hühner", amount: 4 }, { name: "Lohn in Pfennigen", amount: 4 }]
  out: [{ name: "Zins", amount: 6 }, { name: "Salz", amount: 2 }]
  why: { reason: "Angenommen. Ein Schaf bringt 8 Pfennige und ein Schwein 6, so stehen sie um 1150 in den Listen von Werden. Zins nach Rützkausen um 1150, dort 20 bis 38 Pfennige je Hof. Für Düssel um 1303 ist beides nicht belegt.", sources: [lacomblet-1857-werden] }
rent: Zins
work:
  hands: 2.5
  days:
    - { name: Haus und Garten, amount: 165, parts: [{ name: "Kochen und Backen", amount: 33 }, { name: "Mälzen und Brauen", amount: 5 }, { name: "Putzen und Waschen", amount: 46 }, { name: "Wasser holen", amount: 44 }, { name: "Kinder", amount: 22 }, { name: "Garten", amount: 15 }] }
    - { name: Kleidung, amount: 117, parts: [{ name: "Spinnen", amount: 90 }, { name: "Weben", amount: 23 }, { name: "Nähen", amount: 4 }] }
    - { name: Vieh, amount: 50 }
    - { name: Acker, amount: 42, parts: [{ name: "Pflügen", amount: 16 }, { name: "Säen und Eggen", amount: 2 }, { name: "Jäten", amount: 3 }, { name: "Mist fahren", amount: 3 }, { name: "Ernten", amount: 8 }, { name: "Einfahren", amount: 3 }, { name: "Dreschen", amount: 7 }] }
    - { name: Holz, amount: 27 }
    - { name: Dienste, amount: 6 }
  why: { reason: "Angenommen mit 250 Arbeitstagen im Jahr und 2,5 Menschen, die voll arbeiten. Kinder zählen zum Teil. Gerechnet für fünf Menschen. Spinnen zählt zur Hälfte, weil es neben anderer Arbeit ging. Die Rechnung steht in docs/arbeitszeit.md.", sources: [walkden-2026, devereaux-2025-haushalt, devereaux-2025-spinnen, husbandry-anonym, walter-of-henley, clark-2007, allen-2005] }
---
