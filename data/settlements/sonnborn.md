---
name: Sonnborn
place: sonnborn
kind: fronhof
stage: 2
houses:
  - id: sonnborn-fronhof
    name: Fronhof Sonnborn
    rank:
      value: fronhof
      basis: annahme
      reason: "Der Hof ist um 1200 und um 1225 einer der zwölf Höfe des Stifts Gerresheim. Der Meier zahlt der Äbtissin zwei Schilling im Jahr."
      sources: [harless-1868-heberegister]
      accepted: "2027-01-02"
    rent:
      value: 24
      basis: annahme
      reason: "Der Meier zahlt der Äbtissin um 1225 zwei Schilling im Jahr. In der Nennung des Orts steht das noch nicht."
      sources: [harless-1868-heberegister]
  - id: sonnborn-pfarrhof
    name: Pfarrhof
    rank:
      value: pfarrhof
      basis: annahme
      reason: "Der Liber valoris nennt um 1300 wohl den Pfarrer, mit 3 Mark im Jahr. Das Haus ist erschlossen."
      sources: [binterim-mooren-1828]
      accepted: "2027-01-02"
  - id: sonnborn-hufe-1
    name: Erste Hufe
    rank: &bauer
      value: bauer
      basis: annahme
      reason: "Sieben Hufen dienen dem Hof um 1225. Angenommen ist, dass vier davon im Dorf lagen und drei verstreut wie Krutscheid und Lüntenbeck."
      sources: [harless-1868-heberegister]
      accepted: "2027-01-02"
  - id: sonnborn-hufe-2
    name: Zweite Hufe
    rank: *bauer
  - id: sonnborn-hufe-3
    name: Dritte Hufe
    rank: *bauer
  - id: sonnborn-hufe-4
    name: Vierte Hufe
    rank: *bauer
  - id: sonnborn-kotten-1
    name: Erster Kotten
    rank: &koetter
      value: koetter
      basis: annahme
      reason: "Angenommen wie in Düssel."
      sources: []
      accepted: "2027-01-02"
    craft:
      value: schmied
      basis: annahme
      reason: "Angenommen wie in Düssel."
      sources: []
      accepted: "2027-01-02"
  - id: sonnborn-kotten-2
    name: Zweiter Kotten
    rank: *koetter
    craft:
      value: mueller
      basis: annahme
      reason: "Angenommen. Das Dorf liegt an der Wupper, und der Hof schuldet um 1225 Malz. Eine Mühle ist nicht belegt."
      sources: [harless-1868-heberegister]
      accepted: "2027-01-02"
  - id: sonnborn-kotten-3
    name: Dritter Kotten
    rank: *koetter
    craft:
      value: hirte
      basis: annahme
      reason: "Angenommen wie in Düssel und Schöller."
      sources: []
      accepted: "2027-01-02"
  - id: sonnborn-kotten-4
    name: Vierter Kotten
    rank: *koetter
lords:
  - lord: stift-gerresheim
    share: "der Hof und die Hufen"
    basis: aussage
    mention: sonnborn#um 1225
    reason: "Der Hof gehört dem Konvent des Stifts."
estate:
  farms: Krutscheid, Gruiten und andere
  tithe:
    around: 28.5
    tonnes: 0.24
    kept: 0.3333
    basis: annahme
    reason: "Dem Hof steht um 1225 der Zehnt von 37 und einem halben Haus zu. Angenommen ist, dass die neun Häuser im Dorf dazugehören und die anderen im Mittel so viel geben wie Bauern und Kötter im Dorf. Dass der Hof ein Drittel behält, ist erfunden."
    sources: [harless-1868-heberegister]
    accepted: "2027-01-01"
  rent:
    pence: 355
    basis: annahme
    reason: "Fünfzehn Zahler mit Namen, von sechs Pfennigen bis fünfeinhalb Schilling. Ihre Beinamen weisen ins Umland, keiner heißt nach Sonnborn. Dass der Hof den Zins einsammelt und ganz weitergibt, ist angenommen. Die Beträge sind eine maschinelle Lesung und am Scan zu prüfen."
    sources: [harless-1868-heberegister]
  service:
    days: 9
    around: 21
    basis: annahme
    reason: "Fünf Hufen pflügen an drei Vormittagen, mit zwei weiteren mähen sie sechs Tage. Gerechnet mit zwei Leuten am Pflug und einem an der Sense, also neun Tage je Hufe. Vier der fünf Hufen liegen hier im Dorf, das ist angenommen. Brot, Käse und Heringe vom Hof sind nicht gerechnet."
    sources: [harless-1868-heberegister]
ties:
  - name: "Frondienst"
    reason: "Fünf Hufen pflügen an drei Vormittagen und bekommen Brot und Heringe. Mit zwei weiteren ernten sie sechs Tage und bekommen Brot und Käse. Um 1225."
    sources: [harless-1868-heberegister]
  - name: "Zehnt von 37 und einem halben Haus"
    reason: "Er steht um 1225 dem Hof zu. Wie viel davon an das Stift weiterging, ist offen."
    sources: [harless-1868-heberegister]
  - name: "Abgaben an das Stift"
    reason: "Schweine, zwei Hammel, Malz und zwei Schilling vom Meier an die Äbtissin."
    sources: [harless-1868-heberegister, buhlmann-gerresheim-heberegister]
  - name: "Holz und Schweinemast"
    reason: "Der Hof und acht Hufen dürfen dreimal im Jahr Holz schlagen und Schweine in den Wald treiben, der Hof drei Tage vor den anderen."
    sources: [harless-1868-heberegister]
open:
  - question: "Was geschieht mit dem Zehnt der 37 Häuser?"
    proposal: "Der Hof behält ein Drittel als Lohn für Einsammeln und Lagern, der Rest geht an das Stift. Der Anteil ist erfunden."
    accepted: "2027-01-01"
  - question: "Galt der Frondienst 1303 noch?"
    proposal: "Ja, als Annahme. Der Beleg ist rund 80 Jahre alt, das ist näher als bei fast allem anderen."
    accepted: "2027-01-01"
  - question: "Wer war der Landesherr?"
    proposal: "Offen lassen. Dafür ist noch nichts gelesen."
---
