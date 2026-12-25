# ADR 0028: Handel als Belege ohne Route

Datum: 2026-12-25 · Status: Vorgeschlagen

## Kontext

Für die Zeit um 1300 gibt es Belege, wer womit gehandelt hat. Meist stehen sie in
englischen Zollrechnungen und in Urkunden über beschlagnahmte Waren. Sie nennen
Kaufmann, Ware und Hafen, aber fast nie den Weg. Die meisten Orte liegen außerhalb
des Quadrats. In `data/places` passen sie deshalb nicht.

## Entscheidung

- Jeder Beleg ist eine Datei in `data/trade`, mit Nennungen wie bei Straßen.
- **`geschaeft` und `recht` sind getrennt.** Eine Beschlagnahme zeigt, dass Ware
  dort war. Ein Zolltarif zeigt nur, womit man rechnete.
- **Eine Route ist kein Feld.** Wer später eine zeichnet, erschließt sie und muss
  das sagen (ADR 0008).
- **Die Herkunft der Ware wird nicht aus der des Kaufmanns geschlossen.** Stahl
  eines Soesters muss nicht aus Soest kommen.
- Orte sind Namen und keine Verweise, weil es für die meisten keinen Eintrag gibt.
- **Keine Liste der Hansestädte.** Eine amtliche gab es wohl nie, und die heutigen
  Listen fassen Jahrhunderte zusammen. Für 1300 sagen sie nichts.

## Konsequenzen

- Neun Belege sind eingetragen, alle ungeprüft und aus zweiter Hand. Abschrift und
  Übersetzung, die ADR 0010 verlangt, fehlen noch.
- Die Karte zeigt sie noch nicht. Eine Wahrscheinlichkeit wird nicht berechnet.

## Offen

- **Anzeige:** etwa im Overlay von Köln und Wipperfürth. Beide haben noch keinen
  Eintrag in `data/places`.
- **Urkunden selbst lesen:** Hansisches Urkundenbuch I, Nr. 475, II, Nr. 353, und
  III, Nr. 65, dazu Kunze, Hanseakten aus England.
- **Stapelrecht 1259:** steht bisher nur auf einer Gedenktafel. Schwerhoff lesen.
- **Zollrolle von Damme 1252:** die Warenliste auswerten.
- **Weitere Belege** bei Dösseler, vor allem Wolle von 1271 bis 1311.
