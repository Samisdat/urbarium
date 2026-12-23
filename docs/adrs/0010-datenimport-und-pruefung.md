# ADR 0010: Import mit Prüfung in solarsteinn

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Hunderte Nennungen aus lateinischen Listen tippt nach Feierabend niemand ab.
Ein LLM kann Scans lesen und Einträge vorschlagen, verliest sich aber bei
Ortsnamen und römischen Zahlen.

## Entscheidung

- Vorschläge eines LLM kommen sofort in die Daten und auf die Karte, zählen
  aber höchstens als **vermutet**, solange sie ungeprüft sind.
- Geprüft wird in solarsteinn, mit `--chunk heading:2`. Jede Nennung und jede
  Lage ist dort eine eigene Karte.
- **Geprüft** heißt: Ein Mensch hat den Abschnitt mit „hold“ beurteilt. Der
  Zustand steht im Protokoll von solarsteinn, nicht in der Markdown-Datei.
- Das Protokoll wird eingecheckt (`share = true`). Das Build-Skript liest es
  und berechnet die Stufen.
- Jeder Vorschlag enthält Abschrift, Übersetzung und Link zur Seite im Scan.

### Was als Urteil zählt

- Das letzte Urteil über einen Abschnitt gilt, ein Undo nimmt es zurück.
- Es zählt nur ein „hold“ eines Menschen aus einer Sitzung in solarsteinn.
  Urteile über die Kommandozeile zählen nicht, denn dort kann sich auch ein
  Agent als Mensch ausgeben.
- Eine ungeprüfte Lage zählt wie eine ungeprüfte Nennung als vermutet.
- Der Abschnitt „Einwohner“ ist immer eine Schätzung und braucht kein Urteil.
- Der Build berechnet die Kennung selbst nach: Hash aus Dateipfad und Text.
  Ändert solarsteinn sein Verfahren, gelten alle Abschnitte wieder als
  ungeprüft, nie fälschlich als geprüft.
- Diese Prüfung gilt für Orte und Befunde. Linien und Flächen liegen als
  GeoJSON vor und nennen ihre Stufe noch selbst.

### Fertige Datensätze

Sie kommen per Skript mit Prüfsumme und gelten als geprüft:

| Datensatz | Wofür |
| --- | --- |
| Viabundus ab 2.1 | Straßen, Orte, Gewässer |
| Denkmallisten NRW (INSPIRE-WFS) | Lage und Name von Denkmälern |
| Geobasis NRW | Höhen, Karten |

Geprüft ist damit nur, was der Datensatz selbst aussagt. Die Denkmallisten
enthalten Name, Art und Geometrie, aber kein Baujahr. Die Datierung ist eine
eigene Nennung mit eigener Quelle.

## Konsequenzen

- Ändert jemand eine geprüfte Nennung, bekommt der Abschnitt eine neue
  Kennung und gilt wieder als ungeprüft. Andere Abschnitte derselben Datei
  bleiben geprüft.
- Agenten können nicht selbst prüfen, solarsteinn lehnt ihr Urteil ab.
- Die Chunk-Einstellung muss immer dieselbe sein, sonst passen die Kennungen
  nicht zum Protokoll.
- Die Denkmallisten sind laut Anbieter unvollständig. Fehlt ein Denkmal,
  bedeutet das nichts.
