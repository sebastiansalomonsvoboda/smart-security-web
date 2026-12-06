# V139 · Travel Report

## Arbeitsplan und Status

- [x] Ausgangsstand und Produktionspfad erfassen.
- [x] Entwicklungszweig vom ausgelieferten Web-Commit abzweigen und Git-Ausgangsstände sichern.
- [x] Bericht, Datenqualität und Quellen verbessern.
- [x] Fehlerfälle und mobile Berichte automatisiert prüfen.
- [x] Änderungen als [Draft-PR #30](https://github.com/sebastiansalomonsvoboda/smart-security-web/pull/30) vorlegen.
- [ ] Authentifizierte Abnahme und Produktionsfreigabe durch den Betreiber.

## Ausgangsstand

Der geschützte GitHub-Lauf [47573207932](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47573207932) meldete Web-Commit `7a849e4ba8420195c5028f08523cea56b399c724` auf Worker-Version `249a28cb-e4b5-48b6-8b68-9d17f5cff2a6` mit 100 % Traffic hinter Access. Die Rückfallversion aus diesem Lauf ist `d65e8649-72d7-4201-ad9a-008be27f0b6c`. Der vorausgehende lesende [Diagnoselauf](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47551382714) dokumentiert Backend `alpine-eye-security-api-v135` unter Version `2ea5db18-9e97-414c-aa36-258b9c9efcdf` mit 100 % Traffic zum Prüfzeitpunkt. Die Cloudflare-Telemetrie lieferte dort HTTP 403.

Der Web-Release wird unabhängig von `main` ausgeliefert. Dieser Entwicklungszweig soll gegen `v139-public-visitor-access` geprüft werden. Der geschützte Produktionsworkflow läuft auf dem dafür vorgesehenen Automationszweig und benötigt weiterhin die Reviewer-Freigabe.

## Rückfall

Vor einer späteren Veröffentlichung aktive Worker-Version, Traffic, Service Bindings und Schutzbaseline nochmals lesend bestätigen. Die dabei ermittelte aktive Web-Version als unmittelbare Rückfallversion festhalten. Bei fehlerhafter Abnahme im geschützten Release-Prozess auf genau diese Version zurückschalten und Access, Traffic sowie Bindings erneut prüfen. Dieses Arbeitspaket benötigt keine Migration.

## Änderungen und Datenquellen

- Das Formular erstellt den Basisbericht unabhängig von der KI. Die KI-Rückmeldung unterscheidet Anmeldung, bestätigte fehlende PREMIUM-Berechtigung, Kontingent und sonstige Ablehnung. Unterkunft und Freitext bleiben ausserhalb der KI-Anfrage. Der Backend-Code verlangt für Bericht und Wetter die serverseitige PREMIUM-Berechtigung. Ein HTTP 403 allein beweist die Ursache für ein bestimmtes Konto nicht.
- Wetter prüft die gelieferten Tage und kennzeichnet Teilabdeckung, fehlende Prognosen und Fehler. Ohne verfügbare Prognosedaten gibt es für London einen direkten Link zur amtlichen Vorhersage. Das vorhandene Open-Meteo-Backend benötigt weiterhin die bisherige Freigabe und Anbieterkonfiguration.
- London erhält den amtlichen regionalen [Met-Office-Warnfeed](https://weather.metoffice.gov.uk/guides/rss) hinter der vorhandenen privaten Feed-Route. Meldungen und direkte Originallinks werden nur bei auswertbarem Feed angezeigt. Ein Fehler ist keine Entwarnung. Der Feed ist eine Momentaufnahme für London und Südostengland, keine Vorhersage für spätere Reisedaten.
- London erhält [TfL-Richtwerte](https://content.tfl.gov.uk/taxi-fare-card-2026.pdf) für Heathrow–Innenstadt, [Ubers individuelle Preisschätzung](https://www.uber.com/global/en/price-estimate/), [NHS-Notaufnahmen](https://www.nhs.uk/nhs-services/urgent-and-emergency-care-services/find-urgent-and-emergency-care-services/), [St Thomas’ Hospital](https://www.guysandstthomas.nhs.uk/our-services/emergency-department), [britische Notrufnummern](https://www.gov.uk/guidance/999-and-112-the-uks-national-emergency-numbers) und [Verhaltenshinweise für die U-Bahn](https://www.visitlondon.com/traveller-information/getting-around-london/london-tube). Für andere Reiseziele bleiben fehlende Datensätze sichtbar. Es gibt keine globale Krankenhaus- oder Tarifdatenbank.
- Die lokale Meldungsliste verwendet die publizierte Auswahl, wenn verfügbar, und den mitgelieferten Stand als Rückfall. Sie filtert auf jüngste Veröffentlichungen und den Ortsnamen als eigenes Wort, entfernt Duplikate und kennzeichnet den Ortsbezug per Schlagzeile. Die Liste belegt keine Vollständigkeit und keine fehlende Gefahr.
- Der Bericht scrollt nach der Erstellung zur Überschrift. Webcam-Vorschauen beanspruchen weniger Platz. Vier Sprachen, bestehende Verschlüsselung und stabile Pfade bleiben berücksichtigt.

## Infrastruktur und Grenzen

| Repository | `main` bei Prüfung | Befund |
| --- | --- | --- |
| smart-security-web | `eb16d9b` | Enthält V134.3, GitHub Pages liest `main`. Geschützte V139-Domain nutzt einen separaten Workflow. |
| smart-security-ai | `d1c853f` | Privates Intelligence-Service-Binding. Die tatsächliche Kontoberechtigung und die LIVE-Anbieter-Konfiguration waren nicht lesend überprüfbar. |
| smart-security-android | `88dec00` | Android-Test- und Release-Workflow vorhanden. Keine Änderung am Android-Code und kein Test auf einem echten Gerät. |
| smart-security-liveview | `f9c4791` | Separate LIVE VIEW-Seite über GitHub Pages auf `main`. |
| smart-security-liveview-api | `58492b5` | Separate produktive und Staging-Wrangler-Konfiguration. Die private Web-Route verwendet den bestehenden Kamera-Host. Direkte API-Antwort meldet `v134.1`, die Worker-UUID war nicht auslesbar. |

Die Web-, Backend- und Automations-Git-Bundles sind lokal geprüft. Die Backend-Sicherung hält den lokalen V138-Zweig `18141ec` fest. Die im Cloudflare-Protokoll belegte Backend-Version ist separat oben dokumentiert. Die Werkzeuge lesen keine produktiven Datenbanken. Für die spätere Abnahme sind der echte Zugriff mit einem autorisierten Konto, die zugehörige PREMIUM-Berechtigung, Wetter- und KI-Antworten sowie ein realer Gerätetest zu verifizieren.


## Lokale und lesende Prüfungen

- Web-Regression mit Chromium: 41 bestanden, 2 übersprungen (WebKit). Desktop, iPhone-, Android- und Tablet-Viewports sowie DE, EN, FR und IT. Die Testdaten decken Zürich–London, die KI-Antworten 200 und 403, eine teilweise Wetterprognose, lange Reisezeiträume, Quelle und Fehlerfall beim Warnfeed, verschlüsseltes Speichern, Löschen und Wiederöffnen ab. Teilen, Drucken, PDF, LIVE VIEW, AE INTELLIGENCE-Oberfläche, SMART ALERT, Sitzungswechsel, Datenschutz und Cache-Aktualisierung laufen als lokale Regression mit Fixtures.
- Backend-Regression: 19 bestanden im lokalen Quellstand `18141ec`.
- Geschützter Build, Build-Fingerabdrücke, exakt 27 bestehende öffentliche Pfade, unveränderte Kopie des SVG-Masters und Wrangler 4.170.0 Dry-Run bestanden.
- Lesende HTTP-Prüfung: Die alte SMART SECURITY-App antwortete mit HTTP 200 und sichtbarem V134.3. Die separate LIVE VIEW API antwortete mit HTTP 200 und Anbieterliste. Bei 10 km lieferte sie 8 Einträge in Winterthur einschliesslich Roter Turm, 50 in London und 9 in New York. Das prüft die separate API direkt, ohne Zugriff auf den geschützten Web-Worker.
- Der Netzwerkproxy blockierte den direkten Abruf der geschützten ALPINE EYE-Domain. Authentifizierte LIVE-Anmeldung, reale Kontoberechtigung, tatsächliche KI-Anfrage, LIVE-Open-Meteo-Prognose, physische Mobilgeräte und Web Analytics sind damit noch nicht abgenommen. Die automatisierte Prüfung des Kandidaten geschieht im [Entwicklungsworkflow](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47592482118).


## Externe Abnahme des Entwicklungszweigs

- Der [erste GitHub-Lauf](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47592482118) bestand die Browser- und Build-Prüfung. Der amtliche Warnfeed antwortete mit HTTP 301. Der [zweite Quellenbefund](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47592773819) bestätigte, dass der Redirect zum exakt gleichen Feed-Pfad auf `www.metoffice.gov.uk` führt und die Folgeantwort HTTP 200 liefert. Diese Antwort meldet den MIME-Typ `application/atom+xml`, enthält aber nachweislich einen RSS-Container.
- Der Adapter akzeptiert ausschliesslich den geprüften HTTPS-Hostwechsel, den amtlichen Pfad und ein XML-Format mit RSS-Container. Die [echte Quellenprüfung](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47592840573) war erfolgreich. Die in der UI sichtbaren Warnmeldungen selbst wurden mit einer Testwarnung geprüft. Die Quellenprüfung vermeidet personenbezogene Informationen und verwendet keine Cloudflare-Zugangsdaten.
