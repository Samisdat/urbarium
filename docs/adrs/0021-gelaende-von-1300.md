# ADR 0021: Vom heutigen Gelände abweichen

Datum: 2026-12-24 · Status: Vorgeschlagen

## Kontext

Die Höhen stammen aus dem heutigen Geländemodell. Südlich von Düssel und
Schöller klaffen darin die Gruben des Kalkabbaus, daneben liegen Halden. In
diesem Umfang gab es ihn um 1300 nicht. Das Gleiche gilt für Bahndämme und
Einschnitte, im ganzen Quadrat auch für Autobahnen, Häfen und Stauseen.

## Entscheidung

1. **Grundsatz:** Das heutige Gelände gilt, solange nichts dagegen spricht.
   Täler und Hügel sind über 700 Jahre weitgehend gleich geblieben.
2. **Abweichung:** Hat der Mensch das Gelände nach 1300 erkennbar verändert,
   ersetzen wir es durch eine Schätzung.
3. **Begründung:** Jede Abweichung ist ein Eintrag in `daten/gelaende` mit
   Fläche, Begründung, Quelle und Grund. Ohne sie bricht der Build ab.
4. **Sichtbar:** Die Seite nennt alle Abweichungen unter „Anders als heute“,
   mit Wahrscheinlichkeit nach ADR 0019.

| Grund | Woher die Höhe kommt | Prozent |
| --- | --- | --- |
| `altkarte` | Karte mit Höhen von vor dem Eingriff | 80 |
| `umgebung` | aus dem Gelände ringsum geglättet | 50 |

Die Zahl meint: Die Höhe stimmt auf etwa zehn Meter.

### Kalk um 1300

Dass der große Tagebau fehlt, heißt nicht, dass es keinen Kalk gab. Kleine
Gruben und Öfen sind möglich. Sie kämen als Befund (ADR 0016) oder
hochgerechnet (ADR 0020) auf die Karte.

## Konsequenzen

- Die heutigen Abweichungen sind eingetragen: Steinbrüche und Halden, dazu
  Dämme und Einschnitte.
- Die Höhendatei des Prototyps wurde von Hand mit diesen Flächen bearbeitet.
  Für das ganze Quadrat muss ein Skript sie aus `daten/gelaende` lesen.
- Auch der Lauf der Bäche ist betroffen, wo sie an Gruben verlegt wurden. Die
  Karte folgt dort der Uraufnahme von 1846.

## Offen

- Ob die Uraufnahme oder eine andere alte Karte dort Höhen zeigt. Dann ließe
  sich `umgebung` durch `altkarte` ersetzen.
- Ob die Abweichungen auch auf der Karte selbst markiert werden.
