"""Baut den klickbaren Prototyp zu einer einzigen, vollständig eigenständigen HTML-Datei.

Schrift, alle Buchcover und Profilbilder werden als data-URIs eingebettet, damit die Datei
ohne Internet, ohne Server und ohne weitere Dateien funktioniert (wichtig für Nutzertests).

Aufruf:  python build_export.py
Ergebnis: export/index.html  und  export/lesemaus-prototyp.zip (zum Verschicken)
"""
import base64
import re
import urllib.request
import zipfile
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).parent
OUT = ROOT / "export"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"

FONT_CSS = "https://fonts.googleapis.com/css2?family=Manrope:wght@400;700&family=Newsreader:ital,opsz,wght@0,6..72,500;1,6..72,400&display=swap"
MIME = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}


def fetch(url: str) -> tuple[bytes, str]:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read(), r.headers.get_content_type()


@lru_cache(maxsize=None)
def data_uri(url: str) -> str:
    body, mime = fetch(url)
    return f"data:{mime};base64,{base64.b64encode(body).decode()}"


def local_data_uri(rel: str) -> str:
    path = ROOT / rel
    return f"data:{MIME[path.suffix.lower()]};base64,{base64.b64encode(path.read_bytes()).decode()}"


def embedded_font_css() -> str:
    css = fetch(FONT_CSS)[0].decode()
    # Nur den Latin-Block behalten (enthält ä, ö, ü, ß), hält die Datei klein
    blocks = re.findall(r"/\* ([\w-]+) \*/\s*(@font-face \{.*?\})", css, re.S)
    keep = [b for name, b in blocks if name == "latin"] or [b for _, b in blocks]
    return "\n".join(re.sub(r"url\((https://[^)]+)\)", lambda m: f"url({data_uri(m.group(1))})", b) for b in keep)


def main() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = "\n".join((ROOT / name).read_text(encoding="utf-8") for name in ("styles.css", "proto.css"))
    scripts = re.findall(r'<script src="(js/[\w-]+\.js)"></script>', html)
    js = "\n".join((ROOT / s).read_text(encoding="utf-8") for s in scripts)

    # Lokale Profilbilder (img/...) in Markup und Skript einbetten
    for rel in sorted(set(re.findall(r"img/[\w-]+\.\w+", html + js))):
        uri = local_data_uri(rel)
        html = html.replace(f'"{rel}"', f'"{uri}"')
        js = js.replace(f"'{rel}'", f"'{uri}'")

    # Cover aus den Mock-Daten: ol(12345) → eingebettetes Bild
    js = re.sub(r"\bol\((\d+)\)", lambda m: f"'{data_uri(f'https://covers.openlibrary.org/b/id/{m.group(1)}-M.jpg')}'", js)
    for url in sorted(set(re.findall(r"'(https://covers\.openlibrary\.org/[^']+)'", js))):
        js = js.replace(f"'{url}'", f"'{data_uri(url)}'")
    # Hilfsfunktion für die Cover-URL wird nach dem Einbetten nicht mehr gebraucht
    js = re.sub(r"\n\s*const ol = .*?;\n", "\n", js)

    # Externe Bilder im Markup (Cover) einbetten
    for url in sorted(set(re.findall(r'src="(https://[^"]+)"', html))):
        html = html.replace(f'src="{url}"', f'src="{data_uri(url.replace("&amp;", "&"))}"')

    # Eingebettete Bilder brauchen kein Lazy Loading
    html = html.replace(' loading="lazy"', "")
    js = js.replace(' loading="lazy"', "")

    # Google Fonts durch eingebettete Schrift ersetzen, Skripte und Styles inline
    html = re.sub(r'\s*<link rel="preconnect"[^>]*>', "", html)
    html = re.sub(r'\s*<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>', "", html)
    html = html.replace('<link rel="stylesheet" href="proto.css">', "")
    html = html.replace('<link rel="stylesheet" href="styles.css">', f"<style>\n{embedded_font_css()}\n{css}\n</style>")
    html = re.sub(r'(\s*<script src="js/[\w-]+\.js"></script>)+', lambda _: f"\n  <script>\n{js}\n</script>", html, count=1)
    rest = re.sub(r"<!--.*?-->", "", html, flags=re.S).replace("http://www.w3.org", "")
    leftovers = re.findall(r"(?:src=|href=|url\()[\"']?https://[^\s\"')]+", rest)[:3]
    assert not leftovers, f"externe Referenz übrig: {leftovers}"

    OUT.mkdir(exist_ok=True)
    target = OUT / "index.html"  # „index.html“ erkennt jeder Hoster als Startseite
    target.write_text(html, encoding="utf-8")

    readme = OUT / "LIESMICH.txt"
    with zipfile.ZipFile(OUT / "lesemaus-prototyp.zip", "w", zipfile.ZIP_DEFLATED) as z:
        z.write(target, "lesemaus-prototyp/index.html")
        z.write(readme, "lesemaus-prototyp/LIESMICH.txt")
    print(f"{target}  ({target.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
