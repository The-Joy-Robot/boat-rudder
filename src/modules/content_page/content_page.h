#ifndef CONTENT_PAGE_H
#define CONTENT_PAGE_H

// /content: everything the site publishes in one place - a search form (it
// submits to /search, see search_page.h) and, one under the other, the
// newest CONTENT_LIST_LIMIT news, blog posts and pages, each list with a
// link to its own listing (pages have none). A list with nothing published
// is left out. Every epoch; on 1-3 it looks like the blog list - its cards
// in its container (blog_list.h), under a "Content" heading.
//
// `lang` follows the configs/settings.conf "Eng"/"Esp" convention.
// Returns a malloc'd fragment for buildBlogListWebSiteAtUrl() (epochs 1-3)
// or buildPageWebSiteAtUrl(), or NULL on failure.
char *content_page(int epoch, const char *lang);

#define CONTENT_LIST_LIMIT 5

#endif // CONTENT_PAGE_H
