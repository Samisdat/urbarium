# ADR 0001: Eigenes Repo als pnpm-Monorepo

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Die Karte braucht eine Website, eine Komponentenbibliothek, ein Farbschema
und Skripte für die Geodaten. Sie könnte als Paket im Monorepo von
samisdat.org liegen, hat mit dem Blog aber fachlich nichts zu tun.

## Entscheidung

`urbarium` ist ein eigenes, öffentliches Repo unter dem persönlichen Konto
`Samisdat`. Es ist ein pnpm-Workspace mit allen Paketen unter `packages/`.

## Konsequenzen

- Pakete aus samisdat.org lassen sich nicht per `workspace:*` einbinden.
  Farbschema und Komponenten entstehen hier neu (ADR 0003, 0004).
- Alles im Repo ist mit dem Push veröffentlicht, auch die History. Was nicht
  öffentlich sein darf, kommt deshalb gar nicht erst hinein (ADR 0011).
- Branch-Regeln, CodeQL und Secret Scanning sind bei öffentlichen Repos
  verfügbar und tragen die Gates aus ADR 0014.
