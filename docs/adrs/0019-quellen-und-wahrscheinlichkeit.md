# ADR 0019: Jede Angabe hat Quellen und eine Wahrscheinlichkeit

Datum: 2026-12-24 · Status: Vorgeschlagen

## Kontext

Bastian möchte zu jeder dargestellten Angabe wissen, woher sie stammt und wie
wahrscheinlich sie stimmt. Bisher gab es drei Stufen für den ganzen Ort. Lage
und Einwohner nannten ihre Quelle nur im Fließtext, Grundherr und Inhaber
hatten gar keine Einstufung.

## Entscheidung

### Die Aussage

Jede Angabe im Overlay ist eine **Aussage** mit Wert, Quellen,
Wahrscheinlichkeit in Prozent und einem Satz Begründung.

| Aussage | Was die Prozentzahl meint | Quellen |
| --- | --- | --- |
| Existenz | Es gab den Ort um 1300 | alle Nennungen |
| Lage | Er lag höchstens 200 m vom Punkt entfernt, falls es ihn gab | `statements: position` |
| Einwohner | Die wahre Zahl liegt in der Spanne | `statements: residents` |
| Grundherr | Er war es um 1300 | Nennungen mit diesem Grundherrn |
| Recht, Inhaber | Es galt im genannten Jahr | diese eine Nennung |
| Verändertes Gelände | Die Höhe stimmt auf etwa zehn Meter | `sources` der Fläche |
| Verlauf einer Linie | Sie verlief um 1300 etwa so | `sources` der Linie |

### Die Zahl wird berechnet

Niemand trägt eine Prozentzahl von Hand ein, weder Mensch noch LLM. Wer Daten
einträgt, wählt einen Grund aus einer festen Liste. Den Rest macht der Build.
Gleiche Belege ergeben damit immer die gleiche Zahl.

**Existenz**

| Beleg | eine Quelle | höchstens |
| --- | --- | --- |
| Bau älter als 1350, steht heute noch | 100 | 100 |
| Genannt von 1250 bis 1350 | 90 | 95 |
| Genannt davor und danach | 95 (braucht zwei) | 95 |
| Nur davor genannt | 70 | 80 |
| Erst nach 1350 genannt | 60 | 70 |
| Erst nach 1500 genannt | 25 | 25 |

**Grundherr**: 90 (höchstens 95) bei einer Nennung von 1250 bis 1350, 60
(höchstens 70) davor. Nennen Quellen verschiedene Herren, höchstens 50.

**Recht und Inhaber**: 90, denn die Angabe gilt nur für ihr Jahr.

**Lage, Einwohner und Verlauf** nach dem Grund:

| Lage | | Einwohner | | Verlauf | |
| --- | --- | --- | --- | --- | --- |
| `bau` steht noch | 100 | `gezaehlt` in der Zeit | 90 | `ueberrest` im Gelände | 100 |
| `nachfolger` steht dort | 80 | `abgeleitet` aus Quelle der Zeit | 60 | `tal` ist alt | 80 |
| `ortskern` | 80 | `geschaetzt` aus jüngerer Quelle | 40 | `verlauf` nach 1846 | 40 |
| `karte` von 1846 | 50 | `angenommen` ohne Quelle | 20 | `rekonstruktion` der Forschung | 60 |
| `ungefaehr` | 25 | | | `annahme` nach heutigem Gelände | 30 |

**Verändertes Gelände** (ADR 0021): `altkarte` 80, `umgebung` 50.

### Regeln

1. **Weitere Quellen zählen mit.** Jedes weitere Jahr bringt 5 Punkte bis zur
   Obergrenze. Benachbarte Jahre gelten als dasselbe Ereignis: Den Verkauf von
   Hardenberg datiert eine Quelle auf 1354, eine andere auf 1355.
2. **Ungeprüft zählt halb.** Solange kein Mensch zugestimmt hat (ADR 0010),
   gilt der halbe Wert, also höchstens 50. Ist ein Teil geprüft, zählt dieser
   Teil voll, wenn das mehr ergibt. Das Overlay nennt beide Zahlen.
3. **Indirektes zählt halb.** Nennt eine Quelle nur die Familie und nicht den
   Hof, steht ihre Nennung unter `indirect`. Neben einer direkten Quelle
   zählt sie nicht.
4. **Quelle ist Pflicht.** Ohne Quelle bricht der Build ab. Einzige Ausnahme
   sind angenommene Einwohner, sie heißen im Overlay „Eigene Annahme“.
5. **Zeiträume zählen vorsichtig.** Meint eine Quelle ein ganzes Jahrhundert, gilt
   der ungünstigste Fall (ADR 0025).
6. **Fünferschritte**, damit die Zahl nicht genauer wirkt, als sie ist.

### Verhältnis zu den drei Stufen

Der Rand auf der Karte bleibt. Seine Stufe folgt aus der Prozentzahl: ab 90
belegt, über 50 erschlossen, sonst vermutet. Die Karte zeigt weiter die
schwächere aus Existenz und Lage (ADR 0008).

Gegenüber ADR 0008 ändert sich eine Sache: Ein Ort, der erst nach 1500 genannt
wird, gilt als vermutet statt erschlossen.

### Im Datenmodell

```yaml
statements:
  position:
    ground: nachfolger
    sources: [kuladig-haus-duessel]
  residents:
    ground: angenommen
    sources: []
  existence:
    indirect: ['1298']
```

Der Block steht im Kopf der Datei. Urteile aus solarsteinn hängen an den
Abschnitten darunter und bleiben gültig. Das `level` im Abschnitt „Lage“ muss
zum Grund passen, sonst bricht der Build ab.

## Konsequenzen

- **Die Zahlen sind begründete Einschätzungen, keine Statistik.** Ihre Werte
  sind gesetzt und stehen nur in `packages/data/src/statement.ts`. Verlässlich
  ist der Vergleich zweier Orte, nicht die einzelne Zahl.
- Die Denkmalliste allein macht nichts sicher, sie sagt nichts über das Alter
  (ADR 0008). 100 gibt es erst mit einer Quelle für die Datierung.
- Linien prüft bisher niemand in solarsteinn. Ihre Zahl wird deshalb nicht
  halbiert, das Overlay kann sie zu hoch zeigen.

## Offen

- Zwei Werke können auf derselben Urkunde beruhen, ohne dass wir es merken.
  Dann zählt sie doppelt.
- Güte einer Quelle: Urkunde, Fachbuch und Webseite zählen gleich viel.
- Bei Straßen Existenz und Verlauf trennen. Die Kölnische Landstraße ist seit
  1065 bezeugt, nur ihr Verlauf ist unsicher.
- Wald, Acker und Wiese kommen aus einem Modell (ADR 0015) und haben keine
  Zahl pro Stelle.
