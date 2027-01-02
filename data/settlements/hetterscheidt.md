---
name: Hetterscheidt
place: hetterscheidt
kind: fronhof
stage: 2
houses:
  - id: hetterscheidt-hof
    name: Hof Hetterscheidt
    rank:
      value: fronhof
      basis: annahme
      reason: "Der Hof gehört um 1150 der Abtei Werden. Zehn Leute zahlen an ihn."
      sources: [lacomblet-1857-werden]
      accepted: "2027-01-02"
    rent:
      value: 94.5
      basis: annahme
      reason: "Der Hof schuldet der Abtei um 1150 30 Schilling im Jahr. Diesen Teil bringen die Zahler nicht auf, er zahlt ihn hier selbst."
      sources: [lacomblet-1857-werden]
      accepted: "2027-01-02"
  - id: hetterscheidt-gottfried
    name: Gottfrieds Hufe
    rank: &bauer
      value: bauer
      basis: annahme
      reason: "Der Zehnt fällt von vier Hufen in Hetterscheidt an. Zwei Zahler wohnen mit Namen dort, Gottfried und Rembold."
      sources: [lacomblet-1857-werden]
      accepted: "2027-01-02"
    rent: { value: 8.5, basis: aussage, mention: hetterscheidt#um 1150, payer: Gottfried in Hetterscheidt }
  - id: hetterscheidt-rembold
    name: Rembolds Hufe
    rank: *bauer
    rent: { value: 32.5, basis: aussage, mention: hetterscheidt#um 1150, payer: Rembold in Hetterscheidt }
  - id: hetterscheidt-hufe-3
    name: Dritte Hufe
    rank: *bauer
  - id: hetterscheidt-hufe-4
    name: Vierte Hufe
    rank: *bauer
  - id: hetterscheidt-kotten-1
    name: Erster Kotten
    rank: &koetter
      value: koetter
      basis: annahme
      reason: "Angenommen. Kleinere Stellen nennt die Liste nicht."
      sources: []
      accepted: "2027-01-02"
    craft:
      value: schmied
      basis: annahme
      reason: "Angenommen wie in Düssel."
      sources: []
      accepted: "2027-01-02"
  - id: hetterscheidt-kotten-2
    name: Zweiter Kotten
    rank: *koetter
    craft:
      value: hirte
      basis: annahme
      reason: "Angenommen wie in Düssel und Schöller."
      sources: []
      accepted: "2027-01-02"
  - id: hetterscheidt-kotten-3
    name: Dritter Kotten
    rank: *koetter
lords:
  - lord: abtei-werden
    share: "der Hof und die Hufen"
    basis: aussage
    mention: hetterscheidt#um 1150
    reason: "Der Schultheiß gibt dem Abt dreimal Quartier und liefert ihm Korn, Malz, Schweine und 30 Schilling."
estate:
  farms: Lobeke, Angeren und andere
  tithe:
    around: 21
    tonnes: 0.4
    kept: 0.3333
    basis: annahme
    reason: "Der Zehnt fällt um 1150 von 25 Hufen an, vier davon in Hetterscheidt. Jede ist wie ein Bauer mit 10 ha gerechnet. Dass der Hof ein Drittel behält, ist erfunden."
    sources: [lacomblet-1857-werden]
    accepted: "2027-01-02"
  rent:
    pence: 156.5
    basis: annahme
    reason: "Acht Zahler außerhalb und ein Stück Land, um 1150. Hühner, Malz und Schweine sind nicht gerechnet. Der Hof schuldet der Abtei 30 Schilling im Jahr. Was die Zinsen dafür nicht bringen, 94,5 Pfennige, zahlt er hier selbst."
    sources: [lacomblet-1857-werden]
    accepted: "2027-01-02"
  service:
    days: 12
    around: 0
    basis: annahme
    reason: "Die Zahler geben Geld statt Frondienst, müssen aber jederzeit mit Pferden und Wagen fahren. Tage nennt die Liste nicht, zwölf im Jahr sind angenommen. Fuhren von außerhalb sind nicht gerechnet."
    sources: [lacomblet-1857-werden]
    accepted: "2027-01-02"
ties:
  - name: "Abgaben an die Abtei"
    reason: "30 Scheffel Roggen, 30 Scheffel Gerste, Hafermalz, sechs Mastschweine und 30 Schilling im Jahr, um 1150."
    sources: [lacomblet-1857-werden]
  - name: "Zehnt von 25 Hufen"
    reason: "Vier in Hetterscheidt, zehn in Lobeke, neun bei Angeren und zwei einzelne."
    sources: [lacomblet-1857-werden]
  - name: "Zins der zehn Zahler"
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
