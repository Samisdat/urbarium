---
title: Wie wir Tagebaue auffüllen und Talsperren leeren
summary: Die Höhen stammen von heute. Wo Menschen das Gelände nach 1300 verändert haben, ersetzen wir es durch eine begründete Schätzung.
sources: [geobasis-dgm, uraufnahme-1846, uraufnahme]
adrs: ['0021', '0022']
---

# Wie wir Tagebaue auffüllen und Talsperren leeren

Die Höhen der Karte stammen aus dem Geländemodell des Landes von heute
(`geobasis-dgm`). Täler und Hügel sind über 700 Jahre weitgehend gleich
geblieben. Das gilt nicht überall: Kalk wird in großen Gruben abgebaut,
daneben liegen Halden. Bahnen haben Dämme und Einschnitte, Talsperren stauen
ganze Täler. Nichts davon gab es um 1300.

Unser Grundsatz: Das heutige Gelände gilt, solange nichts dagegen spricht. Wo
der Mensch es nach 1300 erkennbar verändert hat, ersetzen wir es durch eine
Schätzung. Jede solche Stelle steht in `data/terrain`, mit Umriss, Begründung
und Quelle. Die Seite nennt sie alle unter „Anders als heute“.

## Wie gut die Schätzung ist

Wie wahrscheinlich die geschätzte Höhe stimmt, hängt davon ab, woher sie kommt.
Die Zahl meint: Die Höhe stimmt auf etwa zehn Meter.

| Woher | Prozent |
| --- | --- |
| Eine alte Karte zeigt die Höhen von vor dem Eingriff | 80 |
| Aus dem Gelände ringsum geschätzt | 50 |

Bisher kennen wir für keine Stelle eine alte Karte mit Höhen. Alle
Schätzungen kommen deshalb aus dem Gelände ringsum.

## Tagebaue und Halden auffüllen

Südlich von Düssel und Schöller zeigt das heutige Gelände tiefe Gruben und
hohe Halden des Kalkabbaus. So gehen wir vor:

1. Wir zeichnen den Umriss von Gruben und Halden ein.
2. Innerhalb des Umrisses vergessen wir die heutigen Höhen.
3. Wir füllen die Fläche aus den Höhen am Rand und glätten sie, sodass Hänge
   und Täler von außen weiterlaufen.

Dahinter steht eine Annahme: Vor dem Abbau lief das Gelände ungefähr so weiter
wie ringsum. Eine Kuppe, die ganz abgetragen wurde, ist so nicht zu
erkennen.

Dass der große Tagebau fehlt, heißt nicht, dass es keinen Kalk gab. Kleine
Gruben und Öfen sind möglich. Sie kämen als eigener Eintrag auf die Karte, mit
Quelle oder als Hochrechnung.

Bahndämme und Einschnitte behandeln wir genauso. Wo Bäche an den Gruben
verlegt wurden, folgt die Karte dem Lauf der Uraufnahme von 1846
(`uraufnahme-1846`).

## Talsperren leeren

Bei einer Talsperre ist es umgekehrt: Es fehlt nichts, es ist etwas zu viel da.
Der Damm sperrt das Tal, und unter dem Wasser liegt der alte Talboden, den das
Geländemodell nicht zeigt. So wollen wir vorgehen:

1. Den Damm herausnehmen wie eine Halde.
2. Den Lauf des Bachs von vor dem Bau aus der Uraufnahme übernehmen
   (`uraufnahme`). Das geht nur, wenn die Talsperre jünger ist als die
   Uraufnahme. Das prüfen wir für jede einzeln.
3. Den Talboden entlang dieses Laufs gleichmäßig fallen lassen, von der Höhe
   oberhalb des Sees bis zur Höhe unterhalb des Damms.
4. Die Hänge von beiden Seiten bis zu diesem Boden weiterführen.

Auch das ist eine Schätzung aus der Umgebung und zählt 50 %.

## Was schon gemacht ist und was nicht

- **Um Düssel** sind Steinbrüche, Halden, Dämme und Einschnitte eingetragen.
  Die Höhen dort wurden für den Prototyp von Hand bearbeitet.
- **Im ganzen Quadrat** sind die Höhen noch unbearbeitet. Tagebaue, Halden und
  Talsperren stecken noch im Bild. In der Rheinebene liegen 124 Felder tiefer
  als 20 m, vermutlich Baggerseen und Kiesgruben von heute.
- Es fehlt ein Skript, das die Flächen aus `data/terrain` liest und die Höhen
  daraus berechnet. Erst dann lassen sich auch Talsperren leeren.
- Es fehlt eine Liste der Talsperren, Tagebaue und Kiesgruben im Quadrat, jede
  mit Quelle für Umriss und Baujahr.
- Ob die Uraufnahme oder eine andere alte Karte irgendwo Höhen zeigt, ist noch
  zu prüfen.
