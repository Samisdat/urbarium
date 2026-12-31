# ADR 0045: Alles in einer Szene ist antippbar und führt in einen Almanach

Datum: 2026-12-31 · Status: Vorgeschlagen

## Kontext

Bisher öffneten in Luftbild, Schrägsicht und Plan nur Felder eine Karte. Bastian will
alles antippen können: „Kleines führt zum Ganzen. Mit sinnvollen Zwischenschritten.“
Dazu will er wissen, wofür etwas gut war, etwa Kalk, ein Niederwald oder ein Pflug.

## Entscheidung

1. **Jede Karte führt eine Stufe höher:** Huhn → Hof → Dorf → Grundherr, Zehntherr,
   Landesherr, Gericht und Kirche. Eine Herde führt zu den Höfen und zum Dorf.
2. **Der Almanach** in `data/almanac` erklärt Dinge und Tätigkeiten kurz. Ein Eintrag
   nennt mit `kinds`, welche Dinge der Szene er erklärt, und verweist auf andere.
   Ein Test prüft, dass kein Ding der Szene ohne Erklärung bleibt.
3. **Jeder Absatz nennt seine Quellen.** Hat er keine, steht auf der Karte „Eigene
   Erklärung, noch ohne Quelle“.
4. **Wer im Dorf etwas zu sagen hatte,** steht mit Begründung in `data/villages`.
5. **Ein Tipp meint das kleinste Ding unter dem Finger,** sonst das nächste in höchstens
   5 m. Danach kommen der Hof und zuletzt das Feld.
6. **Alles geht auch ohne Zeigen:** Die Liste führt zum Dorf und zu jedem Hof, deren
   Karten zu jedem Ding, und der Almanach hat eine eigene Liste (ADR 0013).
   „Zurück“ öffnet die Karte davor.

## Verworfen

- **Ein Text je Ding in der Szene:** Dieselbe Erklärung stünde an jedem Huhn.
- **Alles auf einer Karte:** zu lang für ein Telefon.

## Konsequenzen

- Eine neue Art von Ding braucht einen Eintrag im Almanach, sonst wird ein Test rot.
- Wiesen, Weiden, Wald und die Bäume außerhalb der Höfe sind noch keine Dinge der
  Szene. Antippen lassen sie sich erst, wenn sie es sind.
- Zwischen dicht stehenden Schafen trifft ein Tipp eher ein Schaf als das Feld darunter.
