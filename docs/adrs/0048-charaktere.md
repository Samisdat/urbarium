# ADR 0048: Bewohner werden ausgewürfelt wie Spielfiguren

Datum: 2027-01-01 · Status: Vorgeschlagen

## Kontext

Im ersten Prototyp (ADR 0039) hatte jeder Mensch genau ein Lieblingsding, eine Freude,
eine Sorge und einen Satz zur Kirchweih. Wer drei Karten gelesen hatte, kannte das
Muster. Es fehlten Krankheit, Streit, Lieblingsessen und Pilgerreisen, und Seltenes wie
Wilderei und Diebstahl kam gar nicht vor.

## Entscheidung

Haushalt, Alter, Stand und Arbeit bleiben, wie sie sind. Der Charakter entsteht danach
in zwei Schritten, wie bei der Figur in einem Rollenspiel.

### 1. Eigenschaften

- `data/characters/eigenschaften.json` hat 100 Einträge, einen für jede Zahl auf einem
  hundertseitigen Würfel.
- Erwachsene haben zwei oder drei, Kinder eine oder zwei.
- Passt eine Eigenschaft nicht zum Alter oder widerspricht sie einer anderen, wird neu
  gewürfelt. Niemand ist geizig und großzügig.

### 2. Themen

- `data/characters/themen.json` hat 100 Themen in elf Bereichen, jedes mit einer
  Wahrscheinlichkeit und einem bis zehn Sätzen.
- **Für jedes Thema wird einmal gewürfelt.** Lieblingsessen steht bei 14 %, Wilderei
  bei 2 %, eine Pilgerreise nach Rom bei 1 %.
- **Eigenschaften verschieben die Chance** auf das Dreifache oder ein Drittel. Wer fromm
  ist, pilgert eher. Wer jähzornig ist, prügelt sich eher.
- **Zwei bis fünf Themen** haben Erwachsene, zwei bis vier Kinder, ein bis zwei die
  Kleinsten. Mindestens eines ist schön. Sonst wird neu gewürfelt.
- **Ein Satz kommt im Dorf nur einmal vor,** bei kleinen Kindern höchstens dreimal.
- **Widersprüche sind ausgeschlossen,** auch zwischen Eheleuten.

### Geschichten zu zweit

Streit, Freundschaft, Schulden, Verliebtsein und Diebstahl betreffen oft zwei Menschen.
Sie stehen einmal in den Daten und werden von beiden Seiten erzählt (ADR 0030). Wer ein
Huhn gestohlen hat, weiß es. Beim Bestohlenen steht nur, dass es weg ist und er den Fuchs
verdächtigt.

### Was die Zahlen bedeuten

Alle Wahrscheinlichkeiten sind meine Schätzung, wie oft ein Thema **erzählt** wird. Sie
sagen nicht, wie häufig etwas um 1300 war. Rückenschmerzen hatten sicher mehr Menschen,
als hier davon reden. Weil neu gewürfelt wird, bis die Anzahl passt, kommen Themen im
Ergebnis nicht genau so oft vor, wie es in der Tabelle steht.

## Alternativen

- **Aus festen Fächern ziehen** (eine Freude, eine Sorge, ein Ding). So war es, und so
  las es sich.
- **Nur mehr Sätze in die alten Fächer legen.** Dann wechselt der Inhalt, aber das Muster
  bleibt.
- **Werte wie Stärke und Geschick würfeln.** Zahlen erzählen nichts, und niemand spielt
  mit den Figuren.

## Konsequenzen

- Alle 69 Bewohner von Düssel sind neu ausgewürfelt. Namen, Alter und Familien sind
  geblieben.
- Wer neu würfeln will, löscht `traits` und `tales` bei einem Menschen und startet
  `pnpm --filter @urbarium/scene people`. Alle anderen bleiben.
- Für ein zweites Dorf reichen die Sätze, wenn sie dort wieder vorkommen dürfen. Einige
  nennen Orte um Düssel und brauchen dann eine Entsprechung.
- Belegte Personen bekommen keine Eigenschaften und keine Taten (ADR 0039).

## Offen

- Belege für Krankheiten auf dem Land um 1300, etwa aus Gräberfeldern. Bisher ist alles
  Annahme.
- Wer im Wald um Düssel jagen durfte. Bis dahin steht im Text nur „die Herren“.
- Ob Bauern aus dem Dorf bei Worringen kämpften. Dass der Graf von Berg dabei war, ist
  belegt.
