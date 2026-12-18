#ifndef BLOG_LIST_H
#define BLOG_LIST_H

#include "../../utils/entry_section.h"
#include <stdbool.h>

// The blog list, in its three appearances.
//
// The home section, the /blog page and a category listing are one component:
// the same card, the same container, the same empty state. What separates them
// is how many entries they ask for, whether the query filters by category, and
// the heading printed above the list - so those are parameters, not three
// copies. They all render `home-blog/home-blog_epoch<N>.html`, which takes the
// heading and the rendered items.
//
// `lang` follows Boat Rudder's configs/settings.conf "Eng"/"Esp" convention.
// With no entries to show, each one renders the epoch's "No blog entries
// found" empty state instead of an empty container.
//
// All three return a malloc'd string, or NULL on failure (missing template or
// allocation failure). The caller must free() the returned buffer.

// The lists of a section (entry_section.h: the blog, the news) - each its own
// entries, cards linking to "<section path>/<link>".

// Up to HOME_BLOG_LIMIT entries, newest first, under the section's home
// heading ("Latest Blog Posts", "Latest News").
char *home_blog(int epoch, const char *lang, const EntrySection *section);

// As home_blog(), with `limit` entries and, under them, a link to the
// section's own listing (home-blog/home-blog-more_epoch<N>.html takes its
// path) - the blog of the home page's "digest" layout. `in_columns`: it goes
// beside the news column (home_news_columns()), so on epoch 2 it takes
// home-news/home-news-blog_epoch2.html - no background, no fixed width -
// instead of home-blog_epoch2.html.
char *home_blog_limited(int epoch, const char *lang, const EntrySection *section, int limit,
                        bool in_columns);

// Epoch 2: ` background="<url>"` - the home blog list's background (the
// theme customizer's image, else the one the theme's home-blog_epoch2.html
// carries) for a table that paints it around the list instead - or "" when
// there is none, and on every other epoch. Malloc'd; NULL on allocation failure.
char *blog_list_background_attr(int epoch);

// Page `page` (1 = newest) of BLOG_LIST_LIMIT entries, newest first, under
// the section's name ("Blog", "News"), with a pager under them when there is more than one page - its
// links are `base_url` ("/blog") and `base_url?page=N`. A page past the last
// one sets *found to 0 (the caller answers 404); otherwise *found is 1.
char *blog_list(int epoch, const char *lang, const EntrySection *section,
                const char *base_url, int page, int *found);

// As blog_list(), restricted to entries carrying `category_id_hex`
// (a 24-char hex ObjectId); `base_url` is the category's "/blog/category/<slug>".
char *blog_list_category(int epoch, const char *lang, const EntrySection *section,
                         const char *category_id_hex, const char *base_url, int page, int *found);

// The blog list's card and container, for other listings that should look
// like it (/content, /search): a card is
// home-blog/home-blog-item_epoch<N>.html - or, for an entry without a
// picture on epochs 1-3, home-blog-item-noimage_epoch<N>.html.
//
// Every text field is inserted as given, so the caller escapes what needs
// it; `image_url` is the picture as stored (no size suffix), "" for none.
// `middle_html` is the byline's middle: categories on a blog card, a label
// such as "Page" elsewhere. `compact` (epoch 3 only; ignored elsewhere): a
// smaller card with a smaller picture and no byline - for pages, which have no
// date or categories - taken from home-blog-item-compact_epoch3.html (or
// home-blog-item-compact-noimage_epoch3.html without a picture).
typedef struct {
    const char *url;
    const char *image_url;
    const char *title;
    const char *text;
    const char *author;
    const char *middle_html;
    const char *date;
    bool compact;
} BlogCard;

// One epoch's card look, loaded once for a whole list. NULL on failure
// (a missing template); blog_card_style_free() accepts NULL.
typedef struct BlogCardStyle BlogCardStyle;
BlogCardStyle *blog_card_style_new(int epoch);
void blog_card_style_free(BlogCardStyle *style);

// One card. Malloc'd; NULL on failure.
char *blog_card_render(const BlogCardStyle *style, const BlogCard *card);

// The blog list's container (home-blog/home-blog_epoch<N>.html) around
// `body`, under `heading` - with the theme's colors and, on epoch 2, its
// background, as on /blog. Malloc'd; NULL on failure.
char *blog_list_frame(int epoch, const char *heading, const char *body);

// The cover picture a list card shows for `epoch` (the variant, and a GIF
// where JPEGs won't do), also used by the related-posts block. Epochs 1-3.
// Malloc'd; NULL on allocation failure.
char *blog_list_thumb_url(const char *image_url, int epoch);

#endif // BLOG_LIST_H
