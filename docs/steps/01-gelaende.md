# Schritt 01: Gelände

Die Höhen zeigen das Gelände ohne Eingriffe aus der Zeit nach 1300.

| | |
| --- | --- |
| Art | Rechnen. Gleiche Eingaben ergeben gleiche Dateien. |
| Gebiet | Das ganze Gebiet der Ausbaustufe |
| Braucht | [00 Rohdaten](00-rohdaten.md) |
| Ergebnis | `data/terrain/*.geojson` und die bereinigten Höhen. |

## Eingaben

- Höhen aus Schritt 0
- Uraufnahme als Karte vor dem Tagebau
- `data/terrain`: Flächen, die vom heutigen Gelände abweichen

## Ablauf

1. Höhen einsetzen, wie in `packages/tiles/input/README.md` beschrieben.
2. Das Gebiet nach Eingriffen absuchen: Steinbrüche, Halden, Bahndämme, Einschnitte, Talsperren, Tagebaue, Kiesgruben. Jede Art einzeln, Blatt für Blatt.
3. Jede Fläche mit Umriss, Begründung, Quelle und Grund (`altkarte` oder `umgebung`) in `data/terrain` eintragen (ADR 0021).
4. Neu rechnen: `pnpm --filter @urbarium/tiles render`

## Fertig, wenn

- [ ] **Regel:** Keine Zelle ohne Höhe.
- [ ] **Regel:** Jede Abweichung hat Quelle und Begründung, sonst bricht der Build ab.
- [ ] **Regel:** Jeder Tagebau und jede Talsperre im Gebiet hat einen Eintrag.
- [ ] **Stichprobe:** gezogen und geprüft, wie in der [Übersicht](README.md#stichprobe) beschrieben
- [ ] `pnpm gate:push` ist grün
- [ ] Das [Protokoll](README.md#protokoll) liegt vor

## Was noch fehlt

- Masken außerhalb des Ausschnitts um Düssel (#86)
- Oberfläche der Braunkohletagebaue (#114)
