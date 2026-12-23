# ADR 0001: Eigenes Repo als pnpm-Monorepo

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Die Karte braucht eine Website, eine Komponentenbibliothek, ein Farbschema
und Skripte für die Geodaten. Sie könnte als Paket im Monorepo von
samisdat.org liegen. Dieses Repo ist öffentlich, die Karte soll zunächst
privat bleiben.

## Entscheidung

`urbarium` ist ein eigenes, privates Repo unter dem persönlichen Konto
`Samisdat`. Es ist ein pnpm-Workspace mit allen Paketen unter `packages/`.

## Konsequenzen

- Pakete aus samisdat.org lassen sich nicht per `workspace:*` einbinden.
  Farbschema und Komponenten entstehen hier neu (ADR 0003, 0004).
- Vor einer Veröffentlichung müssen die Lizenzen der Quellen geklärt sein
  (ADR 0011).
