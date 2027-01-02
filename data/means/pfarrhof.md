---
name: Pfarrhof
house: pfarrhof
herd:
  in: [{ name: "Lämmer", amount: 2 }, { name: "Kälber", amount: 1 }, { name: "Ferkel", amount: 3 }]
  out: [{ name: "geschlachtet", amount: 2 }, { name: "verkauft", amount: 4 }]
  why: { reason: "Angenommen nach der Zahl der Tiere je Rang (Schritt 18). Der Bestand bleibt von Jahr zu Jahr gleich, deshalb geht so viel weg, wie dazukommt.", sources: [] }
money:
  in: [{ name: "Tiere, Wolle, Eier", amount: 29 }, { name: "Opfer und Gebühren", amount: 60 }]
  out: [{ name: "Vikar", amount: 48 }, { name: "Wein, Kerzen, Bücher", amount: 36 }]
  why: { reason: "Angenommen. Der Liber valoris setzt die Einkünfte der Kirche von Düssel um 1300 mit 7 Mark im Jahr an, also deutlich höher. Der Vikar soll davon vier Mark bekommen. Wie viel davon Münzen waren und wie viel Korn, ist offen.", sources: [binterim-mooren-1828] }
work:
  hands: 3.5
  days:
    - { name: Messe und Seelsorge, amount: 300 }
    - { name: Haus und Garten, amount: 186, parts: [{ name: "Kochen und Backen", amount: 37 }, { name: "Mälzen und Brauen", amount: 12 }, { name: "Putzen und Waschen", amount: 64 }, { name: "Wasser holen", amount: 53 }, { name: "Garten", amount: 20 }] }
    - { name: Kleidung, amount: 4, parts: [{ name: "Nähen", amount: 4 }] }
    - { name: Vieh, amount: 160 }
    - { name: Acker, amount: 200, parts: [{ name: "Pflügen", amount: 75 }, { name: "Säen und Eggen", amount: 10 }, { name: "Jäten", amount: 15 }, { name: "Mist fahren", amount: 14 }, { name: "Ernten", amount: 40 }, { name: "Einfahren", amount: 15 }, { name: "Dreschen", amount: 31 }] }
    - { name: Holz und Heu, amount: 50 }
  hired: 40
  why: { reason: "Angenommen mit 250 Arbeitstagen im Jahr und 3,5 Menschen, die voll arbeiten. Kinder zählen zum Teil. Der Acker braucht rund 20 Tage je Hektar, gerechnet aus englischen Angaben für Pflügen, Ernten und Dreschen. Was die eigenen Hände nicht schaffen, machen Tagelöhner. Stoff kauft der Pfarrhof, angenommen. Die Rechnung steht in docs/arbeitszeit.md.", sources: [walkden-2026, devereaux-2025-haushalt, devereaux-2025-spinnen, husbandry-anonym, walter-of-henley, clark-2007, allen-2005] }
---
