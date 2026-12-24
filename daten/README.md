# Daten

Alles hier ist von Hand lesbar und wird bei jedem Push geprüft. Eine neue Datei genügt, die Karte rechnet sich daraus neu.

| Ordner | Inhalt |
| --- | --- |
| `quellen` | Woher etwas stammt, mit Lizenz |
| `herren` | Grundherren mit Farbe und Zeichen (ADR 0017) |
| `orte`, `linien`, `flaechen`, `hoefe` | Was auf der Karte liegt oder das Modell braucht |
| `gelaende` | Wo die Karte vom heutigen Gelände abweicht und warum (ADR 0021) |
| `befunde` | Was eine Quelle über die Nutzung einer Stelle sagt (ADR 0016) |
| `regeln` | Wie viel Land eine Tätigkeit braucht (ADR 0016) |
| `zeitschnitte` | Welches Jahr eine Karte zeigt und was dafür gilt (ADR 0023) |
| `schaetzung` | Ergebnis des Modells, nicht von Hand ändern |

## Eine Nutzung eintragen

Datei `befunde/obstwiese-beispiel.md`:

```md
---
name: Obstwiese am Beispielhof
nutzung: obst
wirkung: ist
---

## Lage

- Ost: 364000
- Nord: 5680000
- Umkreis: 80
- Stufe: erschlossen
- Begründung: Warum die Stelle hier liegt.

## Nennung 1312

- Quelle: id-der-quelle
- Seite: 12

Was die Quelle sagt.
```

- `nutzung`: wald, acker, wiese, weide oder obst
- `wirkung`: ist oder ist-nicht
- Statt Koordinaten geht auch `- Ort: hof-duessel`.

## Eine Tätigkeit eintragen

Datei `befunde/pferde-beispiel.md`, der Rest wie oben:

```md
---
name: Pferdezucht am Beispielhof
taetigkeit: pferdezucht
---

## Lage

- Ort: hof-duessel
```

Die Fläche steht in `regeln/pferdezucht.md`. Für eine neue Tätigkeit kommt dort eine Datei dazu. Ohne `quellen` gelten die Zahlen als eigene Annahme.

## Art und Recht eines Orts

- `art` sagt, was es ist: dorf, weiler, hof, kirche, kloster, burg oder muehle. Was die Wörter bedeuten, steht in ADR 0018.
- `recht` sagt, was es durfte: stadt oder oberhof. Dazu gehört die Nennung, die es belegt.

```yaml
art: dorf
recht:
  - art: stadt
    nennung: '1276'
```

## Quellen und Wahrscheinlichkeit

Jede Angabe braucht eine Quelle und bekommt daraus eine Wahrscheinlichkeit (ADR 0019). Die Zahl rechnet der Build aus, eingetragen wird nur der Grund:

```yaml
aussagen:
  lage:
    grund: nachfolger
    quellen: [kuladig-haus-duessel]
  einwohner:
    grund: geschaetzt
    quellen: [uraufnahme-1846]
  existenz:
    indirekt: ['1298']
```

- `lage`, Pflicht: bau, nachfolger, ortskern, karte oder ungefaehr
- `einwohner`, wenn es den Abschnitt gibt: gezaehlt, abgeleitet, geschaetzt oder angenommen (dann `quellen: []`)
- `existenz` und `grundherr`, freiwillig: Nennungen, die es nur indirekt sagen
- Bei Linien steht `grund` neben `quellen`: ueberrest, tal oder verlauf

## Wie genau eine Nennung ist

Zu jeder Nennung gehört im Kopf der Datei ein Eintrag unter `genauigkeit` (ADR 0025):

```yaml
genauigkeit:
  '1182': { raum: anlage }
  um 1290: { von: 1276, bis: 1300, raum: ort }
```

- `raum`: Was nennt die Quelle? bau (rund 25 m), anlage (Hof, Burg oder Stift, 100 m), ort (500 m), kirchspiel (3 km) oder gebiet (10 km oder mehr)
- `von` und `bis` sind bei „um“ Pflicht, sonst verboten. Beide Jahre zählen mit.
- Übersetzung: „13. Jahrhundert“ ist 1201 bis 1300, „Anfang“ das erste Viertel, „Mitte“ die mittlere Hälfte, „Ende“ das letzte Viertel. Schreibt die Quelle selbst nur „um“, gelten zehn Jahre nach beiden Seiten.

## Was nur eine Zeit lang galt

Nennungen haben ihr Jahr schon im Titel. Alles andere bekommt mit `zeit` einen Zeitraum (ADR 0023), hier ein erfundenes Beispiel:

```yaml
art:
  - wert: hof
    zeit: { bis: um 1400, begruendung: Warum er hier endet. }
  - wert: burg
    zeit: { ab: um 1400, begruendung: Warum sie hier beginnt. }
```

- Möglich bei `art`, bei `lage` und `einwohner` unter `aussagen` und in `properties` von Linien und Gelände.
- `ab` zählt mit, `bis` nicht mehr. Eines von beiden reicht.
- Ohne `zeit` gilt die Angabe nur für die Karte von 1300.
- Endet ein Ort, bekommt seine letzte `art` ein `bis`.

## Grundherr und Einwohner

In der Datei des Orts unter `daten/orte`:

```md
## Einwohner

- Haushalte: 3 bis 5
- Begründung: Woher die Zahl stammt.

## Nennung um 1290

- Quelle: id-der-quelle
- Seite: 12
- Grundherr: st-gereon
- Inhaber: Familie von Düssel

Was die Quelle sagt.
```

- Wohnte dort niemand, etwa in einer Kirche, steht statt der Haushalte `- Zählt zu: duessel`.
- `Link` ist freiwillig und führt direkt zur Seite der Quelle. Beim Prüfen spart er das Suchen.
- `Personen je Haushalt` ist freiwillig, sonst gelten 5 bis 7.
- Für einen neuen Grundherrn kommt eine Datei in `herren` dazu.
- `um 1290` steht für einen Zeitraum, den die Quelle nur grob nennt.

## Prüfen in solarsteinn

```sh
solarsteinn daten/orte --inbox daten/pruefliste.txt --chunk heading:2
```

- `pruefliste.txt` nennt die Orte, bei denen sich das Prüfen lohnt, wichtige zuerst. Die Weiler fehlen, sie sind erst für 1846 belegt.

- Immer mit `--chunk heading:2` und aus dem Repo heraus, sonst passen die Kennungen nicht.
- Zu prüfen sind `Lage` und jede `Nennung`: Steht das so in der Quelle? Den Link nennt die Datei in `quellen`.
- `hold` heißt geprüft. `turn` und `sight` lassen den Abschnitt ungeprüft, die Notiz sagt warum.
- Danach `.solarsteinn/triage.jsonl` committen. `pnpm check:data` zeigt, wie viel geprüft ist.
- Jede Änderung am Text hebt das Urteil über diesen Abschnitt auf.

## Danach

1. `pnpm check:data` prüft die Dateien.
2. `pnpm --filter @urbarium/tiles render` rechnet und stickt neu.
