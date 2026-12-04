# ALPINE EYE SECURITY · Datenschutz-Freigabe

Der vollständige Entwurf in Deutsch, Englisch, Französisch und Italienisch liegt in `legal/privacy-copy.mjs`. Entwurfskennzeichnung und der doppelte Publikationsschalter bleiben bis zur Freigabe aktiv. Der Browser lädt für die Datenschutzseite keine Bilder, Webfonts, Skripte, Cookies oder Drittressourcen. Farben und Schrift folgen dem bestehenden ALPINE-EYE-Design.

## Vor persönlicher Freigabe

- Bestätigen, wer die Verarbeitung verantwortet, einschliesslich Rechtsname, Zustellanschrift und Datenschutzkontakt. Verbindliche Angaben zu Empfängern, Verarbeitungsländern, Garantien, Produktivprotokollen, Analytics, Kontolöschung und Aufbewahrung ergänzen.
- Die produktiven Einstellungen von Cloudflare Access und Analytics prüfen. Der Quellcode belegt potenzielle Integrationen, während der Laufzeitstatus von den vorhandenen Bindungen abhängt. Die Inventarliste enthält OpenStreetMap/Nominatim, Open-Meteo, Windy, GitHub und OpenAI. Zusätzliche Routen, Bildquellen, Übersetzungsdienste, Push und E-Mail hängen von Profil, Nutzeraktion und Konfiguration ab.
- Rechtsgrundlagen und Aufbewahrung je nach tatsächlichem Einsatz abgleichen. Siehe [EDÖB-Informationspflicht](https://www.edoeb.admin.ch/de/informationspflicht), [EDÖB-Auslandbekanntgabe](https://www.edoeb.admin.ch/de/bekanntgabe-von-personendaten-ins-ausland) und [DSGVO Art. 13](https://eur-lex.europa.eu/eli/reg/2016/679/oj).
- Letzter belegter geschützter LIVE-Deploy ist [47357915589](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47357915589) mit V137-Basis; es gibt spätere automatische Frontend-Läufe. Den tatsächlich aktiven Worker-Stand unmittelbar vor Veröffentlichung aus Cloudflare verifizieren. V138 ist über den separaten [Testdeploy](https://github.com/sebastiansalomonsvoboda/smart-security-web/actions/runs/47377486057) belegt. Die Änderung nur als Datenschutz-Patch auf den aktiv verifizierten LIVE-Stand übernehmen. Das gesamte V138-Profil mit dieser Freigabe zu veröffentlichen wäre ausserhalb des Umfangs.

## Abgleich des Kandidaten und persönliche Bestätigung

| Punkt | Was im Kandidaten belegt ist | Zur Freigabe bestätigen |
| --- | --- | --- |
| Verantwortlicher | Alle vier Texte tragen einen Platzhalter. Der geschäftliche Partnerkontakt bleibt leer. | Rechtsname und Rechtsform, veröffentlichbare Postanschrift, Datenschutz-E-Mail und gegebenenfalls separate E-Mail für Partneranfragen. Betreiberangaben auch für PANOMAX bestätigen. |
| Zugriff, Protokolle und Tracking | Worker verlangt Access. Ausgenommen ist nur der exakt konfigurierte Datenschutzpfad nach doppelter Freigabe. Die Datenschutzseite lädt keine Drittressourcen. Kandidat führt keine Werbe- oder Tracking-Aktivierung ein. | Tatsächlich aktive Access-Anmeldemethode und Sitzungsfrist, Access-, Worker- und Sicherheitsprotokolle mit Fristen, Analytics und eventuelle weitere Cloudflare- oder Kontodienste. |
| LIVE VIEW und Standortdienste | Kamera-Worker und Windy sind im Code vorgesehen. Weitere Dienste hängen von Funktion und Nutzeraktion ab. | Aktive Anbieter für Geo, Karten, Kamera, Routing, Übersetzung und Benachrichtigungen sowie Datenkategorien und Zwecke der produktiven Profile. |
| LIVE TRACKER | Zürcher CC0-Sensorfeed ist für V138 serverseitig vorbereitet, Suche lokal. FORTYSEVEN ist ein externer Betreiberlink. | Live-Abruf vor Freigabe abnehmen und diesen Abschnitt auf den tatsächlich veröffentlichten Stand zuschneiden. |
| KI, Berichte und Alarme | Offline-Pfad sowie getrennt schaltbare Online-KI, Reiseberichte und Alarme. Das geschützte V138-Testprofil ist vom produktiven Profil getrennt. | Welche Funktionen und Dienstleister in LIVE aktiv sind, ob Suche, Push oder E-Mail aktiv sind, welche Eingaben an wen gehen, Vertrags- und Aufbewahrungseinstellungen, tatsächliche Persistenz und Löschabläufe. |
| Ausland, Speicherung und Rechte | Die Entwürfe beschreiben die möglichen Empfängerkategorien und Rechte. Die öffentliche Seite speichert selbst keine Nutzereingaben. | Empfänger und Länder, Rollen, Verträge und Garantien, Fristen je Datenbestand, Löschablauf mit getrennten Fristen für Logs und Sicherungen, Rechtsgrundlagen je Vorgang und ggf. zuständige Aufsicht. |

Die Kontrolle der aufgeführten produktiven Einstellungen war aus dieser
Umgebung mangels autorisierten Zugriffs auf den aktiven Cloudflare- und
Anbieterstand nicht abschliessend möglich. Die dokumentierten erfolgreichen
GitHub-Workflows belegen historische Prüfungen bzw. Operationen. Sie ersetzen
keine Abfrage der aktuell aktiven Version. Das Einholen dieser Angaben benötigt
keinen Export, keine Wiederherstellung und keine Änderung einer produktiven
Datenbank.

## Veröffentlichung ausschliesslich nach Freigabe

1. Aktive LIVE-Web-Version als Rollback-Punkt festhalten. Nur Datenschutzdateien, Einstellungen-Build und den kleinen Worker-Pfad übertragen. Den Build mit `--enable-privacy` zusätzlich zu den bereits produktiv verwendeten Argumenten erstellen. Freigegebenen Text und Kontakt aktualisieren, `privacyPublicationReady` und `ALPINE_PRIVACY_PUBLIC` erst dann aktivieren. Die bestehenden Worker-Bindungen bleiben erhalten.
2. Die vorhandene Access-Anwendung und ihre gesamte Konfiguration dokumentieren. Verwende einen [exakten öffentlichen Pfad-Override](https://developers.cloudflare.com/api/resources/zero_trust/subresources/access/subresources/applications/methods/create/) `/datenschutz` ohne Wildcard, sofern er im verwendeten App-Typ unterstützt wird. Kein globales Bypass, keine weiteren freien Ressourcen und keine Änderung der Token-Audience. Der Worker prüft unabhängig den exakten Host und Pfad.
3. Anonym und im privaten Browser prüfen. `GET` und `HEAD` auf `/datenschutz` ergeben 200 ohne Redirect. `POST` liefert keine Seite. App, APIs, Assets und ähnliche Pfade wie `/datenschutz/` und `/datenschutz/test` bleiben geschützt. Angemeldet den Link unter **Mehr → Einstellungen → Rechtliches** in allen vier Sprachen prüfen. Die bestehende KI-, LIVE VIEW- und Offline-Funktion abnehmen.
4. Falls die vorhandene Access-Konfiguration eine app-spezifische Anpassung der Anmeldeseite erlaubt, den absoluten Link dort ergänzen. Eine kontoweite Seite, die andere Apps beeinflusst, bleibt unverändert. [Cloudflare-Anmeldeseiten](https://developers.cloudflare.com/cloudflare-one/reusable-components/custom-pages/access-custom-pages/)
5. Bei einem Fehler die Veröffentlichung stoppen und den exakten öffentlichen Pfad-Override zurücknehmen. Die aktive App-Version unverändert lassen.
6. Erst nach der anonymen HTTPS-Abnahme das sechsseitige PANOMAX-Original aktualisieren. ALPINE EYE SECURITY, Web-App, geplante Android- und iOS-Apps, FREE und PREMIUM, den öffentlichen Datenschutzlink und die bestätigten Betreiberangaben im Originalformular prüfen. Seitenzahl und Link verifizieren und das Formular ohne Zusatzberichte zur persönlichen Unterschrift bereitstellen.
