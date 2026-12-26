# ADR 0016: Befunde und Regeln steuern die Landnutzung

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

ADR 0015 schätzt Wald und Feld. Mit jeder neuen Quelle soll die Schätzung
besser werden, ohne dass jemand Code ändert. Manche Quellen nennen eine Fläche
direkt, etwa eine Obstwiese. Andere nennen nur eine Tätigkeit, die Land braucht,
etwa eine Pferdezucht.

## Entscheidung

Drei Schichten, die obere schlägt die untere:

| Schicht | Datei | Wirkung |
| --- | --- | --- |
| Befund, belegt | `data/findings` | legt die Nutzung fest oder schließt sie aus |
| Tätigkeit und Regel | `data/findings`, `data/rules` | nimmt dem Modell in der Nähe die nötige Fläche ab |
| Modell | `landuse.ts` | verteilt den Rest nach Gelände und Gesamtmenge |

- **Zeit und Prüfung:** Ein Befund hat Nennungen und eine Lage wie ein Ort. Es
  gilt die Stufe aus ADR 0008. Eine Obstwiese von 1750 schließt Wald um 1300
  also nicht aus. Nur „belegt“ ist fest, alles andere verschiebt die Bewertung.
- **Gesamtmenge:** Verdrängt ein Befund Wald, entsteht er an der nächstbesten
  Stelle. Die Anteile aus ADR 0015 bleiben gleich.
- **Widerspruch:** Zwei belegte Befunde, die sich an derselben Stelle
  ausschließen, brechen das Gate ab. Die Meldung nennt beide.
- **Annahme statt Quelle:** Eine Regel darf ohne Quelle stehen, braucht aber
  eine Begründung.
- **Grund je Zelle:** Das Modell merkt sich, ob ein Befund, eine Regel oder das
  Modell entschieden hat.

Anleitung und Vorlagen stehen in `data/README.md`.

## Konsequenzen

- Neues Wissen ist eine neue Datei. Danach werden die Kacheln neu gerendert.
- Solange das Protokoll von solarsteinn nicht gelesen wird (ADR 0010), gilt
  jeder Befund als ungeprüft. Er wirkt dann nur als Hinweis.
- Ein bloßer Hinweis verdrängt keinen Wald von 1846. Das ist Absicht.

## Offen

- Der Grund je Zelle ist auf der Karte noch nicht zu sehen.
- Flächen sind Kreise. Umrisse als GeoJSON kommen, wenn ein Befund sie braucht.
- Niederwald und Hutewald gibt es seit ADR 0029. Es fehlen noch Heide, Teich, Steinbruch, Bergbau.
