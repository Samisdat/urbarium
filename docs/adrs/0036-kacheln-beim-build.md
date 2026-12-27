# ADR 0036: Kacheln beim Build rendern statt einchecken

Datum: 2026-12-27 · Status: Vorgeschlagen

## Kontext

Die fertigen Kacheln liegen im Repo, in `packages/website/public/tiles`: 356
Dateien, 42 MB. Dazu kommt `fingerprint.txt`, ein Hash über alle Eingaben. Ein
Test vergleicht ihn mit dem Stand der Daten und verlangt neu zu rendern, wenn
sie sich geändert haben.

Fast jeder Daten-PR ändert dadurch Kacheln und den Fingerprint. Zwei solche PRs
geraten immer in Konflikt, auch wenn sie inhaltlich nichts miteinander zu tun
haben. Nach jedem Merge muss ich die übrigen PRs neu rendern. Am 27.12.2026 lagen
bei sieben offenen PRs die Konflikte fast nur in den Kacheln.

Alles, was das Rendern braucht, liegt schon im Repo: `data/`, die Höhen in
`packages/tiles/input` (3 MB) und die Farben. Auf meinem Mac dauert
`pnpm --filter @urbarium/tiles render` gut zwei Minuten auf einem Kern.

ADR 0012 legt Vercel im Hobby-Tarif fest und sagt: „Kacheln entstehen in einem
eigenen Skript, nicht beim Deployment.“ Die Grenzen des Tarifs laut
Dokumentation (Stand Dezember 2026):

- 45 Minuten Bauzeit je Deployment
- 100 MB statische Dateien
- 100 Deployments am Tag
- 5 GB Build-Cache je Cache-Schlüssel, einen Monat lang aufbewahrt

## Entscheidung

Die Kacheln kommen nicht mehr ins Repo. Sie entstehen beim Build, lokal, in der
CI und auf Vercel gleich.

- `packages/website/public/tiles` steht in `.gitignore`.
- Der Build der Website rendert vorher die Kacheln: erst
  `pnpm --filter @urbarium/tiles render`, dann `next build`.
- Der Fingerprint bleibt, aber als Schlüssel für einen Cache statt als Test.
  Das Skript legt die Kacheln unter `<cache>/tiles/<fingerprint>` ab und
  kopiert sie nach `public/tiles`. Gibt es den Fingerprint schon, entfällt das
  Rendern.
- Auf Vercel ist `<cache>` `.next/cache`. Diesen Ordner bewahrt Vercel bei
  Next.js zwischen Builds selbst auf. Lokal und in der CI liegt der Cache in
  `node_modules/.cache/urbarium-tiles`; die CI sichert ihn mit `actions/cache`
  unter dem Fingerprint.
- Der Test „are up to date“ entfällt. Ersetzt wird er dadurch, dass die CI die
  Kacheln selbst rendert, bevor sie Build und e2e laufen lässt.

### Vercel

- Jedes Deployment, auch jede Vorschau eines PRs, rendert seine eigenen
  Kacheln. Wer einen PR prüft, sieht auf der Vorschau die Karte mit genau
  diesen Daten. Bei Straßen und Flächen ist das der eigentliche Prüfweg.
- Ändert ein PR keine Eingabe der Kacheln, etwa nur Text oder Code der Website,
  kommen sie aus dem Cache. Der Build wird dann nicht langsamer.
- Mit Daten-Änderung kostet der Build die Zeit des Renderns zusätzlich. Bei
  zwei Minuten auf dem Mac bleibt das weit unter 45 Minuten.
- Die 42 MB statischen Dateien bleiben unter der Grenze von 100 MB. Die
  bestehende Vorsorge aus ADR 0012 gilt weiter: Die Kacheladresse ist eine
  Einstellung.

### Später: feine Stufen im Objektspeicher

Die feinen Stufen 5 und 6 für das ganze Quadrat ergäben rund 1 GB. Das passt
weder in die statischen Dateien noch in eine vertretbare Bauzeit. Für sie ist
Cloudflare R2 vorgesehen (`docs/uebergabe.md`). Dieser ADR legt dafür nur
fest:

- Der Fingerprint wird Teil der Kacheladresse, etwa
  `…/tiles/<fingerprint>/6/29/23.webp`. Dann gehören Kacheln und Deployment
  sicher zusammen, und alte Stände bleiben für alte Deployments erreichbar.
- Wer hochlädt, CI oder ein eigener Schritt, entscheidet ein eigener ADR, wenn
  es so weit ist.

## Alternativen

- **Einchecken, Konflikte per Merge-Treiber lösen.** Ein Treiber, der bei
  Kacheln immer eine Seite nimmt, und danach neu rendern. Die Merges von GitHub
  kennen keine eigenen Treiber, dort bleibt der Konflikt sichtbar. Und das
  Neurendern nach jedem Merge bleibt.
- **In der CI rendern und fertig zu Vercel hochladen** (`vercel deploy
  --prebuilt`). Braucht ein Token als Secret und widerspricht ADR 0012
  („Deployments laufen über GitHub, nicht per CLI“). Vorschauen gibt es dann
  nur, wenn die CI sie selbst baut.
- **Git LFS.** Macht das Repo kleiner, ändert aber nichts an den Konflikten.
- **Gleich alles in R2.** Ein weiterer Dienst mit Secrets, nur damit Vorschauen
  funktionieren. Lohnt sich erst mit den feinen Stufen.

## Konsequenzen

- Daten-PRs ändern keine Kacheln mehr. Konflikte gibt es nur noch, wo zwei PRs
  dieselbe Datei in `data/` ändern.
- Wer die Karte lokal sehen will, braucht einmal den Render-Schritt.
  `pnpm build` und `pnpm dev` stoßen ihn selbst an.
- Ob die Kacheln stimmen, zeigt nicht mehr der Diff im PR, sondern die
  Vorschau. Kacheln waren als WebP im Diff ohnehin nicht lesbar.
- Die CI wird langsamer, wenn sich Daten ändern, um die Zeit des Renderns.
- Geänderte geschützte Dateien: `package.json` und `.github/workflows/ci.yml`.
  Der PR für die Umsetzung braucht `gate-freigabe` (ADR 0014).
- ADR 0012 bekommt einen Hinweis: Der Satz zu den Kacheln gilt nicht mehr.

## Offen

- Wie schnell die Build-Maschine des Hobby-Tarifs rendert. Erstes Deployment
  messen.
- Ob `sharp` auf der Build-Maschine von Vercel dieselben Bilder erzeugt wie
  auf dem Mac. Für die Karte reicht „gleich genug“, ein Test auf gleiche Bytes
  entfällt ja.
- Ob das Rendern parallel laufen sollte, wenn die Zahl der Kacheln wächst.
