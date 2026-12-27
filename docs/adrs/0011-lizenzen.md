# ADR 0011: Code unter MIT, Daten unter CC BY 4.0

Datum: 2026-12-23 · Status: Akzeptiert

## Kontext

Die Karte mischt Daten aus vielen Quellen. Lizenzen mit Share-Alike-Pflicht
übertragen sich auf das Gemischte und lassen sich später kaum wieder
herauslösen. Andere sollen auf den Daten aufbauen können.

## Entscheidung

- Code steht unter MIT, die Daten unter CC BY 4.0.
- Daten mit Share-Alike-, NC- oder ND-Bedingung kommen nicht ins Repo.

| Quelle | Lizenz | Erlaubt |
| --- | --- | --- |
| Geobasis NRW | dl-de/zero-2-0 | ja |
| Geologischer Dienst NRW | dl-de/by-2-0 | ja, mit Quellenvermerk |
| Viabundus ab 2.1 | CC BY 4.0 | ja, mit Namensnennung |
| Viabundus vor 2.1 | CC BY-SA | nein |
| OpenStreetMap | ODbL | nein |
| Gemeinfreie Drucke | keine | ja, nach Prüfung |
| Geschützte Forschung | Urheberrecht | nur Fakten, keine Texte |

- Scans und längere Abschriften aus geschützten Werken kommen nie ins Repo,
  auch nicht vorübergehend. Erlaubt sind Fakten und ein Link.
- Jede Quelldatei hat ein Pflichtfeld für die Lizenz. Eine nicht erlaubte
  Lizenz bricht den Build ab.
- **dl-de/by-2-0** ist seit 2026-12-27 erlaubt. Sie lässt jede Nutzung zu, auch
  bearbeitet und gemischt, und hat keine Share-Alike-Pflicht. Der
  Quellenvermerk nennt den Bereitsteller nach dessen Vorgabe, die Lizenz mit
  Link auf ihren Text, einen Link zum Datensatz und bei bearbeiteten Daten den
  Hinweis auf die Änderung. Bereitsteller und Änderungshinweis stehen als
  `credit` in der Quelldatei. Fehlt das Feld, bricht der Build ab.
- Die Seite mit den Quellenangaben entsteht aus diesen Feldern.

## Konsequenzen

- Der Vermerk für dl-de/by-2-0 muss auf der Seite zu sehen sein, bevor eine
  Karte mit solchen Daten veröffentlicht wird. Wer unsere Daten weiterverwendet,
  muss ihn für diesen Anteil übernehmen.
- Koordinaten kommen aus den Daten des Landes, nicht aus OpenStreetMap.
- Gemeinfrei ist ein Druck 70 Jahre nach dem Tod des letzten Beteiligten mit
  Urheberrecht. Das Todesjahr wird vor dem Eintragen geprüft und steht als
  `died` in der Quelldatei. Fehlt es oder ist die Frist nicht um, bricht
  der Build ab.
- Die Lizenztexte kommen mit dem ersten Code und den ersten Daten ins Repo.
