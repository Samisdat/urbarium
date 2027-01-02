---
name: Kötter
house: koetter
herd:
  in: [{ name: "Ferkel", animal: schwein, amount: 0.4, cause: taetigkeit }, { name: "Küken", animal: huhn, amount: 6, cause: taetigkeit }]
  out: [{ name: "Schwein geschlachtet", animal: schwein, amount: 0.4, cause: verbrauch }, { name: "Hühner gegessen", animal: huhn, amount: 5, cause: verbrauch }, { name: "Huhn als Zins", animal: huhn, amount: 1, cause: pflicht }]
  why: { reason: "Angenommen nach der Zahl der Tiere je Rang (Schritt 18). Der Bestand bleibt von Jahr zu Jahr gleich, deshalb geht von jeder Art so viel weg, wie dazukommt. Schweine brauchen zweieinhalb Jahre, im Schnitt gehen deshalb nur zwei von fünf im Jahr.", sources: [] }
money:
  in: [{ name: "Eier und Hühner", amount: 4, cause: tausch }, { name: "Lohn in Pfennigen", amount: 4, cause: tausch }]
  out: [{ name: "Zins", amount: 6, cause: pflicht }, { name: "Salz", amount: 2, cause: tausch }]
  why: { reason: "Angenommen. Ein Schaf bringt 8 Pfennige und ein Schwein 6, so stehen sie um 1150 in den Listen von Werden. Zins nach Rützkausen um 1150, dort 20 bis 38 Pfennige je Hof. Für Düssel um 1303 ist beides nicht belegt.", sources: [lacomblet-1857-werden] }
rent: Zins
work:
  hands: 2.5
  days:
    - { name: Haus und Garten, amount: 165, parts: [{ activity: kochen, amount: 33 }, { activity: brauen, amount: 5 }, { activity: putzen, amount: 46 }, { activity: wasser, amount: 44 }, { activity: kinder, amount: 22 }, { activity: garten, amount: 15 }] }
    - { name: Kleidung, amount: 121, parts: [{ activity: flachs, amount: 4 }, { activity: spinnen, amount: 90 }, { activity: weben, amount: 23 }, { activity: naehen, amount: 4 }] }
    - { name: Vieh, amount: 50 }
    - { name: Acker, amount: 42, parts: [{ activity: pfluegen, amount: 16 }, { activity: saeen, amount: 2 }, { activity: jaeten, amount: 3 }, { activity: mist, amount: 3 }, { activity: ernten, amount: 8 }, { activity: einfahren, amount: 3 }, { activity: dreschen, amount: 7 }] }
    - { name: Holz und Heu, amount: 29, parts: [{ activity: holz, amount: 27 }, { activity: heuen, amount: 2 }] }
    - { name: Dienste, amount: 6, cause: pflicht }
  why: { reason: "Angenommen mit 250 Arbeitstagen im Jahr und 2,5 Menschen, die voll arbeiten. Kinder zählen zum Teil. Gerechnet für fünf Menschen. Spinnen zählt zur Hälfte, weil es neben anderer Arbeit ging. Die Rechnung steht in docs/arbeitszeit.md.", sources: [walkden-2026, devereaux-2025-haushalt, devereaux-2025-spinnen, husbandry-anonym, walter-of-henley, clark-2007, allen-2005] }
---
