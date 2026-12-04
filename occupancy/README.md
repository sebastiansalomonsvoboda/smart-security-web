# LIVE TRACKER · GLOBAL OCCUPANCY

Das Modul liegt unter «Mehr → LIVE TRACKER». LIVE VIEW und seine Kamera-API sind unabhängig davon.

## Freigabestand

| Standort | Status |
|---|---|
| Heisser Brunnen Baden | Keine autorisierten aggregierten Zähldaten und kein empirisch validiertes Modell verfügbar. |
| Heisser Brunnen Ennetbaden | Keine autorisierten aggregierten Zähldaten und kein empirisch validiertes Modell verfügbar. |
| FORTYSEVEN Thermalbad Baden | Offizielle Website verlinkt. Keine dokumentierte, freigegebene Schnittstelle für die Weiterverwendung verifiziert. |

FORTYSEVEN bestätigt im [offiziellen FAQ](https://www.fortyseven.ch/en/contact), dass die Auslastung auf der eigenen Website angezeigt wird. Diese Anzeige belegt kein Recht zur automatischen Abfrage, Weiterverwendung oder Umrechnung in Personen. Vor einer Anbindung beim Betreiber Berechtigung, dokumentierten Datenzugang, Einheit, Unsicherheitsdefinition und Aktualität bestätigen. Die [Stadt Baden](https://www.baden.ch/de/home/politik-verwaltung/medien/aktuelle-meldungen.html/901/news/11256/newsarchive/1) und [Gemeinde Ennetbaden](https://www.ennetbaden.ch/freizeit/heisse-brunnen/) dokumentieren die Standorte. Die geprüften Seiten liefern keine Besucherzählung.

## Erweiterung nach Quellenfreigabe

1. Standort mit stabiler ID, Anzeigeort und ISO-Ländercode in `data.mjs` registrieren. `source` erst nach dokumentierter Freigabe setzen. Die geprüfte Quelle enthält `name`, `method`, `quality` und `maxAgeMs`. Die Qualitätseinstufung muss nachvollziehbar belegt sein.
2. Einen privaten Provider-Worker als Service Binding `OCCUPANCY` anbinden. Das ist ein interner ALPINE-EYE-Vertrag und keine externe Anbieter-API. Der Adapter liefert pro bestätigtem Standort die aggregierten Felder `min`, `max`, `uncertainty`, `method` und `updatedAt` aus dem vereinbarten Feed oder Modell. `updatedAt` gibt den Beobachtungs- oder Prognosestand in UTC an. Die Unsicherheit wird als Abweichung in Personen angezeigt und muss nach der Anbietermethodik bestimmbar sein. Fehlende, veraltete oder ungültige Werte werden unterdrückt. Pro Quelle erfolgt eine getrennte zeitlich begrenzte Abfrage.
3. Daten beim Provider aggregieren. Nur freigegebene Zeitfenster und Bereiche übermitteln, bei kleinen Gruppen nötigenfalls Werte unterdrücken. Die Bereitstellung enthält keine Personenmerkmale, Kameraaufnahmen, Geräte-IDs oder individuellen Ereignisdaten. Bei Modellquellen die Validierung, Fehlergrenzen und Grenzen der Übertragbarkeit festhalten. Keine Prozentzahl ohne dokumentierte Bemessungsgrundlage in Personen umrechnen.

Lokal wird ohne bestätigte Quelle kein Feed abgerufen. Der private Staging-Endpunkt prüft Access vor jeder Serverabfrage. Tests verwenden künstliche Fixtures ausschliesslich für die Validierung. Sie gelangen nicht in den ausgelieferten Standortkatalog.

## Anzeige und öffentliche Informationsquellen

Die drei Karten unterscheiden Standortinformationen, externe Auslastungsanzeige und tatsächlich angebundene Live-Messung. Ein Gedankenstrich zeigt fehlende Messwerte an, nicht null Personen. Die FORTYSEVEN-Anzeige kann auf der Betreiberseite geöffnet werden; für Baden und Ennetbaden sind die offiziellen Standortseiten verlinkt. Diese Links werden nicht als Messdaten behandelt. Die Darstellung bleibt viersprachig und führt zurück zu LIVE VIEW.

### V138-Finalisierung

Der bisherige Laufzeitpfad lud die öffentliche FORTYSEVEN-HTML-Seite und suchte nach einem Prozentsatz neben «Besucheraufkommen». Für jede nicht passende Anzeige gab der Code lediglich keinen Wert zurück. Der einmalige direkte HTTP-Test aus der Entwicklungsumgebung scheiterte bereits am Egress-Proxy. Der öffentlich abrufbare Seitenindex enthält «Aktuelle Gästeanzahl», aber keinen dazugehörigen Wert im geprüften Ausschnitt. Das FAQ bestätigt die Betreiberanzeige in der Seitenleiste. Ein Ausfall beim Betreiber oder ein bestimmtes Widget-Format lassen sich daraus nicht ableiten.

Der alte HTML-Abruf wurde wegen fehlender dokumentierter Freigabe aus dem Kandidaten entfernt. Die Karte führt weiterhin zur offiziellen Anzeige. Ohne registrierte Quelle ruft der Client keinen leeren internen Feed periodisch ab. Anbieterfreigabe und dokumentierter Abruf bleiben Voraussetzung für die direkte Anzeige. Ein Testzugang sollte die Einheit, den Erfassungszeitpunkt, die Aktualisierungsfrequenz, die Freigabe zur Weiteranzeige und nötige Cache-Limits klären. Für die öffentlichen Brunnen sind die Gemeinden die Ansprechpartner für autorisierte, aggregierte Zählwerte. Besucherbewertungen und Reservierungsverfügbarkeit ersetzen keine Messung.
