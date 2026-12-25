# ADR 0033: Häuser eines Viertels in einer Datei

Datum: 2026-12-26 · Status: Vorgeschlagen

## Kontext

ADR 0024 will Häuser in Städten zeigen, eine Datei je Haus ist dort zu viel.
ADR 0026 schließt Wohnhäuser als eigene Orte aus. Ein Format fehlt bisher.

Das Kölner Judenviertel eignet sich als Probe. Das Judenschreinsbuch nennt für
die Jahre um 1300 Häuser, Besitzer und Nachbarn. Die Uni Trier stellt Regeste
unter CC BY 4.0 bereit, jedes mit eigener Adresse.

## Vorschlag

- **Eine Datei je Viertel** in `data/houses`. Der Kopf nennt die Häuser, jeder
  Abschnitt ist eine Nennung eines Hauses. So bleibt jede Nennung in
  solarsteinn einzeln prüfbar (ADR 0010).
- **Lage als Nachbarschaft.** Die Quellen nennen keine Koordinaten, sondern
  Nachbarn: neben, gegenüber, hinter, nördlich, südlich, in der Nähe. Der Build
  prüft, dass es jeden Nachbarn gibt.
- **Nachbarn ohne eigene Nennung** stehen unter `landmarks`.
- **Ohne Koordinaten kein Eintrag auf der Karte.** Die Häuser sind bis dahin nur
  Daten.
- **Keine eigene Farbe und keine eigene Ebene für jüdische Orte.** Sie sind
  Häuser wie andere auch.

## Geprüfte Alternativen

- **Häuser als Orte in `places`:** Dort sind Koordinaten Pflicht. Alle bekämen
  denselben ungefähren Punkt, und die Karte täuschte Wissen vor.
- **Eine Tabelle:** schnell gefüllt, aber in solarsteinn nicht einzeln prüfbar.

## Konsequenzen

- Elf Häuser mit 15 Nennungen von 1291 bis 1305 sind eingetragen, alle ungeprüft.
- Koordinaten kann später ein Plan liefern. Nach einem Grabungsbericht
  (Kliemann, Archäologie im Rheinland) entsprechen die mittelalterlichen
  Hausgrenzen an der Judengasse etwa dem Kataster von 1863. Gelesen ist davon
  nur ein Auszug.

## Offen

- Ob das Haus von St. Truiden (1291) und das Haus „Josef“ (1294) dasselbe sind.
  In beiden wohnte Gottschalk von Brüssel.
- Wie Zählungen wie „fünf Häuser neben“ ins Modell kommen. Bisher stehen sie nur
  im Text, das Feld sagt `near`.
- Ob Besitzer Personen nach ADR 0030 werden. `owner` ist vorerst freier Text.
- Synagoge, Mikwe, Hospital und Friedhof. Sie brauchen als Orte eine belegte
  Stelle. Der Friedhof liegt vermutlich knapp südlich des Ausschnitts.
