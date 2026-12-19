#ifndef HOME_NEWS_H
#define HOME_NEWS_H

#include "../../db/cms_entries.h"
#include "../../utils/entry_section.h"
#include <stddef.h>

// The home page's "digest" layout (site_settings.home_layout, see
// cms_get_home_layout_digest()): the newest news entry featured where the
// home content starts, and the entries before it in a column beside the
// blog. buildHomeWebSite() makes the one query and hands the pieces here.
//
// Epochs 2 and 3 put the blog and the news column side by side; epochs 1, 0
// and WML stack them in source order - featured, previous news, blog - so
// every epoch reads the same content in the same order.
//
// All three return a malloc'd string, or NULL on failure (missing template
// or allocation failure). The caller must free() the returned buffer.

// `item`, the newest news entry of `section`: the masthead line (its
// header.edition, or the section's name when it has none), title, summary,
// categories, date and cover picture.
// (home-news/home-news-featured_epoch<N>.html, and
// home-news-featured-image_epoch<N>.html when the entry has a picture.)
char *home_news_featured(int epoch, const EntrySection *section, const CmsBlogListItem *item);

// items[0..count), the news before the featured one, as a titled list with a
// link to the section's listing ("" when count is 0). WML lists 3 at most.
// (home-news/home-news-side_epoch<N>.html, home-news-side-item_epoch<N>.html
// and home-news-side-image_epoch<N>.html.)
char *home_news_previous(int epoch, const EntrySection *section,
                         const CmsBlogListItem *items, size_t count);

// The blog list (`main_html`) and the news column (`side_html`) together,
// side by side where the epoch can (home-news/home-news-columns_epoch<N>.html).
// Takes ownership of both; NULL in either fails. An empty `main_html` (the
// blog hidden from the home page) leaves the news column on its own.
char *home_news_columns(int epoch, char *main_html, char *side_html);

#endif // HOME_NEWS_H
