---
name: Hetterscheidt
place: hetterscheidt
kind: fronhof
stage: 2
households:
  - house: fronhof
    count: 1
    houses:
      - { name: Hof Hetterscheidt, rent: 94.5 }
    reason: "Der Hof gehört um 1150 der Abtei Werden. Zehn Leute zahlen an ihn."
    sources: [lacomblet-1857-werden]
  - house: bauer
    count: 4
    houses:
      - { name: Gottfrieds Hufe, rent: 8.5 }
      - { name: Rembolds Hufe, rent: 32.5 }
      - { name: Dritte Hufe }
      - { name: Vierte Hufe }
    reason: "Der Zehnt fällt von vier Hufen in Hetterscheidt an. Zwei Zahler wohnen mit Namen dort, Gottfried und Rembold."
    sources: [lacomblet-1857-werden]
  - house: koetter
    count: 3
    houses:
      - { name: Erster Kotten }
      - { name: Zweiter Kotten }
      - { name: Dritter Kotten }
    reason: "Angenommen. Kleinere Stellen nennt die Liste nicht."
    sources: []
lords:
  - lord: abtei-werden
    share: "der Hof und die Hufen"
    reason: "Der Schultheiß gibt dem Abt dreimal Quartier und liefert ihm Korn, Malz, Schweine und 30 Schilling."
    sources: [lacomblet-1857-werden]
estate:
  farms: Lobeke, Angeren und andere
  tithe:
    around: 21
    tonnes: 0.4
    kept: 0.3333
    reason: "Der Zehnt fällt um 1150 von 25 Hufen an, vier davon in Hetterscheidt. Jede ist wie ein Bauer mit 10 ha gerechnet. Dass der Hof ein Drittel behält, ist erfunden."
    sources: [lacomblet-1857-werden]
  rent:
    pence: 156.5
    reason: "Acht Zahler außerhalb und ein Stück Land, um 1150. Hühner, Malz und Schweine sind nicht gerechnet. Der Hof schuldet der Abtei 30 Schilling im Jahr. Was die Zinsen dafür nicht bringen, 94,5 Pfennige, zahlt er hier selbst."
    sources: [lacomblet-1857-werden]
  service:
    days: 12
    around: 0
    reason: "Die Zahler geben Geld statt Frondienst, müssen aber jederzeit mit Pferden und Wagen fahren. Tage nennt die Liste nicht, zwölf im Jahr sind angenommen. Fuhren von außerhalb sind nicht gerechnet."
    sources: [lacomblet-1857-werden]
crafts:
  - trade: schmied
    reason: "Angenommen wie in Düssel."
    sources: []
  - trade: hirte
    reason: "Angenommen wie in Düssel und Schöller."
    sources: []
ties:
  - name: Abgaben an die Abtei
    reason: "30 Scheffel Roggen, 30 Scheffel Gerste, Hafermalz, sechs Mastschweine und 30 Schilling im Jahr, um 1150."
    sources: [lacomblet-1857-werden]
  - name: Zehnt von 25 Hufen
    reason: "Vier in Hetterscheidt, zehn in Lobeke, neun bei Angeren und zwei einzelne."
    sources: [lacomblet-1857-werden]
  - name: Zins der zehn Zahler
    reason: "Hafermalz, Hühner, Geld und jedes zweite Jahr ein Schwein."
    sources: [lacomblet-1857-werden]
open:
  - question: "Was geschieht mit dem Zehnt der 25 Hufen?"
    proposal: "Wie in Sonnborn: Der Hof behält ein Drittel, der Rest geht an die Abtei. Der Anteil ist erfunden."
    accepted: "2027-01-02"
  - question: "Galt das 1303 noch?"
    proposal: "Ja, als Annahme. Die Liste ist rund 150 Jahre älter, das ist schwächer als in Sonnborn."
    accepted: "2027-01-02"
---
