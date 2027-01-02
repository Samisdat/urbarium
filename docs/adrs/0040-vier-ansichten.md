# ADR 0040: Vier Ansichten, und was sie erfinden dürfen

Datum: 2026-12-29 · Status: Vorgeschlagen

Teilweise abgelöst durch [ADR 0055](0055-fiktion-ohne-vorbehalt.md): Die Herkunft steht nicht mehr an der Oberfläche,
sondern hinter einem Symbol.

## Kontext

Urbarium verhält sich zur historischen Karte wie ein historischer Roman zu einer
Abhandlung: Belegtes bleibt, Lücken werden plausibel gefüllt. Der Arbeitsname
dafür ist **Historische Kartenfiktion**.

Luftbild und Schrägsicht zeichnen viel mehr, als die Daten hergeben: einzelne
Bäume, Zäune, Beete und Hühner. Offen war, was wir erfinden dürfen und wo man
sieht, dass es erfunden ist.

## Entscheidung

### Jede Ansicht hat ihre Aufgabe

| Ansicht | Aufgabe | Belegt oder erfunden? |
| --- | --- | --- |
| Karte | sich zurechtfinden | für Orte wie bisher: Rand, Overlay und Schalter (ADR 0008, 0022) |
| Luftbild | zeigen, wie es ausgesehen haben kann | keine Kennzeichnung im Bild |
| Schrägsicht in 3D | dasselbe, räumlich | keine Kennzeichnung im Bild |
| Plan | offenlegen, was wir wissen | an jeder Linie: belegt, erschlossen, ergänzt |

- **Luftbild und Schrägsicht brauchen keinen Hinweis.** Von 1300 gibt es keine
  Luftbilder. Dass sie erfunden sind, ist offensichtlich.
- **Der Plan ist die ehrliche Ansicht.** Er sieht wissenschaftlich aus, also muss er
  auch zeigen, was belegt ist und was nicht. Seine Linien stehen in
  [Schritt 19](../steps/19-szene.md).
- **Für Gebäude reicht der Plan.** Sie bekommen vorerst weder in der Karte noch im
  Luftbild oder in der Schrägsicht eine eigene Kennzeichnung.
- **Alle Ansichten zeigen dieselben Orte.** Luftbild, Schrägsicht und Plan entstehen
  aus derselben Szene (ADR 0038). Kein Hof steht im Plan anders als im Luftbild.

### Was erfunden werden darf

| Erlaubt | Nicht erlaubt |
| --- | --- |
| Höfe, Häuser, Zäune, Gärten und kleine Wege | Quellen, Urkunden und Nennungen |
| Felder, Bäume, Vieh und Kleinigkeiten | etwas, das einer Quelle widerspricht |
| Gewerbe, das es gegeben haben muss (ADR 0020) | ein Fund an einer bestimmten Stelle |
| Bewohner mit Namen und Leben (ADR 0039) | Taten, Ämter und Besitz belegter Personen |

- **Kleinigkeiten stehen nie im Plan.**
- **Keine belegte Person steht an einem ergänzten Haus.**
- **Die Herkunft steht immer in den Daten**, auch wenn eine Ansicht sie nicht zeigt.
  Nur so kann der Plan sie zeichnen.

### Eine Fassung

Es gibt eine Fassung, keine Auswahl von Varianten. Was gewürfelt ist, wird
festgehalten (ADR 0038). Neue Belege ersetzen das Erfundene.

## Alternativen

- **Belegtes im Luftbild hervorheben**, etwa mit einem Umriss. Das zerstört den
  Eindruck, um den es dort geht, und der Plan kann es besser.
- **Ein Schalter in jeder Ansicht.** Im Luftbild bliebe mit „Nur Belegtes zeigen“
  fast nichts übrig.
- **Mehrere Varianten zeigen.** Ehrlich, aber niemand würde die Karte
  wiedererkennen.

## Konsequenzen

- Der Schalter „Nur Belegtes zeigen“ gehört zur Karte. Luftbild und Schrägsicht
  bieten ihn nicht an.
- Im Luftbild sieht man nicht, dass St. Maximin auf besserem Wissen beruht als der
  Hof daneben. Wer das wissen will, braucht den Plan. Er muss deshalb von dort
  leicht zu erreichen sein.
- Bis es für einen Ort einen Plan gibt, ist dort bei Gebäuden nicht zu sehen, was
  belegt ist.
- Erfundene Bewohner bleiben als erfunden erkennbar (ADR 0039). Dieses ADR ändert
  daran nichts.

## Offen

- Bilder, die jemand ohne die Seite weitergibt. Dort fehlt der Zusammenhang, und ein
  sehr echtes Luftbild könnte täuschen.
- Ob erfundene Höfe eigene Namen bekommen dürfen
- Ob Gebäude später mehr brauchen als den Plan
