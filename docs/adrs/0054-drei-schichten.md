# ADR 0054: Drei Schichten, und die Quellen stehen außen

Datum: 2027-01-02 · Status: Akzeptiert

## Kontext

Die Karte soll vom Urblatt auf das große Quadrat wachsen, und immer mehr daran ändern Regeln, Würfe und Agenten. Zwei
Dinge fehlen dafür im Datenformat:

- **Quelle und Annahme liegen nebeneinander.** Eine Datei in `places` enthält, was eine Urkunde sagt, und dazu unsere
  Schätzung von Lage und Einwohnern. In `scenes` schreiben Menschen, Würfel und Skripte in denselben Ordner.
- **Ein Dorf wechselt unterwegs das Format.** Auf Stufe 2 ist es ein Steckbrief (ADR 0051), mit Szene sind es Dateien in
  `scenes`. Ein Weg vom einen zum anderen fehlt. Hätte ein Dorf beides, zählte `regionOf` es doppelt.

Dazu kommt der Kreislauf aus Schritt 20: Geht eine Rechnung nicht auf, wird so lange geändert, bis sie aufgeht. Dabei
darf niemand eine Quelle zurechtbiegen.

## Entscheidung

### Drei Schichten

| Schicht | Inhalt | Wer ändert sie |
| --- | --- | --- |
| 1 Aussagen | Was eine Quelle sagt | Nur wer eine Quelle dazu vorlegt |
| 2 Weltzustand | Was wir für 1303 annehmen, auch das Gewürfelte | Bastian, Regeln, Würfe und Agenten |
| 3 Abgeleitetes | Was sich aus 1 und 2 berechnen lässt | Nur Skripte |

- **Schicht 1 ist extern, 2 und 3 sind intern.** Die inneren Schichten müssen zu Schicht 1 passen, nie umgekehrt.
- **Gelesen wird nur nach unten.** Schicht 2 darf 1 benutzen, Schicht 3 darf 1 und 2 benutzen.
- **Ein Fehler in Schicht 3 wird in Schicht 2 behoben.** Geht es nur gegen eine Quelle auf, ist das ein Befund für
  Bastian. Die Änderung bleibt dann liegen.

### Schicht 1 wächst nur

- Eine neue Nennung braucht eine Quelle aus `sources`, mit Seite. Eine bestehende wird weder geändert noch gelöscht.
- **Auch Widersprüche bleiben stehen.** Nennen zwei Quellen verschiedene Herren, sind das zwei Nennungen.
- Forschung gehört auch hierher, als „Brendler hält ihn für Adolf III.“ und nicht als Tatsache.
- **Einzige Ausnahme ist der Lesefehler.** Wer falsch abgeschrieben hat, berichtigt nach derselben Quelle und nennt
  den Grund. Die Nennung gilt danach wieder als ungeprüft (ADR 0010).

### Jede Angabe in Schicht 2 nennt ihre Herkunft

| `basis` | Verweist auf | Beispiel |
| --- | --- | --- |
| `aussage` | eine Nennung | Zins von Adalberts Hof |
| `regel` | eine Regel mit Begründung | Acker nach Rang |
| `wurf` | die Kennung, aus der gewürfelt wurde | Name der Bäuerin |
| `annahme` | einen Satz und den Tag der Zustimmung | zwei Kotten in Rützkausen |

Kommt eine Aussage dazu, ersetzt sie Regel, Wurf und Annahme an dieser Stelle.

### Was ein Widerspruch ist

- **Geprüft werden Felder, keine Sätze:** Grundherr, Abgaben, Dienste, Art, Recht, Rang, Verwandtschaft und Zahl der
  Häuser. Steht etwas nur im Text, findet es der Flurgänger (ADR 0049) oder niemand.
- **Nur was 1303 gilt, bindet.** Eine Abgabe von 1150 ist ein Hinweis. Wer davon abweicht, schreibt einen Grund dazu.
- **Schweigen ist kein Widerspruch.** Wo keine Quelle etwas sagt, darf ergänzt werden.
- **Widersprechen sich Quellen,** wählt Schicht 2 eine aus und nennt auch die andere.
- Eine ungeprüfte Nennung bindet genauso. Ist sie falsch gelesen, wird sie erst berichtigt.

### Eine Datei je Siedlung, mit festen Kennungen

Steckbrief und Liste der Höfe einer Szene werden eine Datei in `data/settlements`. Jede Stufe ergänzt sie, keine fängt
ein neues Format an. Hier ein Beispiel, die Tage der Zustimmung sind erfunden:

```yaml
name: Rützkausen
place: ruetzkausen
stage: 2
houses:
  - id: ruetzkausen-adalbert
    name: Adalberts Hof
    rank: { value: grosser-bauer, basis: annahme, reason: Er zahlt um 1150 am meisten., accepted: 2027-01-01 }
    rent: { value: 37.5, basis: aussage, mention: places/ruetzkausen#um 1150 }
  - id: ruetzkausen-kotten-1
    name: Erster Kotten
    rank: { value: koetter, basis: annahme, reason: In 150 Jahren kamen wohl kleine Stellen dazu., accepted: 2027-01-01 }
```

- **Die Kennung beginnt mit der Siedlung** und hängt an keiner Reihenfolge. Sie ändert sich nie und wird nie neu
  vergeben, denn aus ihr werden die Bewohner gewürfelt.
- **Düssel und Schöller behalten ihre Kennungen,** sonst bekämen sie neue Bewohner.
- Ab Stufe 4 kommen Platz, Winkel und Zugang zum Hof dazu. Häuser, Zäune und Vieh bleiben in `scenes`.

### Wohin die Ordner gehören

| Schicht | Ordner |
| --- | --- |
| 1 | `sources`, `trade`, `houses`, dazu die Nennungen mit Abgaben und Diensten in `places`, `findings`, `people`, `families` und `roads` |
| 2 | `settlements`, `residents`, `scenes`, `projections`, `rules`, `means`, `crafts`, `deliveries`, `purses`, `model`, `characters`, `fixes`, `furlongs`, `grounds`, dazu nachgezeichnete Linien |
| 3 | `estimates`, berechnete Bäche, Kacheln, Bilder, Wirtschaft und Statistik |
| keine | `blog`, `methods`, `almanac`: Texte über die Karte |

**In diesen fünf Ordnern entscheidet der Abschnitt.** „Nennung“ ist Schicht 1, „Lage“ und „Einwohner“ sind Schicht 2.
Die Dateien bleiben, wo sie sind: solarsteinn hängt seine Urteile an Pfad und Text, und ein Umzug machte alle geprüften Abschnitte wieder ungeprüft.

**Felder, Wald und Wiesen werden festgehalten wie ein Wurf.** Ein Skript zeichnet sie einmal, danach gehören sie zu
Schicht 2, auch der Zaun am Korn in `scenes`. So erkennen Besucher die Karte wieder (ADR 0038). Neu gerechnet wird nur
auf Wunsch von Bastian oder wenn ein neuer Beleg es verlangt.

**Vier Grenzfälle:**

- **Nachgezeichnete Linien** wie der Rhein sind Annahmen. Die Karte der Forschung ist die Quelle, der Strich ist von uns.
- **Die Lage** ist Schicht 2, wird aber weiter in solarsteinn geprüft wie eine Nennung.
- **Abgaben und Dienste** stehen im Kopf der Datei und gehören trotzdem zu Schicht 1.
- **Bewohner** nennen ihre Herkunft einmal je Datei, nicht bei jedem einzeln.

### Gates

1. Ein PR, der eine bestehende Nennung, Abgabe oder einen Dienst ändert oder löscht, wird rot, außer bei einem
   Lesefehler mit Grund. Den gibt Bastian mit dem Label `lesefehler` frei, kein Agent setzt es selbst.
2. Eine Angabe in `settlements` ohne `basis` oder mit totem Verweis bricht den Build ab.
3. Ein Widerspruch zu einem Feld aus Schicht 1 bricht den Build ab.
4. Was in Schicht 3 eingecheckt ist, muss beim Nachrechnen gleich herauskommen.

## Alternativen

- **Drei Ordner, alles umziehen.** Klarer zu sehen, kostet aber die Urteile aus solarsteinn.
- **Nur eine Regel für Agenten.** Ein Satz in einer Anleitung hält nicht, ein rotes Gate schon (ADR 0014).
- **Eine Datenbank.** Prüft Verweise von selbst, aber Änderungen sind im PR nicht mehr lesbar (ADR 0009).

## Konsequenzen

- Die Steckbriefe ziehen einmal um. Je mehr Dörfer es gibt, desto teurer wird das, deshalb vor Stufe 4.
- Wer eine Zahl ändert, schreibt mehr. Dafür kann die Karte zu jedem Hof sagen, warum er so aussieht.
- Das Format allein reicht nicht für das große Quadrat. Die Seite lädt heute alle Dörfer auf einmal, und jeder
  Steckbrief braucht eine Fragerunde. Beides sind eigene Entscheidungen.

### Reihenfolge

1. Gate für Schicht 1. Es braucht keinen Umbau und schützt sofort.
2. `data/settlements` für die zwölf Steckbriefe, danach Düssel und Schöller.
3. Prüfung auf Widersprüche, zuerst Grundherr und Abgaben.
4. Die Skripte für Felder und Wald lassen stehen, was schon gezeichnet ist.

## Offen

- Was mit festgehaltenen Feldern geschieht, wenn ein neuer Hof Land in ihrer Nähe braucht
