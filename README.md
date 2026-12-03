# smart-security-web
## ✦ SMART SECURITY V134 · Live View

`index.html#liveview` verwendet die vorhandene Ortsauflösung über Open-Meteo und Photon. GPS und manuelle Koordinaten bleiben verfügbar. Verfügbare Suchradien sind 1, 5, 10, 25, 50, 100 und 250 km. Die Vorauswahl ist 10 km. Auch bei leeren Ergebnissen bleibt der Radius gleich, bis der Nutzer eine neue Suche mit grösserem Radius startet oder die Schaltfläche zur Erweiterung wählt. Für 1 und 5 km ist der V134-Worker erforderlich. Die Anbieterwahl folgt dem Register aus der [Live View API](https://github.com/sebastiansalomonsvoboda/smart-security-liveview-api/pull/1). Bei einem älteren Worker funktionieren Windy-Suche und Offset-Paginierung weiterhin. Die vorhandenen externen Portallinks bleiben verfügbar.

Karten zeigen die Quelle und vorhandene Detail-, Zeitraffer- und Live-Player-Links. Wiederholte Treffer werden über Seiten hinweg zusammengeführt. Single, Quad und Matrix verwenden auf breiten Bildschirmen eine breitere Live-View-Ansicht. Auf schmalen Geräten hat Matrix höchstens zwei Spalten. Der Rest der App behält seinen bisherigen Rahmen.

### Automatisierte Browserprüfung

Mit Node.js 22 oder neuer im Repository ausführen.

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node --test test/liveview.test.cjs
```

Die sechs Tests prüfen Winterthur, Dubai und New York je mit Desktop- und iPhone-13-Abmessungen. Sie verwenden simulierte Geocoding-, Kamera- und Bildantworten. Abgedeckt sind Ortswahl, Koordinatenübergabe, Standardradius, alle Radiusoptionen, manuelle Radiuserweiterung, Duplikate, Nachladen, Quellen, Bilddialog, Matrix, Anbieterfilter und Wiederholung nach einem Ausfall. Für ein installiertes System-Chromium kann `CHROMIUM_PATH` gesetzt werden. Für WebKit im iPhone-Profil zuerst `npx playwright install webkit` ausführen und den Test mit `LIVEVIEW_WEBKIT=1` starten.

Die Branch-Tests wurden in Chromium ausgeführt. WebKit auf einem echten iPhone und die Prüfung mit echten Windy-Antworten bleiben offen. Die GitHub-Pages-Quelle ist `main`. Eine Produktionsfreigabe erfordert die ausdrückliche Zustimmung.

## V135 · Premium Intelligence

Der Entwicklungsbranch bietet eine BASIC-/PREMIUM-Vergleichsseite sowie SMART TRAVEL REPORT und SMART ALERT unter «Mehr → Infos & Premium». Die drei Seiten unterstützen DE, EN, FR und IT. Der Bericht kann lokal erstellt, gespeichert und gelöscht, über die Gerätefunktion geteilt und im Druckdialog als A4-PDF gespeichert werden. Unterkunft, Abreiseort und freie Präferenzen bleiben lokal. Die optionale KI erhält nach Zustimmung nur Reiseziel, Reisedaten, Sprache und das gewählte Reiseprofil. Der Bericht zeigt Originalquellen und Zeitangaben, soweit diese vorhanden sind. Es gibt eine Verknüpfung zur vorhandenen LIVE VIEW. Favoriten speichern den Anbieterlink lokal. Die automatische Kamera-Aktualisierung ist pro Ansicht optional und läuft bei sichtbarer, unveränderter Suche im Fünf-Minuten-Takt.

Der Quellenbericht verwendet vorhandene offizielle Reisehinweise, lokale Nachrichten aus dem bestehenden Feed, geprüfte Notrufdaten und die vorhandene Windy-Kameraschnittstelle. Die Checkliste variiert nach Reisedauer und Unterkunft. Weltweite Livepreise, Krankenhausdaten, Kulturinformationen und amtliche Unwetterwarnungen sind noch nicht mit bestätigten Quellen verbunden. Die entsprechenden Felder zeigen fehlende Daten ausdrücklich.

Standardmässig ist das neue Backend in `v135-config.json` deaktiviert. In einer autorisierten Staging-Umgebung kann die same-origin Route `/api/v135` über den getrennten Worker aus dem [V135-Backend-Branch](https://github.com/sebastiansalomonsvoboda/smart-security-ai/tree/v135-premium-intelligence/v135) angeschlossen werden. SMART ALERT benötigt diesen Worker mit Access, D1 und Cron. Der Premium-Preisvergleich zeigt geplante Preise. Die bestehenden Funktionen bleiben über ihre produktiven Einstiege verfügbar.

Die Chromium-Suite `node --test test/*.test.cjs` prüft die bestehende LIVE VIEW sowie neue Abläufe bei Desktop-, iPhone-, Android- und Tablet-Abmessungen. Sie verwendet simulierte Quellen und einen simulierten Staging-Worker. Authentifizierung, D1, Push und E-Mail müssen vor einer Produktionsfreigabe in einer separat provisionierten Cloudflare-Testumgebung mit den zugelassenen Anbietern geprüft werden.

### Cloudflare-Staging für V135

Der separate Worker unter `staging/` erzeugt mit `node staging/build.mjs` seine eigenen Assets, aktiviert die private Service Binding für die V135-API und stellt LIVE VIEW im Staging über einen authentifizierten Lesezugang zur vorhandenen Kamera-API bereit. Die Standardkonfiguration der produktiven Web-App bleibt unverändert. Das [Staging-Runbook](https://github.com/sebastiansalomonsvoboda/smart-security-ai/blob/v135-premium-intelligence/v135/STAGING.md) beschreibt alle Dashboard-Einstellungen, zulässigen Berechtigungen und Abnahmeschritte.

## ALPINE EYE · V135 Rebranding

Die Web-Oberfläche bereitet ALPINE EYE als Textmarke in der kompakten Kopfzeile vor. Der freigegebene AE-Logo-Master war in den verfügbaren Projektdateien nicht vorhanden und wurde angefordert. Es wurden keine Ersatzgrafiken angelegt. Bestehende App-Icons, das E-Book und historische PDF-Marken bleiben bis zur Freigabe ihrer jeweiligen Originaldateien unverändert.

Im goldenen Startseitenbereich führen Notruf, AE INTELLIGENCE und LIVE VIEW in einer Zeile zu den bestehenden Funktionen. Der Offline-Safety-Bot bleibt über seinen Schnellzugriff und die untere Navigation erreichbar. Unter «Mehr» finden sich acht Einträge im zweispaltigen Raster, einschliesslich TRAVEL REPORT, SMART ALERT und AE PREMIUM. Das bestehende Partnerfeld ist inaktiv. Die aktualisierten Beschriftungen sind auf DE, EN, FR und IT verfügbar.

Die vom Betreiber gemeldete erfolgreiche Access-Anmeldung vom 03.12.2026 um 01:21:36 ist festgehalten. Der öffentliche Staging-Endpunkt ist laut Betreiber zurzeit unerreichbar. Dieser Branch enthält ausschliesslich die lokal geprüfte Web-Oberfläche. Die Staging-Sperre, Worker-Namen, Secrets und Monetarisierung wurden nicht geändert. Vor einer späteren Staging-Abnahme sind der unveränderte AE-Logo-Master und ein erreichbarer geschützter Host erforderlich.

Geprüft: 13 lokale Tests bestanden, darunter zehn Chromium-Browserläufe in DE, EN, FR und IT mit iPhone-, Android-, Tablet- und Desktop-Profilen. Bei 320 und 390 Pixel Breite bleiben die drei Aktionen in einer Zeile und der Partnerbereich sichtbar. Die lokalen Tests decken Navigation, bestehende LIVE-VIEW-Funktionen sowie die Staging-Zugriffssperre ab. Es fand kein Cloudflare-Deployment und kein Live-Staging-Test statt.
