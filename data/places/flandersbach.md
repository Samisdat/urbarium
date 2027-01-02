---
name: Flandersbach
kind: weiler
kindAssumed: Sechs Leute zahlen Zins, die Zahl der Höfe um 1300 ist nicht belegt.
dues:
  um 1150:
    - { good: geld, amount: 4, unit: pfennig, from: [Volkmar, Gerhard, Adalbert, Razo], to: kalkhoven }
    - { good: geld, amount: 9, unit: pfennig, from: Hermann, to: kalkhoven }
    - { good: gerste, amount: 4, unit: scheffel, from: Heribert, to: kalkhoven }
    - good: geld
      amount: 10
      unit: pfennig
      instead: frondienst
      from: [Volkmar, Heribert, Hermann, Gerhard, Adalbert, Razo]
      to: kalkhoven
    - good: geld
      amount: 1
      unit: pfennig
      for: koenigsdienst
      from: [Volkmar, Heribert, Hermann, Gerhard, Adalbert, Razo]
      to: kalkhoven
    - good: geld
      amount: 0.5
      unit: pfennig
      for: schiff
      from: [Volkmar, Heribert, Hermann, Gerhard, Adalbert, Razo]
      to: kalkhoven
services:
  um 1150:
    - { service: holz-liefern, amount: 1, from: [Volkmar, Heribert, Hermann, Gerhard, Adalbert, Razo] }
    - { service: fuhren, times: jederzeit, from: alle Leute des Hofs Kalkhoven }
statements:
  position:
    ground: ungefaehr
    sources: [kuladig-losenhaus]
precision:
  '875': { resolution: ort }
  um 1150: { from: 1101, to: 1200, resolution: ort }
  '1434': { resolution: anlage }
---

# Flandersbach

## Lage

- east: 360583
- north: 5686564
- level: vermutet
- reason: Punkt von Gut Losenhaus nach KuLaDig, umgerechnet nach UTM. Es liegt am östlichen Rand der Ortschaft.
- link: https://www.kuladig.de/Objektansicht/BODEON-68644-15092016-254850

## Nennung 875

- source: muench-wuelfrath
- page: Webseite, ohne Belegstelle
- link: https://www.wuelfrath.net/index.php?id=40&no_cache=1&print=1

Eine Urkunde der Abtei Werden führt die Honschaft auf.

## Nennung um 1150

- source: lacomblet-1857-werden
- page: S. 255 und 256
- link: https://archive.org/details/archivfurdiegesc2185unse
- lord: abtei-werden

„De Flandirsbeke Folcmarus IIII den. X pro opere“ Auf Deutsch: Von Flandersbach gibt Volkmar vier Pfennige und zehn für Frondienst.

Auch Heribert, Hermann, Gerhard, Adalbert und Razo zahlen an den Hof Kalkhoven.

Heribert gibt statt des Grundzinses vier Scheffel Gerste, Hermann zahlt neun Pfennige, die anderen vier. Bei Adalbert und Razo steht nur „tantum“, also so viel wie beim Vorigen. Jeder der sechs zahlt dazu zehn Pfennige für Frondienst, einen für den Königsdienst und einen halben für das Schiff. Jeder liefert dem Abt einen Wagen Holz, und alle müssen jederzeit mit Pferden und Wagen dienen (S. 256).

## Nennung 1434

- source: kuladig-losenhaus
- page: Webseite
- link: https://www.kuladig.de/Objektansicht/BODEON-68644-15092016-254850
- lord: abtei-werden

Gut Losenhaus steht als zinspflichtiges Gut im Heberegister der Abtei Werden.
