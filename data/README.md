# Daten

Alles hier ist von Hand lesbar und wird bei jedem Push geprüft. Eine neue Datei genügt, die Karte rechnet sich daraus neu.

Ordner und Attribute sind englisch, Dateinamen, Werte, Überschriften und Texte deutsch.

| Ordner | Inhalt |
| --- | --- |
| `sources` | Woher etwas stammt, mit Lizenz |
| `lords` | Grundherren mit Farbe und Zeichen (ADR 0017) |
| `people` | Personen mit ihren Nennungen und Verwandten (ADR 0030) |
| `families` | Adelsfamilien mit Wappen und Sitz (ADR 0030) |
| `roads` | Straßen, die eine Quelle nennt, mit ihren Verläufen (ADR 0027) |
| `trade` | Was eine Quelle über Handel sagt, ohne Route (ADR 0028) |
| `houses` | Häuser in der Stadt, eine Datei je Viertel (ADR 0033) |
| `places`, `lines`, `areas`, `farms` | Was auf der Karte liegt oder das Modell braucht |
| `scenes` | Dörfer mit allen Häusern, Zäunen und Wegen für Luftbild, Schrägsicht und Plan ([Schritt 19](../docs/steps/19-szene.md)) |
| `furlongs` | Ackerbündel und Streifen, gerechnet ([Schritt 18](../docs/steps/18-landnutzung.md)) |
| `residents` | Erfundene Bewohner je Hof, einmal gewürfelt ([ADR 0039](../docs/adrs/0039-bewohner.md)) |
| `names.json` | Namen um 1300 (ADR 0039) |
| `characters` | 100 Themen und 100 Eigenschaften, aus denen erfundene Bewohner gewürfelt werden ([ADR 0048](../docs/adrs/0048-charaktere.md)) |
| `grounds` | Wald, Schläge im Niederwald und Wiesen um ein Dorf, gerechnet ([ADR 0046](../docs/adrs/0046-niederwald.md)) |
| `deliveries` | Wer wem Korn schuldete, wenn keine Quelle die Menge nennt. Der Zahler muss sie übrig haben ([Schritt 20](../docs/steps/20-pruefung.md)) |
| `almanac` | Wozu etwas gut war und was heute anders ist, je Absatz mit Quellen ([ADR 0045](../docs/adrs/0045-almanach.md)) |
| `villages` | Wer in einem Dorf mit eigener Szene etwas zu sagen hatte (ADR 0045) |
| `projections` | Was es gegeben haben muss, obwohl keine Quelle es nennt, mit Belegkette (ADR 0020) |
| `terrain` | Wo die Karte vom heutigen Gelände abweicht und warum (ADR 0021) |
| `fixes` | Korrekturen von Hand an dem, was ein Schritt berechnet (ADR 0038) |
| `findings` | Was eine Quelle über die Nutzung einer Stelle sagt (ADR 0016) |
| `rules` | Wie viel Land eine Tätigkeit braucht (ADR 0016) |
| `periods` | Welches Jahr eine Karte zeigt und was dafür gilt (ADR 0023) |
| `methods` | Artikel, die mein Vorgehen und meine Annahmen erklären (ADR 0031) |
| `blog` | Kurze Berichte, was an der Karte passiert (ADR 0037) |
| `goods.json` | Alle Güter mit Einheit, Käse auch mit Preis, für Quellen und Modell ([ADR 0054](../docs/adrs/0054-drei-schichten.md)) |
| `needs.json` | Was Mensch und Tier im Jahr verbrauchen und was verdirbt |
| `activities.json` | Ackerbau mit Saat und Ertrag, dazu alle Arbeiten mit Tagen und Monaten |
| `animals.json` | Fleisch, Milch, Wolle, Preis und Heu je Tierart |
| `means` | Haushaltsbuch je Art von Haus: Vieh, Geld und Arbeitstage im Jahr |
| `crafts` | Was Müller, Schmied, Hirte und Kalkbrenner für ihre Arbeit bekommen |
| `ranks.json` | Menschen, Acker und Vieh je Rang |
| `customs.json` | Zehnt, Tagelohn, Arbeitstage, Vorrat und Münze |
| `model` | Annahmen für Einwohner und Berufe im großen Quadrat ([Erklärung](../docs/modell-einwohner-und-berufe.md)) |
| `estimates` | Ergebnis des Modells, nicht von Hand ändern |

## Berechnetes korrigieren

Bäche in `lines` mit `method: baeche` schreibt das Skript bei jedem Lauf neu. Wer einen ändern will, legt eine Datei in `fixes` an, zum Beispiel `fixes/bach-beispiel.md`:

```md
---
step: 04-baeche
at: [362301, 5677954]
name: Bach am Beispiel
---

Warum das so sein muss. Der Text ist Pflicht.
```

- Der Dateiname wird zum Namen der Linie.
- `at`: eine Stelle auf dem Bach, am besten in seiner Mitte. Es gilt der nächste berechnete Bach, höchstens 100 m entfernt. Gibt es dort keinen mehr, bricht der Lauf ab und schreibt nichts.
- `drop: true` streicht den Bach. Sonst mindestens eins von `name`, `note` und `course`.
- `name` gilt als Behelfsbezeichnung. Steht ein alter Name in einer Quelle, kommt `nameSource` mit ihrer Kennung dazu.
- `note`: ein Satz, der auf der Karte steht.
- `course` ersetzt den Lauf, etwa nach der Uraufnahme:

```yaml
course:
  ground: tal
  sources: [uraufnahme-1846]
  points: [[362888, 5677538], [362613, 5677855]]
```

Danach `pnpm --filter @urbarium/tiles streams` und die Kacheln neu rendern.

## Eine Nutzung eintragen

Datei `findings/obstwiese-beispiel.md`:

```md
---
name: Obstwiese am Beispielhof
usage: obst
effect: ist
precision:
  '1312': { resolution: anlage }
---

## Lage

- east: 364000
- north: 5680000
- radius: 80
- level: erschlossen
- reason: Warum die Stelle hier liegt.

## Nennung 1312

- source: id-der-quelle
- page: 12

Was die Quelle sagt.
```

- `usage`: wald, niederwald, hutewald, acker, wiese, weide oder obst. Niederwald und Hutewald sind Arten von Wald (ADR 0029).
- `precision`: wie bei Orten, siehe unten
- `effect`: ist oder ist-nicht
- Statt Koordinaten geht auch `- place: hof-duessel`.

## Eine Tätigkeit eintragen

Datei `findings/pferde-beispiel.md`, der Rest wie oben:

```md
---
name: Pferdezucht am Beispielhof
activity: pferdezucht
precision:
  '1312': { resolution: anlage }
---

## Lage

- place: hof-duessel
```

Die Fläche steht in `rules/pferdezucht.md`. Regeln gibt es auch für `eisenverhuettung`, `bergbausiedlung`, `schweinemast` und `schafhaltung`. Für eine neue Tätigkeit kommt dort eine Datei dazu. Ohne `sources` gelten die Zahlen als eigene Annahme.

## Art und Recht eines Orts

- `kind` sagt, was es ist: stadt, dorf, weiler, hof, pfarrkirche, kloster, stift, synagoge, burg, ruine, muehle, rheinzoll, landzoll, bergwerk, gericht oder richtstaette. Was die Wörter bedeuten, steht in ADR 0026. Dort stehen auch Arten, die noch kein Eintrag braucht.
- `kindAssumed`, freiwillig: ein Satz, warum die Art nur vermutet ist.
- `rights` sagt, was es durfte: stadt, oberhof oder gericht. Ein eigener Ort ist ein Gericht nur, wenn seine Stelle bekannt ist oder gesucht wird, sonst ist es ein Recht des Dorfs. Dazu gehört die Nennung, die es belegt. Eine Stadt ist vorher ein Dorf und braucht beides, Art und Recht.

```yaml
kind:
  - value: dorf
    valid: { until: 1276, reason: Noch ohne Stadtrecht. }
  - value: stadt
    valid: { from: 1276, reason: Ab hier als Stadt genannt. }
rights:
  - kind: stadt
    mention: '1276'
```

## Abgaben und Dienste eintragen

Was ein Hof zahlen und leisten musste, steht im Kopf der Datei unter der Nennung, die es belegt (ADR 0018). Der Text der Nennung bleibt daneben stehen und wird geprüft.

```yaml
dues:
  um 1150:
    - { good: roggen, amount: 30, unit: scheffel }
    - { good: eber, amount: 1, every: 2 }
    - good: schwein
      amount: 1
      or: { good: geld, amount: 6, unit: pfennig }
      from: [Rutbert in Lobeke, Hermann in Lobeke]
      to: hetterscheidt
services:
  um 1150:
    - { service: beherbergen, times: 3 }
    - { service: fuhren, times: jederzeit, from: alle Leute des Hofs }
```

- **Ohne weitere Angabe** zahlt der Hof selbst, jedes Jahr, an den Grundherrn der Nennung.
- `good`: geld, zehnt oder eine Ware. Die Liste steht in `goods.json` und wächst, sobald eine Quelle eine neue nennt.
- `amount` und `unit`: Tiere, Eier und Schüsseln zählen ohne Einheit. `brau` ist Malz für einen Brauvorgang, `pfennigwert` so viel, wie ein Pfennig kauft. Geld steht in `schilling` oder `pfennig`, ein halber Pfennig ist 0.5. Fehlt die Menge in der Quelle, fehlt sie auch hier.
- `from`: wer zahlt. Mehrere Namen heißt, dass jeder dasselbe schuldet.
- `to`: ein Grundherr aus `lords` oder ein Ort aus `places`.
- `every: 2` heißt jedes zweite Jahr. `or` ist der Ersatz, den die Quelle erlaubt.
- `instead`: was Geld ersetzt, also frondienst, hofdienst oder fisch. `for`: wofür es erhoben wird, also koenigsdienst, schiff oder hof.
- `unsure`: `good`, `amount` oder `unit`, wenn die Lesung oder Deutung offen ist. Darauf baut keine Prüfung.
- `service`: beherbergen, fuhren, holz-liefern, pferd-fuettern, schweinehirt-stellen oder bauen, dazu `times` im Jahr oder `jederzeit`, `amount` und `months`. Holz zählt in Wagen.
- `per: woche` heißt jede Woche, `during` nennt die Zeit im Jahr mit den Festen der Quelle.
- **Zahler mit eigenem Ort** stehen in der Datei ihres Orts, mit dem Hof als Empfänger. Schulden mehrere etwas gemeinsam, steht das in `from` als ein Eintrag, etwa `Kalkhoven und Einern zusammen`.

## Einen Kirchhof eintragen

Ein Kirchhof ist kein eigener Ort, sondern ein Abschnitt bei seiner Kirche (ADR 0034). Hat die Kirche keine eigene Datei, steht er beim Dorf. Im Kopf gehört `statements: churchyard` dazu.

```md
## Kirchhof

- reason: Was über Lage, Form und Mauer bekannt ist.
- link: https://example.org/seite-der-quelle
```

- `link` ist freiwillig und führt zur ersten Quelle.
- Bei einer Kapelle nur eintragen, wenn eine Quelle das Begräbnis dort nennt.

## Patron und Kirchweih eintragen

Beide sind Abschnitte bei der Kirche (ADR 0042). Hat die Kirche keine eigene Datei, stehen sie beim Dorf. Im Kopf gehört `statements: patron` dazu, bei einem bekannten Weihetag auch `statements: dedication`.

```md
## Patron

- saints: maximin
- reason: Wer den Patron nennt und wann.
- link: https://example.org/seite-der-quelle

## Kirchweih

- day: 4. August
- reason: Woher der Tag bekannt ist.
```

- `saints` ist der Name einer Datei in `data/saints`. Dort steht der Festtag, einmal für alle Kirchen.
- Heilige mit gemeinsamem Tag teilen sich eine Datei, etwa `chrysanthus-und-daria`.
- „Kirchweih“ nur eintragen, wenn eine Quelle den Tag der Weihe nennt. Fehlt der Abschnitt, nimmt der Build den Festtag des Patrons an.
- Wochentag und Abstand zu Ostern rechnet der Build aus.

## Eine Straße eintragen

Nennt eine Quelle die Straße, bekommt sie eine Datei in `roads`. Der Verlauf bleibt als GeoJSON in `lines`. Hier ein erfundenes Beispiel:

```md
---
name: Beispielstraße
stretches:
  - name: Oberdorf bis zur Furt
    courses:
      - lines: [beispielstrasse-tal]
      - name: Über den Berg
        sources: [id-der-quelle]
        reason: Wer diesen Verlauf vertritt und warum er noch nicht gezeichnet ist.
precision:
  '1312': { resolution: gebiet }
---

## Nennung 1312

- source: id-der-quelle
- page: 12

Was die Quelle sagt.
```

- `stretches`: Stücke der Straße, von einem Ende zum anderen.
- `courses`: Verläufe, die für dieses Stück infrage kommen. `lines` nennt eine oder mehrere Dateien in `lines`. Ein noch nicht gezeichneter Verlauf braucht `name`, `sources` und `reason`.
- `indirect`, freiwillig: Nennungen, die es nur indirekt sagen, etwa weil sie die Straße an anderer Stelle meinen.
- Eine Linie mit `kind: strasse` braucht so eine Datei. Ein Weg ohne Nennung ist ein `weg`.
- Geprüft wird mit `solarsteinn data/roads --chunk heading:2`.

## Handel eintragen

Datei `trade/beispiel.md`, hier erfunden:

```md
---
name: Beispielwolle in London
kind: geschaeft
merchants: [Beispielstadt]
goods: [Wolle]
seenAt: London
direction: ausfuhr
precision:
  '1312': { resolution: ort }
---

## Nennung 1312

- source: id-der-quelle
- page: 12

Was die Quelle sagt.
```

- `kind`: geschaeft (Ware oder Kaufleute waren wirklich dort) oder recht (Zolltarif, Privileg, Stapel)
- `merchants`: Heimatorte der Kaufleute. Bei `recht` darf die Liste leer sein.
- `goods`: darf leer sein, wenn die Quelle keine Ware nennt.
- `seenAt`, freiwillig: wo die Quelle Ware oder Kaufleute sieht oder wo das Recht gilt.
- `direction`, freiwillig: einfuhr oder ausfuhr, von `seenAt` aus gesehen.
- `places`, freiwillig: Orte aus `data/places`, in deren Overlay der Beleg erscheint.
- Eine Route gibt es nicht. Nennt eine Quelle eine, gehört sie in den Text.
- Geprüft wird mit `solarsteinn data/trade --chunk heading:2`.

## Häuser in der Stadt eintragen

Datei `houses/viertel.md`, hier erfunden:

```md
---
name: Beispielviertel
place: koeln
landmarks:
  marktbrunnen: Brunnen am Markt
houses:
  zum-hecht: { name: Zum Hecht, kind: wohnhaus }
---

## Zum Hecht, Nennung 1312

- source: id-der-quelle
- page: 12
- owner: Arnold und Berta
- beside: marktbrunnen

Was die Quelle sagt.
```

- `kind`: wohnhaus, hofstatt, backhaus oder gemeindehaus
- `beside`, `opposite`, `behind`, `north`, `south` und `near` sind freiwillig und nennen Nachbarn mit ihrer Kennung, mehrere mit Komma. `behind: zum-hecht` heißt: Dieses Haus liegt hinter „Zum Hecht“.
- Nachbarn ohne eigene Nennung stehen unter `landmarks`.
- `owner`, freiwillig: wem das Haus nach der Nennung gehört, bei einem Anteil mit dem Zusatz.
- Koordinaten gibt es noch nicht, deshalb erscheinen die Häuser noch nicht auf der Karte.
- Geprüft wird mit `solarsteinn data/houses --chunk heading:2`.

## Personen, Familien und Verwandtschaft eintragen

Datei `people/beispiel.md`, hier erfunden:

```md
---
name: Arnold von Beispiel
sex: mann
aliases: [Arnold der Lange]
statements:
  family:
    id: von-beispiel
    ground: genannt
    sources: [id-der-quelle]
precision:
  '1312': { resolution: anlage }
---

## Nennung 1312

- source: id-der-quelle
- page: 12
- place: beispielburg
- relation: sitz
- rank: ritter
- office: Drost
- namedAs: Arnoldus miles

Was die Quelle sagt.

## Verwandt mit Berta von Muster

- person: berta-von-muster
- relation: schwiegerelternteil
- ground: genannt
- source: id-der-quelle
- page: 12

Arnold ist Bertas Schwiegersohn.
```

- `relation` bei `place`: sitz, besitz, amt oder herkunft. Belegt nur der Name den Ort, ist es `herkunft`. `place` und `relation` stehen immer zusammen.
- `rank`, freiwillig: ritter, knappe, edelherr, graf oder buerger. Sagt die Quelle nichts, bleibt es leer.
- `office` und `namedAs` sind freiwillig: das Amt und die Schreibweise der Quelle.
- Hält erst die Forschung zwei Namen für dieselbe Person, steht die Nennung unter `statements: identity: indirect`.
- `relation` bei „Verwandt mit“ sagt, wer der andere ist: elternteil, geschwister, ehe, schwiegerelternteil oder onkel-tante.
- Eine Verwandtschaft steht nur bei einer der beiden Personen. Die Gegenseite, Schwager, Großeltern und Ähnliches rechnet der Build aus.
- Der Satz darunter erscheint auf beiden Karten, also Namen statt „er“ und „sie“.
- `ground`: genannt (die Quelle sagt es) oder erschlossen (Forschung schließt darauf)
- Familien stehen in `families`, mit Nennungen wie oben, aber ohne `rank`, `office` und `amt`. `branchOf` nennt die Familie, von der ein Zweig abstammt.

Ein Wappen steht im Kopf der Familie, sonst beim Grundherrn:

```yaml
arms:
  text: Roter Löwe in Silber.
  charge: loewe
  colours: [silber, rot]
  sources: [id-der-quelle]
```

- `charge`, freiwillig: loewe, kreuz, schachbalken oder wechselzinnenbalken. Ohne `charge` zeigt die Karte nur den Text.
- `colours`, freiwillig: Grund, Figur und bei Bedarf eine zweite Farbe der Figur.
- Geprüft wird mit `solarsteinn data/people --chunk heading:2`, ebenso `data/families`.

## Quellen und Wahrscheinlichkeit

Jede Angabe braucht eine Quelle und bekommt daraus eine Wahrscheinlichkeit (ADR 0019). Die Zahl rechnet der Build aus, eingetragen wird nur der Grund:

```yaml
statements:
  position:
    ground: nachfolger
    sources: [kuladig-haus-duessel]
  residents:
    ground: geschaetzt
    sources: [uraufnahme-1846]
  existence:
    indirect: ['1298']
```

- `position`, Pflicht: bau, nachfolger, ortskern, karte oder ungefaehr
- `churchyard`, wenn es den Abschnitt „Kirchhof“ gibt: kirchhof (eine Quelle beschreibt ihn) oder pfarrkirche (nur aus dem Rang der Kirche erschlossen)
- `patron`, wenn es den Abschnitt „Patron“ gibt: zeitgenoessisch (eine Quelle bis 1350 nennt ihn) oder spaeter
- `dedication`, wenn es den Abschnitt „Kirchweih“ gibt: inschrift
- `residents`, wenn es den Abschnitt gibt: gezaehlt, abgeleitet, geschaetzt oder angenommen (dann `sources: []`)
- `existence` und `lord`, freiwillig: Nennungen, die es nur indirekt sagen
- Bei Linien steht `ground` neben `sources`: ueberrest, tal, rekonstruktion (nach Forschung), verlauf, annahme (nach dem heutigen Gelände) oder stationen (nur Orte am Weg bekannt, ADR 0027)
- Bei großen Flüssen dazu `width`: Breite von Ufer zu Ufer in Metern.

## Wie genau eine Nennung ist

Zu jeder Nennung gehört im Kopf der Datei ein Eintrag unter `precision` (ADR 0025):

```yaml
precision:
  '1182': { resolution: anlage }
  um 1290: { from: 1276, to: 1300, resolution: ort }
```

- `resolution`: Was nennt die Quelle? bau (rund 25 m), anlage (Hof, Burg oder Stift, 100 m), ort (500 m), kirchspiel (3 km) oder gebiet (10 km oder mehr)
- `from` und `to` sind bei „um“ Pflicht, sonst verboten. Beide Jahre zählen mit.
- Übersetzung: „13. Jahrhundert“ ist 1201 bis 1300, „Anfang“ das erste Viertel, „Mitte“ die mittlere Hälfte, „Ende“ das letzte Viertel. Schreibt die Quelle selbst nur „um“, gelten zehn Jahre nach beiden Seiten.

## Was nur eine Zeit lang galt

Nennungen haben ihr Jahr schon im Titel. Alles andere bekommt mit `valid` einen Zeitraum (ADR 0023), hier ein erfundenes Beispiel:

```yaml
kind:
  - value: hof
    valid: { until: um 1400, reason: Warum er hier endet. }
  - value: burg
    valid: { from: um 1400, reason: Warum sie hier beginnt. }
```

- Möglich bei `kind`, bei `position`, `residents` und `churchyard` unter `statements` und in `properties` von Linien und Gelände.
- `from` zählt mit, `until` nicht mehr. Eines von beiden reicht.
- Ohne `valid` gilt die Angabe nur für die Karte von 1303.
- Endet ein Ort, bekommt seine letzte `kind` ein `until`.
- Eine Burg, die zerstört wurde und deren Reste zu sehen blieben, wird ab diesem Jahr zur `ruine`.

## Grundherr und Einwohner

In der Datei des Orts unter `data/places`:

```md
## Einwohner

- households: 3 bis 5
- reason: Woher die Zahl stammt.

## Nennung um 1290

- source: id-der-quelle
- page: 12
- lord: st-gereon
- holder: Familie von Düssel

Was die Quelle sagt.
```

- Wohnte dort niemand, etwa in einer Kirche, steht statt `households` `- countedAt: duessel`.
- `link` ist freiwillig und führt direkt zur Seite der Quelle. Beim Prüfen spart er das Suchen.
- `householdSize` (Personen je Haushalt) ist freiwillig, sonst gelten 5 bis 7.
- Für einen neuen Grundherrn kommt eine Datei in `lords` dazu. Ist er eine Adelsfamilie, verweist `family` auf ihre Datei.
- `um 1290` steht für einen Zeitraum, den die Quelle nur grob nennt.

## Eine Zahl des Modells ändern

Die Annahmen stehen in `needs.json`, `activities.json`, `ranks.json` und `customs.json`. Zu jeder Zahl gehört ein `why`:

- `basis`: regel oder annahme
- `reason`: warum gerade dieser Wert
- `sources`: Kennungen aus `sources`, leer bei eigener Annahme
- `accepted`: der Tag, an dem Bastian zugestimmt hat. Nur eintragen, wenn er es getan hat

In `means` sagt `cause` zu jedem Posten, warum etwas kommt oder geht: taetigkeit, pflicht, tausch oder verbrauch. Bei Arbeitstagen ist `taetigkeit` der Normalfall und darf fehlen. Teile einer Arbeit nennen mit `activity` ihre Kennung aus `activities.json`.

Im Konto `herd` nennt jeder Posten mit `animal` die Tierart, und jede Art muss für sich aufgehen. `sells: vieh` markiert den Erlös, er muss zu den Preisen in `animals.json` passen. `sells: kaese` markiert verkauften Käse, der Preis in `goods.json` sagt, wie viel das ist.

`estimates/stores.json` zeigt Fleisch, Milch, Wolle, Flachs, Heu und Holz aller Orte, `estimates/peaks.json`, ob die Hände in Heu- und Kornernte reichen. `estimates/outside.json` zeigt je Gut, was alle Orte zusammen von außen brauchen oder nach außen geben (mit Minus). Nicht von Hand ändern.

Nach einer Änderung rechnet sich die ganze Wirtschaft neu. Korn steht hier in Kilogramm, die Konten zeigen Tonnen.

## Eine Siedlung anlegen

In `settlements` steht je Siedlung eine Datei ([ADR 0054](../docs/adrs/0054-drei-schichten.md)). Jede Stufe
ergänzt sie ([ADR 0051](../docs/adrs/0051-doerfer-in-stufen.md)).

- `stage`: 1 ist nur diese Datei, 2 zeigt die Siedlung in den Ansichten Wirtschaft und Statistik, 4 im Plan, 5 hat
  Bewohner und 6 Bilder
- `place`: der Ort auf der Karte. Er fehlt bei hochgerechneten Höfen, dann nennt jedes Haus seine Stelle in `at`
- `houses`: jedes Haus einzeln, mit Name und fester Kennung. Sie beginnt mit der Siedlung, ändert sich nie und wird
  nie neu vergeben, denn aus ihr werden die Bewohner gewürfelt
    - `placed`: nur bei Höfen, deren Platz gewürfelt ist. `lot` nennt das Los
    - `rank`: Art des Haushalts, immer eine Annahme
    - `rent`: Zins in Pfennigen, wenn eine Quelle ihn nennt
    - `lord`: nur wenn nicht alle denselben Herrn haben
    - `craft`: ein Gewerk, nur bei Köttern
    - `knights`: eine Ritterfamilie aus `families`, die dort wohnt, und woher die Frau kommt
    - `byname` und `work`: Beiname und Arbeit der Bewohner, wo die üblichen Sätze nicht passen
    - `team`: Häuser, die gemeinsam pflügen
    - `site`: ab Stufe 4 Stelle, Winkel und Zugang, nach denen `pnpm --filter @urbarium/scene draw` den Hof zeichnet.
      Warum er dort steht, sagt `rank`. Von Hand gebaute Höfe haben keine
- `lords`: wem das Land gehört, soweit bekannt
- `estate`: nur beim Fronhof, was er aus Dorf und Umland bekommt: Zehnt, Zins und Dienste
- `ties`: was jedes Jahr hinein- oder hinausgeht, noch ohne Rechnung
- `open`: was offen ist, immer mit einem Vorschlag. `accepted` ist der Tag, an dem Bastian ihm zugestimmt hat

Rang, Zins, Herr, Gewerk und `estate` nennen ihre Herkunft in `basis`:

| `basis` | Dazu gehört |
| --- | --- |
| `aussage` | `mention`, Ort und Jahr der Nennung wie `ruetzkausen#um 1150`. Beim Zins auch `payer`, der Zahler aus den Abgaben des Orts. Beträge und Herren müssen mit der Nennung übereinstimmen |
| `annahme` | `reason` und `sources`, dazu `accepted`, sobald Bastian zugestimmt hat |
| `regel` | `rule`, die Datei in `projections`, nach der ein Skript das Haus gesetzt hat. Bisher nur beim Rang |
| `wurf` | `lot`, das Los, aus dem gewürfelt wurde. Bisher nur bei `placed` |

Was dort gebaut ist, wo die Felder liegen und wo das Vieh weidet, steht in `scenes`. Name, Rang und Begründung eines
Hofs stehen auch in seiner Zeichnung. Ein Test schlägt an, wenn sich nur eine der beiden Stellen ändert.

Teilen sich mehrere Häuser eine Begründung, steht sie einmal da: `rank: &bauer` beim ersten, `rank: *bauer` bei den
übrigen.

`pnpm check:data` nennt, wie viel Korn übrig ist, wie viel fehlt und wie viele Annahmen noch ohne Zustimmung sind.

## Prüfen in solarsteinn

```sh
solarsteinn data/places --inbox data/checklist.txt --chunk heading:2
```

- `checklist.txt` nennt die Orte, bei denen sich das Prüfen lohnt, wichtige zuerst. Die Weiler fehlen, sie sind erst für 1846 belegt.

- Immer mit `--chunk heading:2` und aus dem Repo heraus, sonst passen die Kennungen nicht.
- Zu prüfen sind `Lage`, `Kirchhof` und jede `Nennung`: Steht das so in der Quelle? Den Link nennt die Datei in `sources`.
- `hold` heißt geprüft. `turn` und `sight` lassen den Abschnitt ungeprüft, die Notiz sagt warum.
- Danach `.solarsteinn/triage.jsonl` committen. `pnpm check:data` zeigt, wie viel geprüft ist.
- Jede Änderung am Text hebt das Urteil über diesen Abschnitt auf.

## Danach

1. `pnpm check:data` prüft die Dateien.
2. `pnpm --filter @urbarium/tiles render` rechnet und stickt neu.
