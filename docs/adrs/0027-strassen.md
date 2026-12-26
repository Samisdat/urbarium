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

Vereinfachtes Beispiel:

```yaml
name: Kölnische Landstraße
stretches:
  - name: Wülfrath bis zur Düssel
    courses:
      - lines: [koelnische-landstrasse]
      - name: Über Mettmann und das Neandertal
        sources: [krumme-1961, eggerath-1992]
        reason: Warum er infrage kommt und noch nicht gezeichnet ist.
precision:
  '1065': { resolution: gebiet }
```

- `stretches` sind Stücke von einem Ende zum anderen. So kann ein Stück sicher
  und das nächste umstritten sein.
- `courses` sind Verläufe, die sich für dieses Stück ausschließen.
- Ein Verlauf ist entweder gezeichnet (`lines`, auch mehrere Dateien
  hintereinander) oder nur aus der Forschung bekannt. Dann braucht er `name`, `sources` und `reason`.
- Eine Linie gehört zu höchstens einem Stück.

### Umstrittene Verläufe teilen sich die 100 Prozent

Kommen für ein Stück mehrere Verläufe infrage, erreicht jeder höchstens 100
geteilt durch ihre Anzahl, abgerundet auf Fünferschritte: bei zwei 50, bei drei
30. Auch nicht gezeichnete zählen mit.

Das gilt sogar für `ueberrest`. Ein Hohlweg zeigt, dass dort ein Weg war, aber
nicht, dass es diese Straße war.

### Neuer Grund `stationen`: 20 %

Die Literatur nennt oft nur Orte am Weg. Dazwischen ist die Linie dann grob nach
heutigen Straßen verbunden. Das ist schwächer als `annahme` (30), denn dort
folgt die Linie dem Gelände. Die Zahl hat Claude gesetzt.

Die Stationen sind in TopPlusOpen abgelesen, auf etwa 50 m genau. Diese
Genauigkeit gilt nur für den Punkt, nicht für den Weg um 1300.

### Nachgezeichnet nach der Uraufnahme: `verlauf`, 40 %

Wo Blätter der Uraufnahme vorliegen, folgt die Linie einer dort gezeichneten
Straße. Stützpunkte sind von Hand gesetzt, dazwischen folgt ein Pfadsucher der
Straße. Danach ist jedes Stück auf dem Blatt angesehen worden.

- Eine Straße wird dafür an den Blatträndern in mehrere Linien geteilt. So trägt
  jedes Stück seinen eigenen Grund.
- Manche Stücke waren um 1846 schon ausgebaute Chaussee und können jünger sein
  als der alte Weg. Das steht dann im `reason`, die Zahl bleibt gleich.
- War kein passender Weg zu erkennen, bleibt das Stück bei `stationen`. Das gilt
  auch, wenn nur eine neue Chaussee zu sehen ist, wie von Ratingen bis
  Krummenweg.

### Nennungen

Sie haben dieselbe Form wie bei Orten, mit Quelle, Seite und `precision`.
Grundherr, Inhaber, Abgaben und `stillStanding` gibt es bei Straßen nicht.
Ungeprüfte Nennungen zählen halb, geprüft wird in solarsteinn (ADR 0010).

Meint eine Nennung die Straße an anderer Stelle oder ohne ihren Namen, steht sie
unter `indirect` und zählt wie bei Orten halb (ADR 0019).

## Konsequenzen

- Acht Straßen haben eine Datei: Kölnische Landstraße, Mauspfad, Hilinciweg,
  Hellweg, Brüderstraße, Kalkstraße und die Heerwege von Köln nach Dortmund und
  Soest. Sechs weitere Verläufe ohne datierte Nennung sind ein `weg`.
- Rund 330 km sind nach der Uraufnahme gezeichnet und stehen bei 40 %. Rund
  178 km stehen weiter bei 20 %. Alle erscheinen als vermutet. Stücke, die sich
  zwei Straßen teilen, zählen dabei doppelt.
- Am besten belegt ist, dass es Mauspfad (1289) und Heerweg Köln–Dortmund (1339)
  gab. Beide Nennungen stammen aus zweiter Hand.
- Fast alle neuen Linien liegen außerhalb des bisher gestickten Ausschnitts. Zu
  sehen sind sie erst, wenn die Übersicht eingeschaltet ist. Bis dahin fehlen sie
  wie die Orte auch in der Liste.
- Beide Zahlen liegen im Datensatz. Das Overlay zeigt bisher nur den Verlauf,
  nennt dort aber schon, dass mehrere infrage kommen.
- Ein neuer Verlauf senkt unter Umständen die Zahl der anderen. Das ist gewollt.

## Offen

- **Overlay:** Existenz, Nennungen und die anderen Verläufe anzeigen.
- **Fehlende Blätter:** Für rund 92 der 178 km mit `stationen` fehlen Blätter der
  Uraufnahme, vor allem bei Wermelskirchen, Wipperfürth, Haan, Schwelm und Neuss.
  Für die übrigen 86 km liegen Blätter vor, dort ist noch kein Weg eindeutig
  zugeordnet.
- **Chaussee:** Ob ausgebaute Stücke weniger als 40 % bekommen sollen.
- **Haus Bürgel:** Der Rhein floss um 1300 anders als heute. Wo die Straßen ihn
  dort querten, ist offen.
- **Gemeinsame Stücke:** Zwei Straßen können sich ein Stück teilen, etwa in
  Hilden. Eine Linie kann bisher nur zu einer gehören.
- **Gewichtung:** Alle Verläufe zählen gleich, auch wenn die Forschung einen
  bevorzugt.
- **Linien prüfen:** Der Verlauf selbst wird weiterhin nicht in solarsteinn
  geprüft und deshalb nicht halbiert (ADR 0019).
