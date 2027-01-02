---
name: Bauer
house: bauer
herd:
  in: [{ name: "Lämmer", animal: schaf, amount: 2, cause: taetigkeit }, { name: "Kälber", animal: rind, amount: 1, cause: taetigkeit }, { name: "Ferkel", animal: schwein, amount: 1.6, cause: taetigkeit }]
  out: [{ name: "Rind geschlachtet", animal: rind, amount: 1, cause: verbrauch }, { name: "Schwein geschlachtet", animal: schwein, amount: 1, cause: verbrauch }, { name: "Schaf verkauft", animal: schaf, amount: 1, cause: tausch }, { name: "Schweine verkauft", animal: schwein, amount: 0.6, cause: tausch }, { name: "Schaf als Zins", animal: schaf, amount: 1, cause: pflicht }]
  why: { reason: "Angenommen nach der Zahl der Tiere je Rang (Schritt 18). Der Bestand bleibt von Jahr zu Jahr gleich, deshalb geht von jeder Art so viel weg, wie dazukommt. Schweine brauchen zweieinhalb Jahre, im Schnitt gehen deshalb nur zwei von fünf im Jahr.", sources: [] }
money:
  in: [{ name: "Schaf und Schweine", amount: 11.6, cause: tausch, sells: vieh }, { name: "Käse vom Überschuss", amount: 8.4, cause: tausch, sells: kaese }, { name: "Butter, Käse, Eier", amount: 9, cause: tausch }]
  out: [{ name: "Zins", amount: 25, cause: pflicht }, { name: "Salz und Eisen", amount: 4, cause: tausch }]
  why: { reason: "Angenommen. Ein Schaf bringt 8 Pfennige und ein Schwein 6, so stehen sie um 1150 in den Listen von Werden. Zins nach Rützkausen um 1150, dort 20 bis 38 Pfennige je Hof. Für Düssel um 1303 ist beides nicht belegt. Der Käse deckt, was mit weniger Schweinen fehlt, so von Bastian am 2.1.2027 entschieden. Sein Preis ist aus England übertragen (goods.json).", sources: [lacomblet-1857-werden, dyer-1989] }
rent: Zins
work:
  hands: 3.5
  days:
    - { name: Haus und Garten, amount: 211, parts: [{ activity: kochen, amount: 37 }, { activity: brauen, amount: 12 }, { activity: putzen, amount: 64 }, { activity: wasser, amount: 53 }, { activity: kinder, amount: 25 }, { activity: garten, amount: 20 }] }
    - { name: Kleidung, amount: 143, parts: [{ activity: flachs, amount: 4 }, { activity: spinnen, amount: 107 }, { activity: weben, amount: 27 }, { activity: naehen, amount: 5 }] }
    - { name: Vieh, amount: 230 }
    - { name: Acker, amount: 200, parts: [{ activity: pfluegen, amount: 75 }, { activity: saeen, amount: 10 }, { activity: jaeten, amount: 15 }, { activity: mist, amount: 14 }, { activity: ernten, amount: 40 }, { activity: einfahren, amount: 15 }, { activity: dreschen, amount: 31 }] }
    - { name: Holz und Heu, amount: 60, parts: [{ activity: holz, amount: 40 }, { activity: heuen, amount: 20 }] }
    - { name: Dienste und Fuhren, amount: 12, cause: pflicht }
  why: { reason: "Angenommen mit 250 Arbeitstagen im Jahr und 3,5 Menschen, die voll arbeiten. Kinder zählen zum Teil. Der Acker braucht rund 20 Tage je Hektar, gerechnet aus englischen Angaben für Pflügen, Ernten und Dreschen. Spinnen zählt zur Hälfte, weil es neben anderer Arbeit ging. Die Rechnung steht in docs/arbeitszeit.md.", sources: [walkden-2026, devereaux-2025-haushalt, devereaux-2025-spinnen, husbandry-anonym, walter-of-henley, clark-2007, allen-2005] }
---
