# ADR 0039: Jeder Bewohner hat einen Namen und ein Leben

Datum: 2026-12-28 · Status: Vorgeschlagen

## Kontext

Um 1300 lebten im großen Quadrat geschätzt mehrere hunderttausend Menschen. Beim
Namen kennen wir wohl nur wenige Prozent, meist Kölner, Adlige und Geistliche.
Bauern, Gesinde, Frauen und Kinder fehlen fast ganz. Von den 46 Personen in
`data/people` sind 4 Frauen.

Urbarium soll sich zur historischen Karte verhalten wie ein historischer Roman zu
einer Abhandlung. Deshalb soll jeder Bewohner einen Namen und eine Biografie
haben, auch wenn keine Quelle ihn nennt. Bisher erfindet das Projekt keine
Personen.

## Entscheidung

### Bewohner werden berechnet

- **Niemand schreibt Biografien einzeln.** Aus den Häusern und der geschätzten
  Einwohnerzahl entstehen Haushalte, daraus Menschen mit Alter, Ehe, Kindern,
  Todesfällen, Arbeit und Abgaben.
- **Einmal würfeln, dann festhalten** (ADR 0038). Name, Alter, Familie, Arbeit und
  Ereignisse stehen danach im Repo, getrennt von `data/people`. Hadwig heißt beim
  nächsten Besuch noch Hadwig, auch wenn sich die Regeln ändern.
- **Jeder Haushalt würfelt für sich**, mit Zufall aus seiner ID. Ein neuer Hof
  ändert die Bewohner der anderen Höfe nicht.
- **Haushalte sind verbunden**, etwa durch Heirat und Patenschaft. Kommt ein Hof
  dazu oder fällt einer weg, dürfen sich nur diese Verbindungen ändern.
- **Der Text entsteht aus diesen Daten**, erst beim Öffnen. Die Formulierung darf sich
  mit einer besseren Vorlage ändern, das Leben dahinter nicht.
- **Geprüft werden Regeln und eine Stichprobe**, nicht jede Biografie.
- **Namen** folgen den Häufigkeiten in Quellen der Gegend. Mehrere Heinriche in
  einem Dorf sind richtig. Der erste Vorrat kommt aus den Gerresheimer Listen
  (#122).

### Jede Angabe sagt, woher sie kommt

| Angabe | Beispiel | Art |
| --- | --- | --- |
| Steht in der Quelle | Adolf von dem Bongart ist 1304 Zeuge für Altenberg | belegt |
| Muss es gegeben haben | seine Mutter, Name unbekannt | erschlossen |
| Könnte so gewesen sein | sie hieß Hadwig | erfunden |

- **„Erfunden“ ist eine neue Art** neben den sechs aus ADR 0022. Für Nutzer bleibt
  es bei „Belegt“ und „Rekonstruiert“.
- **Die Kennzeichnung steht an der Angabe**, nicht nur an der Person: „Hadwig, Name
  erfunden“.
- **Wer ganz erfunden ist, ist überall sofort erkennbar:** im Overlay, in der
  Suche und bei geteilten Links. „Nur Belegtes zeigen“ blendet ihn aus.

### Belegte Personen dürfen ergänzt werden

- **Erlaubt:** Eltern, Ehepartner, Geschwister und Kinder, ungefähres Alter und
  Alltag, der zum Stand passt.
- **Nicht erlaubt:** Taten, Ämter, Besitz und Charakter. Das liest sich schnell wie
  Geschichte.
- **Nicht erlaubt:** Verwandtschaft zwischen zwei Belegten, die keine Quelle nennt.
- **Quellen gehen vor.** Starb jemand laut Quelle ohne Erben, bekommt er keine Kinder.
- **Ergänzungen liegen getrennt** von `data/people`. Findet sich der echte Name,
  ersetzt er den erfundenen, und die übrige Familie bleibt.

### Grenzen für Erfundene

- **Die Biografie endet im Jahr der Karte.** Von der Hungersnot ab 1315 weiß niemand.
  Belegte behalten auch ihre späteren Nennungen.
- **Niemand bekommt eine Verbindung aus Rufname und Ort, die eine Quelle nennt.**
  Sonst sieht er aus wie ein Belegter.
- **Erfundene belegen nichts.** Sie machen keinen Ort wahrscheinlicher und zählen
  bei keiner Schätzung mit.

## Alternativen

- **Nur belegte Personen zeigen.** Dann bliebe die Mehrheit unsichtbar, und die
  Karte zeigte eine Welt aus Rittern.
- **Biografien von einem Sprachmodell schreiben lassen und einchecken.** Lebendiger,
  aber nicht zu prüfen und bei jeder Änderung am Ort veraltet.
- **Belegte gar nicht ergänzen.** Einfacher, aber sie stünden ohne Mütter,
  Ehefrauen und Kinder da.

## Konsequenzen

- ADR 0022 bekommt eine siebte Art, wenn dieses ADR angenommen ist.
- ADR 0030 gilt weiter für `data/people`. Dort steht nur Belegtes und Erschlossenes.
- Schritt 16 erfindet weiter keine Personen. Bewohner brauchen die fertigen Höfe
  und kommen danach.
- Zuerst entsteht ein Prototyp nur für Düssel (#123). Er entscheidet, ob
  daraus ein eigener Schritt wird.

## Offen

- Quellen für Haushaltsgröße, Heiratsalter und Kindersterblichkeit um 1300
- Ob sich berechnete Texte lebendig genug lesen
- Wie stark sich Kurzformen wie Druda und Tilo von den Formen der Quellen abheben
- Bewohner von Städten und Klöstern, dafür reicht der Vorrat aus Gerresheim nicht
- Das jüdische Viertel in Köln. Dort sind viele Besitzer belegt, erfundene
  Nachbarn brauchen besondere Sorgfalt
