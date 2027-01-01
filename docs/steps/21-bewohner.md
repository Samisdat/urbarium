# Schritt 21: Bewohner

Jeder Haushalt bekommt Menschen mit Namen, Familie und einem Leben. Sie sind erfunden und überall so gekennzeichnet.

| | |
| --- | --- |
| Art | Rechnen. Gleiche Eingaben ergeben gleiche Dateien. |
| Gebiet | Je Blatt von 10 × 10 km |
| Braucht | [19 Szene](19-szene.md), [20 Wirtschaft prüfen](20-pruefung.md) |
| Ergebnis | `data/residents/<dorf>`, eine Datei je Haushalt |

Die Regeln stehen in [ADR 0039](../adrs/0039-bewohner.md) und [ADR 0048](../adrs/0048-charaktere.md).

## Eingaben

- Höfe mit Rang aus Schritt 19
- Größe der Haushalte aus Schritt 20, damit die Menschen auch satt werden
- `data/names.json` mit Namen und ihrer Häufigkeit
- `data/characters` mit Themen, Eigenschaften und belegten Ereignissen

## Ablauf

1. **Namen prüfen.** Wer in einer Quelle mit Rufnamen zum Ort gehört, kommt in `names.json` unter `taken`. So heißt kein Erfundener wie ein Belegter.
2. **Werkstätten besetzen.** Im Skript `packages/scene/scripts/people.ts` steht, welcher Hof Schmied, Müller oder Hirte ist.
3. **Würfeln:** `pnpm --filter @urbarium/scene people`. Das Skript füllt nur Haushalte ohne Datei und Menschen ohne Charakter. Alle anderen bleiben.
4. **Lesen.** Die Texte einer Stichprobe am Stück lesen. Wiederholungen fallen erst dann auf.
5. **Sätze nachlegen,** wenn der Vorrat nicht reicht. Ein Sprachmodell darf sie schreiben, ein zweites prüft Sachfehler, Bezüge, Sprache und Ähnlichkeit (ADR 0048).

## Prüfen

Das prüft der Test `people.test.ts` schon:

- Jeder Hof hat so viele Menschen, wie er ernährt.
- Eltern, Geschwister und Paten haben ein mögliches Alter.
- Niemand trägt einen belegten Namen.
- Eigenschaften und Sätze passen zu Alter, Geschlecht und Rolle.
- Kein Erlebnissatz kommt in einem Dorf doppelt vor.

## Anhalten und fragen

- Ein belegter Mensch wohnt im Dorf und soll Verwandte bekommen.
- Ein Haushalt ist jüdisch. Diese Menschen brauchen eigene Feste und besondere Sorgfalt.
- Es geht um eine Stadt, ein Stift oder ein Kloster. Dafür fehlen Namen, Berufe und Sätze.

## Stand

Düssel ist fertig, mit 69 Menschen.

## Was noch fehlt

- Das Skript kennt Werkstätten, Beinamen und die Nachbarorte bisher nur für Düssel. Für ein zweites Dorf gehören sie in die Daten.
- Einige Sätze nennen den Holzer Bach oder Orte um Düssel.
- Sätze dürfen sich zwischen Nachbardörfern noch wiederholen.
- Ein Startwert für die Stichprobe nach den Regeln der [Übersicht](README.md#stichprobe).
