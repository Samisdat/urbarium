# ADR 0009: Nennungen als Dateien in Git

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Die Karte braucht Daten zu einigen Hundert Orten, dazu Quellen, Grundherren,
Straßen und Flüsse. Ein Ort hat oft mehrere Quellen und wechselnde
Grundherren. Die Daten ändern sich selten. Geprüft wurden eine große
Tabelle, Dateien in Git und eine Datenbank oder ein CMS.

## Entscheidung

- Alle Daten liegen als Dateien im Repo, eine YAML-Datei pro Ort.
- Gespeichert werden **Nennungen**, keine fertigen Urteile. Eine Nennung hat
  Jahr, Quelle, Seite und Aussage, dazu optional Grundherr und Abgabe.
- Die Stufe der **Existenz** berechnet ein Skript nach der Regel aus
  ADR 0008. Die Stufe der **Lage** setzt ein Mensch mit kurzer Begründung.
- Quellen haben eigene Dateien mit Lizenz und Link zum Scan.
- Straßen, Flüsse und Grenzen liegen als GeoJSON daneben.
- Zod prüft alle Dateien beim Bauen. Fehlt etwas Pflichtiges, bricht der
  Build ab.

```yaml
# orte/hof-duessel.yaml
name: Hof zu Düssel
art: oberhof
lage: { ost: 364429, nord: 5680777, stufe: belegt }
nennungen:
  - jahr: 1182
    quelle: joerres-1893
    seite: null # noch nicht gelesen
    sagt: St. Gereon gibt den Hof an Hermann von Schöller
    grundherr: st-gereon
```

## Konsequenzen

- Jede Änderung an den Daten ist im PR lesbar.
- Ändert sich die Regel in ADR 0008, stimmt nach dem nächsten Build die
  ganze Karte wieder.
- Eine Nennung, die nur aus zweiter Hand bekannt ist, muss als solche
  erkennbar sein, hier durch die leere Seitenangabe.
- Massenimporte erzeugen viele kleine Dateien (ADR 0010).
