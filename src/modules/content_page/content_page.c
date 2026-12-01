#include "content_page.h"
#include "../search_page/search_page.h"
#include "../../db/cms_entries.h"
#include "../../db/cms_site_settings.h"
#include "../../utils/detect_epoch.h"
#include "../../utils/entry_section.h"
#include "../../utils/generate_url_theme.h"
#include "../../utils/read_file.h"
#include "../../utils/template_utils.h"
#include "../../utils/text_excerpt.h"
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

// The summary under each title: a teaser, the whole one is on the entry.
#define CONTENT_SUMMARY_MAX 160

// Pages that are not part of the site's content: the home page's own entry
// ("/") and the one maintenance mode shows. Fetched with a few extra so
// skipping them still fills the list.
#define CONTENT_PAGE_SKIP_MAX 2

static char *load_template(const char *subpath_fmt, int epoch) {
    char *path = generate_url_theme(subpath_fmt, epoch);
    char *tpl  = path ? read_file_to_string(path) : NULL;
    free(path);
    return tpl;
}

// One row, the search results' own (search/search-item_epoch<N>.html: link,
// title, meta, text, picture): news and blog posts dated, pages labelled
// "Page", the entry's picture on the left. WML leaves the summary out - the
// deck is read on a few lines.
static char *render_item(int epoch, const char *item_tpl, const CmsBlogListItem *item) {
    char url[600];
    entry_url(url, sizeof(url), item->type, item->link);
    const char *meta = !entry_section_for_type(item->type) ? "Page"
                     : item->header_date[0] ? item->header_date : "";

    char *excerpt = epoch == EPOCH_WML ? strdup("")
                                       : text_excerpt(item->header_summary, CONTENT_SUMMARY_MAX);
    char *url_enc = search_escape(url, epoch);
    char *title   = search_escape(item->header_title ? item->header_title : "", epoch);
    char *summary = excerpt ? search_escape(excerpt, epoch) : NULL;
    char *image = url_enc ? search_result_image(epoch, url_enc, item->header_image_url) : NULL;
    char *row = (url_enc && title && summary && image)
        ? render_template(item_tpl, url_enc, title, meta, summary, image) : NULL;

    free(image);
    free(excerpt);
    free(url_enc);
    free(title);
    free(summary);
    return row;
}

// The list of `type` under `heading`, with a "View all" link to `all_url`
// (NULL: none); "" when nothing of that type is published.
static char *render_list(int epoch, const char *lang, const char *type, const char *heading,
                         const char *all_url) {
    bool pages = strcmp(type, "page") == 0;
    char *skip_page = NULL;
    if (pages) {
        bool unused;
        cms_get_under_construction(&unused, &skip_page);
    }

    CmsBlogListItem *items = NULL;
    size_t count = 0;
    cms_get_blog_entries(lang, type, 0, CONTENT_LIST_LIMIT + (pages ? CONTENT_PAGE_SKIP_MAX : 0),
                         &items, &count);

    char *list_tpl = load_template("content/content-list_epoch%d.html", epoch);
    char *item_tpl = load_template("search/search-item_epoch%d.html", epoch);
    char *all_tpl  = load_template("content/content-all_epoch%d.html", epoch);
    char *rows = NULL, *all = NULL, *result = NULL;
    if (!list_tpl || !item_tpl || !all_tpl) goto cleanup;

    rows = strdup("");
    size_t shown = 0;
    for (size_t i = 0; rows && i < count && shown < CONTENT_LIST_LIMIT; i++) {
        if (pages && (strcmp(items[i].link, "/") == 0 ||
                      (skip_page && skip_page[0] && strcmp(items[i].link, skip_page) == 0)))
            continue;
        char *row = render_item(epoch, item_tpl, &items[i]);
        rows = row ? str_append(rows, row) : (free(rows), NULL);
        free(row);
        shown++;
    }
    if (!rows) goto cleanup;
    if (shown == 0) {
        result = strdup("");
        goto cleanup;
    }

    all = all_url ? render_template(all_tpl, all_url) : strdup("");
    if (all) result = render_template(list_tpl, heading, rows, all);

cleanup:
    cms_blog_list_free(items, count);
    free(skip_page);
    free(list_tpl);
    free(item_tpl);
    free(all_tpl);
    free(rows);
    free(all);
    return result;
}

char *content_page(int epoch, const char *lang) {
    const EntrySection *news = entry_section_for_type("news");
    const EntrySection *blog = entry_section_for_type("blog");
    if (!news || !blog) return NULL;

    char *page_tpl = load_template("content/content_epoch%d.html", epoch);
    char *hidden = search_hidden_fields(epoch);
    char *news_list = render_list(epoch, lang, news->type, news->name, news->path);
    char *blog_list = render_list(epoch, lang, blog->type, blog->name, blog->path);
    char *page_list = render_list(epoch, lang, "page", "Pages", NULL);

    char *result = NULL;
    if (page_tpl && hidden && news_list && blog_list && page_list) {
        char *lists = render_template("%s%s%s", news_list, blog_list, page_list);
        if (lists) result = render_template(page_tpl, hidden, lists);
        free(lists);
    }

    free(page_tpl);
    free(hidden);
    free(news_list);
    free(blog_list);
    free(page_list);
    return result;
}
