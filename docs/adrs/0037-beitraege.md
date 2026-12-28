# ADR 0037: Beiträge mit Vorgehen und Blog

Datum: 2026-12-28 · Status: Vorgeschlagen

## Kontext

Die Artikel unter `/vorgehen` erklären, wie die Karte entsteht (ADR 0031). Es
fehlt ein Ort, an dem ich festhalte, was an der Karte gerade passiert: welche
Quelle ich lese, was ich dabei finde, was mich überrascht. Das ist kein
Vorgehen, sondern ein Bericht.

## Entscheidung

- Alle Artikel stehen unter `/posts`, jeder unter `/posts/<kennung>`. Es gibt
  zwei Arten: **So gehe ich vor** und **Blog**.
- Die Artikel zum Vorgehen bleiben in `data/methods` und folgen ADR 0031.
- Blogbeiträge stehen in `data/blog`, je Beitrag eine Datei. Im Kopf stehen
  Titel, ein Satz Zusammenfassung, das Datum in Anführungszeichen und die
  Quellen.
- Ein Blogbeitrag ist kurz, spricht in der Ich-Form und setzt kein
  Fachwissen voraus, weder zur Technik noch zur Geschichte. Der Schwerpunkt
  liegt auf Karte und Geschichte, nicht auf dem Code.
- Ein Blogbeitrag nennt Quellen wie die Daten, über ihre Kennung. Was er
  behauptet, muss mit den Daten und ADRs übereinstimmen.
- Ein Artikel kann Bilder zeigen, als eigener Absatz:
  `![Was zu sehen ist](name.webp "Bildunterschrift")`. Die Dateien liegen in
  `packages/website/public/images`, alle mit 1280 × 960 Pixeln. Fehlt die
  Beschreibung, die Unterschrift oder die Datei, bricht der Build ab.
- Eine Kennung gilt über beide Arten. Kommt sie doppelt vor, bricht der Build
  ab.
- Die Seite zeigt über dem Titel, welche Art ein Artikel ist, beim Blog
  zusätzlich das Datum.

## Konsequenzen

- Links auf `/vorgehen` funktionieren nicht mehr. Der statische Export
  (ADR 0012) kann nicht umleiten.
- Ein Blogbeitrag beschreibt einen Stand. Ändern sich die Daten später, bleibt
  er als Bericht stehen, während ein Artikel zum Vorgehen nachgezogen wird.
