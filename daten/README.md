# Daten

Alles hier ist von Hand lesbar und wird bei jedem Push geprüft. Eine neue Datei genügt, die Karte rechnet sich daraus neu.

| Ordner | Inhalt |
| --- | --- |
| `quellen` | Woher etwas stammt, mit Lizenz |
| `orte`, `linien`, `flaechen`, `hoefe` | Was auf der Karte liegt oder das Modell braucht |
| `befunde` | Was eine Quelle über die Nutzung einer Stelle sagt (ADR 0016) |
| `regeln` | Wie viel Land eine Tätigkeit braucht (ADR 0016) |
| `schaetzung` | Ergebnis des Modells, nicht von Hand ändern |

## Eine Nutzung eintragen

Datei `befunde/obstwiese-beispiel.md`:

```md
---
name: Obstwiese am Beispielhof
nutzung: obst
wirkung: ist
---

## Lage

- Ost: 364000
- Nord: 5680000
- Umkreis: 80
- Stufe: erschlossen
- Begründung: Warum die Stelle hier liegt.

## Nennung 1312

- Quelle: id-der-quelle
- Seite: 12

Was die Quelle sagt.
```

- `nutzung`: wald, acker, wiese, weide oder obst
- `wirkung`: ist oder ist-nicht
- Statt Koordinaten geht auch `- Ort: hof-duessel`.

## Eine Tätigkeit eintragen

Datei `befunde/pferde-beispiel.md`, der Rest wie oben:

```md
---
name: Pferdezucht am Beispielhof
taetigkeit: pferdezucht
---

## Lage

- Ort: hof-duessel
```

Die Fläche steht in `regeln/pferdezucht.md`. Für eine neue Tätigkeit kommt dort eine Datei dazu. Ohne `quellen` gelten die Zahlen als eigene Annahme.

## Danach

1. `pnpm check:data` prüft die Dateien.
2. `pnpm --filter @urbarium/tiles render` rechnet und stickt neu.
