# Schritt 15: Grundherren und Gerichte

Zu jedem Ort ist bekannt oder begründet offen, wem er um 1300 gehörte und welches Gericht zuständig war.

| | |
| --- | --- |
| Art | Lesen. Quellenliste und Vorgehen sind fest, das Ergebnis kann abweichen. |
| Gebiet | Das ganze Gebiet der Ausbaustufe |
| Braucht | [07 Burgen](07-burgen.md), [08 Städte](08-staedte.md), [09 Kirchen und Klöster](09-kirchen-und-kloester.md), [10 Dörfer und Weiler](10-doerfer.md), [11 Höfe](11-hoefe.md), [13 Mühlen](13-muehlen.md), [14 Zollstellen](14-zollstellen.md) |
| Ergebnis | `lord` in den Nennungen, `data/lords`, `data/people`, `kind: gericht`. |

## Quellenliste, Fassung 1

Freigegeben von Bastian am 2026-12-31.

In dieser Reihenfolge durchgehen. Ist die Liste durch, ist die Suche zu Ende.

1. Nennungen aus den Schritten 7 bis 14
2. Brendler 2015 für Berg
3. Urbare und Heberegister
4. Artikel und Karten zu Gerichten, nur Fakten

## Ablauf

1. Alle Orte ohne `lord` auflisten.
2. Fehlende Grundherren in den Quellen suchen, die der Ort schon nennt, erst danach in weiteren.
3. Nicht aus der Nachbarschaft schließen. Nachbarhöfe hatten oft verschiedene Herren, genau das soll die Karte zeigen.
4. Gerichte als Ort nur, wenn ihre Stelle bekannt ist, sonst als Recht des Dorfs (ADR 0026).

## Fertig, wenn

- [ ] **Regel:** Jeder genannte Grundherr hat eine Datei.
- [ ] **Regel:** Verschiedene Herren für dasselbe Jahr sind im Text erklärt.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Eine Liste der Orte ohne Grundherrn gibt noch kein Skript aus
