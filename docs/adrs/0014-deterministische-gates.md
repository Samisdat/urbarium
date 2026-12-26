# ADR 0014: Harte, deterministische Gates

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Agenten schreiben einen großen Teil des Codes. Ob er stimmt, sollen
Werkzeuge entscheiden, nicht die Selbstauskunft eines Modells. Git-Hooks
allein reichen nicht, weil sie sich mit `--no-verify` überspringen lassen.

## Entscheidung

Dieselben Prüfungen laufen in mehreren Schichten, jede fängt früher als die
nächste:

| Wann | Prüfung |
| --- | --- |
| nach jedem Edit eines Agenten | oxfmt und oxlint auf die Datei |
| Agent will aufhören | Lint, Typen, Tests, Daten |
| pre-commit | Format, Lint, abgeschaltete Prüfungen, Secrets |
| pre-push | alles mit `pnpm gate:push` |
| CI | dasselbe, dazu Secrets der History, Build und Browsertests mit axe |

### Werkzeuge

- lefthook für die Git-Hooks, oxfmt, oxlint mit Typen, stylelint
- TypeScript strict mit `noUncheckedIndexedAccess`
- Vitest für Stufenregel, Datenparser und Kontrast der Token
- Zod für die Daten: Pflichtfelder, Quellen, Lizenzen, Koordinate im Quadrat
- knip gegen toten Code, gitleaks gegen Secrets
- Playwright mit axe auf den gebauten Seiten

### Schutz der Gates

- Welche Dateien Gates sind, steht in `scripts/gates/config.mjs`.
- Will ein Agent sie ändern, fragt ein Hook Bastian. In der CI ist ein PR rot,
  der sie ändert und nicht das Label `gate-freigabe` trägt.
- `oxlint-disable`, `@ts-ignore`, `it.skip` und Ähnliches brechen das Gate.
- Ein Hook lehnt `--no-verify` und das Abschalten von lefthook ab.

## Konsequenzen

- Fehlt gitleaks auf dem Rechner, schlägt der Commit fehl. Auf dem Mac:
  `brew install gitleaks`.
- Die Claude-Hooks erschweren das Umgehen, sie verhindern es nicht. Ein
  Shell-Befehl kann eine geschützte Datei weiterhin schreiben, das fällt erst
  in der CI auf. Das Label setzt nur Bastian.
- Eine Branch-Regel für `main` verlangt einen Pull Request und grüne CI. Sie
  wird auf GitHub eingestellt, sobald das Repo öffentlich ist (ADR 0001).

## Bewusst nicht

- Keine Pflicht für Testabdeckung, sie belohnt Tests ohne Aussage.
- Kein Commit-Lint.

## Später

dependency-cruiser und fast-check mit dem Viewer, size-limit und Chromatic
mit den ersten Komponenten, Stryker für die Stufenregel.
