# Nasdaq Backtester

Antworte auf Deutsch (du-Form). Die App wird auf dem iPhone benutzt.

## Aufbau
- `index.html`: die ganze App (CSS, HTML, Vanilla JS mit Canvas). Kein Build, keine Abhängigkeiten außer Google Fonts.
- `sw.js`: Offline-Modus der Webseite (GitHub Pages). Mit Internet kommt immer die neueste `index.html`, sonst die zuletzt geladene. Neue Dateien, die offline gebraucht werden, dort eintragen und `CACHE` hochzählen.
- Alles JavaScript steht in einem `<script>`; spätere Abschnitte überschreiben bzw. umhüllen frühere Funktionen (`fill`, `draw`, `show`).
- `window.claude` (Konto-Speicherung) gibt es nur, wenn die Seite in Claude läuft. Sonst wird in `localStorage` gespeichert.
- Zeiten sind New Yorker Wandzeit als Epochensekunden; ein Handelstag beginnt um 18:00.

## Feste Regeln
- Nie die Zukunft zeigen: auch Indikatoren rechnen nur bis zur aktuellen Kerze.
- MNQ: 2 $ pro Punkt, Tick 0,25; 1 Tick Slippage bei Market, Stop und manuellem Schließen, nicht beim Take-Profit.
- Zeitrahmen von 15 s bis Weekly.
- Chart weiß mit hohlen/schwarzen Kerzen, ohne Gitterlinien; Zeitachse nach links wischen macht die Kerzen dicker. Zoomen mit zwei Fingern ändert nur die Breite, nie die Höhe; die Höhe ändert nur die Preisachse.
- Wischen verschiebt den Chart vom ersten Mal an frei in alle Richtungen, die Höhe bleibt dabei stehen (`view.r`). Automatische Höhe gilt nur, bis gewischt oder gezoomt wird; Doppeltipp schaltet sie wieder an.
- Finger im Chart werden an einer Stelle gezählt (`P`, Capture auf `#wrap` und `window`). Zwei Finger heißen immer Zoomen, auch über Zeichnungen und mitten im Zeichnen (`dgWeg` nimmt Angefangenes zurück). Zeichnungen erst antippen, dann ziehen; Wischen über eine nicht gewählte verschiebt den Chart.
- Order und offener Trade zeigen Gewinn- und Verlustfläche wie die Long/Short-Zeichnung (`crv`, `crvT`), dafür bleibt rechts Platz (`platz`).
- Teilausstiege (`teil`) stehen in `pos.teile`, `pos.qty` ist der Rest. Herausgenommenes Geld zählt sofort zum Kontostand (`real`), in der Statistik bleibt es ein Trade (Ø-Ausstieg, Summe).
- iPad: Eigenes Layout über den ganzen Bildschirm, steht gesammelt am Ende des CSS und gilt nur ab 700 × 560 Pixel (`TAB`). Ein Handy trifft das nie, auch nicht quer. Änderungen fürs iPad nur dort, Änderungen fürs Handy auch auf dem iPad ansehen.
- Nichts im Chart darf markierbar oder kopierbar sein.
- Magnet (`fang`): Fadenkreuz und Zeichnungen springen sichtbar auf das nächste Hoch oder Tief in Fingernähe, ohne genaues Zielen. Der Pinsel bleibt frei, beim Verschieben behält eine Zeichnung ihre Form.
- Equal Highs/Lows: bis einschließlich 1h nie direkt nebeneinander liegende Hochs/Tiefs verbinden, über 1h (4h, D, W) schon.
- All Time High: höchster Kurs bis zur aktuellen Kerze, auch aus Monaten vor der Session (`kurs.mh` je Monat, `D.vor`). Reichen die Kurse nicht bis Januar 2018 zurück, heißt es „Hoch seit …“ statt ATH.
- Neue Sessions und „Springen zu“ halten auf der letzten Kerze vor Beginn (09:29 statt 09:30), damit die erste Minute noch nicht zu sehen ist. `s.von` bleibt 09:30.
- Funded Account: Regeln der Anbieter stehen in `FIRMS` (mit Stand im Kommentar), jede Session speichert eine Kopie in `s.acc.r`. Größen ohne bestätigte Zahlen weglassen, nicht raten.
- News-Kalender: Termine stehen in `ND`, nur aus amtlichen Quellen, nie geschätzt. Angezeigt werden nur Termin und Name, nie das Ergebnis (wäre Zukunft).
- Börsenfeiertage rechnet `jahr()` für jedes Jahr aus (Uhr, News, Statistik-Kalender). Staatstrauertage dort einzeln eintragen.
- Echte Kurse: Der Nutzer wählt eine CSV-Datei (auch `.csv.gz`) unter „Konto“ oder „Neue Session“; `kLaden` legt sie monatsweise in IndexedDB ab, `kHole` lädt je Session nur die nötigen Monate. Sessions mit `s.csv` laufen auf echten Kursen, die anderen auf Demokursen. Zeiten ohne Zeitzone gelten als New Yorker Zeit, Kerzenbeginn.
- Safari versteht `Date.parse` nur mit vollständigen ISO-Angaben: `2025-04-09` und `2025-04-09T09:30Z` gehen, `2025-04-09Z` nicht. Chromium merkt das nicht.
- Was geladen wird, zeigt den Ladebildschirm (`ladeAuf`, `ladeZu`); Fehler dabei dem Nutzer erklären, nie stumm abbrechen.
- Kursdateien nie ins Repository legen, es ist öffentlich.

## Vor dem Commit
Script-Block herausziehen und mit `node --check` prüfen; wenn möglich mit Playwright in Handygröße testen.
