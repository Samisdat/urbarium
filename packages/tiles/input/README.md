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

## Denkmäler als Kandidaten

```sh
pnpm --filter @urbarium/tiles monuments
pnpm --filter @urbarium/tiles monuments wikipedia
```

- Liest alle Wikipedia-Listen der Bau- und Bodendenkmäler in NRW und sucht
  heraus, was im Quadrat liegt und vor 1350 entstanden sein kann: nach Bauzeit,
  nach Hinweisen in der Beschreibung und nach Stichworten wie Motte oder Wüstung.
- Fehlende Lagen kommen aus dem Denkmaldienst des Landes (dl-de/zero-2-0), wenn
  der Name dort genau einmal vorkommt. Fällt der Dienst aus, läuft das Skript
  weiter. Mit `wikipedia` fragt es ihn gar nicht erst.
- Das Ergebnis `download/denkmaeler/kandidaten.csv` kommt nicht in Git.
  Wikipedia steht unter CC BY-SA und dient nur als Suchhilfe (ADR 0011).
- Jeder Kandidat braucht vor dem Eintragen eine eigene Quelle für sein Alter
  (ADR 0008).
