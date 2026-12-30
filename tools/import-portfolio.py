"""Import project copy and artwork from Steph's portfolio ZIP without running its scripts."""
import base64
import json
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = Path(sys.argv[1])
DEST = ROOT / "assets" / "steph-projects"
SLUGS = [
    "chicken-sandwich", "tree-hut", "the-commonplace", "honeycomb-bakery",
    "marginbloom", "magnolia-and-mint", "vespera-botanica", "the-library-grill",
    "abbys-restaurant",
]
PREFIX = "StephKrueger-main/"
IMAGE_PATTERN = re.compile(r"data:image/([a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)")

with zipfile.ZipFile(SOURCE) as archive:
    html = archive.read(PREFIX + "index.html").decode("utf-8")
    project_block = html.split("const P=[", 1)[1].split("const IMGS=", 1)[0]
    rows = [line.strip().rstrip(",") for line in project_block.splitlines()
            if line.strip().startswith("{t:")]
    if len(rows) != len(SLUGS):
        raise ValueError("Unexpected project count")
    fields = re.compile(r"""(\w+):('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")(?=,|})""")
    records = [{key: json.loads(value) if value.startswith('"') else
                value[1:-1].replace("\\'", "'").replace("\\\\", "\\")
                for key, value in fields.findall(row)} for row in rows]
    if any(not all(key in row for key in ("t", "ink", "blurb", "type", "scope", "status", "desc"))
           for row in records):
        raise ValueError("Incomplete project data")
    images = json.loads(re.search(r"const IMGS=(\{.*?\});", html, re.S).group(1))
    sound = re.search(r'const SOUND_B64="([A-Za-z0-9+/=]+)"', html)
    if sound:
        (ROOT / "assets" / "meadow-breeze.mp3").write_bytes(
            base64.b64decode(sound.group(1), validate=True))
    shots = []
    for match in re.finditer(r"var shots=(\[.*?\]);", html, re.S):
        shots.append(json.loads(match.group(1)))
    if len(shots) != 4:
        raise ValueError("Unexpected gallery data")
    DEST.mkdir(parents=True, exist_ok=True)
    def save_data(name, uri):
        match = IMAGE_PATTERN.fullmatch(uri)
        if not match:
            raise ValueError("Invalid embedded image")
        ext = {"jpeg": "jpg", "png": "png", "webp": "webp"}[match.group(1)]
        filename = name + "." + ext
        (DEST / filename).write_bytes(base64.b64decode(match.group(2), validate=True))
        return "assets/steph-projects/" + filename
    def save_asset(name):
        (DEST / name).write_bytes(archive.read(PREFIX + "assets/" + name))
        return "assets/steph-projects/" + name
    galleries = [
        [save_asset("chicken-sandwich-flyer.webp")],
        [save_asset("tree-hut-candy-cane-flyer.webp")],
        [save_asset("commonplace-website.webp"), save_asset("commonplace-brand-board.webp"),
         save_asset("commonplace-bag.webp")],
        [save_asset("honeycomb-bakery-flyer.webp"), save_asset("honeycomb-bakery-menu.webp")],
        [save_data("marginbloom", images["margin"])],
    ]
    for slug, gallery in zip(SLUGS[5:], shots):
        galleries.append([save_data(f"{slug}-{i + 1}", uri) for i, uri in enumerate(gallery)])
    projects = []
    for slug, row, gallery in zip(SLUGS, records, galleries):
        projects.append({
            "slug": slug, "title": row["t"], "description": row["blurb"],
            "color": row["ink"], "projectType": row["type"], "scope": row["scope"],
            "client": row["status"], "selfInitiated": True, "preview": gallery[0],
            "text": row["desc"], "gallery": gallery,
        })
    (ROOT / "portfolio-projects.js").write_text(
        "// Project content imported from Steph's portfolio.\nconst projects = " +
        json.dumps(projects, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
