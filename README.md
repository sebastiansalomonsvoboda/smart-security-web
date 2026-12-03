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

Die kompakte App-Kopfzeile bindet den freigegebenen AE-Logo-Master `icons/ALPINE_EYE_Master.svg` im Originalseitenverhältnis ein. Die Schriftfamilie beginnt mit Avenir Next und fällt auf Avenir oder die Systemschrift zurück, wenn die jeweilige Schrift auf dem Gerät fehlt.

**Offen sind die freigegebenen AE-App-Icons.** Manifest, Startbildschirm und Benachrichtigungen nutzen weiterhin die vorhandenen SMART SECURITY Icons. Für E-Book und historisches PDF-Material gelten die bestehenden Originaldateien.

Im goldenen Startseitenbereich führen Notruf, AE INTELLIGENCE und LIVE VIEW in einer Zeile zu den bestehenden Funktionen. Der Offline-Safety-Bot bleibt über seinen Schnellzugriff und die untere Navigation erreichbar. Unter «Mehr» finden sich acht Einträge im zweispaltigen Raster, einschliesslich TRAVEL REPORT, SMART ALERT und AE PREMIUM. Das bestehende Partnerfeld ist inaktiv. Die aktualisierten Beschriftungen sind auf DE, EN, FR und IT verfügbar.

Die vom Betreiber gemeldete erfolgreiche Access-Anmeldung vom 03.12.2026 um 01:21:36 ist festgehalten. Laut Betreiber ist der öffentliche Staging-Endpunkt derzeit unerreichbar. Die spätere Staging-Abnahme benötigt einen erreichbaren geschützten Host und die D1-Migration `0003_report_jobs.sql`.

Der Browser gibt der Berichtsanfrage insgesamt bis zu 45 Sekunden. Er fragt laufende Berichte im angegebenen Abstand erneut ab und wiederholt einen vorübergehenden Netzwerk- oder Gateway-Fehler einmal innerhalb dieser Frist. Die getrennten Quellenabrufe beginnen parallel. Das Backend hat 30 Sekunden für die KI-Anfrage.

Lokal bestanden 13 von 13 Web-Tests. Die Chromium-Suite prüft iPhone-, Android-, Tablet- und Desktop-Profile, DE, EN, FR und IT, die Original-SVG-Proportionen, die bestehende LIVE VIEW und den Staging-Zugriffsschutz. Der TRAVEL-REPORT-Test auf dem iPhone-Profil simuliert einen 503, einen laufenden Auftrag und eine anschliessende KI-Antwort nach 12,5 Sekunden. Für die visuelle Prüfung von Avenir Next auf einem physischen Apple-Gerät und die Abnahme mit Cloudflare und echter KI steht der nächste geschützte Staging-Lauf aus.

### App-Icons und Favicons für die geschützte Abnahme

Das V135-Manifest führt «Alpine Eye» als Anzeigenamen und Kurzname. Die Manifest-ID und der Startpfad bleiben `./`. Der Apple-Touch-Link, die Manifest-Icons und das Benachrichtigungsicon zeigen vorläufig auf die vorhandenen SMART-SECURITY-PNGs. Im V135-HTML ist kein eigenes Favicon verlinkt und im Manifest ist kein Maskable-Icon eingetragen.

Sobald die freigegebenen Dateien vorliegen, die freigegebenen Standard-PNGs (192 und 512 px) im Manifest mit `purpose: "any"` eintragen. Separat freigegebene Maskable-PNGs mit `purpose: "maskable"` hinterlegen und prüfen, dass das Monogramm in der mittleren kreisförmigen Sicherheitszone bleibt. Danach das freigegebene Apple Touch Icon (180 px) und die Favicons in `index.html` verlinken sowie den Icon-Pfad in `sw.js` auf die freigegebene Benachrichtigungsgrafik umstellen. Der Build kopiert das gesamte Verzeichnis `icons/`. Der SVG-Master in der Kopfzeile bleibt unverändert.

Der Service Worker verarbeitet Push und Benachrichtigungsklicks. Er hat keinen Fetch-Handler und nutzt keinen Cache Storage. Deshalb gibt es keine Cache-Version zu erhöhen. Bei der Icon-Freigabe neue Dateinamen verwenden und eine Neuinstallation sowie das Update einer vorhandenen Installation auf iOS und Android getrennt prüfen.
