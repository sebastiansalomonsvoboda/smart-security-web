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
   freigegebene Eintrag mit passendem Geltungsbereich. Zum globalen Abschalten genügt `enabled: false`.

Für Affiliate-Links dürfen nur feste Partnerkennungen verwendet werden. Die App
ergänzt keine Nutzer-, Standort-, Länder- oder Suchdaten. Kreativtexte werden
als Text gerendert. Die Anzeigen setzen keine Cookies, nutzen keinen
Browserspeicher und laden keine externen Ressourcen. Werbelinks senden keinen
Referrer. Nach einem Klick gelten die Datenschutzbedingungen der Zielseite.

Der Bereich „Werbepartner werden“ befindet sich unter „Mehr“. In
`partnerEmail` kann eine freigegebene geschäftliche Kontaktadresse hinterlegt
werden. Der Link öffnet das lokale E-Mail-Programm und erfasst selbst keine Daten.
Bis dahin zeigt die App einen Hinweis zur noch ausstehenden Einrichtung.

## Sponsoring-Pakete und Preise

Die Partnerübersicht unter „Mehr“ zeigt Bronze, Silber, Gold und Premium mit
ihren Flächen und Zielmärkten auf Deutsch, Englisch, Französisch und Italienisch.
Affiliate-Kooperationen sind im Inventar als eigenes Format aufgeführt. Die
angezeigten Flächen stehen unter Verfügbarkeits- und Freigabevorbehalt. Der
Katalog bleibt bei deaktivierter Werbung erreichbar.

Preise in `prices[paket][währung][laufzeit]` als Zahlen in Währungseinheiten
hinterlegen. Die Paket-Schlüssel sind `bronze`, `silver`, `gold` und `premium`.
Unterstützt werden `CHF`, `EUR` und `USD` sowie `monthly` und `yearly`. Jahrespreise
sind Gesamtbeträge für ein Jahr. Die Währungsauswahl zeigt die hinterlegten
Beträge ohne Wechselkursrechnung. Fehlende oder ungültige Preise erscheinen als
„Auf Anfrage“. Alle 24 Preisfelder werden mit `null` ausgeliefert. Anfragen
laufen über die freigegebene Kontaktadresse.

## Geografischer Geltungsbereich

Ein Kampagneneintrag kann ein Feld `scope` enthalten.

| Typ | Konfiguration | Anwendung |
| --- | --- | --- |
| International | `{ type: 'international' }` oder kein Feld | Startseite, Reiselage oder LIVE VIEW |
| National | `{ type: 'national', country: 'CH' }` | Reiselage für das ausgewählte Land |
| Regional | `{ type: 'regional', country: 'CH', regions: ['Zürich'] }` | Reiselage für das ausgewählte Land und einen passenden Orts- oder Regionswert |

Der Abgleich nutzt die aktuelle Reisezielauswahl lokal im Browser. Er verwendet
keine IP-Adresse, fragt keinen Standort ab und greift auf keine LIVE-VIEW-Suche
zu. Namen werden ohne Beachtung von Groß- und Kleinschreibung verglichen.
Reiseziele werden weder an Kampagnen-URLs angehängt noch in Statistikdaten
übernommen. Die Reihenfolge im Kampagnenkatalog legt die Priorität fest.
Beispielsweise kann eine regionale Kampagne vor den nationalen und
internationalen Alternativen eingetragen werden.

## Statistik vorbereiten

`statistics.enabled` ist standardmäßig aus und wirkt nur, wenn Werbung ebenfalls
freigegeben ist. In einer isolierten Testumgebung kann nach Aktivierung die
Momentaufnahme mit `window.ssMonetizationStatistics()` ausgelesen werden. Dafür
benötigt die Kampagne eine feste, eindeutige `id` aus Kleinbuchstaben, Ziffern
und Bindestrichen mit maximal 64 Zeichen. Die ID darf keine personenbezogenen
Daten enthalten.

Eine Impression wird gezählt, wenn mindestens 50 % der Anzeige im sichtbaren
Viewport liegen, höchstens einmal pro Kampagne, Fläche und Format pro geladenem
Dokument. Klicks zählen bei tatsächlicher Linkaktivierung per Maus oder
Tastatur, einschließlich Mittelklick. Die Zähler bleiben im Arbeitsspeicher
des Dokuments und werden beim Neuladen zurückgesetzt. Es gibt keine
Übertragung, keine Cookies, keine Speicherung im Browserprofil und keine
Besucherkennungen. Die Momentaufnahme enthält nur Kampagnen-ID, Fläche, Format,
Impressionen und Klicks. Sie liefert keine Reichweitenmessung über mehrere
Besuche oder Geräte hinweg.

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
