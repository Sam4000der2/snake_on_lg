# GitHub-Veröffentlichung

Stand 21.12.2026. Das Repository
[Sam4000der2/snake_on_lg](https://github.com/Sam4000der2/snake_on_lg) ist als
`origin` eingerichtet. Der Reflog von `origin/main` bestätigt den Push von
`39cf156`. Öffentliches GitHub-Repository, Release und Vibe-Coding-Hinweis sind
ausdrücklich beauftragt. Die Online-Prüfung von Sichtbarkeit, CI und Release
ist noch offen. Die Agentenumgebung konnte `github.com` nicht auflösen.

## Vorbereitetes Ergebnis

- Projektlizenz: MIT; `LICENSE.txt` und `THIRD_PARTY.txt` liegen auch im IPK.
- README, Installationsanleitung und Release Notes nennen Vibe Coding mit OpenAI Codex.
- Version `0.5.0`; [Release Notes](releases/v0.5.0.md), [Installation](INSTALL.md).
- `npm run release:prepare` erzeugt das aktuelle IPK, `INSTALL.md`,
  `RELEASE_NOTES.md` und `SHA256SUMS` unter dem ignorierten `release/`.
- [GitHub-Workflow](../.github/workflows/ci.yml) prüft Pull Requests und `main`.
  Ein Tag `v0.5.0` startet dieselben Checks und publiziert nach Erfolg die vier
  Release-Assets. Der Release-Job allein hat Schreibrechte. Das erste Release
  ist wegen der offenen TV-Abnahme ein Pre-release.

## Fortsetzen im bestehenden Repository

1. Im Verzeichnis `snake-on-lg` den Zugriff und den Stand prüfen.

   ```bash
   git status -sb
   git remote get-url origin
   git ls-remote origin refs/heads/main refs/tags/v0.5.0
   gh repo view Sam4000der2/snake_on_lg --json visibility,url
   gh release view v0.5.0
   ```

2. Bei vorhandenem Release dessen Dateien prüfen. Einen vorhandenen Tag
   weder überschreiben noch verschieben. Falls der Stand auf GitHub abweicht,
   vor dem Push die Änderungen prüfen. Die Datendateien im übergeordneten
   Arbeitsverzeichnis gehören nicht zum Spiel-Repository.
3. Lokale Prüfungen und beide Reviews gemäß AGENTS.md abschließen. Den
   Release-Commit mit `git push origin main` übertragen und die
   [Checks](https://github.com/Sam4000der2/snake_on_lg/actions) für
   diesen Commit prüfen.
4. Einen vorbereiteten lokalen Tag mit `git show --no-patch v0.5.0`
   prüfen. Nur falls der Tag lokal und auf GitHub fehlt, ihn nach den
   erfolgreichen Prüfungen am Release-Commit anlegen.

   ```bash
   git tag -a v0.5.0 -m "Snake on LG 0.5.0 Garten Beta"
   ```

5. `git push origin refs/tags/v0.5.0` startet die automatische Veröffentlichung.
   Den Lauf abwarten. Unter [Releases](https://github.com/Sam4000der2/snake_on_lg/releases)
   das Pre-release, den Vibe-Coding-Hinweis und alle vier Assets prüfen.
   Die Dateien in ein leeres Verzeichnis herunterladen und dort prüfen.

   ```bash
   gh release download v0.5.0 --repo Sam4000der2/snake_on_lg
   sha256sum --check SHA256SUMS
   ```

Falls Actions nicht verfügbar ist, dieselben Checks lokal ausführen,
`npm run release:prepare` verwenden, Commit/Tag pushen und das Release einmalig
mit `gh release create v0.5.0 --verify-tag --prerelease --title "Snake on LG v0.5.0 – Garten Beta"
--notes-file release/RELEASE_NOTES.md release/de.local.snakeonlg_0.5.0_all.ipk
release/INSTALL.md release/RELEASE_NOTES.md release/SHA256SUMS` anlegen.
Nicht parallel zum automatischen Release laufen lassen.

Für spätere Versionen npm-Manifest, Lockfile und appinfo gemeinsam erhöhen,
neue `docs/releases/vX.Y.Z.md` anlegen und die Installationsanleitung anpassen.
Der Workflow paketiert in einem frischen Checkout nur die jeweilige Version.
