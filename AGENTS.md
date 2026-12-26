# urbarium

Karte des Jahres 1300 zwischen Köln, Düssel und Essen. Entscheidungen stehen in `docs/adrs`, vor größeren Änderungen das passende ADR lesen.

## Befehle

- `pnpm install`: installiert auch die Git-Hooks
- `pnpm dev`: Website lokal
- `pnpm gate:fast`: Lint und Typen
- `pnpm gate:push`: alles, was der pre-push-Hook prüft
- `pnpm --filter @urbarium/tiles render`: Kacheln neu rendern, wenn der Test `tiles are up to date` rot ist
- `pnpm build && pnpm e2e`: Browsertests mit axe

## Regeln

- Ein rotes Gate wird behoben, nicht abgeschaltet oder umgangen. Geht das nicht, Bastian fragen (ADR 0014).
- Dateien, die Gates definieren (`scripts/gates/config.mjs`), nur nach Freigabe ändern.
- Daten nur mit Quelle und erlaubter Lizenz. Kein OpenStreetMap (ADR 0011).
- Keine Nennung selbst als geprüft markieren (ADR 0010).
- Wird Barrierefreiheit an einer Stelle unverhältnismäßig teuer, Bastian informieren (ADR 0013).
- Code, Kommentare, Ordner und Attribute in Daten englisch. Dateinamen der Daten, Werte, Überschriften, Texte und Doku deutsch.
