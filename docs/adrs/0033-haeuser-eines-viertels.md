# ADR 0033: Häuser eines Viertels in einer Datei

Datum: 2026-12-26 · Status: Akzeptiert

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

- 26 Häuser mit 39 Nennungen von etwa 1248 bis 1325 sind eingetragen, alle ungeprüft.
- Hospital, Frauensynagoge, Haus des Synagogendieners, Judenbad und Judenpütz stehen
  als `gemeindehaus` in der Datei des Viertels. Kober nennt ihre Nachbarn, aber keine
  Koordinaten. Die Synagoge selbst hat eine belegte Stelle und ist ein eigener Ort
  (`places/synagoge-koeln.md`).
- Die Enge Gasse ist damit als erste Straße auf beiden Seiten erfasst, Kobers
  Nr. 15 bis 20 und 26 bis 31. Sie folgt Kober 1920, der jedes Haus nummeriert.
  Seine Nummern stehen im Namen, wo ein Haus keinen eigenen hat.
- Kober nennt zu jedem Geschäft die Nummer im Judenschreinsbuch. Dieselbe Nummer
  steht in den Regesten der Uni Trier unter „Druck“.
- Koordinaten kann später ein Plan liefern. Nach einem Grabungsbericht
  (Kliemann, Archäologie im Rheinland) entsprechen die mittelalterlichen
  Hausgrenzen an der Judengasse etwa dem Kataster von 1863. Gelesen ist davon
  nur ein Auszug.

## Offen

- Ob das Haus von St. Truiden (1291) und das Haus „Josef“ (1294) dasselbe sind.
  Kober trennt sie: 1291 ist seine Nr. 47, 1294 seine Nr. 46. Beide waren früher
  ein Haus, daher wohnte Gottschalk von Brüssel scheinbar in beiden. Kober nennt
  die Zuordnung selbst nicht ganz sicher (S. 97, Anm. 1).
- Welches Haus „Zum Adler“ hieß. Bisher ist es das Haus Suskints von Neuss, wie
  es das Regest von 1292 ergänzt. Kober hält „Zum Adler“ für das westliche
  Nachbarhaus an der Straße Unter Goldschmied (S. 92, Anm. 3) und führt
  Suskints Haus als Nr. 35.
- Wem ein Haus im Jahr 1300 gehörte, wenn nur Nennungen davor und danach
  vorliegen. `owner` gilt nur für seine Nennung.
- Wie eine Hofstatt später zum Haus wird. Bei Nr. 29 bis 31 lag um 1285 eine
  wüste Stätte, um 1320 stehen dort Häuser. `kind` kennt bei Häusern keine Zeit.
- Wie Zählungen wie „fünf Häuser neben“ ins Modell kommen. Bisher stehen sie nur
  im Text, das Feld sagt `near`.
- Ob Besitzer Personen nach ADR 0030 werden. `owner` ist vorerst freier Text.
- Die Mikwe. Sie ist ausgegraben, aber ob der Judenpütz von 1270 sie meint, ist noch
  nachzulesen.
- Der Friedhof liegt südlich des Ausschnitts, siehe Judenbüchel in ADR 0034.
