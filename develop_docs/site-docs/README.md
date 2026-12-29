# Site documentation

The documentation published on the site itself (`/page/documentation`) is generated from this
folder: ordinary `page` entries, in English and Spanish, written into the site's database. They
read on every epoch like any other entry.

| File | What it is |
|---|---|
| `manifest.js` | The hub, the two guides (user, developer), their sections, and every page's title and summary |
| `lib.js` | Block helpers (`p`, `h2`, `ul`, `table`, `terminal`, `shot`...), page composition and the upsert |
| `pages/<link>.js` | One page each: its blocks, English first and Spanish second |
| `load.js` | Writes everything into the database |
| `screenshots/capture.py` | Takes the screenshots with headless Chrome and uploads them to the media library |
| `screenshots/uploaded.json` | Screenshot name -> its path in the media library, read by `load.js` |

Each page gets a breadcrumb, its title and lead (from the manifest) and previous / index / next
links (from its place in the manifest) automatically. An index lists every page in the
manifest; a page not written yet shows as *coming soon*, never as a link to a 404.

`load.js` replaces each page whole: an edit made in the dashboard's entry editor is lost on the next
run unless it is copied here first. Pictures uploaded by hand (photos of real machines, the hub's
icons) are listed in `LIBRARY` in `lib.js` and used by name, like a screenshot; a page whose icon is
not `icon-<link>.jpg`, in `MANIFEST.coverImages`.

## Regenerating

```bash
# 1. Screenshots (only when a screen changed). Needs Playwright and Google Chrome:
python3 -m venv /tmp/pw && /tmp/pw/bin/pip install playwright
BR_USER=<admin email> BR_PASS=<password> DOCS_ANON='<real>=<shown>;...' \
  /tmp/pw/bin/python develop_docs/site-docs/screenshots/capture.py --upload
#    --only guide-editor-topbar,...   retake some (image names)   --replace   upload again over uploaded.json
#    --upload-only                    upload what is in out/ without shooting again
#    DOCS_ANON: text pairs replaced on screen before each shot (usernames, folder names); every
#    email address is masked as user@example.com first. Example: 'mysite.com=admin;tryme=demo'
#    The site bans bursts of requests for ~10 s; capture.py waits and retries on its own.

# 1b. Page icons (only when one changed). Needs Google Chrome and ImageMagick; no login:
python3 develop_docs/site-docs/covers/render.py [docs-media ...]   # --sheet out.png: review them first

# 2. Pages (idempotent: found by link, replaced in place)
mongosh "mongodb://localhost:27017/boat_rudder" develop_docs/site-docs/load.js
```

The media directory `documentation` must exist (create it in the media library once). The
screenshots are shot in the **dark** theme, at 1440x900, with numbered callouts that the caption
under each picture refers to.

**Icons.** Every page has an icon, drawn as SVG in `covers/icons.py` (one entry per link): one
bold pictogram on a dark background, 800x600 (`covers.css`), cyan for a user guide page and orange
for a developer guide one. It is the picture beside the page in the guide's index (an entry-index
row, 120x72, cropped to fill), in /content and in search results - so no frame and no words, and
strokes thick enough for 80px and the GIF sizes. `render.py --sheet out.png` draws them all at those
sizes to review; `render.py [link ...]` turns each into `icon-<link>.jpg` and its five sizes in the
`Docs` media folder. List the page in `MANIFEST.covers` (manifest.js) and `load.js` makes it the
entry's `header.image_url`.

## Writing a page

1. List it in a section of `manifest.js` with `M(link, guide, title, summary)`.
2. Write `pages/<link>.js` with `docPage({ link, blocks: [...] })`.
3. Add its screenshots to `capture.py` if it needs any, and run both steps above.

Language: neutral Spanish (tú, never vos or vosotros; no regional words - aquí, not acá) and
American English (color, neighbor, check a box), so readers anywhere can follow.

Rules the renderer imposes (details in `lib.js`): paragraph and list text is HTML; a list item's
text before `: ` is drawn bold; stick to ASCII punctuation (epoch 0 is HTML 2.0, WAP is
Latin-1); an image's caption is not translatable, so the caption is the `note` paragraph under it.
A placeholder such as `<id>` is escaped in list items by `ul()`/`ol()`; in a table it is written
`{id}` by `table()`, and any other `<` or `>` in a cell is reported at load time - cells reach
the page unescaped, and epochs 0-1 wrap them into ASCII art, where an `&lt;` would be split.
