# Among Us IRL – Spielmaterial-Generator

Ein Verräter-Spiel mit Bewegung für Kinder- und Jugendgruppen: Die Crew erledigt Aufgaben in mehreren Räumen, heimliche Saboteure frieren Crew-Mitglieder ein. Diese Seite erzeugt das komplette Druckmaterial (A4, Schwarz-Weiß-tauglich) aus einer Konfiguration.

> **Hinweis:** Dies ist ein privates, nicht-kommerzielles Fanprojekt für Gruppenstunden. Es besteht **keine Verbindung zu Innersloth LLC** oder anderen Rechteinhabern von „Among Us“, und es wird von ihnen weder unterstützt noch geprüft. „Among Us“ ist eine Marke von Innersloth LLC. Der Name des Spiels lässt sich in der App frei ändern.

## Was die App erzeugt

- Vorbereitung für die Spielleitung, mit Zeitplan und Tabelle „Je nach Kinderzahl“
- Materialliste zum Abhaken
- Regeln zum Vorlesen und eine zweiseitige Spielanleitung für die Kinder
- Mitarbeiterkarten: jede Person sieht ihre Stationen und Aufgaben
- Lösungsblätter pro Mitarbeiter, nur für die eigenen Rätselstationen
- Fortschrittsposter, Rollenzettel, Geist-Schilder, Aufgabenkarten für jede Runde
- Schilder für Bewegungsstationen (mit „Wendepunkt“-Schild, wenn nötig)
- Rätselblätter für jede Rätselstation und jede Runde, jeweils mit bis zu 4 Varianten

## Einstellbar

- Name des Spiels, Anzahl Kinder, Runden, Minuten pro Runde
- Räume: Name, Name im Spiel, Kürzel, Art (Bewegung oder Rätsel), Anzahl Stationen, eigene Regeln
- Mitarbeitende: Namen, wer die Spielleitung ist, welche Station wer betreut
- Aufgaben pro Karte, Varianten pro Rätsel, Anzahl Saboteure, Ziel-Felder, Einfrieren pro Runde
- Eingefrorene warten still an ihrer Stelle und lösen dabei das Eis-Rätsel auf ihrer Karte (abschaltbar). Wer gefunden oder rausgewählt wurde, wird Geist und trägt ein gut sichtbares Geist-Schild: Geister spielen weiter und machen still Aufgaben, nur reden und abstimmen dürfen sie nicht mehr. Ein richtiges Eis-Rätsel bringt nach dem Finden ein Bonusfeld.
- Geister: ob Crew-Geister weiter Aufgaben machen und ob Saboteur-Geister Stationen blockieren dürfen (wie oft pro Runde, wie viele Minuten)
- Welche Übung oder welche Rätselart an jeder Station liegt
- Zufallszahl für neue Rätsel
- Logo (wird nur im Browser gespeichert)

Die Konfiguration wird automatisch im Browser gespeichert und lässt sich als Datei exportieren und importieren.

## Regeln für die Rätsel

- Alle Lösungswörter sind deutsch, ohne Umlaute und ohne Wörter, die im Englischen genauso geschrieben werden.
- Jede Lösung kommt im ganzen Spiel nur einmal vor. Jede Runde hat neue Rätsel, jede Karte eigene Varianten.
- Rätselarten: Zahlencode (jede Zahl in einem eigenen Kästchen), Buchstabensalat, Pfeil-Gitter, Rechenkette, Spiegelschrift.

## Gestaltung

Das Layout orientiert sich an den Gestaltungsrichtlinien des CVJM (Version 4.3): Source Sans, CVJM-Rot und CVJM-Grau, Dreiecksraster in der Ecke gegenüber dem Logo, Fließtext 11 pt / 14 pt, Überschriften fett 16 pt / 20 pt, Seitentitel Light 20 pt / 25 pt. Das Logo ist nicht enthalten. Es kann in der App hochgeladen werden. Wer es dauerhaft im eigenen Fork haben möchte, legt es als `logo.svg` neben die `index.html`.

Seiten, deren Inhalt nicht auf A4 passt, werden in der Vorschau rot markiert.

## Drucken

„PDF herunterladen“ erzeugt die PDF direkt im Browser: ohne Kopf- und Fußzeilen, ohne Ränder, jede Seite genau A4. Das funktioniert auch auf dem Smartphone. Alternativ geht „Drucken“ über den Druckdialog des Browsers; dort Ränder „Keine“ wählen und Kopf- und Fußzeilen abschalten.

Textseiten, die nicht auf eine Seite passen, werden automatisch auf eine Folgeseite umbrochen. Seitenangaben in den Texten passen sich an.

## Lokal starten

Die App ist eine einzige statische Seite ohne Build-Schritt. Lokal reicht ein kleiner Webserver, zum Beispiel `python3 -m http.server`, dann `http://localhost:8000` öffnen.

## Lizenz

MIT, siehe [LICENSE](LICENSE). Mitgeliefert werden html2canvas und jsPDF (beide MIT, Lizenzen in `js/vendor/`). Die Lizenz gilt für den Code dieses Repositorys. Sie gilt nicht für die Marke „Among Us“ und nicht für Logo und Gestaltungsrichtlinien des CVJM.
