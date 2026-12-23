# ADR 0004: Eigene Komponentenbibliothek

Datum: 2026-12-23 · Status: Vorgeschlagen

## Kontext

Die Komponenten von samisdat.org sind auf den Blog zugeschnitten und hängen
an Panorama und Shiki.

## Entscheidung

- Eigenes Paket `@urbarium/ui-components` mit Storybook.
- Gebaut wird nur, was die Karte gerade braucht. Den Anfang machen
  Ortsmarke, Infokarte, Ortsliste und Ebenenschalter.
- Komponenten nutzen nur Token aus `@urbarium/color-scheme` (ADR 0003).

## Konsequenzen

- Muster aus samisdat.org dürfen kopiert werden, eine Abhängigkeit entsteht
  nicht.
- Barrierefreiheit wird an der einzelnen Komponente geprüft (ADR 0013).
