// Block helpers and the upsert for the site documentation.
//
// A page file (pages/<link>.js) calls docPage({...}) with a list of blocks made
// by the helpers below. Every helper takes the English text first and the
// Spanish second; both end up in the block's text.{en,es}, exactly what the
// entry editor stores. load.js turns the collected pages into `entries`
// documents of type "page".
//
// Text rules, from the public renderer (src/modules/entry_page/entry_page.c):
// - paragraph text is HTML: <strong>, <em>, <code> and <a href> survive on
//   every epoch (WML keeps <a href> and b/i/em/strong, drops the rest).
// - list items are HTML too, one per line; the text before the first ": " is
//   drawn bold ("Save all: writes..."), so only use ": " for a label.
// - title, code and terminal text is plain; table cells are escaped by table().
// - stick to ASCII punctuation and Latin-1 letters: epoch 0 is HTML 2.0, which
//   has no &rsaquo; or &middot; (they would print literally), and WAP is Latin-1.
// - an image's caption lives in extra_data, which is not translated, so the
//   bilingual caption is a "note" paragraph under the picture instead.

// Pictures uploaded to the media library by hand (photos of real machines, the
// hub's icons): used by name like a screenshot, but not taken by capture.py.
var LIBRARY = {
    "icon-hub-user-guide": "/content/posts/thejoyrobot/Docs/icon-hub-user-guide_full.jpg",
    "icon-hub-dev-guide": "/content/posts/thejoyrobot/Docs/icon-hub-dev-guide_full.jpg",
    "icon-docs-media": "/content/posts/thejoyrobot/Docs/icon-docs-media.jpg",
    "epoch-3": "/content/posts/thejoyrobot/documentation/epoch-3.jpg",
    "epoch-2": "/content/posts/thejoyrobot/documentation/epoch-2.jpg",
    "epoch-1": "/content/posts/thejoyrobot/documentation/epoch-1.jpg",
    "epoch-0": "/content/posts/thejoyrobot/documentation/epoch-0.gif",
    "epoch-wap": "/content/posts/thejoyrobot/documentation/epoch-wap.jpg",
    "ie5-win95-epoch2": "/content/posts/thejoyrobot/documentation/ie5-win95-epoch2.jpg",
    "ie2-win311-epoch1": "/content/posts/thejoyrobot/documentation/ie2-win311-epoch1.jpg",
    "cello-win311-epoch0": "/content/posts/thejoyrobot/documentation/cello-win311-epoch0.jpg",
    "neomar-palm-epoch-1": "/content/posts/thejoyrobot/documentation/neomar-palm-epoch-1.jpg",
};

function pictureUrl(name) { return DOCS.uploaded[name] || LIBRARY[name]; }

var DOCS = (typeof DOCS !== "undefined") ? DOCS : { pages: {}, uploaded: {} };

function T(en, es) { return { en: en, es: es === undefined ? en : es }; }

function block(type, text, extra) {
    return { type: type, text: text, extra_data: extra || "" };
}

// ---------------------------------------------------------------- blocks

function h1(en, es) { return block("title", T(en, es), "1"); }
function h2(en, es) { return block("title", T(en, es), "2"); }
function h3(en, es) { return block("title", T(en, es), "3"); }
function p(en, es)    { return block("paragraph", T(en, es), ""); }
function lead(en, es) { return block("paragraph", T(en, es), "lead"); }
function note(en, es) { return block("paragraph", T(en, es), "note"); }
function sep() { return block("separator", T(""), ""); }

// List items are HTML: a placeholder such as <id>, or a tag named as text
// (<p>), would be parsed as markup. Anything but the tags the renderer keeps
// is escaped.
function escapeListItem(s) {
    return s.replace(/<(?!\/?(strong|em|code|a|b|i)\b)([^>]*)>/g, "&lt;$2&gt;");
}
function listText(items) { return items.map(escapeListItem).join("\n"); }
function ul(en, es) { return block("list", T(listText(en), listText(es)), ""); }
function ol(en, es) { return block("list", T(listText(en), listText(es)), "ol"); }

// rowsEn / rowsEs: arrays of arrays; the first row is the header.
function table(rowsEn, rowsEs) {
    // Servers before 1.0.0 write table cells unescaped, so a table holds no
    // < or > at all: a placeholder <id> is written {id}, anything else stops
    // the load.
    var esc = function (c) {
        var out = String(c).replace(/<([^<>\s|]+)>/g, "{$1}");
        if (/[<>]/.test(out)) { DOCS.tableErrors = (DOCS.tableErrors || 0) + 1; print("  ! < or > in a table cell: " + out); }
        return out;
    };
    var join = function (rows) { return rows.map(function (r) { return r.map(esc).join("|"); }).join("\n"); };
    return block("table", T(join(rowsEn), join(rowsEs)), "header");
}

// Code is the same in both languages. lang: a code-highlighting key ("c", "ini", ...).
function code(text, lang) { return block("code-text", T(text, text), lang || ""); }

// Shell commands, one per line, no prompt: the renderer draws "$ " before each.
// shell: "" (Linux / Unix), "dos" or "powershell".
function terminal(text, shell) { return block("terminal", T(text, text), shell || ""); }

// A screenshot from screenshots/uploaded.json, with a bilingual caption under it.
// width: 100, 50 or 30 (percent of the column).
function shot(name, captionEn, captionEs, width) {
    var path = pictureUrl(name);
    if (!path) {
        print("  ! screenshot not uploaded yet: " + name + " (skipped)");
        return [];
    }
    return [
        block("image", T(path, path), "|" + (width || 100) + "|center"),
        note(captionEn, captionEs),
    ];
}

// The other block types, for pages that show them live.
function linkBlock(href, en, es) { return block("link", T(en, es), href); }
function social(icon, url, en, es) { return block("social-networks", T(en, es), icon + "|" + url); }
function byline(name, date) { return block("byline", T(name, name), date); }
function generic(en, es) { return block("generic", T(en, es), ""); }
function youtube(url, en, es) { return block("youtube-embed", T(en, es), url); }
function relatedPosts() { return block("related-posts", T(""), ""); }

// A raw image block, no caption paragraph: extra is "caption|width|align".
function imageRaw(name, width, align) {
    var path = pictureUrl(name);
    if (!path) { print("  ! screenshot not uploaded yet: " + name + " (skipped)"); return []; }
    return block("image", T(path, path), "|" + (width || 100) + "|" + (align || "center"));
}

// A gallery of uploaded screenshots. The media_galleries document it needs
// is created or updated by upsertPage() once the entry has an _id.
function gallery(names) {
    var paths = names.map(pictureUrl).filter(Boolean);
    if (!paths.length) return [];
    return block("gallery", T(paths.join(";"), paths.join(";")), "");
}

// An article index of published blog posts, by link (stored as their ids).
function entryIndex(links) {
    var ids = links.map(function (l) {
        var e = db.entries.findOne({ link: l, type: "blog" }, { _id: 1 });
        if (!e) print("  ! entryIndex: no blog post " + l);
        return e ? e._id.toHexString() : null;
    }).filter(Boolean);
    return block("entry-index", T(""), ids.join("|"));
}

// An entry-index of documentation pages, by link - for the guide indexes,
// which run after every page was written, so each one has an _id by then.
function pageIndex(links) {
    var ids = links.map(function (l) {
        var e = db.entries.findOne({ link: l, type: "page" }, { _id: 1 });
        if (!e) print("  ! pageIndex: no page " + l);
        return e ? e._id.toHexString() : null;
    }).filter(Boolean);
    return block("entry-index", T(""), ids.join("|"));
}

// An internal link inside paragraph text.
function a(href, text) { return '<a href="' + href + '">' + text + "</a>"; }

// --------------------------------------------------------------- pages

// def: { link, title: T(...), summary: T(...), blocks: [...] }
// The guide a page belongs to, its place and its neighbours come from manifest.js.
function docPage(def) {
    if (DOCS.pages[def.link]) throw new Error("duplicate page " + def.link);
    DOCS.pages[def.link] = def;
}

function flatten(list) {
    var out = [];
    list.forEach(function (b) {
        if (Array.isArray(b)) out = out.concat(flatten(b));
        else if (b) out.push(b);
    });
    return out;
}

function pageMeta(link) {
    var m = MANIFEST.pages[link];
    if (!m) throw new Error("page not in manifest: " + link);
    return m;
}

// The page's breadcrumb, title and lead, its blocks, then previous / index / next.
function composePage(link) {
    var def = DOCS.pages[link];
    var meta = pageMeta(link);
    var guide = MANIFEST.guides[meta.guide];
    var order = guideOrder(meta.guide).filter(function (l) { return DOCS.pages[l]; });
    var i = order.indexOf(link);
    var prev = i > 0 ? order[i - 1] : null;
    var next = i >= 0 && i < order.length - 1 ? order[i + 1] : null;

    var crumb = function (lang) {
        return a("/page/documentation", MANIFEST.hub.title[lang]) + " / " +
               a("/page/" + guide.link, guide.title[lang]);
    };
    var nav = function (lang) {
        var parts = [];
        if (prev) parts.push("&lt;&lt; " + a("/page/" + prev, pageMeta(prev).title[lang]));
        parts.push(a("/page/" + guide.link, MANIFEST.labels.index[lang]));
        if (next) parts.push(a("/page/" + next, pageMeta(next).title[lang]) + " &gt;&gt;");
        return parts.join(" | ");
    };

    var blocks = [
        note(crumb("en"), crumb("es")),
        h1(meta.title.en, meta.title.es),
        lead(meta.summary.en, meta.summary.es),
    ].concat(flatten(def.blocks || []), [
        sep(),
        p(nav("en"), nav("es")),
    ]);
    return { link: link, title: meta.title, summary: meta.summary, blocks: blocks };
}

function guideOrder(guideKey) {
    var out = [];
    MANIFEST.guides[guideKey].sections.forEach(function (s) { out = out.concat(s.pages); });
    return out;
}

// A page is linked when this run writes it, or when it is already published
// (a page kept by hand, such as docs-block-types before it was ported here).
function isLive(link) {
    return !!DOCS.pages[link] ||
           db.entries.countDocuments({ link: link, type: "page", enabled: true }) > 0;
}

// One index line: the title as a link when the page is written, plain text
// with "(coming soon)" when it is not yet - so an index never links to a 404.
function indexLine(link, lang) {
    var m = pageMeta(link);
    var title = isLive(link)
        ? "<strong>" + a("/page/" + link, m.title[lang]) + "</strong> &gt;&gt;"
        : "<strong>" + m.title[lang] + "</strong> <em>(" + MANIFEST.labels.soon[lang] + ")</em>";
    return title + "<br>" + m.summary[lang];
}

function composeGuideIndex(guideKey) {
    var g = MANIFEST.guides[guideKey];
    var crumb = function (lang) { return a("/page/documentation", MANIFEST.hub.title[lang]); };
    var blocks = [
        note(crumb("en"), crumb("es")),
        h1(g.title.en, g.title.es),
        lead(g.lead.en, g.lead.es),
    ];
    if (g.audience) blocks.push(note(g.audience.en, g.audience.es));
    g.sections.forEach(function (s) {
        blocks.push(h2(s.title.en, s.title.es));
        if (s.intro) blocks.push(p(s.intro.en, s.intro.es));
        // Published pages as an entry-index block - a row each, with the
        // page's icon (MANIFEST.covers), title and summary; one not written
        // yet as a plain "coming soon" line. A run of published pages shares
        // one block, so the order stays the manifest's.
        var run = [];
        var flush = function () {
            if (run.length) blocks.push(pageIndex(run));
            run = [];
        };
        s.pages.forEach(function (l) {
            if (isLive(l)) { run.push(l); return; }
            flush();
            blocks.push(p(indexLine(l, "en"), indexLine(l, "es")));
        });
        flush();
    });
    var other = MANIFEST.guides[g.other];
    blocks.push(sep());
    blocks.push(p(
        MANIFEST.labels.other.en + " " + a("/page/" + other.link, other.title.en) + ".",
        MANIFEST.labels.other.es + " " + a("/page/" + other.link, other.title.es) + "."));
    return { link: g.link, title: g.title, summary: g.summary, blocks: blocks };
}

function composeHub() {
    var h = MANIFEST.hub;
    return { link: "documentation", title: h.title, summary: h.summary, blocks: flatten(h.blocks()) };
}

// ------------------------------------------------------------- database

// A page's icon, as covers/render.py stores it: bare, like any library
// picture - each epoch asks for its own size.
function iconUrl(link) {
    if (MANIFEST.coverImages[link]) return MANIFEST.coverImages[link];
    return "/content/posts/thejoyrobot/Docs/icon-" + link + ".jpg";
}

function upsertPage(page, authorId, date) {
    var content = page.blocks.map(function (b, i) {
        return { _id: new ObjectId(), type: b.type, order: i, text: b.text, extra_data: b.extra_data };
    });
    var header = {
        title: page.title,
        summary: page.summary,
        date: date,
        author_id: authorId,
        hide_author: true,
    };
    if (MANIFEST.covers.indexOf(page.link) !== -1) header.image_url = iconUrl(page.link);
    var existing = db.entries.findOne({ link: page.link }, { _id: 1 });
    var entryId = existing ? existing._id : new ObjectId();

    // A gallery block points at a media_galleries document (its extra_data),
    // as the editor's save does: one per gallery block, keyed by entry and position.
    content.forEach(function (b, i) {
        if (b.type !== "gallery") return;
        var urls = b.text.en.split(";").filter(Boolean);
        var key = { entry_id: entryId, docs_block: i };
        db.media_galleries.updateOne(key, { $set: { content: urls } }, { upsert: true });
        b.extra_data = db.media_galleries.findOne(key)._id.toHexString();
    });

    if (existing) {
        db.entries.updateOne({ _id: existing._id }, { $set: {
            type: "page", enabled: true, header: header, content: content,
        } });
        print("  updated  /page/" + page.link + "  (" + content.length + " blocks)");
    } else {
        db.entries.insertOne({
            _id: entryId,
            link: page.link, type: "page", enabled: true, categories: [],
            header: header, content: content, created_by: authorId,
        });
        print("  inserted /page/" + page.link + "  (" + content.length + " blocks)");
    }
}
