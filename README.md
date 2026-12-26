# LATENT

[Rezeptbuch öffnen](https://novicesoft.github.io/latent-analog-developer/) · Mobile Web-App für die manuelle Kleinbildentwicklung. Deutsch, offline nutzbar, ohne Build oder externes Backend.

## Einstieg

1. Im Labor die Füllmengen am Dosenboden abgleichen (300 / 600 ml sind Beispiele), Ansatz und Signale prüfen.
2. Standardrezept wählen, Film, Belichtung und Bildziel festlegen. Ablauf und Mischungen mit der aktuellen Packung abgleichen. Vor dem ersten Film mit Wasser testen.
3. Pro Bad manuell starten. Browser offen halten und zweite Uhr bereitstellen. Die Uhr läuft bei gesperrtem Bildschirm rechnerisch weiter, Signale können ausfallen. Einspulen in vollständiger Dunkelheit.
4. Archiv für Scan-Tipps und Notizen öffnen.

Eigene Varianten übernehmen feste Zeiten für die aktuelle Auswahl. Der Editor unterstützt manuelle Schritte, Mischungsverhältnisse, abweichende Temperaturen und Kipprhythmen. Einzelrezepte lassen sich als JSON austauschen. Prüfe importierte Werte. Die Gesamtsicherung ist ein Datenexport, kein wieder einlesbares Rezept.

## Daten und Grenzen

Statisches Hosting über GitHub Pages aus dem Stammverzeichnis des Branches `gh-pages` (veröffentlichte Kopie von `main:docs`). Persönliche Daten liegen in localStorage des jeweiligen Browserprofils, ohne Konten oder Synchronisation. Gleiche Origin bedeutet geteilten Browser-Speicher mit anderen Projekten auf derselben Domain. Keine Zugangsdaten, personenbezogenen Notizen, echten Sicherungen oder privaten Scans ins öffentliche Repository einchecken. Sprachhinweise sind optional und verwenden die Systemspracheinrichtung. Keine direkte Scannersteuerung.

- [ILFORD HP5 Plus](https://www.ilfordphoto.com/amfile/file/download/file/1903/product/691/) · manuelle Kippentwicklung bei 20 °C, frische Lösungen. Stopp- und Fixierzeiten sind Vorschläge innerhalb der Herstellerbereiche.
- [ADOX C-TEC 41, Stand 09/2026](https://www.fotoimpex.de/shop/images/products/media/70131_4_PDF-Datenblatt.pdf) · Standard-C-41 ohne Remjet, gemeinsamer Literansatz je Bad, 30 oder 38 °C. Keine automatische Push-Korrektur. BX-Kippen ist eine Empfehlung. Ab Beginn der Farbentwicklung wird gezählt, auch bei Abbruch. Individuelle Kopien erfordern manuelle Pflege des Zählers.
- [Plustek 8300i SE](https://plustek.com/deu/products/film-photo-scanners/opticfilm-8300i-se/spec.php) · Scanwerte als Startpunkte.

## Entwicklung

Mit Node 22.12+ oder 24 die Tests über `node --test test.mjs` ausführen. Für lokale Nutzung `python3 -m http.server 8000 --directory docs --bind 127.0.0.1` und localhost:8000 öffnen. Die auslieferbaren Vorlagen stehen in docs/recipes.json. Alle Zeiten in Sekunden. Bei Änderungen den Cache-Namen in docs/sw.js erhöhen. Alte App-Tabs schließen, damit das Update aktiviert wird.

Lizenz siehe [LICENSE](LICENSE).

## Veröffentlichen

Änderungen an `main` sind von der Live-Version getrennt. Für ein Release zuerst die Tests ausführen, alle Änderungen an `docs/` prüfen und in main pushen. In einem lokalen Clone mit Bash oder Zsh kann danach die freigegebene Version ohne Wechsel des Arbeitsverzeichnisses veröffentlicht werden. Der Push ist ein Fast-Forward, bestehende Deployments bleiben in der Historie.

```sh
git fetch origin main gh-pages &&
test "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" &&
git diff --quiet HEAD -- docs test.mjs &&
node --test test.mjs &&
release=$(git commit-tree origin/main:docs -p origin/gh-pages -m "Publish $(git rev-parse --short origin/main)") &&
git push origin "$release:refs/heads/gh-pages"
```

Danach unter Actions den Erfolg von „pages build and deployment“ prüfen.
