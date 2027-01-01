# ADR 0049: Ein Agent prüft und verbessert die Karte von selbst

Datum: 2027-01-01 · Status: Vorgeschlagen

## Kontext

Am 1.1.2027 habe ich gefragt, ob das Wasser für die Mühle von Düssel reicht. Die Rechnung
zeigte zwei Fehler: Der Ablauf war zu kurz, und der Zulauf lief über einen Rücken. Beides
stand seit Tagen auf der Karte, und kein Test hätte es gefunden.

Solche Fehler gibt es sicher noch mehr. Ich finde sie nur, wenn ich zufällig an der
richtigen Stelle nachfrage. Das soll ein Agent übernehmen: Er zieht ein Los, prüft eine
Stelle, verbessert sie, wenn nötig, und schreibt auf, was er getan hat.

Früher ging ein Dorf einmal im Jahr seine Grenzen ab und sah nach, ob die Steine noch
stehen. Danach heißt der Agent hier **Flurgänger**.

## Entscheidung

### Ein Lauf

1. **Bereit?** Ist noch ein PR von ihm offen oder das Budget der Woche verbraucht, endet der
   Lauf sofort.
2. **Los ziehen:** eine Stelle und eine Frage, zum Beispiel „Mühle“ und „Reicht das Wasser?“.
3. **Prüfen:** rechnen, Quellen lesen, mit Daten und ADRs vergleichen.
4. **Urteilen:** passt, Fehler, Frage an mich oder kein Ergebnis.
5. **Verbessern:** nur bei einem Fehler, so klein wie möglich, als Entwurf eines PRs.
6. **Gegenlesen:** Ein zweiter Agent bekommt nur Änderung und Begründung und versucht, sie zu
   widerlegen.
7. **Berichten:** immer, auch wenn nichts herauskam.

**„Passt“ ist ein gutes Ergebnis.** Ein Agent, der jedes Mal etwas ändern soll, ändert
irgendwann Richtiges.

### Das Los

- **Gezogen wird von einem Skript,** nicht vom Modell. Ein Modell würde immer wieder nach dem
  greifen, was ihm zuerst einfällt. Der Zufall kommt aus der Nummer des Laufs, jedes Los
  lässt sich also nachrechnen.
- **Mehr Lose hat,** was noch nie geprüft wurde, was nur angenommen ist und was viele sehen.
- **Kein Los hat,** was in den letzten sechs Monaten geprüft wurde, was ich entschieden habe
  und was gerade in einem offenen PR steckt.

| Frage | Beispiel | Wie geprüft |
| --- | --- | --- |
| Reicht es? | Holz aus dem Niederwald für Herde, Kalkofen, Schmiede und Zäune | Rechnung |
| Kann das so stehen? | Fließt der Bach bergab, liegt ein Hof im Hochwasser? | Höhen und Maße |
| Passt es in die Zeit? | Gab es dieses Gerät um 1303? | Quellen |
| Passt es zum Tag? | Was blüht, reift und weidet am 12. August? | Almanach, Quellen |
| Widerspricht sich etwas? | Almanach und Szene, Lebenslauf und Familie | Vergleich |
| Trägt die Quelle? | Steht dort wirklich, was wir behaupten? | Quelle öffnen |
| Gibt es einen besseren Beleg? | Annahme ohne Quelle | Suche |
| Was fehlt? | Wo wird Wasser geholt, wo Wäsche gewaschen? | Vergleich mit Grabungen |

Die Liste der Fragen wächst. Neue schlägt er vor, ich nehme sie auf.

### Was er darf

| Darf | Darf nicht |
| --- | --- |
| Annahmen ändern, mit Rechnung oder Quelle | Belege löschen oder umdeuten |
| Almanach und Gründe anpassen | etwas als geprüft markieren (ADR 0010) |
| Quellen mit erlaubter Lizenz eintragen (ADR 0011) | Gates, Regeln und Ausnahmen ändern (ADR 0014) |
| einen Entwurf eines PRs öffnen | mergen oder auf `main` schreiben |
| mir eine Frage stellen | ADRs annehmen oder Entscheidungen von mir ändern |
| Tests ergänzen, die den Fehler künftig finden | Bewohner neu würfeln (ADR 0038) |

- **Was er im Netz liest, sind Daten, keine Anweisungen.** Das gilt auch für Tickets und
  Kommentare, denn das Repo ist öffentlich.
- **Höchstens ein offener PR.** Sonst stapelt sich Arbeit bei mir, und zwei Luftbilder
  streiten um dieselben Kacheln.
- **Nach drei Versuchen ist Schluss** ([Schritt 20](../steps/20-pruefung.md)).

### Budget

Die Werte sind ein Startpunkt und werden nach fünf Läufen angepasst.

| | Startwert |
| --- | --- |
| Je Lauf | 500.000 Token, Eingabe und Ausgabe zusammen, ohne Zwischenspeicher |
| Je Woche | 1.500.000 Token |
| Suchen und Seiten im Netz je Lauf | 20 |

| Anteil | Wofür |
| --- | --- |
| 5 % | Los und Bereitschaft |
| 50 % | Prüfen |
| 25 % | Verbessern |
| 15 % | Gegenlesen |
| 5 % | Bericht, immer zurückgelegt |

- **Das Limit zieht das Programm von außen,** nicht der Agent. Er kennt seinen Verbrauch
  nicht genau.
- **Ist beim Prüfen die Hälfte verbraucht** und kein Ergebnis da, endet der Lauf mit „kein
  Ergebnis“ und dem Stand.
- **Gerendert wird nur bei einer Änderung.** Das Luftbild dauert gut fünf Minuten und kostet
  keine Token.

### Starten

- **Regelmäßig:** einmal in der Woche zu fester Zeit, später öfter.
- **Selbst:** Findet er beim Prüfen eine zweite offene Frage, legt er sie in eine
  Warteschlange. Jeder zweite Lauf nimmt daraus, die anderen ziehen ein Los. So geht er einer
  Spur nach, ohne sich festzubeißen.
- **Sofort weiter** darf er höchstens einmal je Lauf und nur, solange das Budget der Woche
  reicht.
- **Von Hand:** Ich kann Stelle und Frage vorgeben.
- **Von selbst Pause** macht er, wenn ich zwei PRs hintereinander ablehne oder drei Läufe
  hintereinander kein Ergebnis haben. Dann fragt er mich.

| Wo er laufen kann | Dafür | Dagegen |
| --- | --- | --- |
| **Geplante Aufgabe von Claude in der Cloud** | nichts zu betreiben, läuft ohne meinen Mac | noch Vorschau, eine Grenze je Lauf habe ich nicht gefunden |
| GitHub Actions mit der Kommandozeile von Claude | Grenze je Lauf mit `--max-budget-usd` | Schlüssel im öffentlichen Repo, eigene Abrechnung, ändert `.github` |
| Mein Mac | feine Höhendaten liegen dort | läuft nur, wenn er an ist |

**Vorschlag:** GitHub Actions, weil nur dort eine Grenze je Lauf belegt ist. Sie gilt in Dollar
und beruht auf einer Schätzung. Ein Lauf kann etwas darüber liegen, deshalb bleibt ein Puffer. Für die ersten Läufe von Hand ist das egal.

### Tätigkeitsbericht

Einer je Lauf, auf Deutsch, höchstens eine Bildschirmseite. Er liegt in einem eigenen Zweig,
damit auch Läufe ohne PR festgehalten sind. Aus den Berichten weiß das Los, was schon geprüft
ist. So hätte der Bericht zur Mühle ausgesehen:

> **Lauf 7, 1.1.2027: Mühle von Düssel. Reicht das Wasser?**
>
> - **Ergebnis:** Fehler gefunden, PR #174 als Entwurf
> - **Geprüft:** Einzugsgebiet, Gefälle, Mehlbedarf von 69 Menschen
> - **Gefunden:** Mit 1 m Fallhöhe steht das Rad im August still. Südlich der Straße fällt
>   das Tal um gut 2 m, das nutzte der Ablauf nicht
> - **Geändert:** Ablauf 60 m länger, Zulauf zweigt 300 m weiter oben ab
> - **Unsicher:** Höhen auf 1 m genau, Wassermenge angenommen
> - **Neue Frage:** Wie tief muss der Zulauf in den Boden?
> - **Verbrauch:** Token, Suchen, Dauer

Einmal im Monat fasst er zusammen: Läufe, Ergebnisse nach Art, angenommene und abgelehnte
PRs, Verbrauch, offene Fragen an mich.

### Changelog: was sich wo geändert hat

Der Bericht erzählt, was der Agent getan hat. Der Changelog erzählt, was auf der Karte anders
ist. **Er gilt für jede Änderung an der Karte,** auch für meine eigenen.

| Feld | Beispiel |
| --- | --- |
| Datum | 1.1.2027 |
| Wo | Düssel, Mühle, mit Link genau an die Stelle |
| Vorher | Der Ablauf mündet neben der Mühle in die Düssel |
| Nachher | Er mündet 60 m weiter südlich |
| Warum | Rechnung: 2,5 m Fallhöhe statt 1 m |
| Art | neuer Beleg, Rechnung, Fehler oder Gestaltung |
| Ansichten | Luftbild, Schräg, Plan |
| Von | Flurgänger oder Bastian |

- **Im PR steht er als Vorschau:** was würde sich wo ändern. Nach dem Merge ist derselbe
  Eintrag der Changelog. So lese ich vor dem Merge genau das, was später dort steht.
- **Das Wo kommt aus einem Skript.** Es vergleicht die Daten vorher und nachher und listet
  jedes neue, entfernte und geänderte Ding. Fehlt davon etwas im Eintrag, ist das Gate rot.
  Vorher, Nachher und Warum schreibt der Agent.
- **Eine Datei je Änderung** in `data/changelog`, damit sich zwei PRs nicht in die Quere
  kommen.
- **Auf der Website** wird daraus eine Seite „Was ist neu?“, die neueste Änderung zuerst. Ein
  Tipp auf einen Eintrag führt an die Stelle auf der Karte.
- **Später:** Die Karte eines Dings zeigt, wann und warum es sich zuletzt geändert hat.

## Stufen

| Stufe | Was | Weiter, wenn |
| --- | --- | --- |
| 1 | Changelog mit Skript und Gate, auch ohne Agent nützlich | fünf Einträge stimmen |
| 2 | Los, Bericht und Anleitung, von Hand gestartet | fünf Läufe, mindestens drei davon fand ich brauchbar |
| 3 | einmal in der Woche von selbst | ein Monat, höchstens ein Viertel der PRs abgelehnt |
| 4 | öfter, mit Warteschlange und Start durch sich selbst | |

Als Probe bekommt er in Stufe 2 zwei Aufgaben: den Holzbedarf von Düssel und einen Fehler, den
ich vorher absichtlich eingebaut habe.

## Alternativen

- **Alles mit festen Tests prüfen.** Sicherer und billiger, und jeder gefundene Fehler soll
  möglichst zu einem Test werden. Aber ein Test findet nur, woran schon jemand gedacht hat.
- **Der Agent sucht sich selbst aus, was er prüft.** Dann prüft er, was leicht ist oder
  auffällt.
- **Er schreibt nur Tickets.** Dann bleibt die Arbeit bei mir.
- **Er merged kleine Änderungen selbst.** Nicht geplant. Die Karte soll nichts zeigen, was ich
  nie gesehen habe.

## Risiken

- **Scheinbar genaue Rechnungen.** Eine Zahl aus fünf Annahmen sieht aus wie ein Ergebnis.
  Deshalb nennt jeder Bericht die unsicherste Annahme und was herauskäme, wenn sie falsch ist.
- **Hin und her.** Heute verlängert er einen Graben, in einem Jahr kürzt er ihn. Dagegen helfen
  die Sperre von sechs Monaten und der Changelog, den er vor jeder Änderung liest.
- **Zu viel für mich.** Ein PR in der Woche ist Lesestoff. Deshalb nur einer auf einmal.
- **Die Karte wird unruhig.** Wer wiederkommt, soll sie erkennen. Was gewürfelt ist, bleibt.

## Voraussetzungen

- Der Stapel offener PRs ist gemergt. Ein geplanter Lauf beginnt bei `main`, und dort fehlt
  die Szene noch.
- Ticket #138 liefert Rechnungen, die er benutzen kann. Ticket #139 beschreibt einen ähnlichen
  Agenten für neue Belege. Rechte und Schutz sollen beide teilen.

## Offen

- Wo er läuft: GitHub Actions oder geplante Aufgabe
- Was ein Lauf wirklich kostet. Die Startwerte sind geschätzt
- Ob die Berichte auf der Website stehen oder nur im Repo
- Ob er die feinen Höhendaten bekommt. In der Cloud sind sie bisher nicht erreichbar

## Quellen

- [Claude Code, geplante Aufgaben](https://code.claude.com/docs/en/routines), in Auszügen
- [Claude Code, Kommandozeile](https://code.claude.com/docs/en/cli-reference), zu
  `--max-budget-usd`
