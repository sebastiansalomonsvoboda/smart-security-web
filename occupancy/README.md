# LIVE TRACKER · Quellen und Prüfung

## Fehlerursache

Der geschützte V137-Code registriert genau drei Standorte mit `source: null`.
FORTYSEVEN läuft über einen Sonderweg. Der Worker lädt die Betreiber-Startseite
und sucht im HTML nach einer Ziffernfolge vor „Besucheraufkommen“. Weiterleitungen,
HTTP-Fehler, Zeitüberschreitungen, abweichende HTML-Inhalte und ein fehlender
Wert fallen auf dieselbe leere Antwort zurück. Der Browser meldet dafür
„Messwert fehlt“. Der Zeitstempel dieses Pfads war der Abrufzeitpunkt des HTML,
ohne Nachweis des tatsächlichen Messstands. Die angekündigte Anzeige ist beim
Betreiber im Browser sichtbar. Ein stabiler Datenvertrag für ihre Nutzung
durch Dritte ist im Projekt nicht dokumentiert.

Der neue Worker ruft das FORTYSEVEN-HTML nicht mehr automatisiert ab. Die Karte
verlinkt die offizielle Anzeige und die FAQ. Die technische Herkunft auf
Betreiberseite, ihr Zugriffsvertrag und eine Freigabe für die Wiederverwendung
sind offen. Die Recherche konnte die FAQ und den auf der Startseite bezeichneten
Anzeigebereich bestätigen. Die Cloud blockierte den direkten HTTP-Zugriff vor
der Verbindung zum Betreiber. Damit lässt sich der Laufzeitendpunkt aus dieser
Umgebung nicht unabhängig bestätigen.

## Registrierte Quellen

| Standorte | Quelle und Aussage |
| --- | --- |
| FORTYSEVEN Thermalbad Baden | [Betreiberanzeige](https://www.fortyseven.ch/) und [FAQ](https://www.fortyseven.ch/kontakt). Externer Link, keine freigegebene Schnittstelle bestätigt. |
| Heisse Brunnen Baden und Ennetbaden | [Bagni Popolari](https://bagnopopolare.ch/projekte/heisse-brunnen/) und [Gemeinde Ennetbaden](https://www.ennetbaden.ch/freizeit/heisse-brunnen/). Standortinformationen, keine bestätigten Live-Zähler. |
| Hallenbäder Bläsi, Bungertwies, City, Leimbach und Oerlikon sowie Wärmebad Käferberg | [Stadt Zürich · Datenkatalog](https://data.stadt-zuerich.ch/dataset/ssd_spo_badi_aktuell), CC0, [offizielle Übersicht](https://www.stadt-zuerich.ch/badi-aktuell). Der Adapter verwendet die offiziell dokumentierte CSV. Vor Freigabe sind die gelieferten Zeilen, Zeitzone und Namenszuordnung im echten Feed zu prüfen. |

Der Stadtfeed liefert Sensorzählungen. Laut Stadt liegen sie erfahrungsgemäss
rund 20 % über den Kassenzahlen. Der Tracker zeigt deshalb den ausgewiesenen
Sensorwert mit Quellenhinweis. Das Symbolfeld ist kein dokumentierter
Prozentwert. Der Feed bestätigt weder eine Maximalkapazität noch einen
Schliessungsstatus, und ein gültiger Zählerstand null bedeutet nicht „geschlossen“.

Die Schweiz hat Vorrang. Als weitere Kandidaten sind [Bern · Crowd Monitoring](https://www.bern.ch/mediencenter/medienmitteilungen/aktuell_ptk/erneuerung-websites-und-reservationssystem-des-sportamts/dokumente/vortrag-zu-sportamt-erneuerung-websites-und.pdf/@@download/file/Vortrag%20zu%20Sportamt%20Erneuerung%20Websites%20und%20Reservationssystem.pdf),
[Bernaqua · Betreiberanzeige](https://www.bernaqua.ch/de-ch) und
[Luzern · Besucherfrequenzen im öffentlichen Raum](https://opendata.swiss/de/dataset/besucherfrequenzen-im-offentlichen-raum-api)
dokumentiert. Luzern misst Frequenzen am Messpunkt. Eine Frequenz ist keine
Belegung eines Ortes. Beim [Flughafen Zürich](https://www.flughafen-zuerich.ch/de/passengers)
sind Wartezeiten eine eigene Messgrösse. Die [Bahnhofsdaten](https://opendata.swiss/de/dataset/passagierfrequenz1)
sind Ein- und Ausstiegsstatistiken. Für Einkaufszentren, Sehenswürdigkeiten,
Freizeitparks, Skigebiete und weitere öffentliche Einrichtungen wurde kein
freigegebener Live-Belegungsfeed bestätigt. Die
[Schweiz-Tourismus-POIs](https://www.stnet.ch/de/marketing/digital-marketing/daten-export/export-point-of-interest/)
sind eine mögliche Standortquelle. International kommen die kommunalen
Poolfeeds [Strasbourg](https://data.strasbourg.eu/explore/dataset/frequentation-en-temps-reel-des-piscines/information/)
und [Bordeaux](https://datahub.bordeaux-metropole.fr/explore/dataset/bor_frequentation_piscine_tr/)
nach separater Lizenz-, Zeitstempel- und Funktionsprüfung infrage. Diese
Kandidaten sind nicht angebunden.

## Abruf, Alter und Anzeige

Der Browser spricht den geschützten Worker auf derselben Origin an. Der Worker
prüft Access vor jeder Quellenabfrage. Er sendet weder Benutzerparameter noch
Access-Header an den Stadtfeed. Diese Verbindung ist serverseitig und benötigt
kein CORS des Anbieters. Die API-Antwort hat `private, no-store` und eine
versionierte Struktur mit Zustand pro Standort. Im Worker werden parallele
Stadtabrufe zusammengefasst. Die Ergebnisse werden 60 Sekunden, Abruffehler
15 Sekunden im Arbeitsspeicher gehalten. Die Browseransicht fragt im geöffneten
Tracker jede Minute sowie per Knopfdruck ab. Ein manueller Abruf darf den
kurzen Worker-Cache wiederverwenden.

Der Stadtfeed dokumentiert etwa 15 Minuten Quellentakt. Nach 30 Minuten gilt
der Quellenzeitpunkt als veraltet. Letzte akzeptierte Werte werden höchstens
24 Stunden im Arbeitsspeicher der geöffneten App behalten, ohne clientseitig
persistente Speicherung. Zeitangaben benötigen eine explizite Zeitzone.
Schliessungen werden nur aus einem bestätigten Quellenfeld übernommen.
Für Prozentquellen muss die Konfiguration drei dokumentierte aufsteigende
Grenzen enthalten. Unterhalb der ersten Grenze erscheint Grün, ab der ersten
Gelb, ab der zweiten Orange und ab der dritten Rot. Ohne Quellen-Schwellen,
bei veralteten Werten oder ohne Daten bleibt die Anzeige grau. Es sind
absichtlich keine Produktiv-Prozentschwellen für Zürich oder FORTYSEVEN
hinterlegt. Besucherzahl, Prozent und Kapazität werden unabhängig übernommen.

## Entwurf einer Anfrage an FORTYSEVEN

**Betreff:** Freigabe für die Anzeige aggregierter Thermenauslastung in ALPINE EYE SECURITY

Guten Tag

Auf Ihrer Website zeigen Sie die aktuelle Auslastung Ihrer Therme an. Wir
möchten diese Information unter Nennung von FORTYSEVEN im LIVE TRACKER unserer
Web-App anzeigen. Ist die automatisierte Abfrage und Weiterveröffentlichung
der aggregierten Werte zulässig? Können Sie uns dafür eine dokumentierte
Schnittstelle oder einen von Ihnen freigegebenen Feed nennen?

Für eine korrekte Anzeige benötigen wir die Einheit und Bezugsgrösse des
Werts, den Messzeitpunkt mit Zeitzone, den üblichen Aktualisierungstakt,
etwaige Schwellenwerte sowie die Bedeutung leerer Werte und geschlossener
Zeiten. Eine Besucherzahl oder Kapazität würden wir nur anzeigen, wenn Sie
diese als getrennte, freigegebene Felder liefern. Bitte teilen Sie uns mögliche
Abruflimits, zulässige Zwischenspeicherung, Quellenkennzeichnung und weitere
Nutzungsbedingungen mit. Wir benötigen keine personenbezogenen Daten.

Freundliche Grüsse
ALPINE EYE SECURITY

## Ortsfilter und Parkdatenkandidaten

Die manuelle Ortsauswahl filtert die Einträge des bestehenden Katalogs. Der GPS-Knopf verwendet nach Browserfreigabe ausschliesslich ungefähre Stadtmittelpunkte für die Katalogsuche. Die Positionsdaten werden weder übertragen noch dauerhaft gespeichert. Wenn der Standort samt Genauigkeitsradius mehr als sechs Kilometer vom nächsten Katalogort entfernt liegt oder die Genauigkeit schlechter als zwei Kilometer ist, bleibt die bisherige Auswahl bestehen.

Prozentwerte für Personen erscheinen nur mit bestätigter Kapazität und einer Quelle, deren Bezugsgrösse gleichzeitig anwesende Personen sind. Eine frei verfügbare Zahl allein belegt weder eine Kapazität noch eine Besucherzahl.

- Winterthur veröffentlicht laut dem Quellenverzeichnis der Home-Assistant-Integration ein Parkleitsystem im städtischen WFS. Abruf, Feldbedeutung, Aktualität, Zeitstempel und Freigabebedingungen sind am städtischen Dienst zu prüfen. [Stadtplan Winterthur](https://stadtplan.winterthur.ch/) · [Quellenverzeichnis](https://github.com/prusuino/ha_swiss_parking/blob/main/NOTICE.md)
- Zürich und Basel führen separate Parkleitsysteme. Die Abrufe wurden in dieser Umgebung vor dem jeweiligen Anbieter blockiert. [Zürich](https://www.pls-zh.ch/) · [Basel](https://data.bs.ch/explore/dataset/100088/)
- Der SBB-P+Rail-Datensatz ist ein Kandidat für modellierte Parkplatzbelegung. Er muss bei einer späteren Einbindung als Parkplatzschätzung erkennbar bleiben. [SBB-Datensatz](https://data.opentransportdata.swiss/dataset/bike-and-car-parking)
