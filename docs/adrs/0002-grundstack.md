# ADR 0002: Grundstack wie samisdat.org

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

samisdat.org läuft mit einem erprobten Stack. Ein zweiter Stack würde
Pflege kosten und nichts zur Karte beitragen.

## Entscheidung

Wir übernehmen den Stack von samisdat.org: Next.js mit App Router und
Turbopack, React, TypeScript, Linaria, Storybook, Vitest, oxlint und pnpm.

## Konsequenzen

- Lösungen und Konfiguration lassen sich zwischen beiden Repos übertragen.
- Auch die Einschränkungen gelten hier, zum Beispiel statisch auswertbare
  Styles in Linaria.
- Geodaten-Skripte dürfen andere Werkzeuge nutzen, wenn ihr Ergebnis eine
  Datei ist und die Website sie zur Laufzeit nicht braucht.
