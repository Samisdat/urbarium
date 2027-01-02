# urbarium

Eine Karte des Jahres 1303 zwischen Köln, Düssel und Essen: Siedlungen,
Städte, Gewerbe, Straßen, Flüsse, Topographie und die großen Grundherren.
Bedienbar wie ein heutiger Kartendienst, gestaltet wie eine gestickte
Buchseite.

Ein Urbar war im Mittelalter das Verzeichnis der Güter und Abgaben eines
Grundherrn. Aus solchen Listen entsteht diese Karte.

## Rahmen

| | |
| --- | --- |
| Zeit | 1303, mit Belegen von 1250 bis 1350 (ADR 0041) |
| Ausschnitt | 60 × 60 km, ETRS89 / UTM 32N (EPSG:25832) |
| Ost | 335 000 – 395 000 m |
| Nord | 5 643 000 – 5 703 000 m |
| Themen | Siedlungen, Städte, Gewerbe, Straßen, Flüsse, Topographie, Grundherren |

## Stand

Es gibt einen Prototyp der Karte für 5,4 × 6,1 km um Düssel, Schöller und
Gruiten, mit Gewässern, Wegen und der Kölnischen Landstraße. Erfasst sind
außerdem 54 Orte im ganzen Quadrat und die großen Flüsse. Wald
und Feld sind geschätzt (ADR 0015). Die Entscheidungen stehen in [`docs/adrs`](docs/adrs/README.md).

Was offen ist und wie es weitergeht, steht in [`docs/uebergabe.md`](docs/uebergabe.md).

## Loslegen

```sh
brew install gitleaks
corepack enable
pnpm install # richtet auch die Git-Hooks ein
pnpm dev
```

`pnpm gate:push` prüft dasselbe wie der pre-push-Hook.

## Aufbau

- `data/`: Orte und Quellen als Markdown, CC BY 4.0
- `packages/data`: liest und prüft die Daten, berechnet die Stufen
- `packages/grid`: Ausschnitt und Kachelschema
- `packages/tiles`: Stickmotive, und stickt damit die Bodenkacheln
- `packages/color-scheme`: Farb-Token
- `packages/website`: die Next.js-Seite

Der Code steht unter MIT.
