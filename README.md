# smart-security-web
## ✦ SMART SECURITY V134 · Live View

`index.html#liveview` verwendet die vorhandene Ortsauflösung über Open-Meteo und Photon. GPS und manuelle Koordinaten bleiben verfügbar. Die Suche lädt schrittweise weitere Kameras bzw. erweitert bei leeren Treffern den Radius bis 250 km. Die Anbieterwahl folgt dem Register aus der [Live View API](https://github.com/sebastiansalomonsvoboda/smart-security-liveview-api/pull/1). Bei einem älteren Worker funktionieren Windy-Suche und Offset-Paginierung weiterhin. Die vorhandenen externen Portallinks bleiben verfügbar.

Karten zeigen die Quelle und vorhandene Detail-, Zeitraffer- und Live-Player-Links. Wiederholte Treffer werden über Seiten und Radiuserweiterungen hinweg zusammengeführt. Single, Quad und Matrix verwenden auf breiten Bildschirmen eine breitere Live-View-Ansicht. Auf schmalen Geräten hat Matrix höchstens zwei Spalten. Der Rest der App behält seinen bisherigen Rahmen.

### Automatisierte Browserprüfung

Mit Node.js 22 oder neuer im Repository ausführen.

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node --test test/liveview.test.cjs
```

Die sechs Tests prüfen Winterthur, Dubai und New York je mit Desktop- und iPhone-13-Abmessungen. Sie verwenden simulierte Geocoding-, Kamera- und Bildantworten. Abgedeckt sind Ortswahl, Koordinatenübergabe, Radiuserweiterung, Duplikate, Nachladen, Quellen, Bilddialog, Matrix, Anbieterfilter und Wiederholung nach einem Ausfall. Für ein installiertes System-Chromium kann `CHROMIUM_PATH` gesetzt werden. Für WebKit im iPhone-Profil zuerst `npx playwright install webkit` ausführen und den Test mit `LIVEVIEW_WEBKIT=1` starten.

Die Branch-Tests wurden in Chromium ausgeführt. WebKit auf einem echten iPhone und die Prüfung mit echten Windy-Antworten bleiben offen. Die GitHub-Pages-Quelle ist `main`. Eine Produktionsfreigabe erfordert die ausdrückliche Zustimmung.
