# Schritt 14: Zollstellen

Eingetragen ist, wo um 1300 Zoll erhoben wurde und für wen.

| | |
| --- | --- |
| Art | Lesen. Quellenliste und Vorgehen sind fest, das Ergebnis kann abweichen. |
| Gebiet | Das ganze Gebiet der Ausbaustufe |
| Braucht | [03 Flüsse](03-fluesse.md), [06 Fernstraßen](06-fernstrassen.md), [08 Städte](08-staedte.md) |
| Ergebnis | `data/places/*.md` mit `kind: rheinzoll` oder `landzoll`. |

## Quellenliste, Fassung 1

Freigegeben von Bastian am 2026-12-31.

In dieser Reihenfolge durchgehen. Ist die Liste durch, ist die Suche zu Ende.

1. Pfeiffer, Rheinzölle im Mittelalter (`pfeiffer-rheinzoelle`)
2. Lacomblet, Urkundenbuch, Sachregister Zoll
3. KuLaDig

## Ablauf

1. Rheinzölle nach Pfeiffer durchgehen, flussabwärts.
2. Landzölle entlang der Straßen aus Schritt 6 suchen.
3. Je Zoll den Herrn und den Zeitraum eintragen. Um 1300 wechselten Zölle oft, der Zollkrieg von 1301 und 1302 gehört in die Nennung.
4. Ein Tarif zeigt, womit man rechnete, nicht was fuhr. Solche Quellen kommen nach `data/trade` (ADR 0028).

## Fertig, wenn

- [ ] **Regel:** Jeder Rheinzoll liegt am Rhein, jeder Landzoll an einer Straße.
- [ ] **Regel:** Jeder Zoll hat einen Herrn oder eine Begründung, warum er fehlt.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Pfeiffers Buch von 1997 ist nicht gelesen, nur der Aufsatz im Netz
