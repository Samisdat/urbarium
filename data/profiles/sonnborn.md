---
name: Sonnborn
place: sonnborn
kind: fronhof
stage: 2
households:
  - house: fronhof
    count: 1
    houses: [{ name: Fronhof Sonnborn, rent: 24 }]
    reason: "Der Hof ist um 1200 und um 1225 einer der zwölf Höfe des Stifts Gerresheim. Der Meier zahlt der Äbtissin zwei Schilling im Jahr."
    sources: [harless-1868-heberegister]
  - house: pfarrhof
    count: 1
    houses: [{ name: Pfarrhof }]
    reason: "Der Liber valoris nennt um 1300 wohl den Pfarrer, mit 3 Mark im Jahr. Das Haus ist erschlossen."
    sources: [binterim-mooren-1828]
  - house: bauer
    count: 4
    houses: [{ name: Erste Hufe }, { name: Zweite Hufe }, { name: Dritte Hufe }, { name: Vierte Hufe }]
    reason: "Sieben Hufen dienen dem Hof um 1225. Angenommen ist, dass vier davon im Dorf lagen und drei verstreut wie Krutscheid und Lüntenbeck."
    sources: [harless-1868-heberegister]
  - house: koetter
    count: 4
    houses: [{ name: Erster Kotten }, { name: Zweiter Kotten }, { name: Dritter Kotten }, { name: Vierter Kotten }]
    reason: "Angenommen wie in Düssel."
    sources: []
lords:
  - lord: stift-gerresheim
    share: "der Hof und die Hufen"
    reason: "Der Hof gehört dem Konvent des Stifts."
    sources: [harless-1868-heberegister]
estate:
  farms: Krutscheid, Gruiten und andere
  tithe:
    around: 28.5
    tonnes: 0.24
    kept: 0.3333
    reason: "Dem Hof steht um 1225 der Zehnt von 37 und einem halben Haus zu. Angenommen ist, dass die neun Häuser im Dorf dazugehören und die anderen im Mittel so viel geben wie Bauern und Kötter im Dorf. Dass der Hof ein Drittel behält, ist erfunden."
    sources: [harless-1868-heberegister]
  rent:
    pence: 355
    reason: "Fünfzehn Zahler mit Namen, von sechs Pfennigen bis fünfeinhalb Schilling. Ihre Beinamen weisen ins Umland, keiner heißt nach Sonnborn. Dass der Hof den Zins einsammelt und ganz weitergibt, ist angenommen. Die Beträge sind eine maschinelle Lesung und am Scan zu prüfen."
    sources: [harless-1868-heberegister]
  service:
    days: 9
    around: 21
    reason: "Fünf Hufen pflügen an drei Vormittagen, mit zwei weiteren mähen sie sechs Tage. Gerechnet mit zwei Leuten am Pflug und einem an der Sense, also neun Tage je Hufe. Vier der fünf Hufen liegen hier im Dorf, das ist angenommen. Brot, Käse und Heringe vom Hof sind nicht gerechnet."
    sources: [harless-1868-heberegister]
crafts:
  - trade: schmied
    reason: "Angenommen wie in Düssel."
    sources: []
  - trade: mueller
    reason: "Angenommen. Das Dorf liegt an der Wupper, und der Hof schuldet um 1225 Malz. Eine Mühle ist nicht belegt."
    sources: [harless-1868-heberegister]
  - trade: hirte
    reason: "Angenommen wie in Düssel und Schöller."
    sources: []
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
