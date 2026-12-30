# ADR 0018: Systematik der Einträge

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Es gibt feste Listen für Orte, Linien und Nutzungen, aber keine Definitionen.
`art` vermischt zudem zwei Dinge: was etwas ist (Kirche, Hof) und welches
Recht es hat (Stadt, Oberhof). Ratingen gab es vor 1276 schon, nur nicht als
Stadt.

Seit dem 2026-12-24 heißen die Attribute `kind` und `rights`. Die
Gruppen und die Bedeutung der Arten stehen jetzt in ADR 0026.

## Entscheidung

### Fünf Gruppen und das Recht als Merkmal

| Gruppe | Form | Arten | Später |
| --- | --- | --- | --- |
| Siedlung | Punkt | dorf, weiler, hof | |
| Bauwerk | Punkt | kirche, kloster, burg, muehle | kapelle, bruecke, furt |
| Gewerbe | Punkt | | kalkofen, bergwerk, schmiede |
| Weg und Wasser | Linie | strasse, weg, fluss, bach | landwehr |
| Nutzung | Fläche | wald, acker, wiese, weide, obst | teich, niederwald |
| Recht | Merkmal am Ort | stadt, oberhof | markt, zoll, gericht |

Eine Art aus „Später“ kommt erst dazu, wenn eine Quelle sie braucht.

### Was die Arten bedeuten

- **hof**: eine einzelne Hofstelle.
- **weiler**: wenige Höfe ohne eigene Kirche.
- **dorf**: Siedlung mit Kirche oder deutlich mehr Höfen. Auch ein Ort mit
  Stadtrecht ist der Art nach ein Dorf, das Recht macht ihn zur Stadt.
- **kirche**: Pfarrkirche. Eine Kapelle bekommt eine eigene Art.
- **kloster**: Gebäude einer geistlichen Gemeinschaft, auch eines Stifts. Die
  Gemeinschaft als Grundherr steht in `data/lords`.
- **burg**: befestigter Sitz, auch Turm und Wasserburg.

### Regeln

1. **Eigene Quelle, eigener Eintrag.** Kirche, Dorf und Hof zu Düssel sind drei
   Einträge. Was nur als Teil genannt wird, steht im Text der Nennung.
2. **Ein Recht hat ein Jahr.** Es steht im Kopf der Datei und verweist auf die
   Nennung, die es belegt:

   ```yaml
   rights:
     - kind: stadt
       mention: '1276'
   ```

   Fehlt diese Nennung, bricht der Build ab. Das Recht ist so sicher wie seine
   Nennung. Auf der Karte wirkt es nur, wenn sie nicht jünger als 1350 ist.
3. **Tätigkeit oder Gewerbe?** Braucht etwas vor allem Land, ist es eine
   Tätigkeit mit Regel (ADR 0016), etwa Pferdezucht. Steht es an einer Stelle,
   ist es Gewerbe, etwa ein Kalkofen.
4. **Im Zweifel die einfachere Art.** Nennt eine Quelle nur einen Namen, ist es
   ein Hof oder Weiler, nie eine Burg.

### Abgaben und Dienste

Nachgetragen am 2026-12-29. Sie stehen wie das Recht im Kopf der Datei, unter
der Nennung, die sie belegt, als `dues` und `services`. So lässt sich später
rechnen, ob ein Hof sie leisten konnte. Die Felder erklärt `data/README.md`.

- **Der Kopf ist ein Auszug, der Text der Nennung der Beleg.** Was geprüft
  werden soll, muss im Text stehen, denn solarsteinn sieht den Kopf nicht.
- **Unsicheres wird markiert,** nicht weggelassen und nicht geglättet.
- **Alle Jahre bleiben erhalten.** Wie streng ein alter Beleg zählt, entscheidet
  die Prüfung, nicht das Einlesen.
- Waren, Einheiten und Dienste sind feste Listen. Sie wachsen, sobald eine
  Quelle ein neues Wort braucht.

## Konsequenzen

- `oberhof` und `stadt` wandern von `kind` nach `rights`. Das betrifft drei
  Dateien: `hof-duessel`, `ratingen`, `duesseldorf`.
- Geändert wird nur der Kopf der Datei. Urteile aus solarsteinn hängen an den
  Abschnitten und bleiben gültig.
- Das Motiv auf der Karte folgt aus Art und Recht zusammen.

## Offen

- Umrisse für Dörfer und Städte statt nur Punkte.
- Grenzen von Kirchspielen und Ämtern.
- Zuordnung zum Wortnetz Kultur des LVR, das KuLaDig verwendet.
