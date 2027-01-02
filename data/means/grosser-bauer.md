---
name: Großer Bauer
house: grosser-bauer
herd:
  in: [{ name: "Lämmer", animal: schaf, amount: 6, cause: taetigkeit }, { name: "Kälber", animal: rind, amount: 2, cause: taetigkeit }, { name: "Ferkel", animal: schwein, amount: 3.2, cause: taetigkeit }]
  out: [{ name: "Rinder geschlachtet", animal: rind, amount: 2, cause: verbrauch }, { name: "Schweine geschlachtet", animal: schwein, amount: 2, cause: verbrauch }, { name: "Schafe verkauft", animal: schaf, amount: 5, cause: tausch }, { name: "Schweine verkauft", animal: schwein, amount: 1.2, cause: tausch }, { name: "Schaf als Zins", animal: schaf, amount: 1, cause: pflicht }]
  why: { reason: "Angenommen nach der Zahl der Tiere je Rang (Schritt 18). Der Bestand bleibt von Jahr zu Jahr gleich, deshalb geht von jeder Art so viel weg, wie dazukommt. Schweine brauchen zweieinhalb Jahre, im Schnitt gehen deshalb nur zwei von fünf im Jahr.", sources: [] }
money:
  in: [{ name: "Schafe und Schweine", amount: 47.2, cause: tausch, sells: vieh }, { name: "Wolle und Butter", amount: 18, cause: tausch }]
  out: [{ name: "Zins", amount: 40, cause: pflicht }, { name: "Salz, Eisen, Gesinde", amount: 20, cause: tausch }]
  why: { reason: "Angenommen. Ein Schaf bringt 8 Pfennige und ein Schwein 6, so stehen sie um 1150 in den Listen von Werden. Zins nach Rützkausen um 1150, dort 20 bis 38 Pfennige je Hof. Für Düssel um 1303 ist beides nicht belegt.", sources: [lacomblet-1857-werden] }
rent: Zins
work:
  hands: 4.5
  days:
    - { name: Haus und Garten, amount: 211, parts: [{ activity: kochen, amount: 37 }, { activity: brauen, amount: 12 }, { activity: putzen, amount: 64 }, { activity: wasser, amount: 53 }, { activity: kinder, amount: 25 }, { activity: garten, amount: 20 }] }
    - { name: Kleidung, amount: 143, parts: [{ activity: flachs, amount: 4 }, { activity: spinnen, amount: 107 }, { activity: weben, amount: 27 }, { activity: naehen, amount: 5 }] }
    - { name: Vieh, amount: 380 }
    - { name: Acker, amount: 400, parts: [{ activity: pfluegen, amount: 150 }, { activity: saeen, amount: 20 }, { activity: jaeten, amount: 30 }, { activity: mist, amount: 28 }, { activity: ernten, amount: 80 }, { activity: einfahren, amount: 30 }, { activity: dreschen, amount: 62 }] }
    - { name: Holz und Heu, amount: 108, parts: [{ activity: holz, amount: 60 }, { activity: heuen, amount: 48 }] }
    - { name: Dienste und Fuhren, amount: 20, cause: pflicht }
  hired: 140
  why: { reason: "Angenommen mit 250 Arbeitstagen im Jahr und 4,5 Menschen, die voll arbeiten. Kinder zählen zum Teil. Der Acker braucht rund 20 Tage je Hektar, gerechnet aus englischen Angaben für Pflügen, Ernten und Dreschen. Was die eigenen Hände nicht schaffen, machen Tagelöhner. Spinnen zählt zur Hälfte, weil es neben anderer Arbeit ging. Die Rechnung steht in docs/arbeitszeit.md.", sources: [walkden-2026, devereaux-2025-haushalt, devereaux-2025-spinnen, husbandry-anonym, walter-of-henley, clark-2007, allen-2005] }
---
