# Media Admin (`/dashboard/media`)

A file manager and image library for the CMS. Admins and authors can upload images, organize
them into directories, move and delete them, and select them from the entry editor. All routes
are epoch 3 only (with the rules' dashboard flag, `dashboard_allowed()`) and require a valid session cookie - any role that opens the dashboard. An Autor sees and manages
only their own directories and images; an Administrador every author's, and the read-only
Observador sees every author's ([security.md](security.md#media-ownership)). Collection
schemas are summarized in [data-model.md](data-model.md#media).

---

## 1. Data model (`src/db/cms_media.h/.c`)

### Collections

**`media`** - one document per uploaded file:

```jsonc
{
  "_id": ObjectId,
  "name": "photo.jpg",          // sanitized filename (no spaces, alphanumeric/-/.)
  "date": "2026-06-29 12:00:00",
  "format": "jpg",              // extension extracted from name
  "author_id": ObjectId,        // ref to users._id
  "dir_id": ObjectId            // ref to media_directories._id
}
```

**`media_directories`** - one document per folder:

```jsonc
{
  "_id": ObjectId,
  "name": "Docs",               // folder name (3-60 chars, [a-zA-Z0-9_-])
  "parent": "posts",
  "author_id": ObjectId
}
```

**`media_galleries`** - created/updated by the content save route for each `gallery` block:

```jsonc
{
  "_id": ObjectId,
  "content": ["/content/posts/user/dir/photo.jpg", ...],  // BSON array of URLs
  "entry_id": ObjectId
}
```

### Key functions

| Function | Operation |
|---|---|
| `cms_get_media_directories(author_id, &dirs, &count)` | Find all dirs (or one author's), sorted by `_id` desc: the last one created first |
| `cms_get_media_directory_by_id(id_hex, &dir)` | Find one dir |
| `cms_get_media_directory_by_name(name, author_id, &dir)` | Find one author's dir by exact name - used for the per-author `default` directory |
| `cms_create_media_directory(name, parent, author_id, out_id)` | Insert dir |
| `cms_rename_media_directory(id_hex, new_name)` | `$set` name |
| `cms_delete_media_directory(id_hex)` | Delete dir record |
| `cms_get_media_items(dir_id, author_id, skip, limit, &items, &count)` | One directory's items, or every directory's when `dir_id` is empty; newest first, skip/limit |
| `cms_search_media_items(query, author_id, skip, limit, &items, &count)` | Items whose name, or whose directory's, contains every word of `query` (any case, any order, at most `MEDIA_SEARCH_WORDS` = 8 words, matched literally); newest first |
| `cms_get_media_item_by_url(url, author_id, &item)` | The item behind a picture address stored in an entry (`/content/posts/<username>/<directory>/<name>`, no size suffix); `false` if it isn't in the library or belongs to another author than `author_id` |
| `cms_get_media_item_by_id(id_hex, &item)` | One item with author username and directory name/parent, to locate its files before delete/move |
| `cms_insert_media(filename, author_id, dir_id, out_id)` | Insert media record |
| `cms_delete_media(id_hex)` | Delete media record |
| `cms_move_media(id_hex, dest_dir_id)` | `$set` `dir_id` (the router moves the files) |
| `cms_upsert_media_gallery(gallery_id, entry_id, urls_csv, out_id)` | Create or update gallery document |
| `cms_get_media_gallery(id_hex, &gallery)` | Read one gallery document |

In these functions `author_id` limits the result to one author; `NULL` means everyone's.

The functions that return items share one MongoDB aggregation pipeline (`find_media_items()`):
`$match`, `$sort { _id: -1 }`, `$skip`/`$limit`, and only then, for the items of that page,
`$lookup` users (`author_id` → `username` derived from `email` prefix) and `$lookup`
media_directories (`dir_id` → `name`). They run through `mongodb_manager_aggregate()`, not
`mongoc_collection_aggregate()`, which is broken in libmongoc 1.30.4-1+deb13u3 (see
[data-model.md](data-model.md#known-driver-issue)).

---

## 2. File storage

Uploaded files are stored at:
```
./html/content/posts/<username>/<dirname>/<filename>
```
where `<username>` is the uploader's permanent `users.username` (see
[data-model.md](data-model.md#users)) - so changing a user's email no longer breaks their media.
Files are served by the existing static file server at `/content/posts/...`.

Physical directory operations (`mkdir`, `rename`, `rmdir`) are performed by `http_router.c`
when creating, renaming, or deleting a directory. The on-disk path is built from the **signed-in
user's** username and the directory name sent by the client.

- **Default directory.** An upload with no directory selected (or an unknown one) - e.g. from
  the entry editor's picker before any directory exists - goes into the uploader's `default`
  directory, created on demand on disk and in `media_directories`
  (`resolve_or_create_default_media_directory()`). The upload response returns its `dir_id` so
  the picker can reveal it.
- **Deleting a directory** calls `rmdir()`, which only succeeds on an empty folder, but the
  `media_directories` record is deleted **regardless**. Deleting a non-empty directory from the
  UI (which warns "The directory and its contents will be deleted") therefore leaves its files on
  disk and its `media` records pointing at a missing directory. Empty it first (select all →
  *Delete selected* or *Move to…*).
- **Deleting items** removes the base file and every size variant (`_full/_half/_small` with the
  original extension, `_medium/_micro` as `.gif`) with `unlink()`, then the record.
- **Moving items** `rename()`s every variant into `posts/<author>/<destination>/` (creating it if
  needed), then updates `dir_id`. Variants that don't exist are skipped silently.

---

## 3. Image optimizer (`scripts/image-optimizer.sh`)

Runs after each upload and each edit (section 9) via `popen()`; an edit adds the format, `gif` or `jpg`, so the
file names stay. Requires `imagemagick` (magick), `jpegoptim`, `gifsicle`.

For each uploaded image, generates 5 variants and deletes the original:

| Variant | Max dimension | Format |
|---|---|---|
| `_full` | original | JPEG (photos) or GIF (≤256 colors) |
| `_half` | 1024 px | JPEG or GIF |
| `_small` | 300 px | JPEG or GIF - used for thumbnails |
| `_medium` | 600 px | always GIF - epoch 1/2 compatibility |
| `_micro` | 180 px | always GIF - epoch 1 / Mosaic compatibility |

Only the five variants remain on disk: the upload itself is deleted (`_full` is the largest size
kept) and no file exists under the bare stored name. Every page asks for a variant - entry pages,
galleries and the blog list through `image_url_variant()`, the media library's thumbnails
(`_small`) and viewer (`_full`) - so the bare URL is never requested. Uploads made before this
have a base-name symlink to `_half`; deleting/moving them still removes it.

**Color detection**: images with ≤256 unique colors generate all variants as GIF (with
Riemersma dithering + gifsicle optimization). Photos generate `_full/_half/_small` as JPEG
(jpegoptim, quality 80) and `_medium/_micro` as GIF for old-browser compatibility.

---

## 4. Page rendering (`src/modules/media_admin/media_admin.c`)

- `media_admin_page(epoch, dirs, dir_count, items, item_count)` - renders `dashboard/media/media_epoch3.html` with directory sidebar HTML + initial photo grid HTML.
- `media_admin_render_directories(dirs, count, epoch)` - renders each directory item via `media-directory_epoch3.html`, wrapped in `media-directory-container_epoch3.html`.
- `media_admin_render_items(items, count, epoch)` - renders each photo card via `item-photo_epoch3.html`, constructing the thumbnail URL as `posts/<author>/<dir>/<basename>_small<ext>` and the full URL as `posts/<author>/<dir>/<basename><ext>`.
- `media_admin_render_directory_item(dir, epoch)` - renders a single directory item (returned by the AJAX create/rename endpoints).
- `media_admin_modal(epoch, dirs, dir_count, items, item_count)` - wraps `media_admin_page()` output inside `media-modal_epoch3.html` (`.boat-rudder-modal` overlay) for the entry editor picker.

---

## 5. Templates (`html/templates/dashboard/media/`)

Shared (theme-agnostic) since the split between `html/templates/` and `html/themes/` - see
[templates-catalog.md](templates-catalog.md).

| Template | `%s` count | Description |
|---|---|---|
| `media_epoch3.html` | 2 | Full page: `%s` = dirs HTML, `%s` = items HTML. Contains all inline JS. |
| `media-directory-container_epoch3.html` | 1 | `<ul>` wrapper for directory list items |
| `media-directory_epoch3.html` | 13 | `<li>` with hidden inputs (id × 3, name × 4, parent, author name, author id), and after the name the owner (`owner_label`: `<span class="boat-rudder-media__dir-owner">(Me)</span>` or the owner's name, HTML-encoded; empty for an Autor). Supports inline rename (hidden input shown on rename action). |
| `item-photo_epoch3.html` | 10 | Photo card: `%s` = id, directory id (`data-dir-id`), thumb path, name, directory name (shown in search results), id (×4), content path |
| `media-modal_epoch3.html` | 1 | Modal wrapper: `%s` = media page HTML |
| `image-editor_epoch3.html` | 1 | The image editor's `<dialog>`: `%s` = `cutout_provider`. Rendered into `media_epoch3.html` |

---

## 6. Client-side JS (inline in `media_epoch3.html`)

All functions are declared on `window` so they remain available after `activateScripts()` re-executes the template's script when loaded in the entry editor modal.

**Directory management**:
- `newDirectoryBtnHandler()` - appends a text input to the directory list; `createNewDirectory()` POSTs on blur.
- `selectDirectory(id)` - sets `#media-directory-selected`, clears the grid, loads page 1.
- The list is newest first, so a directory just created is inserted at the top.
- `renameDirectoryBtnHandler()` / `renameDirectory()` - toggle label/input; POSTs `id` + `newname` on blur.
- `deleteDirectoryBtnHandler()` / `deleteDirectory(id)` - confirm + POST `id` (only empty directories are deleted).
- Errors from these and the bulk actions are shown with `alert()` using the server's plain-text
  reason (`responseTextOrThrow()`); after a move/delete the grid is reloaded
  (`refreshSelectedDirectory()` → `reloadMediaGrid()`), since only the user's own images may have
  been affected - the selected directory, or the latest uploads across all directories when none
  is selected (how the picker opens).
- Every POST carries the CSRF token through `/assets/js/csrf.js` (loaded by the page layout), not
  through code in this template.
- `validarCaracter(e)` - keypress validator for directory name input (`[a-zA-Z0-9_-]` only).
- **Under 600px** the directory column is a drawer over the grid: a bar at the top of the
  content area holds a **Directories** button and the current directory's name
  (`#media-dirs-current`, "Latest uploads" until one is picked). `toggleMediaDirectories(open)`
  sets `.boat-rudder-media--dirs-open` on `.boat-rudder-media` (and the button's
  `aria-expanded`); picking a directory closes it - except a click into the rename field - as do
  its backdrop and Escape (which then leaves the selection alone). The grid toolbar's buttons
  wrap onto a second line instead of being cut off. From 600px up the bar and the backdrop are
  hidden and the column shows as before. The same applies inside the editor's picker modal.

**Content loading**:
- `getMediaContents(directoryId, start, end)` - GET `/dashboard/api/media/contents?...`, appends returned HTML to `#media-content-dynamically`.
- Infinite scroll: `scroll` listener on `#media_content__charger`; loads the next page when near
  the bottom. Page size is `MEDIA_PAGE = 36` in the template, kept in step with the server's
  `MEDIA_PAGE_SIZE` (`cms_media.h`). With no directory selected (the picker's initial state) the
  grid pages through the newest uploads across every directory.
- `window.boatRudderMediaGeneration` goes up each time the grid starts over (another directory, a
  search); an answer that arrives for an earlier generation is dropped.

**Search** (`#media-search`, in the grid's toolbar):
- `runMediaSearch()` runs 250 ms after the last keystroke and loads
  `/dashboard/api/media/contents?q=...`, paged by the same infinite scroll. It covers every
  directory the account can see, so none is marked while it lasts and each card shows its
  directory's name.
- `clearMediaSearch()` - empties the box, for Escape; picking a directory also ends the search. An empty box
  goes back to the directory that was open before (`dirBeforeSearch`), which is also where
  uploads made during a search go.

**Opening on a picture** (from the entry editor):
- `showMediaItem(url)` - GETs `/dashboard/api/media/item?url=`, selects the picture's directory and
  then the picture. If the picture isn't in the directory's first page, the card the server
  returned is placed at the top of the grid. A picture that is not in the library (`404`: deleted,
  external, another author's) shows a notice for 6 seconds over the usual grid.
- After an edit, the replaced picture or the new copy stays selected, and a replacement
  dispatches `boat-rudder-media-replaced` on `document` (`detail.url`) for the entry editor.

**Upload**:
- `upload()` - iterates selected files (JPEG, PNG, GIF, WebP only; the server re-checks), XHR POST to `/dashboard/api/media/upload` with progress bar per file; reloads directory on completion.
- Drag-and-drop zone: `dragover`/`dragleave`/`drop` on `#drop-zone`; file-input `change` listener.

**Bulk actions** (on the current selection) - *Use selected* (picker only), *Copy URL*,
*Move to…* and *Delete selected* are disabled
while nothing is selected (`updateMediaSelectionButtons()`, called after a checkbox click, Escape,
a grid reload and on load; it also closes an open *Move to…* list once the selection empties):
- `copySelectedMediaUrls()` - *Copy URL*: copies the absolute URL of each selected photo's
  `_full` variant, one per line in selection order. The base is `public_url`
  (configuration.md; the same one QR codes use), rendered into the button's `data-base-url`
  by `media_admin.c`, or the page's own origin when unset. `navigator.clipboard` where the page
  is a secure context, else `execCommand('copy')` (a dashboard on plain HTTP over a LAN
  address), else a `prompt()` showing the text.
- `deleteSelectedMedia()` - confirm, POST `ids` (comma-separated) to `/dashboard/api/media/delete`.
- `openMoveMediaPicker()` / `applyMoveMedia()` / `closeMoveMediaPicker()` - the *Move to…*
  directory list; POSTs `ids` + `dest_dir` to `/dashboard/api/media/move`.

**Selection** (for the entry editor picker):
- Click toggles `boat-rudder-media__photo--selected` + checkbox; Shift+click for range selection.
- `getSelectedMediaIds()` - the *Use selected* button, shown only in the editor's modal
  (`media_admin_modal()`; `/dashboard/media` renders it `hidden`, having nothing to hand the
  selection to). Collects selected URLs in selection order; writes to:
  - `header` type: `#headerImageUrl` input + header image preview
  - `image-block` type: `setBlockImage()` on `window._galleryTargetBlock` - the picture of the
    language being edited ([entry-editor.md](entry-editor.md#type-specific-controls))
  - `gallery-block` type: all lang text fields + calls `renderGalleryThumbs()`. The photos are
    added after the ones it has; if the library was opened by clicking one of them
    (`window._galleryTargetUrl`), only one can be picked and it takes that one's place
  - Closes the modal.
- Escape, in this order: closes the directory drawer if it is open; else clears the search, from its box; else clears the selection;
  else - nothing selected - closes the picker modal, like its ×, and stops there, so the entry
  editor doesn't also close the block it was opened for. Not while typing in one of its fields
  (a new directory's name). On `/dashboard/media`, no modal, it only clears the selection.

---

## 7. Routes

All routes require `require_dashboard_session()` (which, for `POST`, also checks the CSRF
token). The modal and contents routes return raw HTML (not wrapped by `buildPageWebSite()`).

**Ownership and paths.** Writes go through `media_can_manage()`: an `admin` manages everything,
an `author` only directories and images whose `author_id` is theirs. Reads go through
`media_scope()`: an `admin` or `viewer` lists every author's, an `author` only their own. For
the first two each directory shows whose it is - "(Me)", or the owner's name, else username
(`media_label_owners()`) - since every author has a `default`; the label is part of the
directory's text, so the *Move to* picker shows it too. On-disk paths are built
from the DB record - `./html/content/posts/<owner username>/<directory name>/` - never from a
name or path sent by the client, and every component is re-validated
(`media_dir_name_valid()`, `media_username_valid()`, `media_file_name_valid()`) before it touches
the filesystem. See [security.md](security.md#media-ownership).

| Route | Method | Behavior |
|---|---|---|
| `GET /dashboard/media` | GET | Full media admin page via `buildPageWebSite()` |
| `GET /dashboard/api/media/contents` | GET | Paginated photo grid HTML (`?directory=<id>&start=N&end=M`); `?q=<words>` searches every directory instead |
| `GET /dashboard/api/media/item` | GET | The photo card of the picture at `?url=` (an address as entries store it), JSON-wrapped. `404` if it isn't in the library or the caller can't see it |
| `GET /dashboard/api/media/directory/item` | GET | One directory `<li>` (`?id=`), JSON-wrapped |
| `GET /dashboard/api/media/modal` | GET | Media picker modal HTML (raw, no page shell) |
| `POST /dashboard/api/media/directory` | POST | `newpath` (3-60 `[A-Za-z0-9_-]`) → dir on disk + DB, owned by the caller. `409` if the caller already has one with that name. Returns rendered `<li>` HTML. |
| `POST /dashboard/api/media/directory/rename` | POST | `id`, `newname` → `rename()` + DB update (an absent folder on disk is fine). `403` not the owner, `400` invalid name, `409` name taken. Returns rendered `<li>` HTML. |
| `POST /dashboard/api/media/directory/delete` | POST | `id` → `rmdir()`, then DB delete. `403` not the owner, `409` while `media` records point at it or files remain on disk. `200 OK` on success. |
| `POST /dashboard/api/media/delete` | POST | `ids` → unlink every variant (plus the base-name symlink older uploads have) + delete records, for the items the caller may manage. `403` if none, `500` if every allowed id failed, else `200` |
| `POST /dashboard/api/media/move` | POST | `ids`, `dest_dir` → rename every variant + `$set dir_id`. `400` unknown destination, `403` destination or items not the caller's, or items of a different author than the destination |
| `POST /dashboard/api/media/upload` | POST | Multipart `file` + `media-directory-selected`; no/unknown directory → `default`, another author's → `403`. JPEG/PNG/GIF/WebP by magic bytes, else `415`; the file is stored under its real format's extension (`photo.jpg` holding a WebP → `photo.webp`). The name is sanitized (`media_sanitize_upload_name()`: spaces and dots before the extension → `_`, anything outside `[A-Za-z0-9_-]` dropped, empty → `image`) and made unique in its directory (`media_unique_name()`: `photo_2`, `photo_3`...; `photo.png` and `photo.jpg` count as the same name, since they'd share their variants). Optimizer, DB insert; if the optimizer reports no output the upload is deleted (`415`). Returns `{"ok":true,"filename":"...","dir_id":"..."}`. |
| `POST /dashboard/api/media/edit` | POST | Multipart `id`, `mode` (`replace` / `copy`), `file` - see section 9. `404` unknown item, `403` not the caller's, `415` not an image, `409` a `replace` of an item that isn't `.jpg`/`.gif`. Returns `{"ok":true,"name":"..."}` |
| `POST /dashboard/api/media/cutout` | POST | Body: a JPEG. Returns the PNG `background_remove()` gets for it, or `502` with the reason as text |
| `GET /gallery/<id>` | GET | **Public** (no session). Epoch 3: thumbnail grid page. Epochs 1-2: paginated viewer with prev/next + thumbnails. Epochs -1/0: QR code to the gallery. |

---

## 8. Gallery page (`/gallery/<id>`)

A public, epoch-aware standalone page (not wrapped by `buildPageWebSite()`):

- **Epoch 3**: uses `gallery-page_epoch3.html` + `gallery-page-item_epoch3.html`. Each item is a clickable thumbnail linking to the `_full` variant. The page CSS uses a grid with `auto-fill, minmax(200px, 1fr)`.
- **Epochs 1-2**: assembled in `http_router.c` from `gallery-page-main`, `gallery-page-thumbstrip` and `gallery-page-thumb` templates. Shows the current image (`_half` for epoch 2, `_medium.gif` for epoch 1), prev/next links (wrapping around), and a strip of inline thumbnails (`_small`, `_micro.gif` on epoch 1) that wraps to the screen width; the active one has a 3 px border. Navigation via `?img=N`.
- **Epochs -1/0**: neither can show the photos, so the page (`gallery-page_epoch{-1,0}.html` +
  `gallery-page-qr_epoch{-1,0}.html`) shows a **QR code** the reader scans with a phone, plus the
  link as text. The QR encodes `/qr/<code>`, a short link to `/gallery/<id>` (made absolute with
  `public_url`, or the request's `Host`), because the full gallery URL made the QR too dense to
  fit a text browser's row. WML gets a WBMP image (`html/content/qr/gallery-<id>-<hash>.wbmp`); epoch 0
  gets Unicode half-block text, or Latin-1 block glyphs for its pre-Unicode readers (Cello, Line Mode, HTTP/0.9). See
  [qr-and-short-links.md](qr-and-short-links.md).

Every epoch's page has a "Back to <entry title>" link to the entry the gallery belongs to
(`media_galleries.entry_id`, `cms_get_entry_backlink()`), falling back to `history.back()`.

All epochs use `cms_get_media_gallery(id_hex, &gallery)` to read the URL array from MongoDB.

---

## 9. Image editor

*Edit image*, enabled with exactly one picture selected, opens a full-window `<dialog>`
(`image-editor_epoch3.html`) driven by `html/assets/js/image-editor.js`, which the page loads on
first use, after checking the server for a newer one (browsers may keep static files for an hour). It works on `/dashboard/media` and inside the pickers. Everything but saving and
finding a background happens in the browser, on a canvas.

**Operations.** An edit is a list of operations over the original `_full` picture, in its own
pixels: `crop`, `rotate`, `flip`, `stroke`, `text`, `blur`, `solid`, `color`, `cutout`. A new one is
applied to the canvas; undo goes back to the previous list and applies it from the original.

| Tool | Notes |
|---|---|
| Crop | Drag, then move it or its 8 handles, set a proportion or type X/Y/width/height; arrows nudge it (Shift: 10 px). Enter, a double click or *Crop* applies |
| Blur | Each dragged area is replaced with the average colors of a few large cells, spread smoothly (`blurArea()`). Unlike a gaussian blur it can't be reversed: the detail is gone. *Strong* leaves 2 cells across the area's short side, *Medium* 5, *Light* 12 (still readable on a single line of text). Or a solid color |
| Pencil, Highlighter | Shift while dragging: a straight line from where it was pressed. Shift+click: a line from the end of the last stroke. Ctrl+Shift: steps of 15 degrees. *Straight lines* does it without a keyboard. The highlighter multiplies, so what is under it stays readable |
| Text | A click opens a textarea over that spot, styled as the result (`placeText()`). Dragging a text moves it, typed or applied; a click on an applied one edits it, in its place in the list (`textAt()`; not one from before a crop or a rotation, unless that is undone). Sans serif, serif or monospace, size, color, bold and an optional background box. Ctrl+Enter, a click outside, *Apply*, another tool or saving draws it (`drawText()`), Escape drops it. Lines break only where Enter was pressed |
| Rotate | 90 degrees either way, mirror, upside down |
| Color | Brightness, contrast, saturation: previewed with a CSS filter, applied with the same math |
| Background | Sends a copy of up to 1600 px to `/dashboard/api/media/cutout` and uses only the transparency of the answer, stretched over the full-size picture. The background becomes a color: photos are stored as JPEG, which has no transparency |

**Saving** (`media_edit()`, `media_store_edit()` in `http_router.c`). The browser sends a JPEG, or
a PNG for a `.gif` item, under the 10 MB body limit. The optimizer runs in a temporary directory
beside the item's, with the item's own format; the five variants are moved into place only once
all exist, so a failure leaves the item untouched.
- *Replace original* writes over the item's variants: same name, same URL, so every entry that
  shows it shows the result. The previous picture is gone. The library page adds `?v=` to that
  picture's URLs and refreshes the editor's own browser cache. A visitor who had already seen the
  picture may keep the previous one for up to an hour (`max-age=3600`, `static_file_server.c`).
- *Save a copy* adds `<name>_edited` to the same directory, with the same owner. **The original
  stays published at its URL**: to hide private data, replace it.

An animated GIF keeps only its first frame; the editor says so when it opens one.

**Background removal** (`src/utils/background_remover.c`) is off until an Administrador picks a
provider in `/dashboard/settings#background-removal`. The server makes the call:
- `rembg`: `POST <address>/api/remove`, field `file`, to a
  [rembg](https://github.com/danielgatis/rembg) server (`rembg s`, port 7000 by default). Free and
  self-hosted. Its first use downloads a model, hence the 120 s limit.
- `removebg`: remove.bg's API with the stored key, always at its free `preview` size (0.25
  megapixels). The picture leaves the site.
