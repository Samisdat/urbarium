# Schritt 12: Bergwerke und Hütten

Eingetragen ist, wo um 1300 Erz, Kalk, Stein oder Kohle gewonnen und verhüttet wurde.

| | |
| --- | --- |
| Art | Lesen. Quellenliste und Vorgehen sind fest, das Ergebnis kann abweichen. |
| Gebiet | Das ganze Gebiet der Ausbaustufe |
| Braucht | [01 Gelände](01-gelaende.md) |
| Ergebnis | `data/places` mit `kind: bergwerk`, Befunde in `data/findings`, Regeln in `data/rules`. |

## Quellenliste, Fassung 1

Freigegeben von Bastian am 2026-12-31.

In dieser Reihenfolge durchgehen. Ist die Liste durch, ist die Suche zu Ende.

1. Gechter 2012 (`gechter-2012-bergbau`)
2. Rech 1994 zur Eisenverhüttung (`rech-1994-eisen`)
3. KuLaDig, Schlagworte Bergwerk, Grube, Schlacke
4. Bodendenkmäler (#22)

## Ablauf

1. Fundstellen aus der Quellenliste sammeln, mit der Datierung, die der Fund wirklich hergibt.
2. Bergwerk als Ort mit `kind: bergwerk`, Hütte oder Meiler als Tätigkeit in `data/findings` (ADR 0018).
3. Zur Tätigkeit gehört die Regel in `data/rules`, etwa der Holzbedarf der Verhüttung.
4. Funde ohne Datierung eintragen, aber als vermutet begründen.

## Fertig, wenn

- [ ] **Regel:** Jede Tätigkeit hat eine Regel.
- [ ] **Regel:** Kein heutiger Tagebau steht als Bergwerk von 1303 in den Daten.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Noch kein Ort hat die Art `bergwerk`
- Meilerplätze aus dem feinen Geländemodell (#12)
