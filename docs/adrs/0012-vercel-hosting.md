# ADR 0012: Hosting auf Vercel

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Die Karte soll wie samisdat.org auf Vercel laufen, möglichst im kostenlosen
Hobby-Tarif. Dessen Grenzen laut Dokumentation (Stand Dezember 2026): 100 GB
Datentransfer und 1 Million Anfragen im Monat, 45 Minuten Bauzeit, 100 MB
Quelldateien beim Upload per CLI.

## Entscheidung

- Die Website ist statisch, ohne Datenbank und ohne eigene API.
- Kacheln entstehen in einem eigenen Skript, nicht beim Deployment.
- Deployments laufen über GitHub, nicht per CLI.
- Kacheln haben 1024 px Kantenlänge und liegen fertig als WebP vor. Die
  Bildoptimierung von Vercel wird für sie nicht genutzt.
- Die Kacheladresse ist eine Einstellung, damit die Kacheln später zu einem
  anderen Speicher umziehen können.

## Konsequenzen

- Geschätzt reicht der Tarif für etwa 6 500 Besuche im Monat. Die Zahl der
  Anfragen ist dabei enger als der Datentransfer. Nach dem Prototyp mit
  echten Werten nachrechnen.
- Das Repo muss unter dem persönlichen Konto bleiben. Repos von
  GitHub-Organisationen lassen sich im Hobby-Tarif nicht verbinden.
- Vor Spenden, Werbung oder anderen Einnahmen die Tarifbedingungen prüfen.
