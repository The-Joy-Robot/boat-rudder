# Home "news digest" layout - featured latest news + two columns

> **Status**: implemented (2026-11-30) - see
> [rendering.md, "Home layouts"](../reference/rendering.md#home-layouts-classic-and-digest).
> Decisions on the open questions (§9): the "/" entry stays under the featured news, and the
> digest layout drops `home_content()`'s built-in placeholder when there is no "/" entry
> (`home_content_page()`); the column lists any news; "In this issue" from the entry index is not
> done. The "All posts →" link beside the blog heading was left out (it would change
> `home-blog_epoch<N>.html`'s arguments); the blog column ends with "More posts" instead. WML
> lists 3 previous news but gives them no `accesskey`s (the menu may use the same digits).

## 1. Context & Goal

Since the `news` section landed (`entry_section.c`: `{ "news", "/news", "News", "Latest News" }`),
`buildHomeWebSite()` (`src/html_builder/orchestrator.c`) renders the home page as:

```
menu · main banner · home content ("Welcome", the "/" page entry) · Latest Blog Posts · Latest News
```

Each list is `home_blog()` (`blog_list.c`) with up to `HOME_BLOG_LIMIT` (10) full cards, one under
the other. Some sites publish news as a **periodic digest** (one entry per fortnight covering several
topics, written like a newspaper issue). For those sites, burying the newest digest under ten blog
cards is the wrong priority.

This plan adds a second, **opt-in** home layout, `digest`:

```
menu · main banner
featured news  ← the newest news entry: masthead line, title, full summary, cover, categories, CTA
home content   ← the "/" page entry, unchanged, now under the featured block
┌──────────────────────────────┬────────────────────┐
│ Latest Blog Posts (4 cards)  │ Previous news (4)  │   epochs 2-3
│ "More blog posts →"          │ "All news →"       │
└──────────────────────────────┴────────────────────┘
footer
```

The wireframe this plan implements is kept outside the repository (v2, "dos columnas").

### Non-goals / constraints

- **The current layout stays the default.** Boat Rudder serves several sites. A site that does
  nothing gets a byte-identical home page.
- **No existing template changes its arguments.** Theme overrides on disk (and `css_custom_epoch3`
  layers in the DB) must keep working. New markup goes in **new** template files.
- **Same content, same order, in every epoch.** Only density changes: epochs 2-3 get two columns,
  and epochs -1/0/1 get one column in source order (featured → previous news → blog).
- **Site-neutral.** No site name or publication name in `src/`, `html/templates/` or the shipped
  themes (style-guide §13b). The masthead uses `{{SITE_NAME}}` or an entry field.
- **UI strings stay English**, like `EntrySection.latest` today. Localizing headings is a separate
  piece of work.

## 2. Data

### 2.1 `site_settings.home_layout`

| Value | Meaning |
|---|---|
| absent / `"classic"` | Today's home page (default) |
| `"digest"` | The layout in §1 |

`src/db/cms_site_settings.{h,c}`:

```c
// site_settings.home_layout: true for "digest". false if unset, unknown or unreachable.
bool cms_get_home_layout_digest(void);
int  cms_update_home_layout_digest(bool digest);
```

A bool is enough for now. If a third layout ever appears, swap it for an enum. No migration is
needed because an absent value means classic.

### 2.2 Optional `header.edition` on news entries (phase 2)

A `map<lang,string>` free-text label such as `"Issue #01 · December 1-15, 2026"` /
`"Edición #01 · 1-15 de diciembre de 2026"`. Free text avoids numbering and date-range logic and
localizes like every other header field.

- `CmsEntry` / `CmsBlogListItem` gain `char *header_edition` ("" when absent), resolved in the
  shared `resolve_header_fields()` (`cms_entries.c`).
- Entry editor (`html/templates/dashboard/entries/editor/meta_epoch3.html` and its JS): one more
  translatable input, shown only when the entry type is `news`. Save path: the same one as
  `header.summary`.
- Absent → the masthead line shows just the date (older single-topic news keep working).
- Document it in `develop_docs/reference/data-model.md` (header fields).

## 3. Rendering

### 3.1 Data flow (one query)

In `buildHomeWebSite()`:

```c
bool digest = cms_get_home_layout_digest()
           && !cms_get_hide_home_section("news");
CmsBlogListItem *news = NULL; size_t n = 0;
if (digest) cms_get_blog_entries(lang, "news", 0, 1 + HOME_NEWS_SIDE_LIMIT, &news, &n);
if (n == 0) digest = false;           // no news yet → classic layout, unchanged
```

- `news[0]` → featured block.
- `news[1..n)` → "Previous news" column (`HOME_NEWS_SIDE_LIMIT` = 4). With `n == 1` there is no
  column, and the blog renders full width (§3.3).
- Blog column: `HOME_DIGEST_BLOG_LIMIT` = 4 entries, unless `hide_home_blog` is set.

Both new limits go in `cms_entries.h`, next to `HOME_BLOG_LIMIT`.

### 3.2 New module `src/modules/home_news/`

`home_news.h`:

```c
// The newest news entry as the home page's featured block
// (home-news/home-news-featured_epoch<N>.html). Malloc'd; NULL on failure.
char *home_news_featured(int epoch, const char *lang, const CmsBlogListItem *item);

// items[0..count) as the "Previous news" column
// (home-news/home-news-side_epoch<N>.html + home-news-side-item_epoch<N>.html).
char *home_news_previous(int epoch, const char *lang, const CmsBlogListItem *items, size_t count);
```

Follow `blog_list.c` for the details:

- Images: the featured block uses `_half` on epoch 3 and `_micro`/`.gif` below it. That is what
  `blog_list_thumb_url()` already returns, so reuse it. Side items need `_micro` on every epoch,
  so add `blog_list_micro_url()` next to it (or a `variant` argument).
- Categories: the same helper the cards use (`category_tags.c`), with section links
  `/news/category/<slug>`.
- Escaping: every header field goes through the same escaping the cards apply (style-guide §13).
- Epoch 1/2 colors come in as template arguments from `cms_get_theme_colors()`, as
  `home_content.c` does (no stylesheet there).
- WML (-1): the summary is cut to ~120 characters on a word boundary with "...", and the side list
  is capped at 3 links with `accesskey`. The gateway paginates long decks, but the home deck
  should stay short.
- Epoch 3: the summary is printed whole. As a safety net, cut it at ~600 characters on a word
  boundary (§5 adds a counter in the editor).

Register the new `.c` in `CMakeLists.txt`.

### 3.3 Blog column

`home_blog()` keeps its signature. Add:

```c
// As home_blog(), with `limit` entries and a "More <name> →" link to the
// section's path under them (home-blog/home-blog-more_epoch<N>.html).
char *home_blog_limited(int epoch, const char *lang, const EntrySection *section, size_t limit);
```

`render_list()` already takes `limit`. The "All posts →" link next to the heading is appended as
an **extra trailing argument** to `home-blog_epoch<N>.html` only in the new layout's variant
template (§3.4), so old overrides of `home-blog_epoch<N>.html` keep rendering.

### 3.4 Templates (new files only)

In `html/templates/` (shared). Both shipped themes override `home-blog/` and `page/page-home_*`,
so add theme copies to `html/themes/{light,dark}/` where they need their own look:

| File | Epochs | Arguments |
|---|---|---|
| `page/page-home-digest_epoch<N>.html` | -1..3 | menu, mainbanner, featured, home content, columns |
| `home-news/home-news-columns_epoch<N>.html` | 2, 3 | main (blog), side (previous news) |
| `home-news/home-news-featured_epoch<N>.html` | -1..3 | link, image, edition-or-date, title, summary, categories, date |
| `home-news/home-news-side_epoch<N>.html` | -1..3 | items, "all news" link |
| `home-news/home-news-side-item_epoch<N>.html` | -1..3 | link, micro image, title, categories, date |
| `home-blog/home-blog-more_epoch<N>.html` | -1..3 | link, label |

Layout per epoch:

- **3**: `.boat-rudder-home-columns` is a CSS grid (`minmax(0,1fr) 310px`). In the HTML the
  `<aside>` comes **before** the blog, and `grid-column` puts it on the right, so on mobile
  (< 700px, one column) news stay together under the featured block. The aside is
  `position: sticky`.
- **2**: `<table width="100%"><tr><td>blog</td><td width="200">news</td></tr></table>` with no
  CSS. The featured block is a two-cell table with the image on the right.
- **1**: one column. Featured with `<img align="right">`, then `<h2>Previous news</h2><ul>` of
  links + dates, then the blog as today.
- **0**: one column. A rule of `=` over the masthead line, then text and links.
- **-1**: one card: featured title + short summary, 3 numbered links, then the blog.

When there are no previous news (`n == 1`), the orchestrator passes the blog list straight into the
"columns" slot, without `home-news-columns`.

`build_home_layout()` takes four regions today. Add `build_home_digest_layout()` beside it rather
than widen the existing one, because `buildUnderConstructionWebSite()` also uses it.

### 3.5 CSS (`html/themes/{light,dark}/styles_epoch3.css`)

New BEM blocks (style-guide §15), all reading existing tokens. No new theme colors in v1.

```
.boat-rudder-home-digest            band; background: --br-color-home-content-background
.boat-rudder-home-digest__masthead  double top rule, kicker line (edition / date)
.boat-rudder-home-digest__grid      text | image, 1 column under 900px (image first)
.boat-rudder-home-digest__title     serif title (Georgia, serif)
.boat-rudder-home-digest__summary   2 text columns ≥ 900px, ::first-letter drop cap
.boat-rudder-home-digest__topics    category chips (--br-color-blog-list-item-categories)
.boat-rudder-home-digest__cta       "Read the full digest" (--br-color-blog-list-item-border)
.boat-rudder-home-columns           grid wrapper, max-width 1200px
.boat-rudder-home-news-side         aside panel, sticky
.boat-rudder-home-news-side-item    64px thumb + title + meta
.boat-rudder-home-blog__more        "More blog posts" button
```

Check `css_compat.c` (epoch 3 floors in `rendering.md`: flex `gap`, `inset`). `grid`, `sticky`,
`column-count` and `::first-letter` sit under the Chrome 87 / Firefox 66 / Safari 14.1 floor.
`-webkit-line-clamp` is not needed here.

New rules go into the **base** stylesheet, and the per-theme `css_custom_epoch3` layer still
applies on top of it (themes.md §CSS).

## 4. Menu

"News" in the navbar is **data, not code**: add it from the menu admin (`cms_get_menu_items()`).
Nothing to implement. Note it in the release notes as a recommended step for sites that turn on
the digest layout.

## 5. Dashboard

- **Settings → Home** (`html/templates/dashboard/settings/settings_epoch3.html`,
  `site_settings_admin.c`, POST in `http_router.c` next to `hide_home_blog` / `hide_home_news`,
  ~line 4975): a radio "Home layout: Classic / Featured news". Its help text should say that it
  falls back to Classic while there are no published news or "Hide news" is checked.
  The template uses positional `%N$s`, so append the new argument at the end.
- **Entry editor**: `header.edition` (§2.2), plus a character counter on `summary` for `news`
  entries (soft limit ~600, warning only).

## 6. Phases

| # | Scope | Result |
|---|---|---|
| 1 | §2.1 setting + §3.1-3.4 epoch 3 + §3.5 CSS, light and dark | Digest home on modern browsers; classic unchanged |
| 2 | §3.4 epochs 2, 1, 0, -1 | Same content on every epoch |
| 3 | §5 settings radio | Turn it on without touching the DB |
| 4 | §2.2 `header.edition` + editor counter | Masthead "Issue #NN · period" line |
| 5 | Docs + CHANGELOG | See §8 |

Phases 1-3 are enough to publish the first digest. Phase 4 can follow without changing any
template contract, because the edition argument already exists and receives the date until the
field is filled.

## 7. Verification

Render every epoch with `?preview_epoch=N` (`resolve_epoch()`, `http_router.c`):

```sh
for e in -1 0 1 2 3; do curl -s "http://localhost:8083/?preview_epoch=$e" > /tmp/home-$e.html; done
```

Matrix: layouts {classic, digest} × themes {light, dark} × langs {en, es} × news count
{0, 1, 2-4, ≥5} × `hide_home_news`/`hide_home_blog` on/off. Expected:

- **classic**: output identical to today (diff against a capture taken before the change).
- **digest with 0 news, or with "hide news"**: identical to classic.
- **digest with 1 news**: featured block, no side column, blog full width.
- **featured entry**: never repeated in the side column, and not followed by the old
  "Latest News" list.
- **epoch 1**: plain `text/html` with no charset (rendering.md), and nothing in the new templates
  that Mosaic cannot parse.
- **WML**: compiles through the gateway (`wap-gateway.md`). Accesskeys 1-5 are unique across the
  menu and the deck.
- **Drafts**: an unpublished news entry is never featured (`enabled: true` is already in the query).
- **Mobile, 390px**: featured → previous news → blog.

Unit test: add `tests/home_news_test.c` for the summary-cutting helper (word boundary,
multi-byte UTF-8 never split, "..." appended only when cut).

## 8. Docs to update

- `reference/rendering.md`: "Home blog list" gains a "Home layouts" subsection.
- `reference/templates-catalog.md`: the new files in §3.4.
- `reference/themes.md`: the new overridable folders and CSS blocks.
- `reference/data-model.md`: `site_settings.home_layout`, `entries.header.edition`.
- `reference/dashboard.md`, `reference/entry-editor.md`: the radio, the field, the counter.
- `CHANGELOG.md`.

## 9. Open questions

1. **Welcome under the featured block, or hidden?** The plan keeps the "/" page entry under the
   featured block. A site that wants it gone can unpublish it, but then `home_content()` falls
   back to its static `UPDATES[]`. Option: skip `home_content()` entirely in the digest layout when
   the "/" entry is missing.
2. **"In this issue" from the entry index.** A digest built as a split article has an index
   (`entry_index`). Listing its section titles instead of categories is more informative, and can
   come after phase 4.
3. **Previous news only, or digests only?** Today the side column lists any news. Once old
   single-topic news age out this stops mattering, so no filter is planned.
