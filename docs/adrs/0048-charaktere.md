# ADR 0048: Bewohner werden ausgewürfelt wie Spielfiguren

Datum: 2027-01-01 · Status: Akzeptiert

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
  Wahrscheinlichkeit und mehreren Sätzen.
- **Für jedes Thema wird einmal gewürfelt.** Lieblingsessen steht bei 14 %, Wilderei
  bei 2 %.
- **Eigenschaften verschieben die Chance** auf das Dreifache oder ein Drittel. Wer fromm
  ist, pilgert eher. Wer jähzornig ist, prügelt sich eher.
- **Zwei bis fünf Themen** haben Erwachsene, zwei bis vier Kinder, ein bis zwei die
  Kleinsten. Mindestens eines ist schön. Sonst wird neu gewürfelt.
- **Ein Satz kommt im Dorf nur einmal vor.**
- **Jede Eigenschaft hat mindestens zwei Sätze.** Haben zwei Menschen im Dorf dieselbe, lesen sie
  sich verschieden.
- **Widersprüche sind ausgeschlossen,** auch zwischen Eheleuten.

### 3. Ein Stück Geschichte (Nachtrag vom 1.1.2027)

- `data/characters/ereignisse.json` hat 16 belegte Ereignisse von 1284 bis 1303 mit Jahr,
  Quellen und 39 Sätzen.
- **Etwa jeden Dritten hat ein Ereignis berührt,** höchstens eines. Gewürfelt wird getrennt
  von den Themen. Was nah war, kommt öfter vor: Worringen und der zugefrorene Rhein haben
  Gewicht 7, eine Krönung in Aachen 1.
- **Meist aus der Ferne.** Die Menschen hören davon, sehen einen Ärmel oder spüren die Folgen.
- **Wer dabei war, war alt genug.** Andere kennen es nur aus Erzählungen.
- **Die Karte trennt beides:** Das Ereignis ist belegt und hat Quellen. Dass dieser Mensch
  damit zu tun hatte, ist erfunden.
- Dass das Ereignis stattfand, wird nicht gewürfelt (ADR 0041), nur wen es berührt hat.

**Bewusst ohne Sätze** sind die Judenverfolgungen von 1287/88 am Rhein und 1298 in Franken
und die Vertreibung aus England 1290. Ein Bauer, der beiläufig davon erzählt, würde sie
verharmlosen. Sie gehören in die Geschichte der jüdischen Gemeinden, erzählt von ihnen aus.

### Weggezogen und zugezogen (Nachtrag vom 1.1.2027)

Zwei neue Themen ersetzen Worringen und die Pilgerreise nach Rom, die jetzt Ereignisse sind.

- **Einzeln und über kurze Strecken** war Wanderung in England häufig, oft nur bis zehn
  Meilen weit. Typisch waren junge Leute ohne Erbe und Gesinde. Für unsere Gegend ist das
  eine Übertragung.
- **In Gruppen nach Osten** zogen auch Leute vom Rhein. Ob um 1303 noch jemand aus der
  Gegend um Düssel ging, ist nicht belegt. Deshalb kommt es nur als alte Familiengeschichte
  und als Angebot vor, das jemand ausschlug.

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

## Blindtest

Am 1.1.2027 habe ich 20 ausgeloste Bewohner in drei Fassungen gelesen und je drei Texte
nach Lust aufs Weiterklicken geordnet.

| Fassung | Platz 1 | Mittlerer Platz |
| --- | --- | --- |
| Wie auf der Karte, im Schnitt etwa 90 Wörter | 19 | 1,1 |
| Frei geschrieben von Claude Sonnet, 40 bis 60 Wörter | 1 | 2,3 |
| Aus denselben Sätzen, kurz und mit dem Besonderen zuerst | 0 | 2,7 |

- **Der Aufbau bleibt.** Kürzer und mit einem Aufhänger vorn war die schlechtere Idee.
- **Ein Sprachmodell schreibt keine ganzen Biografien.** Sätze für die Tabellen darf es
  liefern, siehe unten.
- **Grenzen:** ein Leser, und die Kartenfassung war an ihrer Länge zu erkennen. Ob die
  Länge oder der Aufbau den Ausschlag gab, zeigt der Test nicht.
- **Das Alter steht ohne „etwa“ da.** Wer ganz erfunden ist, hat ein genaues Alter.

## Neue Sätze schreibt Claude Sonnet

Der Vorrat an Sätzen ist der Engpass. Am 1.1.2027 hat Sonnet 300 Sätze geschrieben, Opus
hat sie geprüft, und ich habe 40 davon gelesen.

- **Sonnet reicht.** Von den 38 Sätzen, zu denen ich geurteilt habe, wollte ich alle
  behalten, auch 19, die Opus aussortiert hatte.
- **Opus prüft nur noch, was sich nachprüfen lässt:** Sachfehler, unklare Bezüge, schiefe
  Sprache und Ähnlichkeit mit anderen Sätzen. „Zu blass“ ist kein Grund mehr. Zehn
  untergemischte Fehler hat es alle gefunden.
- **Mein Geschmack ist damit nicht geeicht.** Dafür hätte ich auch etwas ablehnen müssen.
- **Übernommen sind 257 Sätze** und zwei nachgebesserte. Im Repo sind es 260, weil einer je eine Fassung für
  Männer und Frauen hat.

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
- Ob Bauern aus dem Dorf bei Worringen kämpften. Bauern aus Berg waren nach der Reimchronik
  des Jan van Heelu dabei, aus Düssel nennt sie keine Quelle. Gelesen ist nur eine
  Zusammenfassung.
- Ob man den Kometen von 1301 am Niederrhein sah. Aus der Gegend gibt es keinen Bericht.
- Das Jahr der Chorweihe in Altenberg: KuLaDig nennt 1287, andere Seiten 1276.
- Zahlen zur Wanderung im Bergischen Land und zu Neubürgern in Köln um 1300.
