# Schritt 07: Burgen

Eingetragen sind die festen Sitze, die es um 1300 gab oder gegeben haben kann.

| | |
| --- | --- |
| Art | Lesen. Quellenliste und Vorgehen sind fest, das Ergebnis kann abweichen. |
| Gebiet | Das ganze Gebiet der Ausbaustufe |
| Braucht | [01 Gelände](01-gelaende.md), [03 Flüsse](03-fluesse.md) |
| Ergebnis | `data/places/*.md` mit `kind: burg`, Familien in `data/families`. |

## Quellenliste, Fassung 1

Freigegeben von Bastian am 2026-12-31.

In dieser Reihenfolge durchgehen. Ist die Liste durch, ist die Suche zu Ende.

1. KuLaDig, Schlagworte Burg, Wasserburg, Motte, Rittersitz
2. Denkmalinventare: Clemen, Renard, Ludorff
3. EBIDAT, nur Fakten und mit eigener Prüfung
4. Brendler 2015 für die Familien
5. Lacomblet, Urkundenbuch

## Ablauf

1. Kandidaten aus allen Quellen der Liste sammeln, auch die unsicheren.
2. Je Kandidat drei Fragen getrennt beantworten: Gab es den Sitz um 1300? War er befestigt? Welche Form hatte er?
3. Ein Name „von X“ oder ein Rittertitel belegt die Familie, nicht die Burg. Solche Nennungen stehen unter `indirect`.
4. Entstand die Burg erst nach 1300, bekommt der Ort zwei Arten mit `valid` (ADR 0023).
5. Datei in `data/places` mit `kind: burg` anlegen. Im Zweifel `hof` (ADR 0018).

## Fertig, wenn

- [ ] **Regel:** Keine Burg ohne Nennung.
- [ ] **Regel:** Jede Burg nennt den Grund ihrer Lage.
- [ ] **Regel:** Eine Datierung nur nach der Bauform ist als solche begründet.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Haus Düssel ist das Muster: Ein direkter Beleg für 1300 fehlt (#96)
