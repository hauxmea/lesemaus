# Lesemaus · Klickbarer Prototyp

Prototyp einer Social-Reading-App für kleine Leseclubs (Interaction Design, Master).
Der klickbare Prototyp läuft weiterhin eigenständig mit HTML, CSS und JavaScript. Alle Daten sind erfunden (Mock), Eingaben landen im `localStorage` des Browsers. Das neue [Backend](./backend/) ist noch nicht mit dem Prototyp verbunden.

## Starten

`index.html` im Browser öffnen. Für die Mobilansicht das Fenster schmaler als 960 px ziehen oder die Geräteansicht der DevTools nutzen.

Läuft auch direkt über GitHub Pages (Settings → Pages → Branch `main`, Ordner `/`).

## Backend starten

Python 3.12, FastAPI und Pydantic. [app/main.py](./backend/app/main.py) setzt die API aus den [Routern](./backend/app/routers/) zusammen. Es gibt noch keine Fachendpunkte, Anmeldung oder Datenbankanbindung. PostgreSQL 16, SQLAlchemy 2 und Alembic sind für die spätere Persistenz vorgesehen.

Mit [uv](https://docs.astral.sh/uv/) im Repo-Stamm:

```powershell
cd backend
uv sync --locked
uv run --locked python -m pytest
uv run --locked uvicorn app.main:app --reload
```

Alternativ mit Docker im **Repo-Stamm**: `docker compose up --build api`. Beenden mit `docker compose down`.

| Adresse | Zweck |
| --- | --- |
| [`GET /health`](http://127.0.0.1:8000/health) | Gibt `200` und `{"status":"ok"}` zurück, wenn die API antwortet. Prüft keine externen Dienste. |
| [`/docs`](http://127.0.0.1:8000/docs) | Interaktive API-Dokumentation |
| [`/openapi.json`](http://127.0.0.1:8000/openapi.json) | Maschinenlesbarer API-Vertrag |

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
- `index.html#/mitteilungen` Mitteilungen (Glocke oben links bzw. neben dem Profilbild)
- `index.html#/buch/secret-history` Buch-Screen (Lesestand, Buch beenden)
- `index.html#/bibliothek?regal=gelesen` Abgeschlossene Bücher mit ihren eigenen Notizen (Beispiel: *Rebecca*). Eigene Einträge zu *The Secret History* bleiben nach dem Abschluss hier über das Buch erreichbar.
- `index.html#/entdecken/lust?l=kurz` Bücher unter 320 Seiten vom eigenen Stapel und aus dem Kreis, auch ohne Stimmungsauswahl.
- `index.html?reset#/heute` Prototyp zurücksetzen

## Quellen

- Buchcover: [Open Library](https://openlibrary.org)
- Schriften: Manrope und Newsreader (SIL Open Font License)
