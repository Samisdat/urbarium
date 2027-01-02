---
name: Pfarrhof
house: pfarrhof
herd:
  in: [{ name: "Lämmer", animal: schaf, amount: 2, cause: taetigkeit }, { name: "Kälber", animal: rind, amount: 1, cause: taetigkeit }, { name: "Ferkel", animal: schwein, amount: 1.6, cause: taetigkeit }]
  out: [{ name: "Rind geschlachtet", animal: rind, amount: 1, cause: verbrauch }, { name: "Schwein geschlachtet", animal: schwein, amount: 1, cause: verbrauch }, { name: "Schafe verkauft", animal: schaf, amount: 2, cause: tausch }, { name: "Schweine verkauft", animal: schwein, amount: 0.6, cause: tausch }]
  why: { reason: "Angenommen nach der Zahl der Tiere je Rang (Schritt 18). Der Bestand bleibt von Jahr zu Jahr gleich, deshalb geht von jeder Art so viel weg, wie dazukommt. Schweine brauchen zweieinhalb Jahre, im Schnitt gehen deshalb nur zwei von fünf im Jahr.", sources: [] }
money:
  in: [{ name: "Schafe und Schweine", amount: 19.6, cause: tausch, sells: vieh }, { name: "Käse", amount: 3.4, cause: tausch, sells: kaese }, { name: "Eier", amount: 1, cause: tausch }, { name: "Opfer und Gebühren", amount: 60, cause: pflicht }]
  out: [{ name: "Vikar", amount: 48, cause: tausch }, { name: "Wein, Kerzen, Bücher", amount: 36, cause: tausch }]
  why: { reason: "Angenommen. Der Liber valoris setzt die Einkünfte der Kirche von Düssel um 1300 mit 7 Mark im Jahr an, also deutlich höher. Der Vikar soll davon vier Mark bekommen. Wie viel davon Münzen waren und wie viel Korn, ist offen. Der Käse deckt, was mit weniger Schweinen fehlt, so von Bastian am 2.1.2027 entschieden. Sein Preis ist aus England übertragen (goods.json).", sources: [binterim-mooren-1828, dyer-1989] }
work:
  hands: 3.5
  days:
    - { name: Messe und Seelsorge, amount: 300 }
    - { name: Haus und Garten, amount: 186, parts: [{ activity: kochen, amount: 37 }, { activity: brauen, amount: 12 }, { activity: putzen, amount: 64 }, { activity: wasser, amount: 53 }, { activity: garten, amount: 20 }] }
    - { name: Kleidung, amount: 4, parts: [{ activity: naehen, amount: 4 }] }
    - { name: Vieh, amount: 160 }
    - { name: Acker, amount: 200, parts: [{ activity: pfluegen, amount: 75 }, { activity: saeen, amount: 10 }, { activity: jaeten, amount: 15 }, { activity: mist, amount: 14 }, { activity: ernten, amount: 40 }, { activity: einfahren, amount: 15 }, { activity: dreschen, amount: 31 }] }
    - { name: Holz und Heu, amount: 60, parts: [{ activity: holz, amount: 40 }, { activity: heuen, amount: 20 }] }
  hired: 40
  why: { reason: "Angenommen mit 250 Arbeitstagen im Jahr und 3,5 Menschen, die voll arbeiten. Kinder zählen zum Teil. Der Acker braucht rund 20 Tage je Hektar, gerechnet aus englischen Angaben für Pflügen, Ernten und Dreschen. Was die eigenen Hände nicht schaffen, machen Tagelöhner. Stoff kauft der Pfarrhof, angenommen. Die Rechnung steht in docs/arbeitszeit.md.", sources: [walkden-2026, devereaux-2025-haushalt, devereaux-2025-spinnen, husbandry-anonym, walter-of-henley, clark-2007, allen-2005] }
---
