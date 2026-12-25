# ADR 0030: Personen und Adelsfamilien mit eigenen Dateien

Datum: 2026-12-25 · Status: Vorgeschlagen

## Kontext

Brendler (2015) und Lehnart (1988) nennen Dutzende Ritter, Amtleute und Bürger
aus dem Ausschnitt um 1300. Bisher kennt das Datenmodell sie nur als `holder`,
ein freies Textfeld an der Nennung eines Orts (ADR 0017). Das reicht nicht:

- Wer keinen Ort besaß, passt nicht hinein, etwa ein Vogt oder ein Kastellan.
- Eine Person an mehreren Orten stünde mehrfach da, ohne Verbindung.
- Ein Name belegt oft nur die Herkunft. Als Inhaber eingetragen, sähe das wie
  ein Wohnsitz aus.
- Adelsfamilien gibt es nur als Grundherren mit erfundenem Wappen, etwa
  `lords/von-schoeller.md`. Belege zur Familie selbst haben keinen Platz.

Die Personen stehen deshalb vorerst in `docs/ritter-um-1300.md`, ohne Prüfung
durch den Build.

## Entscheidung

- Jede Person bekommt eine Datei in `data/people`, jede Adelsfamilie eine in
  `data/families`. Beide haben Nennungen wie bei Handel und Straßen.
- **Aufgenommen wird nur, wer mit einem Ort in `data/places` verbunden ist.**
  Bei Personen reicht dafür auch die Familie.
- **Eine Familie braucht keine bekannte Person.** Für die von Düssel ist um 1300
  bisher kein Vorname gefunden, die Familie selbst ist belegt.
- **Stand und Amt stehen an der Nennung, nicht an der Person.** Sie gelten nur
  für das Jahr. Albert Sobbe von Heltorf war 1288 Knappe und 1303 Ritter.
- **Fehlt der Stand in der Quelle, bleibt das Feld leer.** Das Overlay macht
  daraus keinen Ritter.

### Familien

- **Gleicher Name heißt nicht gleiche Familie.** Es gab zwei Familien „von Deutz“
  mit verschiedenen Wappen (Brendler S. 268). Jede bekommt eine eigene Datei.
- **Ein Name konnte wechseln.** Johann Quad heißt auch von Blegge und von
  Schönrath (Brendler S. 374). Andere Namen stehen unter `aliases`.
- **Die Zugehörigkeit einer Person braucht Grund und Quelle.** `genannt` heißt, die
  Quelle macht die Verwandtschaft klar. `erschlossen` heißt, Forschung schließt
  darauf. Der Name allein reicht nicht.
- **Nebenlinien** nennen unter `branchOf` die Familie, von der sie abstammen.
- **Das echte Wappen steht als Beschreibung in `arms`**, mit Quelle. Die von Eller
  führten einen Herzschild mit Windmühlenflügeln (Brendler S. 274). Die Schilde der
  Grundherren bleiben vorerst erfunden (ADR 0017).
- **Familie und Grundherr bleiben getrennt.** `lords` sagt, wem ein Ort gehörte und
  wie die Karte das zeigt. Ein Grundherr der Art `adel` verweist mit `family` auf
  seine Familie. Nicht jede Familie wird dadurch Grundherr.

### Was Person oder Familie mit dem Ort verbindet

| `relation` | Bedeutung | Beispiel |
| --- | --- | --- |
| `sitz` | Die Quelle sagt, dass Person oder Familie dort saß oder den Ort hatte | Heinrich von der Horst, Haus Horst |
| `amt` | Die Person übte dort ein Amt aus, nur bei Personen | Engelbert Ruselpaffe, Kastellan der Burg an der Wupper |
| `herkunft` | Nur der Name verweist auf den Ort | Gottschalk von Kalkum |

Im Zweifel gilt `herkunft`.

### Wenn zwei Namen dieselbe Person meinen sollen

Setzt erst die Forschung zwei Namen gleich, steht die Nennung unter
`statements: identity: indirect`. Sie zählt dann halb, wie andere indirekte
Belege (ADR 0019). `namedAs` hält fest, wie die Quelle die Person nennt.

### Im Datenmodell

Eine Person, `people/albert-sobbe-von-heltorf.md`:

```md
---
name: Albert Sobbe von Heltorf
aliases: [Zobbo]
statements:
  family:
    id: von-heltorf
    ground: genannt
    sources: [brendler-2015]
  identity:
    indirect: ['1303']
precision:
  '1288': { resolution: ort }
  '1303': { resolution: gebiet }
---

# Albert Sobbe von Heltorf

## Nennung 1288

- source: brendler-2015
- page: S. 305, Anm. 1844
- place: heltorf
- relation: herkunft
- rank: knappe

Er ist Zeuge, als Düsseldorf zur Stadt erhoben wird.

## Nennung 1303

- source: brendler-2015
- page: S. 304, Anm. 1835
- namedAs: Zobbo
- rank: ritter
- office: Amtsträger des Grafen von Berg in Angermund

Er bezeugt einen Schiedsspruch für das Kloster Saarn.
```

Eine Familie, `families/von-eller.md`:

```md
---
name: Herren von Eller
arms:
  text: Herzschild mit Windmühlenflügeln
  sources: [brendler-2015]
precision:
  '1309': { resolution: anlage }
---

# Herren von Eller

## Nennung 1309

- source: brendler-2015
- page: S. 274
- place: eller
- relation: sitz

Ein Vertrag über eine Erbteilung nennt Haus Eller und bezeichnet es als Burg.
```

- `rank`, freiwillig: ritter, knappe, edelherr oder buerger
- `office`, freiwillig: das Amt als Text
- `place` und `relation` gehören zusammen, eines allein bricht den Build ab.

### Verhältnis zu Orten

- Eine Nennung am Ort nennt statt `holder` künftig wahlweise `person` oder
  `family` mit der Kennung der Datei. Nur eines davon ist erlaubt. Bestehende `holder`
  bleiben gültig und müssen nicht umgestellt werden.
- **Weder Person noch Familie macht einen Ort wahrscheinlicher.** Soll ein Name als Hinweis
  auf den Ort zählen, braucht der Ort selbst eine Nennung unter `indirect`.

### Anzeige

- Das Overlay des Orts bekommt einen Abschnitt „Personen und Familien“. Personen
  stehen unter ihrer Familie, mit Jahr, Stand, Amt und Quelle. Bei `herkunft` steht dabei: „Nur der Name verweist auf den Ort.“
- Gezeigt wird, wer im Fenster des Zeitschnitts genannt ist, für 1300 also von
  1250 bis 1350 (ADR 0023).
- Auf der Karte selbst erscheinen beide nicht. Reiter bleiben Zierde und sind
  nicht anklickbar (ADR 0008).

## Geprüfte Alternativen

- **Nur `holder` weiter nutzen:** kein neuer Code, aber die Probleme oben
  bleiben.
- **Familien als Grundherren in `lords` führen:** Das spart einen Ordner. Aber die
  meisten sind nur als Dienstleute belegt, nicht als Grundherren.
- **Personen als Abschnitte in der Datei der Familie:** weniger Dateien, aber wer
  keine bekannte Familie hat, bliebe übrig. Engelbert Ruselpaffe ist so ein Fall.
- **Eine Tabelle für alle Personen:** schnell gefüllt, aber solarsteinn kann
  einzelne Nennungen darin nicht prüfen (ADR 0010).

## Konsequenzen

- Nötig sind zwei Schemas und Parser nach dem Vorbild von `trade.ts`, eine
  Prüfung der Verweise und ein Abschnitt im Overlay.
- `resolution` ist bisher Pflicht, passt aber nur auf Nennungen mit Ort. Bis auf
  Weiteres steht sonst `gebiet`.
- Rund 30 Personen sind vorbereitet. Jede Nennung kommt ungeprüft in die Daten
  und braucht ein Urteil in solarsteinn.
- Danach entfällt `docs/ritter-um-1300.md`, damit nichts doppelt gepflegt wird.
  Die Zahlen zu Heer und Ausrüstung ziehen vorher um.
- **Lehnarts Katalog wird nicht als Ganzes übernommen**, nur Einzelne mit Bezug
  zum Ausschnitt. Fakten sind frei (ADR 0011), eine ganze Sammlung kann aber als
  Datenbank geschützt sein.

## Offen

- **Verwandtschaft:** Vater, Bruder und Ehe stehen vorerst nur im Text. Einen
  Stammbaum zeigt die Karte nicht.
- **Echte Wappen:** Ob sie die erfundenen Schilde ersetzen, wo sie belegt sind. Das
  würde ADR 0017 ändern.
- **Grafen und Edelherren:** Ob die Grafen von Berg auch eine Familie werden oder
  nur Grundherr bleiben.
- **Ereignisse:** Wer bei Worringen kämpfte, steht im Text. Ob die Schlacht ein
  eigener Eintrag wird, ist nicht entschieden.
- **Bürger von Köln:** Ob sie an der Stadt hängen oder an einem Haus, hängt an
  ADR 0024.
- **Liste:** Ob Personen auch in der Liste neben der Karte stehen, damit man nach
  Namen suchen kann.
