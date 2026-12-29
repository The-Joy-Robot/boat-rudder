#include "blog_list.h"
#include "../../utils/entry_section.h"
#include "../../utils/category_tags.h"
#include "../../db/cms_entries.h"
#include "../../db/cms_themes.h"
#include "../../utils/detect_epoch.h"
#include "../../utils/generate_url_theme.h"
#include "../../utils/read_file.h"
#include "../../utils/request_theme.h"
#include "../../utils/template_utils.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char *load_template(const char *subpath_fmt, int epoch) {
    char *path = generate_url_theme(subpath_fmt, epoch);
    char *tpl  = path ? read_file_to_string(path) : NULL;
    free(path);
    return tpl;
}

char *blog_list_thumb_url(const char *image_url, int epoch) {
    // Epoch 1 predates progressive JPEG, so it gets the GIF the optimizer
    // writes - same variant and rewrite as image_for_epoch()/gallery_thumb().
    // Epoch 2 gets the same lighter `_micro` GIF now instead of `_small`
    // (a JPEG, and the biggest file of the two by far) - real epoch-2
    // browsers (Netscape 4 and up, over what was often a slow link) pay
    // for up to HOME_BLOG_LIMIT of these on the home page alone, and a
    // small blog-list thumbnail doesn't need `_small`'s extra detail to
    // read as a thumbnail. Epoch 3 shows the thumbnail as a CSS
    // background that stretches to the card's full width on narrow
    // screens, so it alone still gets `_half`.
    char *thumb = (epoch < EPOCH_MODERN)
        ? image_url_variant(image_url, "_micro")
        : image_url_variant(image_url, "_half");
    if (epoch < EPOCH_MODERN && thumb) {
        char *dot = strrchr(thumb, '.');
        if (dot) strcpy(dot, ".gif");
    }
    return thumb;
}

// One card's look for an epoch: its template (and the one for an entry
// without a picture), and on epoch 2 the item background and whether the
// theme shows the item color. Loaded once per list, used for every card.
struct BlogCardStyle {
    int   epoch;
    char *item_tpl;
    char *noimage_tpl;      // epochs 1-3: home-blog-item-noimage_epoch<N>.html
    char *compact_tpl;      // epoch 3: home-blog-item-compact_epoch3.html
    char *compact_noimage_tpl; // epoch 3: home-blog-item-compact-noimage_epoch3.html
    char *item_bg;          // epoch 2: the customizer's item background, or NULL
    bool  show_item_color;  // epoch 2: false drops the item <table>'s bgcolor
    char *separator;        // epoch 1: between the byline's parts (" - ")
};

static char *set_table_background(char *html, const char *url);
static char *epoch2_image_url(char *file);

BlogCardStyle *blog_card_style_new(int epoch) {
    BlogCardStyle *s = calloc(1, sizeof(*s));
    if (!s) return NULL;
    s->epoch = epoch;
    s->item_tpl = load_template("home-blog/home-blog-item_epoch%d.html", epoch);
    s->noimage_tpl = epoch >= EPOCH_EARLY
        ? load_template("home-blog/home-blog-item-noimage_epoch%d.html", epoch) : NULL;
    if (epoch == EPOCH_MODERN) {
        s->compact_tpl = load_template("home-blog/home-blog-item-compact_epoch%d.html", epoch);
        s->compact_noimage_tpl =
            load_template("home-blog/home-blog-item-compact-noimage_epoch%d.html", epoch);
    }
    s->item_bg = epoch == EPOCH_MIDDLE
        ? epoch2_image_url(cms_get_theme_home_blog_item_background(request_theme(), EPOCH_MIDDLE))
        : NULL;
    s->show_item_color = cms_get_theme_home_blog_item_color_shown(request_theme(), epoch);
    s->separator = epoch == EPOCH_EARLY
        ? load_template("home-blog/home-blog-byline-separator_epoch%d.html", epoch) : NULL;
    if (!s->item_tpl || (epoch >= EPOCH_EARLY && !s->noimage_tpl) ||
        (epoch == EPOCH_EARLY && !s->separator) ||
        (epoch == EPOCH_MODERN && (!s->compact_tpl || !s->compact_noimage_tpl))) {
        blog_card_style_free(s);
        return NULL;
    }
    return s;
}

void blog_card_style_free(BlogCardStyle *s) {
    if (!s) return;
    free(s->item_tpl);
    free(s->noimage_tpl);
    free(s->compact_tpl);
    free(s->compact_noimage_tpl);
    free(s->item_bg);
    free(s->separator);
    free(s);
}

char *blog_card_render(const BlogCardStyle *s, const BlogCard *c) {
    const char *author = c->author ? c->author : "";
    const char *middle = c->middle_html ? c->middle_html : "";
    const char *date   = c->date ? c->date : "";

    // Text-only and WML, like render_image()'s epoch <= EPOCH_PRESTANDARD
    // branch: no thumbnail, but still a real link to the article and a byline.
    if (s->epoch < EPOCH_EARLY)
        return render_template(s->item_tpl, c->url, c->title, c->text, author, middle, date);

    bool has_image = c->image_url && c->image_url[0];
    const char *tpl = has_image ? s->item_tpl : s->noimage_tpl;
    if (s->epoch == EPOCH_MODERN && c->compact)
        tpl = has_image ? s->compact_tpl : s->compact_noimage_tpl;
    char *thumb = has_image ? blog_list_thumb_url(c->image_url, s->epoch) : strdup("");
    if (!thumb) return NULL;

    char *result;
    if (s->epoch == EPOCH_MODERN) {
        // home-blog-item_epoch3.html carries its own color via CSS
        // classes (boat-rudder-home-blog-item__byline-owner etc.) -
        // no color arguments to insert, so it takes 7 arguments, not
        // epoch 1/2's 13. The compact templates use only the first 4.
        result = render_template(tpl, thumb, c->url, c->title, c->text, author, middle, date);
    } else {
        // Epoch 1/2 have no CSS custom properties (epoch 1: no CSS at
        // all; epoch 2's inline <style> predates CSS3 variables), so
        // the theme's colors go straight into <font color>/bordercolor
        // attributes as %s substitutions instead. See
        // develop_docs/plans/theme-system-plan.md's epoch 1/2 analysis.
        CmsThemeColors retro;
        cms_get_theme_colors(request_theme(), &retro);

        // blog_list_item_background may carry an alpha byte for epoch
        // 3's CSS background-color; a plain HTML bgcolor attribute has
        // no notion of one (see cms_themes.h's own doc comment on that
        // field, and the table block's identical fix), so this strips
        // it down to the opaque "#rrggbb" before using it as one -
        // replacing the item card's own background GIF, which Netscape
        // 4 redraws slowly and which repeated once per item (up to
        // HOME_BLOG_LIMIT of them) on the home page compounded that.
        // Under an item background image (set_table_background()), the
        // image paints over this color; where the image is transparent
        // the color shows, unless the theme hides it - then the
        // attribute is dropped below rather than left empty, which some
        // browsers of the era read as black.
        char item_bg[8];
        int unused_alpha;
        cms_split_hex_alpha(retro.blog_list_item_background, item_bg, &unused_alpha);

        // Epoch 1 writes its byline as "author - categories - date": a
        // separator only between two parts that are there, so a hidden
        // author or an undated page leaves no stray dash.
        const char *sep = s->separator ? s->separator : "";
        const char *sep1 = author[0] && (middle[0] || date[0]) ? sep : "";
        const char *sep2 = middle[0] && date[0] ? sep : "";
        result = render_template(tpl, thumb, c->url, c->title, c->text,
                                 retro.blog_list_item_author, author, middle,
                                 retro.blog_list_item_date, date,
                                 retro.blog_list_item_border, s->show_item_color ? item_bg : "",
                                 sep1, sep2);
        if (result && !s->show_item_color) {
            char *stripped = str_replace_first(result, " bgcolor=\"\"", "");
            free(result);
            result = stripped;
        }
        if (result && s->item_bg) result = set_table_background(result, s->item_bg);
    }
    free(thumb);
    return result;
}

// A blog entry's card: its own link, picture, title, summary and byline.
static char *render_item(const CmsBlogListItem *item, const BlogCardStyle *style) {
    char *categories_html = category_tags_render_list(item->category_links, item->category_names,
                                                       item->category_count, style->epoch);
    if (!categories_html) return NULL;

    char url[512];
    entry_url(url, sizeof(url), item->type, item->link);
    BlogCard card = {
        .url = url, .image_url = item->header_image_url, .title = item->header_title,
        .text = item->header_summary, .author = item->header_hide_author ? "" : item->header_author,
        .middle_html = categories_html, .date = item->header_date,
    };
    char *result = blog_card_render(style, &card);
    free(categories_html);
    return result;
}

// Epoch 2's home blog list and each of its items are a <table> (the theme's
// home-blog_epoch2.html / home-blog-item_epoch2.html). A background image
// set in the theme customizer goes into the first table's background="..."
// - replacing the template's own value, or added to it when it has none -
// so a theme without the setting, or an updated template, renders exactly
// as shipped. Takes ownership of `html`; NULL only on allocation failure.
static char *set_table_background(char *html, const char *url) {
    static const char ATTR[] = " background=\"";
    char *value = strstr(html, ATTR);
    char *end = value ? strchr(value + sizeof(ATTR) - 1, '"') : NULL;
    char *insert_at;
    const char *piece;
    char *attr = NULL;

    if (end) {
        insert_at = value + sizeof(ATTR) - 1;   // replace [insert_at, end)
        piece = url;
    } else {
        char *table = strstr(html, "<table");
        if (!table) return html;
        insert_at = end = table + 6;            // insert right after "<table"
        attr = render_template(" background=\"%s\"", url);
        if (!attr) return html;
        piece = attr;
    }

    size_t head = (size_t)(insert_at - html), piece_len = strlen(piece), tail = strlen(end);
    char *out = malloc(head + piece_len + tail + 1);
    if (out) {
        memcpy(out, html, head);
        memcpy(out + head, piece, piece_len);
        memcpy(out + head + piece_len, end, tail + 1);
    }
    free(attr);
    free(html);
    return out;
}

// The URL of an epoch 2 home blog image (`file`, as stored), NULL when unset.
static char *epoch2_image_url(char *file) {
    char *url = file && file[0]
        ? render_template("/content/themes/%s/home-blog/epoch2/%s", request_theme(), file)
        : NULL;
    free(file);
    return url;
}

// Page numbers either side of the current one in the pager; the first and
// last pages always show, with a gap ("...") for what lies between.
#define PAGER_SPAN 2

static char *pager_piece(const char *name, int epoch, const char *a, const char *b) {
    char fmt[64];
    snprintf(fmt, sizeof(fmt), "blog-pager/%s_epoch%%d.html", name);
    char *tpl = load_template(fmt, epoch);
    char *out = tpl ? render_template(tpl, a ? a : "", b ? b : "") : NULL;
    free(tpl);
    return out;
}

static char *page_url(const char *base_url, int page) {
    return page <= 1 ? strdup(base_url) : render_template("%s?page=%d", base_url, page);
}

// "<< Previous  1 ... 4 [5] 6 ... 12  Next >>" (WML: "< Prev 5/12 Next >"),
// "" for a single page. NULL only on allocation failure.
static char *render_pager(int epoch, const char *base_url, int page, int pages) {
    if (pages <= 1) return strdup("");
    char *parts = strdup("");
    char *url = NULL, *piece = NULL;

#define ADD(p) do { piece = (p); if (parts && piece) { if (parts[0]) parts = str_append(parts, " "); \
                    if (parts) parts = str_append(parts, piece); } free(piece); } while (0)
    if (page > 1) {
        url = page_url(base_url, page - 1);
        ADD(url ? pager_piece("pager-prev", epoch, url, NULL) : NULL);
        free(url);
    }
    if (epoch == EPOCH_WML) {
        char label[32];
        snprintf(label, sizeof(label), "%d/%d", page, pages);
        ADD(pager_piece("pager-current", epoch, label, NULL));
    } else {
        for (int p = 1; p <= pages; p++) {
            int shown = p == 1 || p == pages || (p >= page - PAGER_SPAN && p <= page + PAGER_SPAN);
            if (!shown) {
                // One gap for the whole run of hidden pages.
                if (p == 2 || p == page + PAGER_SPAN + 1) ADD(pager_piece("pager-gap", epoch, NULL, NULL));
                continue;
            }
            char label[16];
            snprintf(label, sizeof(label), "%d", p);
            if (p == page) {
                ADD(pager_piece("pager-current", epoch, label, NULL));
            } else {
                url = page_url(base_url, p);
                ADD(url ? pager_piece("pager-link", epoch, url, label) : NULL);
                free(url);
            }
        }
    }
    if (page < pages) {
        url = page_url(base_url, page + 1);
        ADD(url ? pager_piece("pager-next", epoch, url, NULL) : NULL);
        free(url);
    }
#undef ADD

    char *result = NULL;
    if (parts) {
        if (epoch == EPOCH_EARLY) {
            CmsThemeColors colors;
            cms_get_theme_colors(request_theme(), &colors);
            result = pager_piece("pager", epoch, colors.home_content_text, parts);
        } else {
            result = pager_piece("pager", epoch, parts, NULL);
        }
    }
    free(parts);
    return result;
}

// The one implementation. `heading` is printed above the list; `limit` caps
// the query; `category_id_hex` filters it when non-NULL. With a `base_url`,
// the list is page `page` of all the entries, with a pager; without one
// (the home), just the newest `limit` - followed, with a `more_url`, by a
// link to the section's own listing (home-blog/home-blog-more_epoch<N>.html).
// `content_fmt` replaces home-blog/home-blog_epoch<N>.html as the list's
// container (NULL keeps it); such a container gets no epoch 2 background -
// the one around it paints it (see blog_list_background_attr()).
// The list's container (`content_tpl`: heading, then `body`) - with the
// theme's text color on epoch 1, and on epoch 2 its background image when
// `list_background` (not beside the news, where the columns paint it).
static char *frame(int epoch, const char *content_tpl, const char *heading, const char *body,
                   bool list_background) {
    char *result;
    if (epoch == EPOCH_EARLY) {
        // No stylesheet on epoch 1, so the heading's color is a real attribute.
        CmsThemeColors colors;
        cms_get_theme_colors(request_theme(), &colors);
        result = render_template(content_tpl, colors.home_content_text, heading, body);
    } else {
        result = render_template(content_tpl, heading, body);
    }
    if (result && epoch == EPOCH_MIDDLE && list_background) {
        char *list_bg = epoch2_image_url(cms_get_theme_home_blog_background(request_theme(), EPOCH_MIDDLE));
        if (list_bg) result = set_table_background(result, list_bg);
        free(list_bg);
    }
    return result;
}

char *blog_list_frame(int epoch, const char *heading, const char *body) {
    char *tpl = load_template("home-blog/home-blog_epoch%d.html", epoch);
    char *result = tpl ? frame(epoch, tpl, heading, body, true) : NULL;
    free(tpl);
    return result;
}

static char *render_list(int epoch, const char *lang, const EntrySection *section, const char *heading,
                          int limit, const char *category_id_hex,
                          const char *base_url, int page, int *found, const char *more_url,
                          const char *content_fmt) {
    char *content_path = generate_url_theme(content_fmt ? content_fmt : "home-blog/home-blog_epoch%d.html",
                                            epoch);
    char *content_tpl = content_path ? read_file_to_string(content_path) : NULL;
    free(content_path);
    BlogCardStyle *style = blog_card_style_new(epoch);

    char *items  = NULL;
    char *result = NULL;
    char *pager  = NULL;
    if (found) *found = 1;
    if (page < 1) page = 1;

    CmsBlogListItem *entries     = NULL;
    size_t           entry_count = 0;

    if (!style || !content_tpl) goto cleanup;

    int pages = 1;
    if (base_url) {
        size_t total = cms_count_blog_entries(section->type, category_id_hex);
        pages = total ? (int)((total + (size_t)limit - 1) / (size_t)limit) : 1;
        if (page > pages) {
            if (found) *found = 0;
            goto cleanup;
        }
    }
    size_t skip = (size_t)(page - 1) * (size_t)limit;
    if (category_id_hex)
        cms_get_blog_entries_by_category(lang, section->type, skip, limit, category_id_hex, &entries, &entry_count);
    else
        cms_get_blog_entries(lang, section->type, skip, limit, &entries, &entry_count);
    cms_blog_list_escape(entries, entry_count, epoch);

    // No stylesheet on epoch 1, so both the heading and the "no entries"
    // message's text color have to be a real attribute - were hardcoded
    // white, unreadable on light-background themes; now take the theme's
    // own home-content-text color (the "Home content" setting).
    int needs_color = (epoch == EPOCH_EARLY);
    CmsThemeColors colors;
    if (needs_color) cms_get_theme_colors(request_theme(), &colors);

    if (entry_count == 0) {
        char *empty_tpl = load_template("home-blog/empty_epoch%d.html", epoch);
        items = needs_color && empty_tpl ? render_template(empty_tpl, colors.home_content_text)
                                          : empty_tpl;
        if (needs_color) free(empty_tpl);
    } else {
        items = strdup("");
        for (size_t i = 0; items && i < entry_count; i++) {
            char *item = render_item(&entries[i], style);
            items = item ? str_append(items, item) : NULL;
            free(item);
        }
        if (items && base_url) {
            pager = render_pager(epoch, base_url, page, pages);
            items = pager ? str_append(items, pager) : NULL;
        } else if (items && more_url) {
            char *more_tpl = load_template("home-blog/home-blog-more_epoch%d.html", epoch);
            char *more = more_tpl ? render_template(more_tpl, more_url) : NULL;
            items = more ? str_append(items, more) : (free(items), NULL);
            free(more);
            free(more_tpl);
        }
    }

    if (items) result = frame(epoch, content_tpl, heading, items, !content_fmt);

cleanup:
    free(pager);
    cms_blog_list_free(entries, entry_count);
    blog_card_style_free(style);
    free(content_tpl);
    free(items);
    return result;
}

char *home_blog(int epoch, const char *lang, const EntrySection *section) {
    return render_list(epoch, lang, section, section->latest, HOME_BLOG_LIMIT, NULL, NULL, 1, NULL, NULL,
                       NULL);
}

char *home_blog_limited(int epoch, const char *lang, const EntrySection *section, int limit,
                        bool in_columns) {
    // Epoch 2's list is a fixed-width table with its own background: beside
    // the news it takes a container that fills its cell and leaves the
    // background to the columns' table, so both columns share it.
    const char *content_fmt = (in_columns && epoch == EPOCH_MIDDLE)
        ? "home-news/home-news-blog_epoch%d.html" : NULL;
    return render_list(epoch, lang, section, section->latest, limit, NULL, NULL, 1, NULL, section->path,
                       content_fmt);
}

char *blog_list_background_attr(int epoch) {
    if (epoch != EPOCH_MIDDLE) return strdup("");

    // The theme customizer's image first, then the theme's own: the
    // background="..." its home-blog_epoch2.html is shipped with.
    char *url = epoch2_image_url(cms_get_theme_home_blog_background(request_theme(), EPOCH_MIDDLE));
    if (!url) {
        char *tpl = load_template("home-blog/home-blog_epoch%d.html", epoch);
        static const char ATTR[] = " background=\"";
        char *value = tpl ? strstr(tpl, ATTR) : NULL;
        char *end = value ? strchr(value + sizeof(ATTR) - 1, '"') : NULL;
        if (end) {
            value += sizeof(ATTR) - 1;
            url = strndup(value, (size_t)(end - value));
        }
        free(tpl);
    }

    char *attr = url && url[0] ? render_template(" background=\"%s\"", url) : strdup("");
    free(url);
    return attr;
}

char *blog_list(int epoch, const char *lang, const EntrySection *section,
                const char *base_url, int page, int *found) {
    return render_list(epoch, lang, section, section->name, BLOG_LIST_LIMIT, NULL, base_url, page, found,
                       NULL, NULL);
}

char *blog_list_category(int epoch, const char *lang, const EntrySection *section,
                         const char *category_id_hex, const char *base_url, int page, int *found) {
    return render_list(epoch, lang, section, section->name, BLOG_LIST_LIMIT, category_id_hex,
                       base_url, page, found, NULL, NULL);
}
