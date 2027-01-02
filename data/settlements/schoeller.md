---
name: Schöller
place: schoeller
kind: kirchdorf
stage: 6
houses:
  - id: schoeller-strasse
    name: Hof an der Straße
    rank: &bauer
      value: bauer
      basis: annahme
      reason: "Stelle frei angenommen. Sechs Haushalte sind nach der Uraufnahme geschätzt, belegt ist die Zahl nicht."
      sources: [uraufnahme-1846]
      accepted: "2027-01-01"
    byname: von der Straße
    team: [schoeller-sued, pfarrhof-schoeller]
    site:
      at: [362556, 5678936]
      angle: 0
      access: [[362559, 5678911.5], [362559, 5678922.5], [362558.5, 5678928], [362557, 5678934]]
  - id: schoeller-sued
    name: Hof unter der Straße
    rank: *bauer
    byname: unter der Straße
    team: [schoeller-strasse, pfarrhof-schoeller]
    site:
      at: [362520, 5678886]
      angle: 180
      access: [[362517, 5678904.5], [362517, 5678899.5], [362518, 5678894], [362519, 5678888]]
  - id: schoeller-kehre
    name: Kotten an der Kehre
    rank: &koetter
      value: koetter
      basis: annahme
      reason: "Stelle frei angenommen. Sechs Haushalte sind nach der Uraufnahme geschätzt, belegt ist die Zahl nicht."
      sources: [uraufnahme-1846]
      accepted: "2027-01-01"
    byname: an der Kehre
    site:
      at: [362486, 5678838]
      angle: 270
      access: [[362472.3, 5678856], [362473, 5678845], [362476.5, 5678836], [362484, 5678836]]
  - id: schoeller-hang
    name: Kotten am Hang
    rank: *koetter
    craft:
      value: hirte
      basis: annahme
      reason: "Vom eigenen Feld allein kann ein Kötter nicht leben. Dass gerade dieser die Tiere des Dorfs hütet, ist angenommen."
      sources: []
      accepted: "2027-01-02"
    byname: der Hirte
    site:
      at: [362442, 5678792]
      angle: 270
      access: [[362428.5, 5678790], [362433.5, 5678790], [362440, 5678790]]
  - id: burg-schoeller
    name: Burg Schöller
    rank:
      value: fronhof
      basis: annahme
      reason: "Sitz der Herren von Schöller, 1265 zum ersten Mal genannt. Der Turm steht noch. Ringmauer, Wohnhaus und Ställe sind angenommen, einen Graben nennt keine Quelle."
      sources: [clemen-1894-mettmann]
      accepted: "2027-01-01"
    knights: { family: von-schoeller, wifeFrom: Hardenberg }
    byname: von Schöller
    work:
      mann: "Er ist Ritter und dient dem Grafen von Berg. Auf der Burg hält er Gericht über seine Leute und sieht nach Vieh und Vorräten."
      frau: "Sie führt den Haushalt der Burg, teilt die Mägde ein und verwahrt die Schlüssel."
  - id: pfarrhof-schoeller
    name: Pfarrhof
    rank:
      value: pfarrhof
      basis: annahme
      reason: "Der Liber valoris nennt um 1300 einen Pfarrer und einen Vikar. Wo sie wohnten, ist unbekannt."
      sources: [binterim-mooren-1828]
      accepted: "2027-01-01"
    team: [schoeller-strasse, schoeller-sued]
lords:
  - lord: von-schoeller
    share: "der Ort"
    basis: aussage
    mention: schoeller#1265
ties: []
open: []
---
