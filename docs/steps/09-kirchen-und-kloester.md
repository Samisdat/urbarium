# Schritt 09: Kirchen und Klöster

Eingetragen sind Pfarrkirchen, Kapellen, Klöster und Stifte um 1300. Sie sind am besten belegt und tragen die Dörfer.

| | |
| --- | --- |
| Art | Lesen. Quellenliste und Vorgehen sind fest, das Ergebnis kann abweichen. |
| Gebiet | Das ganze Gebiet der Ausbaustufe |
| Braucht | [08 Städte](08-staedte.md) |
| Ergebnis | `data/places/*.md` mit `kind: pfarrkirche`, `kloster` oder `stift`. |

## Quellenliste, Fassung 1

Freigegeben von Bastian am 2026-12-31.

In dieser Reihenfolge durchgehen. Ist die Liste durch, ist die Suche zu Ende.

1. Liber valoris (`binterim-mooren-1828`), Dekanat für Dekanat
2. Germania Sacra, Klosterdatenbank, nur Fakten
3. KuLaDig
4. Denkmalinventare für Bau und Maße

## Ablauf

1. Den Liber valoris Dekanat für Dekanat durchgehen. Jede Kirche im Gebiet bekommt einen Eintrag oder steht im Protokoll unter „nicht gefunden“.
2. Pfarrkirche und Kapelle trennen. Was als Kapelle geführt wird, bleibt eine.
3. Klöster und Stifte aus der Klosterdatenbank ergänzen, die vor 1350 gegründet sind.
4. Kirchhof nach `data/methods/kirchhoefe.md` eintragen.
5. Maße nur aus Quellen, die den alten Bau beschreiben, nicht den heutigen.

## Fertig, wenn

- [ ] **Regel:** Jede Kirche des Liber valoris ist eingetragen oder begründet ausgelassen.
- [ ] **Regel:** Jede Pfarrkirche hat eine Aussage zum Kirchhof.
- [ ] **Regel:** Keine Kirche steht im Wasser.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Kapellen haben noch keine eigene Art im Schema
- Der Liber valoris in der Ausgabe von Oediger ist nicht gelesen (#7)
- Einwohner der Klöster (#67)
