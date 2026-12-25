# ADR 0017: Menschen und Grundherren an jedem Ort

Datum: 2026-12-23 · Status: Akzeptiert, Wappen geändert durch ADR 0030

## Kontext

Die Karte soll zeigen, wie dünn das Land besiedelt war und wie zersplittert die
Herrschaft. Ein Hof konnte einem Stift gehören, der Nachbarhof einem Ritter.

## Entscheidung

### Menschen

- Jeder Ort nennt eine Spanne: Haushalte mal 5 bis 7 Personen. Große Höfe
  können eine eigene Haushaltsgröße angeben.
- Alle anderen Hofstellen von 1846 stehen als kleines Haus auf der Karte, mit
  ebenfalls 5 bis 7 Personen.
- Im Ausschnitt ergibt das 690 bis 1100 Menschen, also etwa 20 bis 33 je km².
  Zum Vergleich: Rund 14 Millionen Menschen um 1340 im späteren Deutschland
  ergeben etwa 26 je km².
- Zahlen erscheinen auf fünf gerundet und immer als Spanne.
- In einer Kirche wohnte niemand. Der Haushalt des Pfarrers zählt zum nächsten
  Dorf (`countedAt`).

### Wo es steht

Grundherr und Einwohner stehen im Overlay, das ein Tipp auf den Ort öffnet, nicht
auf der Karte. Dasselbe Overlay öffnen Bäche und Straßen. Alles Antippbare steht
auch in der Liste, damit Tastatur und VoiceOver es erreichen (ADR 0013).

### Grundherren

- Der Grundherr steht an der Nennung, die ihn belegt. Die Karte nimmt die
  Nennung, die 1300 am nächsten liegt, aber keine nach 1350.
- Neben dem Grundherrn steht der Inhaber, also wer dort saß. Beides war oft
  nicht dieselbe Person.
- Ein Wappen zeigt den Grundherrn mit Farbe und Buchstabe. Farbe und Zeichen
  sind erfunden, solange kein echtes Wappen bekannt ist (ADR 0030).
- Ist der Grundherr unbekannt, bleibt das Wappen leer. Geraten wird nicht.

## Konsequenzen

- Anfangs sind 3 von 10 Grundherren bekannt. Die Lücken sind sichtbar und
  zeigen, wo Forschung lohnt.
- Orte außerhalb des Ausschnitts dürfen schon in die Daten. Sie erscheinen,
  sobald die Karte bis dorthin reicht.

## Offen

- Die Zahl der Höfe stammt von 1846 und ist die größte Unsicherheit.
- Dörfer mit mehreren Grundherren: Bisher zeigt ein Ort nur einen.
- Welches Land zu welchem Herrn gehörte, ist noch nicht eingefärbt.
- Das Dorf Schöller gilt als Besitz der Herren von Schöller, weil Haus Schöller
  1265 ihr Sitz war. Eine Quelle, die das für das Dorf sagt, fehlt.
