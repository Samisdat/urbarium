# Prototyp: Schrägsicht, die beim Schieben nachlädt

Gesichert aus einer Sitzung vom 29.12.2026. **Das ist kein fertiger Code.** Er hat
keine Tests, und die Website benutzt ihn nicht. Er dient als Vorlage für #99 und
#121 und wird danach gelöscht.

Zu sehen sind rund 5 × 6 km mit Düssel, Schöller und Gruiten.

## Was drin ist

| Datei | Aufgabe |
| --- | --- |
| `export.py` | zerlegt das Gebiet in Dateien von 1 km: Höhen, Nutzung, Wege, Bäche, Höfe |
| `map.js` | Kamera, Nachladen, Stufen nach Entfernung, Namen |
| `worker.js`, `ground.js` | malen den Boden und setzen Bäume, ohne das Schieben aufzuhalten |
| `blocks.js` | baut aus einer Zeile (Art, Ort, Winkel, Rang) Häuser, Zäune, Garten und Tiere |

## Benutzen

Vom Wurzelordner aus:

```sh
pnpm --filter @urbarium/tiles prototype
cd prototypes/oblique
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
python3 export.py
python3 -m http.server 8000
```

Dann `http://localhost:8000` öffnen. three.js 0.170.0 kommt von jsdelivr. Auf dem
Mac ist das nicht getestet.

## Relief

Der Knopf „Relief“ ist beim Start an:

- Das Gelände ist doppelt so hoch, Häuser und Bäume behalten ihre Größe.
- Höhenlinien alle 25 m, bei weniger als 900 m Abstand auch alle 5 m. Sie zählen
  echte Meter.
- Hänge sind zusätzlich schattiert, schräg stärker als im Luftbild
  (`SHADE_OBLIQUE` 1, `SHADE_TOP` 0.4 in `map.js`). Bastian hat diese Werte am
  29.12.2026 so abgenommen.

Ohne Relief hat das Gelände seine wahre Höhe.

## Ergebnis

- **Größe:** im Schnitt 25 KB je km², unkomprimiert. Fertige Bilder braucht es
  nicht.
- **Handy:** Der schlechteste abgelesene Wert stieg von 19 auf 27 Bilder pro
  Sekunde. Dazwischen kamen Worker, gröbere Bäume und einfachere Schatten. Eine
  feste Messung gibt es nicht. Mit Relief ist nichts gemessen.
- **Noch nicht probiert:** Schatten der Landschaft einbacken, dichten Wald als eine
  Fläche zeichnen.

## Bekannte Fehler

- **Der Würfel sitzt im Code.** Gespeichert sind nur Ort, Winkel, Rang und Nummer.
  Eine neue Bauregel ändert darum alle Höfe, und die Nummer hängt an der
  Reihenfolge. Die Szene muss auch die Einzelteile festhalten (#121).
- **Glatte Stellen:** Wo heute Steinbrüche liegen, ist das Gelände geschätzt (ADR
  0021). Das Relief macht das sichtbar.
- **Östlich von Düssel** endet das Gebiet nach etwa 700 m.
- **Manche Bäche** enden mitten in der Wiese. Das steckt in den Daten.
- **Die Streifenfelder** liegen in einem festen Raster und gehören keinem Hof.
- **Am Rand** können beim schnellen Schieben kurz Schatten fehlen.

## Daten und Lizenzen

- Höhen: Geobasis NRW, dl-de/zero-2-0
- Nutzung: berechnet, unter anderem aus der Bodenkarte 1:50 000 des Geologischen
  Dienstes NRW, dl-de/by-2-0
- Wege und Bäche im Dorf Düssel: von TopPlusOpen abgelesen, © BKG 2026,
  dl-de/by-2-0, siehe `../aerial/plan.py`

Die erzeugten Dateien in `data` kommen nicht ins Repo.
