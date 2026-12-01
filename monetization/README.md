# Monetarisierung

Die statische App liest die zentrale Konfiguration aus [config.js](config.js). In der
ausgelieferten Fassung sind der Hauptschalter und alle Flächen aus, und der
Kampagnenkatalog ist leer. Eine Konfigurationsänderung wird nach Auslieferung des
neuen Stands und Neuladen der App wirksam.

## Kampagnen und Freigabe

1. Zielseite, Format, Beschriftung und Datenschutzbedingungen der Kampagne prüfen.
2. Nach ausdrücklicher Freigabe einen Eintrag in `campaigns` ergänzen. Er braucht
   `approved: true`, eine `surface` (`home`, `travel` oder `liveview`), ein
   `format` (`banner`, `sponsor` oder `affiliate`), eine absolute HTTPS-`url`
   und `translations` mit `title` und `description` pro Sprache. Die
   App-Sprache wird zuerst berücksichtigt, dann Englisch und Deutsch.
3. Die passende Fläche unter `placements` und den Hauptschalter `enabled` auf
   `true` setzen. Pro Fläche und Format erscheint der erste gültige,
   freigegebene Eintrag. Zum globalen Abschalten genügt `enabled: false`.

Für Affiliate-Links dürfen nur feste Partnerkennungen verwendet werden. Die App
ergänzt keine Nutzer-, Standort-, Länder- oder Suchdaten. Kreativtexte werden
als Text gerendert. Die Anzeigen setzen keine Cookies, nutzen keinen
Browserspeicher und laden keine externen Ressourcen. Werbelinks senden keinen
Referrer. Nach einem Klick gelten die Datenschutzbedingungen der Zielseite.

Der Bereich „Werbepartner werden“ befindet sich unter „Mehr“. In
`partnerEmail` kann eine freigegebene geschäftliche Kontaktadresse hinterlegt
werden. Der Link öffnet das lokale E-Mail-Programm und erfasst selbst keine Daten.
Bis dahin zeigt die App einen Hinweis zur noch ausstehenden Einrichtung.

## Google AdSense vorbereiten

Nach Betreiberfreigabe und Prüfung der Domain im AdSense-Konto die manuell
erstellten Anzeigenblöcke den drei erlaubten Flächen zuordnen. Die bestätigten
Publisher- und Anzeigenblock-IDs und gegebenenfalls den von Google
bereitgestellten `ads.txt`-Eintrag ergänzen. Für eine spätere Einbindung die
Einwilligung über eine passende Google-zertifizierte CMP einholen, wo dies
erforderlich ist. Die Skriptfreigabe an Einwilligungsstatus und Betreiberfreigabe
binden und Widerruf, Ablehnung und Ausfall testen.

AdSense nur in einem separat geladenen Werbekontext auf erlaubten Seiten
einbinden. Ein seitenweit geladenes Skript bliebe in der Einseiten-App bei der
Navigation zu SOS und Safety-Bot aktiv. Google Auto Ads, globale
Anzeigenskripte und automatische Platzierung sind deshalb für diese App
ungeeignet. Der aktuelle Stand enthält keine Google-IDs, keine Anzeigenanfragen
und keine Einwilligungssimulation.

## Tests

`node --test tests/monetization.test.cjs` benötigt Node.js, ein lokal
auflösbares Playwright und Chromium. Bei Bedarf mit `CHROMIUM_PATH` auf eine
installierte Chromium-Datei verweisen. Die Browser-Tests starten einen lokalen
Server und simulieren externe App-Dienste. Kampagnen werden ausschließlich
im Testbrowser gesetzt.
