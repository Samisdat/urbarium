# ADR 0009: Nennungen als Dateien in Git

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Die Karte braucht Daten zu einigen Hundert Orten, dazu Quellen, Grundherren,
Straßen und Flüsse. Ein Ort hat oft mehrere Quellen und wechselnde
Grundherren. Die Daten ändern sich selten. Geprüft wurden eine große
Tabelle, Dateien in Git und eine Datenbank oder ein CMS.

## Entscheidung

- Alle Daten liegen als Dateien im Repo, eine **Markdown-Datei pro Ort**.
- Gespeichert werden **Nennungen**, keine fertigen Urteile. Jede Nennung ist
  ein eigener Abschnitt zweiter Ebene mit Quelle, Seite und Aussage, dazu
  optional Grundherr, Abgabe, Abschrift und Übersetzung.
- Auch die Lage ist ein eigener Abschnitt mit Koordinate, Stufe und
  Begründung.
- Die Stufe der **Existenz** berechnet ein Skript nach der Regel aus
  ADR 0008. Die Stufe der **Lage** setzt ein Mensch.
- Quellen haben eigene Dateien mit Lizenz und Link zum Scan.
- Straßen, Flüsse und Grenzen liegen als GeoJSON daneben.
- Ein Parser liest die Abschnitte, Zod prüft sie beim Bauen. Fehlt etwas
  Pflichtiges, bricht der Build ab.

Ordner und Attribute sind englisch, Dateinamen, Werte, Überschriften und Texte
deutsch (meine Vorgabe, 2026-12-24).

```markdown
---
name: Hof zu Düssel
kind: oberhof
---

# Hof zu Düssel

## Lage

- east: 364429
- north: 5680777
- level: belegt
- reason: Haus Düssel steht an derselben Stelle.

## Nennung 1182

- source: joerres-1893
- page: noch nicht gelesen
- lord: st-gereon

St. Gereon gibt den Hof an Hermann von Schöller.
```

## Begründung

Markdown statt YAML, weil die Prüfung in solarsteinn läuft (ADR 0010). Dort
ist jeder Abschnitt eine eigene Karte, die sich lesen und beurteilen lässt.

## Konsequenzen

- Jede Änderung an den Daten ist im PR lesbar.
- Ändert sich die Regel in ADR 0008, stimmt nach dem nächsten Build die
  ganze Karte wieder.
- Eine Nennung, die nur aus zweiter Hand bekannt ist, muss als solche
  erkennbar sein, hier durch die Angabe „noch nicht gelesen“.
- Die Feldnamen in den Listen sind ein festes Format. Tippfehler fängt nur
  der Build ab.
