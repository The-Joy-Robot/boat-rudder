#!/usr/bin/env python3
"""Renders the documentation pages' icons and puts them in the media library.

icons.py holds one SVG drawing per page link, on an 800x600 canvas styled by
covers.css. For each link given (or every one in icons.py):

  1. headless Chrome renders it to a PNG (--sheet: and a contact sheet of
     all of them at listing sizes, to review before anything is published),
  2. it becomes icon-<link>.jpg,
  3. scripts/image-optimizer.sh makes the five variants in the Docs media
     folder (html/content/posts/<site>/Docs/), as an upload would,
  4. a media record is added to the Docs directory, if there is none yet.

The page itself points at the icon through MANIFEST.covers (manifest.js),
which load.js writes into header.image_url - so run load.js afterwards.

    python3 develop_docs/site-docs/covers/render.py [docs-media ...]
    python3 develop_docs/site-docs/covers/render.py --sheet /tmp/icons.png
"""
import os
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from icons import ICONS  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
SITE = "theretrocenter.com"
MEDIA_DIR_NAME = "Docs"
OUT_DIR = os.path.join(ROOT, "html", "content", "posts", SITE, MEDIA_DIR_NAME)
OPTIMIZER = os.path.join(ROOT, "scripts", "image-optimizer.sh")
MONGO = "mongodb://localhost:27017/boat_rudder"
CHROME = shutil.which("google-chrome") or shutil.which("chromium") or "chromium"


PAGE = """<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="file://%s"></head>
<body class="%s"><svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg">
<g transform="translate(400 300) scale(1.15) translate(-400 -300)">%s</g></svg></body></html>"""


def shoot(link, work):
    guide, svg = ICONS[link]
    html = os.path.join(work, link + ".html")
    with open(html, "w") as f:
        f.write(PAGE % (os.path.join(HERE, "covers.css"), guide, svg))
    png = os.path.join(work, link + ".png")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-sandbox",
                    "--hide-scrollbars", "--force-device-scale-factor=1",
                    "--window-size=800,600", "--screenshot=" + png, "file://" + html],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return png


def render(link, work):
    png = shoot(link, work)
    src = os.path.join(work, "in")
    os.makedirs(src, exist_ok=True)
    jpg = os.path.join(src, "icon-" + link + ".jpg")
    subprocess.run(["magick", png, "-quality", "92", jpg], check=True)
    return src, jpg


def optimize(src, jpg):
    subprocess.run([OPTIMIZER, src, OUT_DIR, jpg], check=True, stdout=subprocess.DEVNULL)
    base = os.path.splitext(os.path.basename(jpg))[0]
    # A picture of 256 colors or fewer comes out as GIF; these never should.
    fmt = "jpg" if os.path.exists(os.path.join(OUT_DIR, base + "_full.jpg")) else "gif"
    return base + "." + fmt, fmt


def register(name, fmt):
    js = (
        'const d = db.media_directories.findOne({name: "%s"});'
        'if (!d) { print("no media directory %s"); quit(1); }'
        'const other = db.media.findOne({dir_id: d._id});'
        'if (db.media.findOne({dir_id: d._id, name: "%s"})) { print("  kept     %s"); }'
        'else { db.media.insertOne({name: "%s", format: "%s", dir_id: d._id,'
        '  author_id: other ? other.author_id : null,'
        '  date: new Date().toISOString().slice(0, 19).replace("T", " ")});'
        '  print("  added    %s"); }'
    ) % (MEDIA_DIR_NAME, MEDIA_DIR_NAME, name, name, name, fmt, name)
    subprocess.run(["mongosh", "--quiet", MONGO, "--eval", js], check=True)


def sheet(links, work, out):
    """Every icon at 120x90 (search), 120x72 (an index row) and 80x60 (a
    phone), with its link - for review."""
    from PIL import Image, ImageDraw
    cols = 4
    cell_w, cell_h = 380, 140
    rows = (len(links) + cols - 1) // cols
    img = Image.new("RGB", (cols * cell_w, rows * cell_h), "#1c1030")
    draw = ImageDraw.Draw(img)
    for i, link in enumerate(links):
        x, y = (i % cols) * cell_w + 10, (i // cols) * cell_h + 10
        src = Image.open(shoot(link, work)).convert("RGB")
        img.paste(src.resize((120, 90), Image.LANCZOS), (x, y))
        img.paste(src.crop((0, 60, 800, 540)).resize((120, 72), Image.LANCZOS), (x + 130, y))
        img.paste(src.resize((80, 60), Image.LANCZOS), (x + 260, y))
        draw.text((x, y + 98), link, fill="#cccccc")
    img.save(out)
    print("  " + out)


def main():
    args = sys.argv[1:]
    with tempfile.TemporaryDirectory() as work:
        if args[:1] == ["--sheet"]:
            sheet(list(ICONS), work, args[1] if len(args) > 1 else "icons-sheet.png")
            return
        links = args or list(ICONS)
        for link in links:
            if link not in ICONS:
                sys.exit("no icon for " + link + " in icons.py")
            src, jpg = render(link, work)
            name, fmt = optimize(src, jpg)
            if os.path.exists(jpg):  # the optimizer discards it, as an upload does
                os.remove(jpg)
            register(name, fmt)
            print("  /content/posts/%s/%s/%s" % (SITE, MEDIA_DIR_NAME, name))


if __name__ == "__main__":
    main()
