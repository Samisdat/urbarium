# Höhen für den Prototyp

`heights.png` enthält das Gelände um Düssel, Schöller und Gruiten.

- Quelle: Geobasis NRW, Digitales Geländemodell, Lizenz dl-de/zero-2-0
- Abruf: 2026-12-23 über den WMS `wcs_nw_dgm`, 832 × 832 Pixel zu je 8 m
- Ausschnitt: Ost 359 320 bis 365 976, Nord 5 676 120 bis 5 682 776
- Format: 16 Bit, Höhe in Dezimetern, 416 × 416 Zellen zu je 16 m

## Bearbeitung

- Steinbrüche, Halden und Bahndämme sind von Hand maskiert. Die Lücken sind
  aus dem Gelände ringsum geglättet geschätzt. Das betrifft vor allem die
  Fläche südlich von Düssel und Schöller.
- Danach leicht geglättet.

## Grenzen

- Der Dienst liefert nur ganze Meter und kappt bei 255 m. Das betrifft eine
  kleine Fläche in der Südostecke.
- Der Abruf lief von Hand über einen Browser.

## Das ganze Quadrat

```sh
pnpm --filter @urbarium/tiles download hoehen
pnpm --filter @urbarium/tiles download probe
pnpm --filter @urbarium/tiles download
```

- `hoehen` holt nur die Höhen und fügt sie zu `download/hoehen-quadrat.png`
  zusammen: 1500 × 1500 Zellen zu je 40 m, 16 Bit, Höhe in Dezimetern, 0 heißt
  unbekannt. Das reicht für die Übersicht (Stufen 3 und 4).
- Übersicht einschalten: die Datei als `input/heights-square.png` ablegen, in
  `packages/grid/src/extent.ts` `HAS_OVERVIEW` auf `true` setzen und neu rendern. Das
  dauert etwa 3 Minuten, braucht 2 GB Speicher und ergibt rund 35 MB Kacheln.
- `probe` holt nur die beiden Blöcke bei Düssel. Erst ansehen, dann alles laden.
- Danach liegen Höhen (Raster 10 m) und Uraufnahme (2,5 m je Pixel) in
  `packages/tiles/download`, nicht in Git. Prüfsummen stehen in `SHA256SUMS`.
- Ein zweiter Aufruf macht dort weiter, wo der erste aufgehört hat.

## Ein Blatt

```sh
pnpm --filter @urbarium/tiles download blatt 360-5680
```

- Holt Höhen und Uraufnahme für ein Blatt mit 3 km Rand auf jeder Seite. Was
  schon in `download` liegt, wird nicht noch einmal geholt.
- Ergebnis: `download/blatt-360-5680.tar.gz` mit den Höhen im Raster 10 m als
  ein Bild (16 Bit, Dezimeter, 0 heißt unbekannt), der Uraufnahme und den
  Prüfsummen aller geholten Dateien.
- Steinbrüche, Halden und Dämme sind darin noch nicht herausgerechnet (#86).
- Jedes Kartenbild hat mehrere hundert Kilobyte oder mehr. Ist eines fast weiß, bricht der Abruf ab und holt es beim
  nächsten Mal neu.

## Höhen für die Übersicht

`heights-square.png` ist `download/hoehen-quadrat.png` aus `download hoehen`.

- Quelle: Geobasis NRW, Digitales Geländemodell, Lizenz dl-de/zero-2-0
- Abruf: 2026-12-25 über den WCS `wcs_nw_dgm`, 900 Blöcke vom Mac aus
- Ausschnitt: das ganze Quadrat, Ost 335 000 bis 395 000, Nord 5 643 000 bis
  5 703 000
- Format: 16 Bit, Höhe in Dezimetern, 1500 × 1500 Zellen zu je 40 m
- Keine Zelle ist 0, es gibt also keine Lücken. Die Höhen reichen von 0,1 m bis
  446,9 m. 124 Zellen in der Rheinebene liegen unter 20 m, vermutlich Baggerseen
  und Kiesgruben von heute.
- Nicht bearbeitet: Tagebaue, Halden und Stauseen sind nicht herausgerechnet
  (ADR 0021).
- Gerendert: 334 Kacheln, 41,2 MB, knapp 2 Minuten, 1,2 GB Speicher.

## Bodenkarte

```sh
pnpm --filter @urbarium/tiles download boden
```

- Quelle: Geologischer Dienst NRW, Bodenkarte 1:50 000 (IS BK 50) als
  GeoPackage, Lizenz dl-de/by-2-0
- Lädt 641 MB und schneidet das ganze Quadrat aus. Bricht der Download ab,
  macht der nächste Aufruf dort weiter.
- Ergebnis in `download/boden/boden-quadrat.tar.gz`, nicht in Git:
  - `bericht.txt`: alle Tabellen und Spalten mit Beispielen
  - ein Bild je Tabelle mit Flächen: 2400 × 2400 Zellen zu je 25 m, 16 Bit. Der
    Wert ist die Nummer der Fläche, 0 heißt keine Fläche.
  - `.json.gz` dazu: alle Angaben je Fläche, Nummer 1 steht zuerst
- Daneben entsteht `download/boden/soil.png`. Als `input/soil.png` abgelegt, ist
  es die Grundlage für die Landnutzung (ADR 0015): Wertzahl der
  Bodenschätzung, Stufe des Grundwassers und Stufe der Staunässe als Rot, Grün
  und Blau. Wertzahl 0 heißt, dass der Boden vom Menschen verändert ist.
- `valleys.png` entsteht genauso: Weiß sind Talböden (Gley, Vega, Auenboden,
  Niedermoor). Daraus und aus den Höhen berechnet `streams` die kleinen Bäche
  (ADR 0035).
- Abruf der abgelegten Dateien: 2026-12-27, vom Mac aus
- Die Lizenz verlangt einen Quellenvermerk (ADR 0011). Er steht in
  `data/sources/bodenkarte-bk50.md` und auf der Seite.
