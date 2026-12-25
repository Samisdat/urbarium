# Übergabe und offene Aufgaben

Stand: 2026-12-25, Branch `feature/prototyp`. Diese Datei enthält, was bisher
nur im Chat stand. Erledigtes hier streichen, Entscheidungen ins passende ADR.

## Weitermachen in der CLI

```sh
cd ~/repos/urbarium
git switch feature/prototyp
git pull
pnpm install
claude
```

Erster Satz für die neue Sitzung: „Lies `docs/uebergabe.md` und
`docs/adrs/README.md`, dann machen wir mit … weiter.“

Es arbeitet immer nur einer am Branch: entweder die CLI oder der alte Chat.
Sonst gibt es Konflikte, vor allem bei den Kacheln.

## Aufgaben für Bastian

1. **Höhen laden.** `pnpm --filter @urbarium/tiles download hoehen` holt 900
   Blöcke vom Land NRW. Das Skript lief bisher nur gegen einen nachgestellten
   Server. Es lädt zuerst einen Block zur Probe und bricht ab, wenn etwas nicht
   stimmt.
2. **Übersicht einschalten.** Schritte in
   [`packages/tiles/input/README.md`](../packages/tiles/input/README.md). Das
   kann auch Claude in der CLI erledigen.
3. **PR #1 mergen** (`feature/geruest`), danach einen PR für
   `feature/prototyp` anlegen. `main` ist weit zurück.
4. **Handytest** nach dem Stop-Gate in ADR 0007: Schieben, Zoomen, Antippen,
   VoiceOver. Safari ist auch noch ungetestet.
5. **Daten prüfen.** Bisher ist keine einzige Nennung geprüft:

   ```sh
   solarsteinn data/places --inbox data/checklist.txt --chunk heading:2
   ```

   Linien und Flüsse stehen nicht in dieser Liste.

6. **Dissertationen herunterladen**, falls der Server der Universität Düsseldorf
   wieder antwortet: Zhou 2000 (`docserv.uni-duesseldorf.de`, Derivate-2019,
   `19.pdf`) und Shala 2001 (Derivate-2085, `85.pdf`). Beide behandeln den Rhein.
7. **Bibliothek:** Straßer, „Die Veränderungen des Rheinstromes in historischer
   Zeit“, Band 1. Für den Rhein bei Köln und zwischen Kaiserswerth und
   Rheinhausen. Außerdem Keussen als PDF, falls erreichbar.

## Entscheidungen für Bastian

- Ersetzt „Belegtes hervorheben“ den Schalter „Nur Belegtes zeigen“ auf der
  ganzen Karte? (ADR 0022, 0024)
- Wie heißt der Vermerk an hochgerechneten Einträgen? (ADR 0020)
- Herdecke: Kloster oder Damenstift?
- Wie wird die Genauigkeit einer Angabe geprüft? solarsteinn sieht den Kopf der
  Dateien nicht. (ADR 0025)
- Sind 60 % für `rekonstruktion` und 30 % für `annahme` richtig? Beide Zahlen
  hat Claude gesetzt. (ADR 0019)
- Die Karte beginnt bei 25 m je Pixel. Für einen Blick auf das ganze Quadrat
  fehlen die Stufen 0 bis 2. Sollen sie dazukommen?
- Der Untertitel „Düssel und Umgebung um das Jahr 1300“ passt nicht mehr, sobald
  das ganze Quadrat zu sehen ist.

## Aufgaben für Claude

### Als Nächstes

- Übersicht mit den echten Höhen rendern und ansehen: Sitzen Flüsse in ihren
  Tälern? Ist der Wald in den Bergen glaubwürdig? Bisher lief sie nur mit
  erfundenem Gelände (35 MB, 2,5 Minuten, knapp 2 GB Speicher). Die Höhen sind
  von heute: Tagebaue, Halden und Stauseen sind außerhalb von Düssel nicht
  herausgerechnet (ADR 0021).
- Die Höhen um Düssel kommen noch aus dem Bilddienst: nur ganze Meter, Schluss
  bei 255 m. Sie lassen sich durch die neuen Daten ersetzen. Die Maske für
  Steinbrüche und Halden muss dabei erhalten bleiben.

### Flüsse

- Rhein bei Köln und zwischen Düsseldorf und Duisburg: Lauf nach der Uraufnahme,
  eine Karte für 1300 fehlt.
- Es fehlen Erft, Anger, Dhünn, Lenne, Volme und die Düssel außerhalb des
  Ausschnitts.
- Werthchen vor Köln: Beleg für das 13. Jahrhundert suchen.
- Rheinarme bei Kaiserswerth und am Werthchen haben noch keine Breite.

### Inhalte

- Lesen: Liber valoris, Keussen, Loesch Band 1, Pfeiffer „Rheinische
  Transitzölle im Mittelalter“ (ADR 0026).
- Eigene Zeichen für die neuen Arten (ADR 0026).
- Hochrechnung von Köhlern, Fischteichen und Ähnlichem (ADR 0020).
- Kölner Bachviertel (ADR 0024).
- Wüstungen (Issue #2).
- Feine Stufen 5 und 6 für Wetter, Herdecke und Witten.
- Bodenkarte und Waldflächen der Uraufnahme als bessere Hinweise (ADR 0015).

### Technik

- Speicherort der Kacheln: Vercel Hobby erlaubt 100 MB statische Dateien. Die
  Übersicht passt, feine Stufen für das ganze Quadrat (rund 1 GB) nicht. Dafür
  ist Cloudflare R2 vorgesehen (ADR 0012).

## Wissen, das sonst verloren ginge

### Dienste

- Die Dienste des Landes NRW, KuLaDig und `docserv.uni-duesseldorf.de` waren aus
  der Cloud nicht erreichbar. Vom Mac aus antwortet der WMS des Landes.
- `uraufnahme-holen.sh` hat 19 Ausschnitte der Uraufnahme nach
  `~/Downloads/uraufnahme` geladen. Jeder zeigt 10 × 10 km auf 2000 × 2000
  Pixeln. Im Dateinamen stehen Ost und Nord der Südwestecke.

### Wie die Flüsse entstanden sind

1. Rhein (Wupper bis Düsseldorf) nach der Karte von Straßer 1989, Duisburg nach
   Scheller „um 1300“. Die Karten wurden über feste Punkte wie Kirchen
   eingepasst und von Hand nachgezeichnet. Das ist auf etwa 100 bis 200 m genau.
2. Ruhr, Wupper und die übrigen Rheinstücke nach der Uraufnahme, also vor den
   Stauseen.
3. Breiten: aus den genannten Karten. Bei den Stücken nach der Uraufnahme ist die
   Breite dort an drei Stellen gemessen.

Die Karten von Straßer, Scheller und Krause sind geschützt. Sie kommen nie ins
Repo, nur die nachgezeichneten Linien.

### Kacheln

- Nach jeder Änderung an Daten oder Renderer neu rendern, sonst ist der Test
  `tiles are up to date` rot. Kacheln erst ganz am Schluss rendern, sie machen
  jeden Commit um bis zu 10 MB größer.
- Der e2e-Lauf braucht in der Cloud `CHROMIUM_PATH=/usr/bin/google-chrome`.

### Vorschau als Artefakt

Unter <https://claude.ai/artifact/CyReAytfW26oJG4ttwTdjY> liegt eine private
Vorschau. Sie ist älter als dieser Stand: Zollstellen und Flüsse fehlen. Zum
Ansehen genügt `pnpm dev`, das Artefakt braucht es dafür nicht.
