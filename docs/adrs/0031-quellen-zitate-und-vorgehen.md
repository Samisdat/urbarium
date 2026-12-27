# ADR 0031: Arten von Quellen, Links und Artikel zum Vorgehen

Datum: 2026-12-25 · Status: Akzeptiert

## Kontext

Meine Vorgabe am 2026-12-25: Alles, was sich belegen lässt, soll verlinkt sein. Eine
Dissertation soll mehr zählen als die Seite eines Heimatvereins. Auch meine
eigenen Annahmen sollen verlinkt sein, auf Artikel, die mein Vorgehen
erklären.

Bisher zählen Urkunde, Fachbuch und Webseite gleich viel (ADR 0019, Offen). Von
160 Quellen haben 4 keinen Link: `bork-1998`, `eggerath-1992`, `krumme-1961`
und `lacomblet-1840`. Eine eigene Annahme heißt im Overlay „Eigene Annahme“,
ohne Erklärung, worauf sie beruht.

## Entscheidung

### Arten von Quellen

Jede Quelldatei bekommt das Pflichtfeld `kind`. Die Art bestimmt ein Gewicht.

| `kind` | Was | Beispiele im Repo | Gewicht |
| --- | --- | --- | --- |
| `zeitquelle` | Urkunde, Urbar, Chronik der Zeit, auch als Edition | Lacomblet 1840 | 1,0 |
| `forschung` | Dissertation, begutachteter Aufsatz, Fachbuch, Handbuch | Brendler 2015, Gechter 2012, Rech 1994 | 1,0 |
| `inventar` | Denkmalinventar, Fachdatenbank einer Behörde | Clemen 1894, Ludorff, KuLaDig | 0,9 |
| `geodaten` | Karte oder Geländemodell | Uraufnahme, DGM | 1,0 |
| `heimatkunde` | Heimatverein, Stadtseite, Ortschronik, Blog | Heimatverein Wetter, Harkort 1856 | 0,7 |
| `nachschlagewerk` | Wikipedia, GenWiki, Mindat und Ähnliches | Wikipedia, Strünken | 0,6 |
| `presse` | Zeitung | Westdeutsche Zeitung | 0,5 |

Was Karten und Geländemodelle wert sind, regeln weiter ihre Gründe in ADR 0019
und 0021, zum Beispiel `karte` mit 50. Ihr Gewicht ist deshalb 1,0.

### Das Gewicht in der Rechnung

1. Der Wert aus den Tabellen in ADR 0019 wird mit dem Gewicht der stärksten
   Quelle malgenommen. Das gilt auch für die Obergrenze.
2. Abgerundet wird auf Fünferschritte.
3. Danach gelten die Regeln aus ADR 0019 unverändert: weitere Jahre, ungeprüft
   halb, indirekt halb.

Beispiel „Genannt von 1250 bis 1350“ (90):

| Quelle | Rechnung | Ergebnis | Stufe |
| --- | --- | --- | --- |
| Dissertation | 90 × 1,0 | 90 | belegt |
| KuLaDig | 90 × 0,9 | 80 | erschlossen |
| Heimatverein | 90 × 0,7 | 60 | erschlossen |
| Wikipedia | 90 × 0,6 | 50 | vermutet |

### Aus zweiter Hand

Wer eine Quelle nur aus einem anderen Werk kennt, trägt sie mit `via` ein, zum
Beispiel Bork über Mies. Sie zählt dann mit dem Gewicht des Werks, in dem sie
gelesen wurde. Steht `via` nicht da, gilt die Quelle als selbst gelesen.

### Links

- **Jede Quelle hat einen Link.** Gibt es den Text nicht im Netz, führt der
  Link zum Eintrag in einem Bibliothekskatalog, etwa der Deutschen
  Nationalbibliothek.
- **Jede Nennung hat einen Link, wo es geht.** Er führt auf die Seite im Scan
  oder auf den Eintrag in der Datenbank, nicht auf die Startseite.
- **Das Overlay verlinkt jede Angabe**, wie bisher, und nennt dazu die Art der
  Quelle in einem Wort.

### Zitate

- Wörtliche Zitate stehen in `quote` an der Nennung, in Anführungszeichen und
  höchstens zwei Sätze lang.
- Sie sind nur aus Quellen mit `gemeinfrei`, `dl-de/zero-2-0` oder `CC-BY-4.0`
  erlaubt.
- Aus Quellen mit `nur-fakten` gibt es kein Zitat, sondern Seite, Link und eine
  Aussage in eigenen Worten. ADR 0011 bleibt damit unverändert.

### Eigene Annahmen

- Jede Annahme verweist mit `method` auf einen Artikel zum Vorgehen. Das gilt
  für `ground: angenommen`, für Regeln ohne Quelle, für die Werte in
  `data/periods` und für die Konstanten in `ASSUMPTIONS`.
- Im Overlay wird „Eigene Annahme“ zum Link auf den Artikel.
- Eine Annahme hat kein Gewicht. Sie behält ihren Wert aus ADR 0019, etwa 20
  bei angenommenen Einwohnern.

### Artikel zum Vorgehen

- Die Artikel stehen in `data/methods`, je Thema eine Datei. Im Kopf stehen
  Titel, ein Satz Zusammenfassung, die Quellen und die ADRs, auf denen er
  beruht.
- Die Seite zeigt sie unter „So gehe ich vor“, jeder Artikel hat eine eigene
  Adresse.
- Ein Artikel spricht in der Ich-Form (meine Vorgabe am 2026-12-25).
- Ein Artikel erklärt für Leser ohne Vorwissen, was ich tue und warum. Ein ADR
  hält die Entscheidung für die Entwicklung fest. Beide müssen übereinstimmen.
- Ein Artikel nennt Quellen wie die Daten, über ihre Kennung. Er beschreibt
  den Stand im Repo und sagt, was noch fehlt.
- Die ersten beiden Artikel sind `wald.md` und `talsperren-und-tagebau.md`.

## Konsequenzen

- Der Build bricht ab, wenn einer Quelle `kind` oder `link` fehlt, wenn eine
  Annahme keinen `method` hat oder wenn ein Zitat aus einer Quelle mit
  `nur-fakten` kommt.
- Alle 160 Quellen brauchen eine Art. Die meisten ergeben sich aus dem Titel,
  Zweifelsfälle wie Graf 2024 (Stadtgeschichte im Auftrag der Stadt) entscheidet
  ein Mensch.
- Viele Angaben sinken. KuLaDig allein macht nichts mehr belegt, Wikipedia
  allein höchstens vermutet. Das ist gewollt: Belegt braucht eine Quelle der
  Zeit oder Forschung.
- Wikipedia und Heimatseiten bleiben nützlich, um eine bessere Quelle zu
  finden. Wer sie findet, trägt sie zusätzlich ein.

## Offen

- **Die Gewichte sind gesetzt, nicht gemessen**, wie die Zahlen in ADR 0019.
- Ein KuLaDig-Eintrag kann von einer Fachfrau stammen oder von einem Verein.
  Die Datenbank nennt das nicht immer. Vorerst zählt jeder Eintrag als
  `inventar`.
- Kurze Zitate aus geschützter Forschung wären nach dem Zitatrecht wohl
  erlaubt. Ob ich das will, entscheide ich noch.
- Zwei Werke können auf derselben Urkunde beruhen (ADR 0019). Mit `via` lässt
  sich das künftig wenigstens ausdrücken.
