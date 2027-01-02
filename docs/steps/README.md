# Eine Karte in festen Schritten

Jede Ausbaustufe entsteht auf demselben Weg. Diese Anleitungen sind für den
Agenten, der einen Schritt ausführt, und für mich in einem Jahr. Warum ich
etwas so mache, steht in `data/methods` und in den ADRs. Die Entscheidung für
dieses Vorgehen steht in [ADR 0038](../adrs/0038-karte-in-schritten.md).

## Die Schritte

| Nr. | Schritt | Art | Gebiet | Braucht |
| --- | --- | --- | --- | --- |
| 00 | [Rohdaten](00-rohdaten.md) | Rechnen | ganz | – |
| 01 | [Gelände](01-gelaende.md) | Rechnen | ganz | 00 |
| 02 | [Böden](02-boeden.md) | Rechnen | ganz | 00 |
| 03 | [Flüsse](03-fluesse.md) | Lesen | ganz | 01 |
| 04 | [Bäche](04-baeche.md) | Rechnen | je Blatt | 01, 02, 03 |
| 05 | [Waldhinweise](05-waldhinweise.md) | Lesen | je Blatt | 02 |
| 06 | [Fernstraßen](06-fernstrassen.md) | Lesen | ganz | 01, 03 |
| 07 | [Burgen](07-burgen.md) | Lesen | ganz | 01, 03 |
| 08 | [Städte](08-staedte.md) | Lesen | ganz | 03, 06 |
| 09 | [Kirchen und Klöster](09-kirchen-und-kloester.md) | Lesen | ganz | 08 |
| 10 | [Dörfer und Weiler](10-doerfer.md) | Lesen | je Blatt | 08, 09 |
| 11 | [Höfe](11-hoefe.md) | beides | je Blatt | 04, 10 |
| 12 | [Bergwerke und Hütten](12-bergwerke.md) | Lesen | ganz | 01 |
| 13 | [Mühlen](13-muehlen.md) | Lesen | je Blatt | 04, 09, 10 |
| 14 | [Zollstellen](14-zollstellen.md) | Lesen | ganz | 03, 06, 08 |
| 15 | [Grundherren und Gerichte](15-grundherren-und-gerichte.md) | Lesen | ganz | 07, 08, 09, 10, 11, 13, 14 |
| 16 | [Ergänzen](16-ergaenzen.md) | Rechnen | je Blatt | 10, 11, 12, 13, 14, 15 |
| 17 | [Kleine Wege](17-kleine-wege.md) | Rechnen | je Blatt | 06, 10, 11, 13, 16 |
| 18 | [Landnutzung](18-landnutzung.md) | Rechnen | je Blatt | 01, 02, 04, 05, 10, 11, 12, 16 |
| 19 | [Szene](19-szene.md) | Rechnen | je Blatt | 01 bis 18 |
| 20 | [Wirtschaft prüfen](20-pruefung.md) | Rechnen | je Blatt | 15, 18, 19 |
| 21 | [Bewohner](21-bewohner.md) | Rechnen | je Blatt | 19, 20 |

- **Rechnen** heißt: Gleiche Eingaben ergeben gleiche Dateien.
- **Lesen** heißt: Welche Quellen in welcher Reihenfolge durchgesehen werden,
  steht fest. Das Ergebnis darf abweichen.
- **Je Blatt** meint ein Quadrat von 10 × 10 km. Die Ecken liegen auf vollen
  10 km in EPSG:25832, zum Beispiel Ost 360 000, Nord 5 680 000.

## Regeln für jeden Schritt

1. **Nur bauen, was vorher fertig ist.** „Braucht“ nennt die Schritte, deren
   Ergebnis vorliegen muss.
2. **Belegtes vor Ergänztem.** Bis Schritt 15 ist alles belegt, erschlossen
   oder aus Messdaten berechnet. Lücken schließt erst Schritt 16,
   Menschen erfindet erst Schritt 21.
3. **Korrekturen liegen getrennt.** Berechnetes entsteht bei jedem Lauf neu.
   Eine Korrektur von Hand steht mit Begründung in einer eigenen Datei in
   `data/fixes` und wird danach angewendet.
4. **Die Quellenliste ist die Grenze.** Eine neue Quelle bekommt eine neue
   Fassung der Liste und löst einen neuen Lauf aus.
5. **Nichts selbst als geprüft markieren** (ADR 0010).
6. **Anhalten statt raten.** Fehlt eine Eingabe, ist eine Regel verletzt oder
   widersprechen sich belegte Quellen, endet der Lauf mit einer Frage an mich.

## Stichprobe

- Ich prüfe je Blatt und Schritt **60** zufällig gezogene Einträge in
  solarsteinn. Hat das Blatt weniger, prüfe ich alle.
- Schritte für das ganze Gebiet werden einmal je Ausbaustufe gezogen.
- Gezogen wird mit einem festen Startwert aus Schritt und Blatt. So ist die
  Stichprobe wiederholbar, und niemand kann sie sich aussuchen.
- **Bestanden** sind höchstens 3 Fehler von 60. Sonst geht das Blatt zurück,
  und die Ursache wird behoben, nicht nur die gefundenen Fehler.
- **Weniger prüfen:** Nach zwei bestandenen Blättern hintereinander sinkt die
  Zahl für diesen Schritt auf 40, dann auf 30, dann auf 20. Fällt ein Blatt
  durch, gilt wieder 60.

Zur Einordnung: Sind 60 geprüfte Einträge ohne Fehler, liegt die wahre
Fehlerquote mit 95 % Sicherheit unter 5 %. Bei 20 sind es unter 14 %.

Die Grenze von 3 Fehlern und die Stufen 40, 30 und 20 sind Vorschläge. Beim
Bau des Skripts kamen drei Auslegungen dazu, auch sie sind Vorschläge:

- **Kleinere Stichproben:** Es gilt derselbe Anteil, abgerundet. Bei 40 sind
  2 Fehler erlaubt, bei 30 und 20 je einer, unter 20 keiner.
- **Jede Stufe** braucht zwei weitere bestandene Blätter hintereinander.
- **Ein neuer Lauf auf demselben Blatt** zieht neu. Sonst würde nur geprüft, was
  beim ersten Mal schon berichtigt wurde. Er ist erst möglich, wenn das Ergebnis
  des letzten eingetragen ist.

### Ziehen

```sh
pnpm --filter @urbarium/data sample 04 360-5680   # je Blatt
pnpm --filter @urbarium/data sample 07            # ganzes Gebiet
```

Das Skript legt in `docs/steps/runs` das Protokoll und die Liste für
solarsteinn an und nennt den Befehl zum Prüfen. Als geprüft markiert es nichts.
Ein Eintrag ist ein Ort, eine Hofstelle, eine Straße, ein Befund, ein Bach, ein
Weg oder eine Waldfläche. GeoJSON kann solarsteinn nicht lesen. Was dort liegt,
steht als Karten in einer eigenen Datei `…-stichprobe.md`. Eine Linie gehört zu dem Blatt,
in dem ihre Mitte liegt.

## Referenzgebiete

| Gebiet | Blatt | Wofür |
| --- | --- | --- |
| Düssel, Schöller und Gruiten | Ausschnitt `COVERAGE` | Hügelland, vieles schon von Hand gezeichnet |
| Kaiserswerth | 340-5680 | Rheinebene: flach, nasse Böden, alte Rheinarme |

Die Verfahren sind zum Teil an Düssel entstanden, dort zu messen schmeichelt
ihnen. Deshalb kommt Kaiserswerth dazu, sobald das Blatt von Hand geprüft ist.
Ab dann muss ein Verfahren die Quote in beiden Gebieten einzeln erreichen. Das
Ergebnis von Kaiserswerth dient nur zum Messen, nicht zum Anpassen.

## Protokoll

Jeder Lauf bekommt eine Datei in `docs/steps/runs`, zum Beispiel
`04-baeche-360-5680.md`. Das Skript für die Stichprobe legt sie an:

```md
# Schritt 04, Blatt 360-5680

- Lauf: Nummer unter allen Läufen des Schritts
- Gebiet: 360-5680 oder gesamt
- Datum:
- Commit:
- Rohdaten: Datum des Abrufs
- Quellenliste: Fassung
- Eingetragen, geändert, verworfen:
- Treffer in Düssel und in Kaiserswerth:
- Stichprobe: Startwert, gezogen
- Geprüft: Anzahl
- Fehler: Anzahl
- Gesucht und nicht gefunden:
- Offene Fragen:
```

„Gesucht und nicht gefunden“ ist Pflicht. Ohne diese Zeile sucht der nächste
Lauf dasselbe noch einmal.

## Was für alle Schritte noch fehlt

- Stichprobe für die Schritte 16, 18 und 19. Sie haben noch keine Einträge
- Korrekturen für andere Schritte als die Bäche. Das Format in `data/fixes` gilt
  für alle, angewendet wird es bisher nur in Schritt 04
- Weitere Blätter in `packages/grid/src/finished.json`, dazu fehlen feine Höhen
  (#85). Fein gerechnet wird bisher nur `COVERAGE`
- Übergang von Wald und Äckern an der Grenze zweier Blätter
- Kopie der Rohdaten in R2 (#83)
