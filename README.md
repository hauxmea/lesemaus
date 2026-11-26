# Lesemaus · Klickbarer Prototyp

Prototyp einer Social-Reading-App für kleine Leseclubs (Interaction Design, Master).
Reines HTML, CSS und JavaScript ohne Build-Schritt und ohne Backend. Alle Daten sind erfunden (Mock), Eingaben landen im `localStorage` des Browsers.

## Starten

`index.html` im Browser öffnen. Für die Mobilansicht das Fenster schmaler als 960 px ziehen oder die Geräteansicht der DevTools nutzen.

Läuft auch direkt über GitHub Pages (Settings → Pages → Branch `main`, Ordner `/`).

## Eigenständige Einzeldatei

```bash
python build_export.py
```

Erzeugt `export/index.html` (Schrift, Cover und Profilbilder eingebettet, funktioniert offline) und `export/lesemaus-prototyp.zip` zum Verschicken. Beide Dateien sind generiert und nicht im Repo. Hinweise für Testpersonen stehen in [export/LIESMICH.txt](export/LIESMICH.txt).

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `index.html` | Grundgerüst, Icons, Buch-Screen und Sheets |
| `styles.css` | Design-System und Buch-Screen |
| `proto.css` | Zusätzliche Screens des Prototyps |
| `js/data.js` | Mock-Daten (Bücher, Personen, Clubs, Vibes, Jahresziel) |
| `js/book.js` | Buch-Screen und gemeinsamer Zustand (`window.LM`) |
| `js/core.js` | Router, Helfer, gemeinsame Bausteine (`window.App`) |
| `js/screens-*.js`, `js/stories.js` | Weitere Screens und Jahresrückblick |
| `js/app.js` | Start |

## Nützliche Adressen

- `index.html#/heute` Startseite
- `index.html#/buch/secret-history` Buch-Screen (Lesestand, Buch beenden)
- `index.html?reset#/heute` Prototyp zurücksetzen

## Quellen

- Buchcover: [Open Library](https://openlibrary.org)
- Schriften: Manrope und Newsreader (SIL Open Font License)
