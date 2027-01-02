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
- **Nur was 1303 gilt, bindet.** Was dafür zählt, steht in [Schritt 20](../steps/20-pruefung.md#welcher-beleg-zählt): eine
  Nennung von 1250 bis 1350. Eine Abgabe von 1150 ist ein Hinweis. Wer davon abweicht, schreibt einen Grund dazu.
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
2. `data/settlements` für die zwölf Steckbriefe, danach Düssel und Schöller. **Erledigt am 2.1.2027**
3. Prüfung auf Widersprüche, zuerst Grundherr und Abgaben.
4. Die Skripte für Felder und Wald lassen stehen, was schon gezeichnet ist.

## Offen

- Was mit festgehaltenen Feldern geschieht, wenn ein neuer Hof Land in ihrer Nähe braucht

## Nachtrag: Güter, Tätigkeiten und Ströme

Datum: 2027-01-02 · Status: Akzeptiert

### Anlass

Korn und Arbeit sind gut abgedeckt, Geld zur Hälfte, Vieh, Holz und Kalk kaum. Wer ein Schwein verkauft, bekommt Geld von
niemandem. Annahmen wie 0,25 t Korn je Mensch stehen im Code, und jede Art von Strom hat dort eine eigene Funktion. Eine neue
Ware braucht deshalb neuen Code.

### Entscheidung

| Was | Datei | Schicht |
| --- | --- | --- |
| Güter mit Einheit | `goods.json` | 2 |
| Tätigkeiten: was hineingeht, was herauskommt, wie viele Tage | `activities.json` | 2 |
| Bedarf von Mensch und Tier | `needs.json` | 2 |
| Ströme und Bestände | keiner, sie werden berechnet | 3 |

**Güter, Tätigkeiten und Bedarf sind je eine JSON-Datei** in `data`, kein Ordner: Auch der Browser rechnet mit den Zahlen und kann keine
Ordner lesen. Dazu kommen `ranks.json` mit Menschen, Acker und Vieh je Rang und `customs.json` mit Zehnt, Tagelohn,
Arbeitstagen und Münze. Jede Zahl nennt `basis`, Grund und Quellen.

**Eine Liste der Güter** gilt für Quellen und Modell. Geld und Arbeitstage gehören dazu. Nennt eine Quelle eine neue
Ware, kommt eine Datei dazu. Alte Maße rechnet Schicht 2 um: Dass jemand 30 Scheffel schuldet, ist eine Aussage. Wie
viele Kilogramm das sind, ist eine Annahme.

**Eine Tätigkeit ist ein Rezept.** Alle Mengen gelten für einen Durchgang. Hier ein Beispiel mit erfundenen Zahlen:

```yaml
name: Köhlern
per: Meiler
in: [{ good: holz, amount: 8, unit: t }]
out: [{ good: holzkohle, amount: 1.5, unit: t }]
days: 20
months: [5, 6, 7, 8, 9]
needs: [niederwald]
basis: annahme
reason: Warum diese Mengen.
```

**Ein Strom hat immer dieselbe Form:** von, an, Gut, Menge, Anlass und Herkunft. Er hat einen von vier Anlässen:

| Anlass | Beispiel | Kommt aus |
| --- | --- | --- |
| Tätigkeit | Holz wird Holzkohle | `activities` |
| Pflicht | Zins, Zehnt, Dienst | Abgaben in Schicht 1, sonst `deliveries` |
| Tausch | Lohn, Verkauf, Mahllohn | einer Regel, mit Gegenleistung |
| Verbrauch | Essen, Futter, Brennholz, Schwund | `needs` |

- **Ein Tausch besteht aus zwei Strömen.** Wer verkauft, bekommt etwas dafür.
- **Jeder Strom hat zwei Enden.** Ist eines unbekannt, heißt es „außen“ und ist als offen zu sehen.
- **Verbrauch und Schwund enden im Haus,** sie verschwinden nicht aus der Rechnung.

### Eine Prüfung für alles

> Anfangsbestand + Zugang = Abgang + Endbestand, je Haus, Gut und Jahr

1. Kein Bestand wird kleiner als null. Damit fällt Wachs ohne Imker auf, ohne eigene Regel.
2. In einem normalen Jahr ist der Endbestand etwa so groß wie der Anfangsbestand. Niemand hungert, niemand häuft an.
3. Die Summe aller Arbeitstage eines Hauses passt in sein Jahr, auch in Heu- und Kornernte.
4. Was nach außen geht oder von dort kommt, steht je Gut in `data/estimates/outside.json`. Viel „außen“ heißt: Hier fehlt etwas im Modell.

Ein Gut ohne Zahl gilt als Lücke, nie als null (ADR 0053).

### Alternativen

- **Ströme als Dateien speichern.** Man könnte sie lesen und von Hand ändern, aber jeder neue Hof machte sie falsch.
- **Nur Korn und Geld rechnen, den Rest beschreiben.** Weniger Arbeit, aber Holz begrenzt Herd, Schmiede und Kalkofen.
- **Alle Güter auf einmal.** Dann wüsste niemand, welche der vielen neuen Annahmen einen Fehler verursacht.

### Konsequenzen

- Die Zahlen aus `economy.ts` und das Vieh je Rang ziehen in die Daten um. `deliveries` und `purses` bleiben.
- **`means` und `crafts` bleiben auch,** anders als zuerst gedacht. `means` ist das Haushaltsbuch je Rang: Kötter und Fronhof
  weichen von den Tagen je Hektar ab, und beim Umzug sollte sich keine Zahl ändern. `crafts` sind Regeln für einen Tausch.
  Beide nennen jetzt Anlass und Tätigkeit mit einer festen Kennung.
- Sammelposten wie „Haus, Garten, Spinnen“ werden ersetzt, nicht ergänzt. Sonst zählen Tage doppelt.
- Nach dem Umzug von Korn und Arbeit müssen dieselben Zahlen herauskommen wie heute. Erst danach kommt Neues dazu.
- Jede neue Ware bringt Annahmen ohne Quelle mit. Die Karte muss das zeigen.

### Reihenfolge

1. Korn, Arbeit und Geld umziehen, ohne dass sich eine Zahl ändert. **Erledigt am 2.1.2027**
2. Vieh mit Fleisch, Milch, Wolle und Heu. **Erledigt am 2.1.2027**
3. Arbeit in Heu- und Kornernte prüfen. **Erledigt am 2.1.2027**
4. Holz: Herd, Schmiede und Niederwald. **Erledigt am 2.1.2027**, Kalkofen und Bauholz fehlen noch
5. Flachs. **Erledigt am 2.1.2027**
6. Kalk, Honig, Wachs, Garten und Obst

### Grenzen für den Anfang

- **Überschuss:** höchstens 40 % des Jahresbedarfs, wie bisher, und nur für Korn.
- **Zeitraum:** Arbeit wird zusätzlich für Heu- und Kornernte gerechnet, alles andere nach Jahren.
- **„Außen“** ist zuerst nur ein Rest je Gut. Märkte und Städte kommen später.

## Nachtrag: Wie die Siedlungen umgezogen sind

Datum: 2027-01-02 · Status: Vorgeschlagen

- **Der Rang ist immer eine Annahme.** Keine Quelle kennt unsere fünf Arten von Haushalten, sie gibt nur Hinweise.
- **`accepted` darf fehlen.** Übernommen ist nur, was nachweislich entschieden war. `check:data` zählt den Rest.
- **Bei Zins und Herr schlägt der Build schon an,** wenn sie nicht zur genannten Nennung passen. Das ist der Anfang von Gate 3.
  Ob eine andere Nennung widerspricht, prüft noch niemand.
- **`regel` gibt es für hochgerechnete Höfe.** Sie verweist auf eine Datei in `data/projections` (ADR 0020).
- **`wurf` gibt es für den Platz eines Hauses,** im Feld `placed`. `lot` nennt das Los, aus dem gewürfelt wurde. Ohne
  `placed` steht ein hochgerechneter Hof auf einer Hofstelle von 1846.
- **`ties` und `open` haben keine `basis`.** Mit ihnen wird nicht gerechnet.
- **Düssel und Schöller:** Häuser mit Rang, Gewerk, Gespann und Stelle stehen in `settlements`. Gelände, Felder, Herden und
  alles Gebaute bleiben in `scenes`. Hat eine Siedlung eine Szene, rechnet die Wirtschaft mit den gezeichneten Feldern.
- **Name, Rang und Begründung stehen doppelt,** in der Siedlung und in der Zeichnung des Hofs. Ein Test hält beide gleich.
