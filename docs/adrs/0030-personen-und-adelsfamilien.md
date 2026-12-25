# ADR 0030: Personen und Adelsfamilien mit eigenen Dateien

Datum: 2026-12-25 · Status: Akzeptiert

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

- Zwei Nachbarn wirken fremd, auch wenn der eine der Schwiegersohn des anderen
  ist. Verwandtschaft erklärt aber Besitz, Ämter und Parteinahme.

## Entscheidung

- Jede Person bekommt eine Datei in `data/people`, jede Adelsfamilie eine in
  `data/families`. Beide haben Nennungen wie bei Handel und Straßen.
- **Aufgenommen wird nur, wer mit einem Ort in `data/places` verbunden ist.**
  Bei Personen reicht dafür auch die Familie oder ein Verwandter.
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
- **Eine Familie kann auch Grundherr sein.** Die Grafen von Berg sind beides:
  `lords` sagt, wem ein Ort gehörte, `families`, wer dazugehörte. Der Grundherr
  verweist mit `family` auf die Familie. Nicht jede Familie wird dadurch Grundherr.

### Wappen

- **Das echte Wappen gilt, wann immer es eine Quelle hat.** Es steht unter `arms`
  bei der Familie oder, etwa beim Erzbischof, beim Grundherrn. Das ändert ADR 0017.
- `text` beschreibt es und ist Pflicht. `charge` und `colours` sagen, wie die Karte
  es stickt. Kennt man nur das Siegel, fehlen die Farben und der Schild bleibt in
  Tinte auf Leinen.
- **Ohne Beleg bleibt der erfundene Schild**, und das Overlay sagt das dazu.
- Die Karte stickt vereinfacht, also ohne blaue Krallen. Der Text nennt sie.

### Verwandtschaft

- **Sie steht in einem eigenen Abschnitt „Verwandt mit …“ und nur bei einer der beiden
  Personen.** Die Gegenseite ergänzt der Build, damit sich nichts widerspricht.
- `relation` sagt, wer der andere ist: elternteil, geschwister, ehe,
  schwiegerelternteil oder onkel-tante. `sex` macht daraus Schwiegersohn oder
  Schwiegertochter.
- **Was sicher folgt, leitet der Build ab:** Geschwister, Großeltern,
  Schwiegereltern, Schwager, Onkel und Neffen. So wird aus „Katharina ist Ludwigs
  Tochter und Gottschalks Frau“ Gottschalk, Ludwigs Schwiegersohn.
- **Abgeleitetes ist gekennzeichnet:** „Steht so in keiner Quelle, folgt aber über
  Katharina von Eller.“ Es ist so wahrscheinlich wie sein schwächstes Glied.
- Sagt eine Quelle dasselbe direkt, gilt die Quelle.
- Halbgeschwister kennt das Modell nicht. Wer einen Elternteil teilt, gilt als
  Geschwister.

### Was Person oder Familie mit dem Ort verbindet

| `relation` | Bedeutung | Beispiel |
| --- | --- | --- |
| `sitz` | Die Quelle sagt, dass Person oder Familie dort saß oder den Ort hatte | Heinrich von der Horst, Haus Horst |
| `besitz` | Dort lag Besitz, ein Wohnsitz ist nicht belegt | Herren von dem Bottlenberg, Burg an der Wupper |
| `amt` | Die Person übte dort ein Amt aus, nur bei Personen | Engelbert Ruselpaffe, Kastellan der Burg an der Wupper |
| `herkunft` | Nur der Name verweist auf den Ort | Gottschalk von Kalkum |

Im Zweifel gilt `herkunft`.

Verweise führen zu einem Ort je Person. Es gilt der erste, den es gibt: eigener Sitz,
eigener Besitz, Amt, Stammsitz der Familie, Besitz der Familie, Herkunft. Das Overlay
sagt immer dazu, was davon es ist.

### Wenn zwei Namen dieselbe Person meinen sollen

Setzt erst die Forschung zwei Namen gleich, steht die Nennung unter
`statements: identity: indirect`. Sie zählt dann halb, wie andere indirekte
Belege (ADR 0019). `namedAs` hält fest, wie die Quelle die Person nennt.

### Im Datenmodell

Eine Person, `people/albert-sobbe-von-heltorf.md`:

```md
---
name: Albert Sobbe von Heltorf
sex: mann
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

Eine Verwandtschaft, in `people/gottschalk-von-dem-bottlenberg.md`:

```md
## Verwandt mit Katharina von Eller

- person: katharina-von-eller
- relation: ehe
- ground: genannt
- source: brendler-2015
- page: S. 258 und S. 275

Katharina ist Gottschalks Frau.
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

- `rank`, freiwillig: ritter, knappe, edelherr, graf oder buerger
- `office`, freiwillig: das Amt als Text
- `place` und `relation` gehören zusammen, eines allein bricht den Build ab.

### Verhältnis zu Orten

- `holder` bleibt vorerst freier Text. Ob er auf Person oder Familie verweist, ist offen.
- **Weder Person noch Familie macht einen Ort wahrscheinlicher.** Soll ein Name als Hinweis
  auf den Ort zählen, braucht der Ort selbst eine Nennung unter `indirect`.

### Suche, Overlays und Verweise

- **Die Liste bekommt ein Suchfeld** für Orte, Personen, Familien, Gewässer und
  Straßen. Es kennt auch andere Schreibweisen: „duessel“ findet Düssel, „zobbo“ findet
  Albert Sobbe.
- **Person und Familie haben eigene Overlays** in derselben Hülle wie Orte. Nach dem
  Schließen geht der Fokus zurück an den Ausgangspunkt (ADR 0013).
- **Verwandte sind verlinkt, ihr Ort auch**, dazu die Entfernung: „Schwiegersohn von
  Ludwig von Eller. Stammsitz: Eller, 22 km entfernt“.
- **Liegt der Ort außerhalb des gezeigten Ausschnitts**, steht er als Text da, mit
  „noch nicht auf der Karte“. Ein Verweis ins Leere wäre schlimmer.
- Das Overlay des Orts nennt Familien und Personen mit ihrer Verwandtschaft. Bei
  `herkunft` steht dabei: „Nur der Name verweist auf den Ort.“
- Gezeigt wird, wer im Fenster des Zeitschnitts genannt ist, für 1300 also von
  1250 bis 1350 (ADR 0023).
- Auf der Karte selbst erscheinen Personen nicht. Reiter bleiben Zierde und sind
  nicht anklickbar (ADR 0008).

## Geprüfte Alternativen

- **Nur `holder` weiter nutzen:** kein neuer Code, aber die Probleme oben
  bleiben.
- **Verwandtschaft bei beiden Personen eintragen:** leichter zu lesen, aber doppelt
  gepflegt und schnell widersprüchlich.
- **Einen Stammbaum als eigene Datei:** passt zu einer Familie, aber Ehen verbinden
  gerade zwei.
- **Familien als Grundherren in `lords` führen:** Das spart einen Ordner. Aber die
  meisten sind nur als Dienstleute belegt, nicht als Grundherren.
- **Personen als Abschnitte in der Datei der Familie:** weniger Dateien, aber wer
  keine bekannte Familie hat, bliebe übrig. Engelbert Ruselpaffe ist so ein Fall.
- **Eine Tabelle für alle Personen:** schnell gefüllt, aber solarsteinn kann
  einzelne Nennungen darin nicht prüfen (ADR 0010).

## Konsequenzen

- Der Build bricht ab, wenn ein Verweis ins Leere geht, jemand mit sich selbst
  verwandt ist oder eine Verwandtschaft doppelt eingetragen ist.
- `resolution` ist bisher Pflicht, passt aber nur auf Nennungen mit Ort. Bis auf
  Weiteres steht sonst `gebiet`.
- 32 Personen und 14 Familien sind eingetragen, alle ungeprüft. Auch jeder
  Abschnitt zur Verwandtschaft braucht ein Urteil in solarsteinn.
- `docs/ritter-um-1300.md` nennt nur noch, wer keine Datei hat, meist weil der Ort
  fehlt.
- Die meisten Sitze liegen außerhalb des gezeigten Ausschnitts. Ihre Verweise
  funktionieren von selbst, sobald die Karte bis dorthin reicht.
- **Lehnarts Katalog wird nicht als Ganzes übernommen**, nur Einzelne mit Bezug
  zum Ausschnitt. Fakten sind frei (ADR 0011), eine ganze Sammlung kann aber als
  Datenbank geschützt sein.

## Offen

- **Verwandtschaft auf der Karte:** Ob ein Faden verwandte Sitze verbindet.
- **Links von außen:** Ein Overlay hat noch keine eigene Adresse, die man teilen kann.
- **Fehlende Orte:** Elberfeld, Stammheim, Winkelhausen und Angermund.
- **Fehlende Wappen:** Für die von Schöller ist noch keines gefunden.
- **Ereignisse:** Wer bei Worringen kämpfte, steht im Text. Ob die Schlacht ein
  eigener Eintrag wird, ist nicht entschieden.
- **Bürger von Köln:** Ob sie an der Stadt hängen oder an einem Haus, hängt an
  ADR 0024.
