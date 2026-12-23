# urbarium

Eine Karte des Jahres 1300 zwischen Köln, Düssel und Essen: Siedlungen,
Städte, Gewerbe, Straßen, Flüsse, Topographie und die großen Grundherren.
Bedienbar wie ein heutiger Kartendienst, gestaltet wie eine gestickte
Buchseite.

Ein Urbar war im Mittelalter das Verzeichnis der Güter und Abgaben eines
Grundherrn. Aus solchen Listen entsteht diese Karte.

## Rahmen

| | |
| --- | --- |
| Zeit | 1300 |
| Ausschnitt | 60 × 60 km, ETRS89 / UTM 32N (EPSG:25832) |
| Ost | 335 000 – 395 000 m |
| Nord | 5 643 000 – 5 703 000 m |
| Themen | Siedlungen, Städte, Gewerbe, Straßen, Flüsse, Topographie, Grundherren |

## Stand

Es gibt einen Prototyp der Karte für 6 × 6 km um Düssel, Schöller und
Gruiten, mit vier Orten, der Düssel und der Kölnischen Landstraße. Die
Entscheidungen stehen in [`docs/adrs`](docs/adrs/README.md).

## Loslegen

```sh
brew install gitleaks
corepack enable
pnpm install # richtet auch die Git-Hooks ein
pnpm dev
```

`pnpm gate:push` prüft dasselbe wie der pre-push-Hook.

## Aufbau

- `daten/`: Orte und Quellen als Markdown, CC BY 4.0
- `packages/data`: liest und prüft die Daten, berechnet die Stufen
- `packages/grid`: Ausschnitt und Kachelschema
- `packages/tiles`: stickt die Geländekacheln aus den Höhendaten
- `packages/color-scheme`: Farb-Token
- `packages/website`: die Next.js-Seite

Der Code steht unter MIT.
