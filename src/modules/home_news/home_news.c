#include "home_news.h"
#include "../blog_list/blog_list.h"
#include "../../db/cms_themes.h"
#include "../../utils/category_tags.h"
#include "../../utils/detect_epoch.h"
#include "../../utils/generate_url_theme.h"
#include "../../utils/read_file.h"
#include "../../utils/request_theme.h"
#include "../../utils/template_utils.h"
#include "../../utils/text_excerpt.h"
#include <stdlib.h>
#include <string.h>

// The featured summary is shown whole: this only stops a runaway one from
// pushing the blog off the first screens. 900 bytes fill the two text
// columns beside the square cover on epoch 3. WML cards are read on a tiny
// screen, so there it is a teaser.
#define FEATURED_SUMMARY_MAX     900
#define FEATURED_SUMMARY_MAX_WML 120

// A WML deck stays short: the phone pages through it on a few lines.
#define SIDE_LIMIT_WML 3

static char *load_template(const char *subpath_fmt, int epoch) {
    char *path = generate_url_theme(subpath_fmt, epoch);
    char *tpl  = path ? read_file_to_string(path) : NULL;
    free(path);
    return tpl;
}

// `image_url` as the epoch's picture inside `tpl_fmt`'s markup, "" when the
// entry has no picture or the epoch shows none (0 and WML). Epoch 3 asks for
// `modern_variant` ("_half" for the featured block, "_small" for a 64px side
// thumbnail); epochs 1-2 get the "_micro" GIF the blog cards use.
static char *render_image(int epoch, const char *tpl_fmt, const char *link,
                          const char *image_url, const char *modern_variant) {
    if (epoch < EPOCH_EARLY || !image_url || !image_url[0]) return strdup("");

    char *tpl = load_template(tpl_fmt, epoch);
    char *url = epoch == EPOCH_MODERN ? image_url_variant(image_url, modern_variant)
                                      : blog_list_thumb_url(image_url, epoch);
    char *result = (tpl && url) ? render_template(tpl, link, url) : NULL;
    free(tpl);
    free(url);
    return result;
}

char *home_news_featured(int epoch, const EntrySection *section, const CmsBlogListItem *item) {
    char *tpl = load_template("home-news/home-news-featured_epoch%d.html", epoch);
    if (!tpl) return NULL;

    char link[512];
    entry_url(link, sizeof(link), item->type, item->link);

    const char *edition = item->header_edition ? item->header_edition : "";
    const char *kicker  = edition[0] ? edition : section->name;

    char *categories = category_tags_render_list(item->category_links, item->category_names,
                                                 item->category_count, epoch);
    char *summary = text_excerpt(item->header_summary,
                                 epoch == EPOCH_WML ? FEATURED_SUMMARY_MAX_WML : FEATURED_SUMMARY_MAX);
    char *image = render_image(epoch, "home-news/home-news-featured-image_epoch%d.html",
                               link, item->header_image_url, "_half");

    // Same argument order in every epoch, the image last of the shared ones
    // so the text epochs' templates (no picture) use a run of %1$s..%6$s with
    // no gap; epochs 1-2 have no stylesheet, so the theme's colors follow.
    char *result = NULL;
    if (categories && summary && image) {
        if (epoch == EPOCH_MODERN) {
            result = render_template(tpl, link, kicker, item->header_title, summary,
                                     categories, item->header_date, image);
        } else if (epoch == EPOCH_MIDDLE || epoch == EPOCH_EARLY) {
            CmsThemeColors colors;
            cms_get_theme_colors(request_theme(), &colors);
            // A bgcolor attribute has no alpha: "#rrggbb" only.
            char band[8];
            int unused_alpha;
            cms_split_hex_alpha(colors.home_content_background, band, &unused_alpha);
            result = render_template(tpl, link, kicker, item->header_title, summary,
                                     categories, item->header_date, image,
                                     colors.home_content_text, colors.blog_list_item_date, band);
        } else {
            result = render_template(tpl, link, kicker, item->header_title, summary,
                                     categories, item->header_date);
        }
    }

    free(tpl);
    free(categories);
    free(summary);
    free(image);
    return result;
}

// Epoch 2's news column table: ` bgcolor="#rrggbb"` from the theme's Home
// news color - none when its opacity is 0, so what is behind the column
// shows - and ` background="..."` when the theme customizer set an image for
// it (a filename the home-news POST route already sanitized). Malloc'd
// (possibly ""); NULL on allocation failure.
static char *side_background_attrs(const CmsThemeColors *colors) {
    char rgb[8];
    int alpha;
    cms_split_hex_alpha(colors->home_news_background, rgb, &alpha);
    char *attrs = alpha > 0 ? render_template(" bgcolor=\"%s\"", rgb) : strdup("");

    char *file = cms_get_theme_home_news_background(request_theme(), EPOCH_MIDDLE);
    if (attrs && file && file[0]) {
        char *bg = render_template(" background=\"/content/themes/%s/home-news/epoch2/%s\"",
                                   request_theme(), file);
        attrs = bg ? str_append(attrs, bg) : (free(attrs), NULL);
        free(bg);
    }
    free(file);
    return attrs;
}

char *home_news_previous(int epoch, const EntrySection *section,
                         const CmsBlogListItem *items, size_t count) {
    if (count == 0) return strdup("");
    if (epoch == EPOCH_WML && count > SIDE_LIMIT_WML) count = SIDE_LIMIT_WML;

    char *side_tpl = load_template("home-news/home-news-side_epoch%d.html", epoch);
    char *item_tpl = load_template("home-news/home-news-side-item_epoch%d.html", epoch);
    char *result = NULL;
    char *rows = NULL;
    char *attrs = NULL;
    if (!side_tpl || !item_tpl) goto cleanup;

    CmsThemeColors colors = {0};
    int retro = (epoch == EPOCH_MIDDLE || epoch == EPOCH_EARLY);
    if (retro) cms_get_theme_colors(request_theme(), &colors);

    // Netscape 4 paints a nested table with what is behind the outer one,
    // not with its cell's color, so epoch 2 repeats the column's background
    // on every table inside it: the inner one and each row's.
    if (epoch == EPOCH_MIDDLE) attrs = side_background_attrs(&colors);
    if (epoch == EPOCH_MIDDLE && !attrs) goto cleanup;

    rows = strdup("");
    for (size_t i = 0; rows && i < count; i++) {
        const CmsBlogListItem *item = &items[i];
        char link[512];
        entry_url(link, sizeof(link), item->type, item->link);

        char *categories = category_tags_render_list(item->category_links, item->category_names,
                                                     item->category_count, epoch);
        char *image = epoch >= EPOCH_MIDDLE
            ? render_image(epoch, "home-news/home-news-side-image_epoch%d.html",
                           link, item->header_image_url, "_small")
            : strdup("");

        char *row = NULL;
        if (categories && image) {
            if (epoch == EPOCH_MODERN)
                row = render_template(item_tpl, link, item->header_title, categories,
                                      item->header_date, image);
            else if (epoch == EPOCH_MIDDLE)
                row = render_template(item_tpl, link, item->header_title, categories,
                                      item->header_date, image, colors.blog_list_item_date, attrs);
            else if (epoch == EPOCH_EARLY)
                row = render_template(item_tpl, link, item->header_title, categories,
                                      item->header_date, colors.blog_list_item_date);
            else
                row = render_template(item_tpl, link, item->header_title, categories,
                                      item->header_date);
        }
        rows = row ? str_append(rows, row) : (free(rows), NULL);
        free(row);
        free(categories);
        free(image);
    }
    if (!rows) goto cleanup;

    if (epoch == EPOCH_MIDDLE) {
        result = render_template(side_tpl, rows, section->path, colors.home_content_text, attrs,
                                 colors.home_news_border);
    } else {
        result = retro ? render_template(side_tpl, rows, section->path, colors.home_content_text)
                       : render_template(side_tpl, rows, section->path);
    }

cleanup:
    free(side_tpl);
    free(item_tpl);
    free(rows);
    free(attrs);
    return result;
}

char *home_news_columns(int epoch, char *main_html, char *side_html) {
    char *tpl = load_template("home-news/home-news-columns_epoch%d.html", epoch);
    // Epoch 2: one background behind both columns - the blog list's, which
    // the list itself leaves out there (home_blog_limited()).
    char *background = epoch == EPOCH_MIDDLE ? blog_list_background_attr(epoch) : NULL;
    char *result = NULL;
    if (tpl && main_html && side_html) {
        if (epoch == EPOCH_MODERN)  // the grid's modifier for a page with no blog list
            result = render_template(tpl, main_html, side_html,
                                     main_html[0] ? "" : " boat-rudder-home-columns--side-only");
        else if (epoch == EPOCH_MIDDLE)
            result = background ? render_template(tpl, main_html, side_html, background) : NULL;
        else
            result = render_template(tpl, main_html, side_html);
    }
    free(tpl);
    free(background);
    free(main_html);
    free(side_html);
    return result;
}
