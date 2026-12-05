# ALPINE EYE SECURITY · Datenschutz-Freigabe

Der vollständige Entwurf in Deutsch, Englisch, Französisch und Italienisch liegt in `legal/privacy-copy.mjs`. Entwurfskennzeichnung und der doppelte Publikationsschalter bleiben bis zur Freigabe aktiv. Der Browser lädt für die Datenschutzseite keine Bilder, Webfonts, Skripte, Cookies oder Drittressourcen. Farben und Schrift folgen dem bestehenden ALPINE-EYE-Design.

## Vor persönlicher Freigabe

- Bestätigen, wer die Verarbeitung verantwortet, einschliesslich Rechtsname, Zustellanschrift und Datenschutzkontakt. Verbindliche Angaben zu Empfängern, Verarbeitungsländern, Garantien, Produktivprotokollen, Analytics, Kontolöschung und Aufbewahrung ergänzen.
- Die produktiven Einstellungen von Cloudflare Access und Analytics prüfen. Der Quellcode belegt potenzielle Integrationen, während der Laufzeitstatus von den vorhandenen Bindungen abhängt. Die Inventarliste enthält OpenStreetMap/Nominatim, Open-Meteo, Windy, GitHub und OpenAI. Zusätzliche Routen, Bildquellen, Übersetzungsdienste, Push und E-Mail hängen von Profil, Nutzeraktion und Konfiguration ab.
- Rechtsgrundlagen und Aufbewahrung je nach tatsächlichem Einsatz abgleichen. Siehe [EDÖB-Informationspflicht](https://www.edoeb.admin.ch/de/informationspflicht), [EDÖB-Auslandbekanntgabe](https://www.edoeb.admin.ch/de/bekanntgabe-von-personendaten-ins-ausland) und [DSGVO Art. 13](https://eur-lex.europa.eu/eli/reg/2016/679/oj).
- Letzter belegter geschützter LIVE-Deploy ist [47357915589](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47357915589) mit V137-Basis; es gibt spätere automatische Frontend-Läufe. Den tatsächlich aktiven Worker-Stand unmittelbar vor Veröffentlichung aus Cloudflare verifizieren. V138 ist über den separaten [Testdeploy](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47377486057) belegt. Die Änderung nur als Datenschutz-Patch auf den aktiv verifizierten LIVE-Stand übernehmen. Das gesamte V138-Profil mit dieser Freigabe zu veröffentlichen wäre ausserhalb des Umfangs.

## Veröffentlichung ausschliesslich nach Freigabe

1. Aktive LIVE-Web-Version als Rollback-Punkt festhalten. Nur Datenschutzdateien, Einstellungen-Build und den kleinen Worker-Pfad übertragen. Den Build mit `--enable-privacy` zusätzlich zu den bereits produktiv verwendeten Argumenten erstellen. Freigegebenen Text und Kontakt aktualisieren, `privacyPublicationReady` und `ALPINE_PRIVACY_PUBLIC` erst dann aktivieren. Die bestehenden Worker-Bindungen bleiben erhalten.
2. Die vorhandene Access-Anwendung und ihre gesamte Konfiguration dokumentieren. Verwende einen [exakten öffentlichen Pfad-Override](https://developers.cloudflare.com/api/resources/zero_trust/subresources/access/subresources/applications/methods/create/) `/datenschutz` ohne Wildcard, sofern er im verwendeten App-Typ unterstützt wird. Kein globales Bypass, keine weiteren freien Ressourcen und keine Änderung der Token-Audience. Der Worker prüft unabhängig den exakten Host und Pfad.
3. Anonym und im privaten Browser prüfen. `GET` und `HEAD` auf `/datenschutz` ergeben 200 ohne Redirect. `POST` liefert keine Seite. App, APIs, Assets und ähnliche Pfade wie `/datenschutz/` und `/datenschutz/test` bleiben geschützt. Angemeldet den Link unter **Mehr → Einstellungen → Rechtliches** in allen vier Sprachen prüfen. Die bestehende KI-, LIVE VIEW- und Offline-Funktion abnehmen.
4. Falls die vorhandene Access-Konfiguration eine app-spezifische Anpassung der Anmeldeseite erlaubt, den absoluten Link dort ergänzen. Eine kontoweite Seite, die andere Apps beeinflusst, bleibt unverändert. [Cloudflare-Anmeldeseiten](https://developers.cloudflare.com/cloudflare-one/reusable-components/custom-pages/access-custom-pages/)
5. Bei einem Fehler zuerst den öffentlichen Pfad-Override zurücknehmen. Falls nötig die zuvor aktive Web-Version wieder aktivieren. Keine Änderung an D1, R2, KI-Worker, anderen Apps oder alten Plattformen.
6. Erst nach der anonymen HTTPS-Abnahme auf Seite 5 des sechsseitigen offiziellen PANOMAX-Originals den freigegebenen Link ergänzen und den Nachreichungsvermerk entfernen. Seiten 1–4 und 6 unverändert übernehmen. Dateiversion, Seitenzahl und Link auf Seite 5 prüfen. Das PDF bleibt ein reines Formular.

## Gebündelte persönliche Bestätigung

Die Betreiberidentität und die Kontaktangaben liegen bereits vor und sind im privaten Entwurf erfasst. Erneut zu bestätigen sind nur die noch offenen Betriebsangaben.

- **Cloudflare und Statistik.** Aktive Reichweitenmessung, Beacon-Injektion, gegebenenfalls weitere Tracker, Zwecke und Logs inklusive verbindlicher Aufbewahrungsfrist. Die Access-Sitzungsdauer ist separat von der Protokollaufbewahrung zu behandeln.
- **Verarbeitung und Empfänger.** Für die überprüften LIVE-Funktionen einschliesslich Geo, Karten, Wetter, Kameras, Übersetzungen, KI, Push und E-Mail die tatsächlich verwendeten Anbieter und relevanten Auslandsstaaten bzw. vertraglichen Schutzgarantien bestätigen. Der lesende Inventarlauf kann Cloudflare-Bindungen bestätigen, aber keine Verträge oder Drittanbieter-Aufbewahrung.
- **Löschung und Fristen.** Produktive D1-Daten, Access-/Worker-Protokolle, KI-Quoten, KI-Anbieteraufbewahrung und getrennt die tatsächlich aktive Backup-Aufbewahrung bestätigen. Der R2-Probebetrieb mit einer harmlosen Datei bleibt von produktiven Datensicherungen getrennt.
- **PANOMAX.** Das sechsseitige Original enthält die Web-App, Android und iOS als geplante Apps sowie FREE/PREMIUM. Seite 5 braucht nach dem HTTP-200-Nachweis den Datenschutzlink. Die kommerzielle Beschreibung soll die Nutzung in den sechs Kombinationen als beantragten Lizenzumfang formulieren. Schriftliche PANOMAX-Freigabe und Konditionen bleiben separat.

## Ergebnis des freigegebenen LIVE-Abgleichs

Der [abgeschlossene Lauf 47443443644](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47443443644) bestätigte den Web-Worker `08c6dc1a-734b-49c0-a98d-a63657e88d5b` mit 100 Prozent Traffic und die exakte Access-Anwendung für `security.alpine-eye.com` mit 24 Stunden Sitzungsdauer. Der Lauf listete weder V138-Online-KI noch die geprüften Runtime-Bindungen für OpenAI, VAPID, Resend, Alert-Polling und Wetter als vorhanden. Der Abgleich erfasst Worker-Konfiguration, keine Aufrufhistorie oder vertraglichen Providerzusagen. Die RUM-Abfrage lieferte HTTP 403. Damit bleibt Web Analytics auf Konto- bzw. Hostebene unbestätigt.

### Noch erforderliche Angaben vor der Textfreigabe

- Status von Web Analytics, automatischer Beacon-Injektion und etwaigen weiteren Statistikdiensten für den LIVE-Host. Ein Screenshot oder die Statusangaben der [Web-Analytics-Übersicht](https://dash.cloudflare.com/?to=/:account/web-analytics) genügen.
- Tatsächlich aktive Aufbewahrung von Access- und Worker-Logs inklusive allfälliger Weiterleitung sowie die verbindliche Lösch- und Aufbewahrungspraxis für LIVE-Daten und Sicherungen. Cloudflare dokumentiert 24 Stunden für Access-Logs im Gratisplan sowie drei Tage für Free Workers Logs, sofern letztere aktiviert sind. Der Lauf hat weder aktivierte Protokollsammlung noch externe Weiterleitung oder eigene Fristen belegt. [Access-Logs](https://developers.cloudflare.com/cloudflare-one/insights/logs/) · [Workers Logs](https://developers.cloudflare.com/workers/platform/pricing/)
- Empfängerstaaten und tatsächlich verwendete Garantien aus dem Cloudflare-Vertrag und den Bedingungen der aktiv verwendeten externen Anbieter. Diese Angaben können nicht aus Worker-Variablen ermittelt werden. Die Betreiberangaben sind bestätigt und müssen nicht nochmals eingegeben werden.

Der optionale Bereich «Werbepartner werden» gehört zum freigegebenen Datenschutz-Build und führt zum dort veröffentlichten Kontakt. Es werden keine Anzeigen, Tracking-Codes, Pakete oder Kaufmöglichkeiten aktiviert.
