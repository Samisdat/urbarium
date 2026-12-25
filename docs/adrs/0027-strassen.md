# ADR 0027: Straßen mit Nennungen und mehreren Verläufen

Datum: 2026-12-25 · Status: Vorgeschlagen

## Kontext

Eine Straße war bisher nur eine Linie mit einem Grund für ihren Verlauf. Zwei
Dinge ließen sich damit nicht sagen:

- **Dass es sie gab.** Die Kölnische Landstraße ist für 1065 bezeugt, nur ihr
  Verlauf ist unsicher. ADR 0019 und ADR 0025 führen das als offen.
- **Dass der Verlauf umstritten ist.** Unsere Linie führt über Wülfrath zur
  Düssel. Krumme und Eggerath führen die Straße über Mettmann und das
  Neandertal. Auf der Karte war davon nichts zu sehen.

Geprüft wurden:

- **Nennungen im GeoJSON:** eine Datei weniger, aber solarsteinn prüft nur
  Abschnitte in Markdown (ADR 0010).
- **Verläufe als eigene Straßen:** kein neues Schema, aber die Nennung von 1065
  stünde doppelt und zählte für beide.
- **Eine Datei pro Straße, die auf Linien verweist:** gewählt.

## Entscheidung

### Straße und Verlauf sind getrennt

| Frage | Wo es steht | Wahrscheinlichkeit |
| --- | --- | --- |
| Gab es die Straße um 1300? | Nennungen in `data/roads/*.md` | Existenz, wie bei Orten |
| Verlief sie hier? | `ground` in `data/lines/*.geojson` | Verlauf, wie bisher |

Die Karte zeigt die schwächere der beiden Stufen (ADR 0008).

### Straße oder Weg

- **`strasse`**: Eine Quelle nennt sie. Sie braucht eine Datei in `data/roads`,
  sonst bricht der Build ab.
- **`weg`**: Verbindung ohne eigene Nennung, meist nach der Uraufnahme. Nennt
  eine Quelle einen Weg, darf auch er eine Datei in `data/roads` bekommen.

### Stücke und Verläufe

```yaml
name: Kölnische Landstraße
stretches:
  - name: Wülfrath bis zur Düssel
    courses:
      - line: koelnische-landstrasse
      - name: Über Mettmann und das Neandertal
        sources: [krumme-1961, eggerath-1992]
        reason: Warum er infrage kommt und noch nicht gezeichnet ist.
precision:
  '1065': { resolution: gebiet }
```

- `stretches` sind Stücke von einem Ende zum anderen. So kann ein Stück sicher
  und das nächste umstritten sein.
- `courses` sind Verläufe, die sich für dieses Stück ausschließen.
- Ein Verlauf ist entweder gezeichnet (`line`) oder nur aus der Forschung
  bekannt. Dann braucht er `name`, `sources` und `reason`.
- Eine Linie gehört zu höchstens einem Stück.

### Umstrittene Verläufe teilen sich die 100 Prozent

Kommen für ein Stück mehrere Verläufe infrage, erreicht jeder höchstens 100
geteilt durch ihre Anzahl, abgerundet auf Fünferschritte: bei zwei 50, bei drei
30. Auch nicht gezeichnete zählen mit.

Das gilt sogar für `ueberrest`. Ein Hohlweg zeigt, dass dort ein Weg war, aber
nicht, dass es diese Straße war.

### Nennungen

Sie haben dieselbe Form wie bei Orten, mit Quelle, Seite und `precision`.
Grundherr, Inhaber, Abgaben und `stillStanding` gibt es bei Straßen nicht.
Ungeprüfte Nennungen zählen halb, geprüft wird in solarsteinn (ADR 0010).

## Konsequenzen

- Die Kölnische Landstraße ist der erste Eintrag. Ihre Existenz steht bei 35 %,
  nach der Prüfung bei 70 %. Ihr Verlauf bleibt bei 40 %, sie erscheint weiter
  als vermutet.
- Die Linie selbst ändert sich nicht, die Kacheln bleiben gültig.
- Beide Zahlen liegen im Datensatz. Das Overlay zeigt bisher nur den Verlauf,
  nennt dort aber schon, dass mehrere infrage kommen.
- Ein neuer Verlauf senkt unter Umständen die Zahl der anderen. Das ist gewollt.

## Offen

- **Overlay:** Existenz, Nennungen und die anderen Verläufe anzeigen.
- **Zweite Linie:** den Verlauf über Mettmann zeichnen, sobald Krumme oder
  Eggerath gelesen ist.
- **Gemeinsame Stücke:** Zwei Straßen können sich ein Stück teilen, etwa in
  Hilden. Eine Linie kann bisher nur zu einer gehören.
- **Gewichtung:** Alle Verläufe zählen gleich, auch wenn die Forschung einen
  bevorzugt.
- **Lücken:** Fehlende Stücke bis Werden und Köln stehen nirgends.
- **Linien prüfen:** Der Verlauf selbst wird weiterhin nicht in solarsteinn
  geprüft und deshalb nicht halbiert (ADR 0019).
