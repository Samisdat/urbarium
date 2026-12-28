# Prototyp: Luftbild und Plan von Düssel

Gesichert aus einer Sitzung vom 28. und 29.12.2026, damit nichts verloren geht.
**Das ist kein fertiger Code.** Er ist kaum gegliedert und hat keine Tests. Die
Website benutzt ihn nicht. Er dient als Vorlage für die Szene (#121) und den
Renderer (#97) und wird danach gelöscht.

## Was drin ist

| Datei | Aufgabe |
| --- | --- |
| `renderer.cpp` | rechnet die Bildpunkte: Boden, Bäume, Dächer, Schatten |
| `layout.py` | legt das Gebiet um Düssel aus und rendert es |
| `variants.py` | zehn Varianten von Burg und Höfen, je als Luftbild und Karte |
| `churchyard.py` | Kirchhof aus der Nähe |
| `labels.py` | Ortsnamen und Kölnische Landstraße über den großen Bildern |
| `plan.py` | schematischer Plan wie im Grabungsbericht, eigenständig |

## Benutzen

Braucht Python 3 und einen C++-Compiler, für `labels.py` auch die Bibliothek
cairo. Vom Wurzelordner aus:

```sh
pnpm --filter @urbarium/tiles prototype
cd prototypes/aerial
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
mkdir -p out
c++ -O3 -ffast-math -std=c++17 -shared -fPIC renderer.cpp -o out/renderer.so
python3 layout.py dorf
python3 variants.py 1
python3 plan.py
```

- `layout.py` kennt `dorf`, `F1` (Dorf), `F2` (Umland), `F3` (ganzer
  Ausschnitt), `nah`, `mitte` und `all`.
- `variants.py` ohne Zahl rechnet alle zehn.
- `labels.py` braucht vorher `layout.py F3`.
- Eingaben liegen in `input`, Bilder in `out`. Beides kommt nicht ins Repo.

Geprüft ist das nur unter Linux. Auf dem Mac lief es noch nicht.
Mit anderen Compilerschaltern ändern sich einzelne Bildpunkte: Nur mit
`-march=native` auf demselben Rechner kam dasselbe Bild heraus wie in der Sitzung.

## Bekannte Fehler

- **Ein gemeinsamer Zufall:** Ein neuer Hof verändert alle folgenden. Die Szene
  braucht einen Zufall je Ding.
- **Die Kirche** zeigt in den Luftbildern fast genau nach Osten. Der heutige Bau
  liegt schräg nach Nordosten, im Plan ist das berichtigt.
- **Die Burg** liegt in den Luftbildern etwas zu weit im Nordosten. Der Plan setzt
  sie auf die heutige Hofanlage.
- **Der Holzer Bach** fehlt in den Luftbildern.
- **Im Plan sind alle Stellen fest eingetragen,** er kommt nicht aus Daten.

## Daten und Lizenzen

- Höhen: Geobasis NRW, dl-de/zero-2-0
- Böden: Geologischer Dienst NRW, Bodenkarte 1:50 000, dl-de/by-2-0. Der Vermerk
  steht in den Metadaten der Bilder und muss dort bleiben (ADR 0011).
- Wege und Bäche im Plan: von TopPlusOpen abgelesen. Kartenbilder und Umrisse
  daraus liegen nicht im Repo.
- Der Plan kann heutige Gebäude blass darunterlegen, wenn `input/today.json`
  vorliegt. Dafür sind die Gebäudedaten des Landes vorgesehen, noch nicht geprüft.
