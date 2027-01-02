---
name: Rützkausen
kind: weiler
kindAssumed: Sechs Leute zahlen Zins, die Zahl der Höfe um 1300 ist nicht belegt.
dues:
  um 1150:
    - { good: geld, amount: 14, unit: pfennig, from: Adalbert, to: kalkhoven }
    - { good: geld, amount: 11, unit: pfennig, from: Sigebodo, to: kalkhoven }
    - { good: geld, amount: 4.5, unit: pfennig, from: Wendelburg, to: kalkhoven }
    - { good: geld, amount: 16, unit: pfennig, from: Walbert, to: kalkhoven }
    - { good: geld, amount: 8, unit: pfennig, from: Heinrich, to: kalkhoven }
    - { good: geld, amount: 9, unit: pfennig, from: Liudolf, to: kalkhoven }
    - good: geld
      amount: 10
      unit: pfennig
      instead: frondienst
      from: [Adalbert, Sigebodo, Wendelburg, Walbert, Heinrich, Liudolf]
      to: kalkhoven
    - { good: geld, amount: 8, unit: pfennig, instead: hofdienst, from: [Adalbert, Sigebodo], to: kalkhoven }
    - { good: geld, amount: 4, unit: pfennig, instead: hofdienst, from: Wendelburg, to: kalkhoven }
    - { good: geld, amount: 3, unit: pfennig, instead: fisch, from: [Adalbert, Wendelburg], to: kalkhoven }
    - { good: geld, amount: 2, unit: pfennig, for: koenigsdienst, from: Adalbert, to: kalkhoven }
    - good: geld
      amount: 1
      unit: pfennig
      for: koenigsdienst
      from: [Sigebodo, Wendelburg, Walbert, Heinrich, Liudolf]
      to: kalkhoven
    - good: geld
      amount: 0.5
      unit: pfennig
      for: schiff
      from: [Adalbert, Sigebodo, Wendelburg, Walbert, Heinrich, Liudolf]
      to: kalkhoven
    - good: lamm
      amount: 1
      or: { good: geld, amount: 8, unit: pfennig }
      from: [Adalbert, Sigebodo]
      to: kalkhoven
    - good: schaf
      amount: 1
      or: { good: geld, amount: 8, unit: pfennig }
      from: [Walbert, Heinrich, Liudolf]
      to: kalkhoven
services:
  um 1150:
    - { service: holz-liefern, amount: 1, from: [Adalbert, Sigebodo, Wendelburg, Walbert, Heinrich, Liudolf] }
    - { service: fuhren, times: jederzeit, from: alle Leute des Hofs Kalkhoven }
statements:
  position:
    ground: ungefaehr
    sources: [wikipedia-ruetzkausen]
precision:
  '875': { resolution: ort }
  um 1150: { from: 1101, to: 1200, resolution: ort }
---

# Rützkausen

## Lage

- east: 362996
- north: 5685825
- level: vermutet
- reason: Punkt der Honschaft nach Wikipedia. Wo die Höfe lagen, ist noch zu prüfen.
- link: https://de.wikipedia.org/wiki/Honschaft_R%C3%BCtzkausen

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

„In Rüzelinkhusen Adalbertus XIIII den. X pro opere. agnum aut VIII den.“ Auf Deutsch: In Rützkausen gibt Adalbert 14 Pfennige, zehn für Frondienst und ein Lamm oder acht Pfennige.

Auch Sigebodo, Wendelburg, Walbert, Heinrich und Liudolf zahlen an den Hof Kalkhoven. Fünf Abgaben schließen ein Lamm oder Schaf ein, ersatzweise acht Pfennige.

Der Grundzins liegt zwischen viereinhalb und 16 Pfennigen. Jeder der sechs zahlt dazu zehn Pfennige für Frondienst, einen oder zwei für den Königsdienst und einen halben für das Schiff. Adalbert, Sigebodo und Wendelburg zahlen auch für den Dienst am Hof, Adalbert und Wendelburg für Fisch. Jeder liefert dem Abt einen Wagen Holz, und alle müssen jederzeit mit Pferden und Wagen dienen (S. 256).
