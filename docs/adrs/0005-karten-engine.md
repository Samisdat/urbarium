# ADR 0005: Gebackener Boden, live gezeichnete Ebenen

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Die Karte zeigt 60 × 60 km in gestickter Optik und muss auf dem Handy
flüssig laufen. Ebenen sollen sich einzeln schalten lassen. Geprüft wurden:

- **MapLibre mit Vektorkacheln**: scharf und klein, aber Stiche entlang von
  Kurven und Unregelmäßigkeit sind kaum möglich.
- **Alles vorgerendert**: freie Optik, aber nichts ist schaltbar.
- **Alles live als SVG**: gut für 3 × 3 km, zu langsam für das ganze Quadrat.

## Entscheidung

Gebacken wird nur, was niemand einzeln abschaltet. Alles mit Quelle oder
Einstufung (ADR 0008) wird live gezeichnet.

| Ebene | Technik | Schaltbar |
| --- | --- | --- |
| Leinen | CSS-Muster, wandert mit und zoomt nicht | nein |
| Geländeform | durchsichtige Bildkacheln | nein |
| Wald und Felder | eigene, durchsichtige Kacheln | als Ganzes |
| Flüsse, Straßen, Grenzen | live gezeichnet | einzeln |
| Städte, Dörfer, Höfe, Mühlen | HTML und SVG | einzeln |
| Grundherren, Sicherheitsstufen | Filter und Färbung der Orte | einzeln |

- Schrift, Häuser, Bäume und Figuren kommen nie in die Bodenkacheln.
- Das ganze Quadrat wird grob gerendert, feine Stufen gibt es nur dort, wo
  Höfe bekannt sind.
- Stichlänge, Garnbreite und Farben kommen für beide Zeichenwege aus
  denselben Token.

## Konsequenzen

- Orte sind echte Bedienelemente und mit Tastatur und Screenreader nutzbar.
- Straßen und Flüsse lassen sich ändern, ohne Kacheln neu zu rendern.
- Zwei Zeichenwege müssen gleich aussehen.
- Eine Änderung am Gelände verlangt einen neuen Kachellauf.

## Prüfung

Ein Prototyp zeigt den Ausschnitt um Düssel mit Bodenkacheln, der
Kölnischen Landstraße als Live-Ebene und einem Ebenenschalter. Läuft er auf
einem echten Handy flüssig, wird dieses ADR akzeptiert.

### Stand 2026-12-23

Der Prototyp zeigt 5,4 × 6,1 km um Düssel, Schöller und Gruiten in der Optik
der gestickten Buchseite. Gemessen in Chrome mit vierfach gedrosselter CPU:
Schieben und Pinch-Zoom mit 60 Bildern pro Sekunde, beim Zoomen einzelne
Bilder mit halber Rate. Das ersetzt den Test auf dem echten Handy nicht, er
steht noch aus.

- Gebacken sind Höhenlinien, Wiesen, Wälder, Bäume, Äcker und Hügel. Live sind
  Gewässer, Straßen, Orte und Figuren.
- Beide benutzen dieselben Motive aus `packages/tiles/src/embroidery`.
- Kacheln sind für zwei Bildpunkte je CSS-Pixel gezeichnet. Bäume und Häuser
  bleiben damit auf jedem Bildschirm gleich groß.
- Verlustfreies WebP mit kleiner Farbpalette ist bei Stichen viel kleiner als
  verlustbehaftetes. 51 Kacheln wiegen rund 10 MB. Gezeichnet wird mit resvg
  in einem Durchgang.
- Ändert sich ein Ort, eine Linie oder eine Fläche, müssen die Kacheln neu
  gerendert werden, weil Bäume und Äcker ihnen ausweichen.
- Jedes Motiv steht auf seinem Ort, bei jedem Zoom. Liegen Orte zu dicht,
  bleibt das wichtigere sichtbar, das andere erscheint beim Hineinzoomen.
  Geändert am 2026-12-28: Vorher rückten Motive bis zu 90 Pixel
  auseinander und wanderten dadurch beim Zoomen, auch über den Rahmen.
  Ein Ort am Ufer ragt deshalb mit seinem Motiv über das Wasser.
- Die Auswahl eines Orts ändert nur Glanz und Namen, nicht, was sonst zu sehen
  ist.
- Steinbrüche und Bahndämme müssen aus den Höhen entfernt werden, bisher von
  Hand.
