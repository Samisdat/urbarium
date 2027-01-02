---
name: Kötter
house: koetter
herd:
  in: [{ name: "Ferkel", amount: 1, cause: taetigkeit }, { name: "Küken", amount: 6, cause: taetigkeit }]
  out: [{ name: "geschlachtet", amount: 1, cause: verbrauch }, { name: "Hühner gegessen", amount: 5, cause: verbrauch }, { name: "Huhn als Zins", amount: 1, cause: pflicht }]
  why: { reason: "Angenommen nach der Zahl der Tiere je Rang (Schritt 18). Der Bestand bleibt von Jahr zu Jahr gleich, deshalb geht so viel weg, wie dazukommt.", sources: [] }
money:
  in: [{ name: "Eier und Hühner", amount: 4, cause: tausch }, { name: "Lohn in Pfennigen", amount: 4, cause: tausch }]
  out: [{ name: "Zins", amount: 6, cause: pflicht }, { name: "Salz", amount: 2, cause: tausch }]
  why: { reason: "Angenommen. Ein Schaf bringt 8 Pfennige und ein Schwein 6, so stehen sie um 1150 in den Listen von Werden. Zins nach Rützkausen um 1150, dort 20 bis 38 Pfennige je Hof. Für Düssel um 1303 ist beides nicht belegt.", sources: [lacomblet-1857-werden] }
rent: Zins
work:
  hands: 2.5
  days:
    - { name: Haus und Garten, amount: 188, parts: [{ activity: kochen, amount: 37 }, { activity: brauen, amount: 6 }, { activity: putzen, amount: 52 }, { activity: wasser, amount: 53 }, { activity: kinder, amount: 25 }, { activity: garten, amount: 15 }] }
    - { name: Kleidung, amount: 62, parts: [{ activity: spinnen, amount: 48 }, { activity: weben, amount: 12 }, { activity: naehen, amount: 2 }] }
    - { name: Vieh, amount: 50 }
    - { name: Acker, amount: 42, parts: [{ activity: pfluegen, amount: 16 }, { activity: saeen, amount: 2 }, { activity: jaeten, amount: 3 }, { activity: mist, amount: 3 }, { activity: ernten, amount: 8 }, { activity: einfahren, amount: 3 }, { activity: dreschen, amount: 7 }] }
    - { name: Holz, amount: 27 }
    - { name: Dienste, amount: 6, cause: pflicht }
  why: { reason: "Angenommen mit 250 Arbeitstagen im Jahr und 2,5 Menschen, die voll arbeiten. Kinder zählen zum Teil. Für Kleidung bleibt weniger als die Hälfte von dem, was eine Familie mindestens braucht. Woher der Rest kam, ist offen. Die Rechnung steht in docs/arbeitszeit.md.", sources: [walkden-2026, devereaux-2025-haushalt, devereaux-2025-spinnen, husbandry-anonym, walter-of-henley, clark-2007, allen-2005] }
---
