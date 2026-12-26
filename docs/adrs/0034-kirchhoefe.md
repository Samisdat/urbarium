# ADR 0034: Kirchhöfe als Teil der Kirche

Datum: 2026-12-26 · Status: Akzeptiert

## Kontext

Um 1300 begrub man die Toten rund um die Kirche. ADR 0026 kennt dafür die Art
`kirchhof`, bisher ohne Eintrag. 81 Orte im Bestand tragen eine Nennung aus dem
Liber valoris. Bekäme jeder Kirchhof einen eigenen Punkt, läge er fast genau auf
dem Punkt der Kirche.

## Entscheidung

1. **Ein Kirchhof gehört zu seiner Kirche.** Er ist ein Abschnitt in ihrer Datei
   und erscheint in ihrem Overlay. Hat die Kirche keine eigene Datei, steht er
   beim Dorf.
2. **Er ist eine eigene Aussage** nach ADR 0019, mit Quellen und Prozentzahl.
   Sie meint: Um 1300 wurde hier begraben.
3. **Einen eigenen Ort bekommt nur ein Friedhof ohne Pfarrkirche**, etwa der
   jüdische Friedhof einer Stadt. Dafür ist die Art `friedhof` vorgesehen. Sie
   ersetzt `kirchhof` aus ADR 0026 und kommt erst mit dem ersten Eintrag in den
   Code.
4. **Kapellen und Klöster nur mit Quelle.** Bei ihnen folgt das Begräbnis nicht
   aus dem Rang.

### Die Zahl

| Grund | Bedeutung | Geprüft |
| --- | --- | --- |
| `kirchhof` | Eine Quelle beschreibt den Kirchhof an der alten Kirche | 80 |
| `pfarrkirche` | Nur daraus erschlossen, dass es eine Pfarrkirche war | 70 |

Beide Werte sind gesetzt. Ungeprüft zählt wie überall die Hälfte.

### Im Datenmodell

```yaml
statements:
  churchyard:
    ground: kirchhof
    sources: [kuladig-maximinus]
```

Dazu kommt der Abschnitt „Kirchhof“ mit `reason` und freiwillig `link`. Er wird
wie `Lage` in solarsteinn geprüft. Fehlt eins von beiden, bricht der Build ab.

## Die beiden Beispiele

- **Düssel:** KuLaDig beschreibt Kirche und Kirchhof als ursprünglich befestigt.
  Ein Rest der Mauer steht noch, ihr Alter ist nicht genannt.
- **Sand** bei Bergisch Gladbach sollte zuerst ein Kirchhof für sich sein. Das
  stimmt nur für heute: Die Kirche wurde 1894 abgebrochen und stand vorher auf dem
  Platz. Um 1300 gehörte beides zusammen, deshalb ist Sand als Kirche eingetragen.

## Konsequenzen

- Die Karte bekommt keine zusätzlichen Punkte für Kirchhöfe.
- 69 Orte mit einer Nennung im Liber valoris haben den Grund `pfarrkirche`
  (Nachtrag vom 2026-12-26). Ohne bleiben die 10 Kapellen, das Stift Rellinghausen
  nach Regel 4 und das Dorf Düssel, dessen Kirche eine eigene Datei hat. Auch in
  Wittlaer steht der Kirchhof in der Datei der Kirche.
- 57 der 81 Lagen sind nur vermutet. Solange die Stelle der Kirche fehlt, sagt das
  Overlay etwas über den Kirchhof, die Karte zeigt aber keinen Umriss.
- **Nachtrag zu Clemen (2026-12-26):** Dormagen, Buchheim und Nievenheim haben
  jetzt den Grund `kirchhof`, weil Clemen den Kirchhof dort beschreibt oder die
  Kirche als Kirchhofkapelle führt. Der Kirchhof von Bensberg ist nach Refrath
  umgezogen: Nach Clemen 1901 stand dort die Kirche, die der Liber valoris unter
  Bensberg führt. Der Bergische Geschichtsverein nimmt dagegen an, dass Refrath
  seine Pfarre um 1200 verlor. Deshalb steht bei Refrath `kindAssumed`.
- **Nachtrag zu Renard (2026-12-26):** Auch Wipperfürth, Kürten, Bechen und Norf
  haben jetzt den Grund `kirchhof`. In Wipperfürth und Kürten nennen die Quellen
  eine Mauer um den Kirchhof.

## Offen

- **Bensberg oder Refrath:** Wo die Pfarrkirche um 1300 stand, ist noch an den
  Urkunden zu prüfen.
- **Zeichnung.** Vorschlag: eine kleine ummauerte Fläche um die Kirche, nur bei
  belegter Lage. Umrisse aus der Uraufnahme wären „zurückgeschrieben“ (ADR 0022).
- **Die Regel hinter `pfarrkirche`** stützt sich seit dem 2026-12-26 auf die
  Kölner Statuten von 1281 (`hartzheim-1760`). Sie setzen Kirchhöfe voraus, sagen
  aber nicht, dass jede Pfarrkirche einen hatte. Den Schluss erklärt der Artikel
  `data/methods/kirchhoefe.md`. Noch zu lesen ist Janssen 2007.
- **Judenbüchel:** Der mittelalterliche jüdische Friedhof von Köln liegt nach
  [KuLaDig](https://www.kuladig.de/Objektansicht/O-46402-20120416-2) bei
  356653 / 5642277 und damit rund 720 m südlich des Kartenrands. Vorschlag: ein
  Hinweis am Rand.
- **Melaten:** Das Leprosenhaus ist ab 1180 belegt. Für einen eigenen Friedhof um
  1300 fehlt eine gute Quelle.
