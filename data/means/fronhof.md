---
name: Hof des Grundherrn
house: fronhof
herd:
  in: [{ name: "Lämmer", animal: schaf, amount: 24, cause: taetigkeit }, { name: "Kälber", animal: rind, amount: 5, cause: taetigkeit }, { name: "Ferkel", animal: schwein, amount: 8, cause: taetigkeit }]
  out: [{ name: "Rinder geschlachtet", animal: rind, amount: 5, cause: verbrauch }, { name: "Schweine geschlachtet", animal: schwein, amount: 4, cause: verbrauch }, { name: "Schafe verkauft", animal: schaf, amount: 11, cause: tausch }, { name: "Schafe für den Grundherrn", animal: schaf, amount: 13, cause: pflicht }, { name: "Schweine für den Grundherrn", animal: schwein, amount: 4, cause: pflicht }]
  why: { reason: "Angenommen nach der Zahl der Tiere je Rang (Schritt 18). Der Bestand bleibt von Jahr zu Jahr gleich, deshalb geht von jeder Art so viel weg, wie dazukommt. Schweine brauchen zweieinhalb Jahre, im Schnitt gehen deshalb nur zwei von fünf im Jahr. Was der Hof nicht isst und nicht verkauft, geht an seinen Herrn, so von Bastian am 2.1.2027 angenommen.", sources: [] }
money:
  in: [{ name: "Schafe", amount: 88, cause: tausch, sells: vieh }, { name: "Käse", amount: 42, cause: tausch, sells: kaese }, { name: "Wolle und Butter", amount: 40, cause: tausch }]
  out: [{ name: "Lohn für zehn Knechte und Mägde", amount: 130, cause: tausch }, { name: "Eisen, Salz, Reparaturen", amount: 40, cause: tausch }]
  why: { reason: "Angenommen. Ein Schaf bringt 8 Pfennige und ein Schwein 6, so stehen sie um 1150 in den Listen von Werden. Zins nach Rützkausen um 1150, dort 20 bis 38 Pfennige je Hof. Für Düssel um 1303 ist beides nicht belegt. Der Käse deckt, was mit weniger Schweinen fehlt, so von Bastian am 2.1.2027 entschieden. Sein Preis ist aus England übertragen (goods.json).", sources: [lacomblet-1857-werden, dyer-1989] }
work:
  hands: 12.5
  days:
    - { name: Acker, amount: 900, parts: [{ activity: pfluegen, amount: 336 }, { activity: saeen, amount: 45 }, { activity: jaeten, amount: 68 }, { activity: mist, amount: 63 }, { activity: ernten, amount: 180 }, { activity: einfahren, amount: 68 }, { activity: dreschen, amount: 140 }] }
    - { name: Haus und Garten, amount: 456, parts: [{ activity: kochen, amount: 74 }, { activity: brauen, amount: 30 }, { activity: putzen, amount: 150 }, { activity: wasser, amount: 132 }, { activity: kinder, amount: 30 }, { activity: garten, amount: 40 }] }
    - { name: Kleidung, amount: 509, parts: [{ activity: flachs, amount: 15 }, { activity: spinnen, amount: 380 }, { activity: weben, amount: 96 }, { activity: naehen, amount: 18 }] }
    - { name: Vieh, amount: 1000 }
    - { name: Holz und Heu, amount: 248, parts: [{ activity: holz, amount: 134 }, { activity: heuen, amount: 114 }] }
    - { name: lange Fuhren, amount: 72, cause: pflicht }
  hired: 100
  why: { reason: "Angenommen mit 250 Arbeitstagen im Jahr und 12,5 Menschen, die voll arbeiten. Kinder zählen zum Teil. Der Acker braucht rund 20 Tage je Hektar, gerechnet aus englischen Angaben für Pflügen, Ernten und Dreschen. Was die eigenen Hände nicht schaffen, machen Tagelöhner. Kleidung ist reichlicher als nötig. Die Rechnung steht in docs/arbeitszeit.md.", sources: [walkden-2026, devereaux-2025-haushalt, devereaux-2025-spinnen, husbandry-anonym, walter-of-henley, clark-2007, allen-2005] }
---
