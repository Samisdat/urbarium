# ADR 0003: Eigenes Farbschema, nur Light

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Vorlage für die Optik ist der Entwurf „Gestickte Buchseite“, eine Mischung
aus Buchmalerei und Teppich von Bayeux. Das Farbschema von samisdat.org
passt dazu nicht.

## Entscheidung

- Eigenes Paket `@urbarium/color-scheme`, nur Light, kein Dark-Schema.
- Aufbau wie bei samisdat.org: DTCG-Token als Quelle, Build mit Terrazzo,
  drei Ebenen (Wert, Bedeutung, Einsatzort), Kontrastprüfung im Lint.
- Jede Farbe hat zwei Stufen: **Garn** für Flächen und Linien, **Tinte** für
  Text. Tinten erreichen mindestens 4,5:1 auf Leinen.
- **Farbe ist Material**, zum Beispiel Waid für Wasser, Grünspan für Wald,
  Ocker für Straßen. Bedeutung tragen Symbole und Text.
- Grundherren sind eine zuschaltbare Ebene, die Orte einfärbt. Jeder
  Grundherr bekommt zusätzlich ein Wappen oder Muster.

### Startwerte

| Name | Garn | Tinte | Tinte auf Leinen |
| --- | --- | --- | --- |
| madder (Krapp) | `#a9402b` | `#a53c27` | 4,7:1 |
| vermilion (Zinnober) | `#c2341f` | `#b52610` | 4,7:1 |
| woad (Waid) | `#2f5673` | `#2f5673` | 5,7:1 |
| lapis | `#26529a` | `#26529a` | 5,6:1 |
| verdigris (Grünspan) | `#4f7355` | `#436749` | 4,7:1 |
| weld (Wau) | `#8d9a63` | `#58642e` | 4,7:1 |
| ochre (Ocker) | `#c8922f` | `#7e5703` | 4,7:1 |
| gilt (Gold) | `#d8a227` | `#7a5904` | 4,7:1 |
| iron-gall (Eisengallus) | `#2b2a35` | `#2b2a35` | 10,4:1 |

Untergründe: Leinen `#e8dcc0` für die Karte, Pergament `#f3ebd7` für
Infokarten.

## Konsequenzen

- Quelle der Wahrheit werden OKLCH-Werte. Die Hex-Werte oben sind der
  Ausgangspunkt.
- Krapp und Grünspan sind bei Rot-Grün-Schwäche schwer zu trennen. Farbe
  darf deshalb nie das einzige Merkmal sein.

## Offen

- Ocker und Gold sind als Tinte fast gleich, Krapp und Zinnober haben fast
  denselben Farbton. Vorschlag: Gold und Zinnober nur als Garn.
