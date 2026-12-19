#ifndef SEARCH_PAGE_H
#define SEARCH_PAGE_H

// /search?q=...: the search form (search/search_epoch<N>.html) with the
// published blog entries and pages matching `raw_query` (as decoded from the
// query string; may be NULL or empty - then just the form). Every epoch; on
// 1-3 it looks like the blog list - its cards in its container (blog_list.h),
// under a "Search" heading. Returns a malloc'd fragment for
// buildBlogListWebSiteAtUrl() (epochs 1-3) or buildPageWebSiteAtUrl(), or
// NULL on failure.
char *search_page(int epoch, const char *raw_query);

// `src` HTML-escaped, and on WML with '$' doubled (a lone one starts a
// variable reference there). Malloc'd; NULL on allocation failure.
char *search_escape(const char *src, int epoch);

// The hidden fields a GET form to /search carries for `epoch` - what links
// get from the response layer but a form's action does not: the language
// (epochs 0-1), the theme (1-2), a Host-less request's site. "" on WML.
// Malloc'd; NULL on allocation failure. Also /content's form (content_page.h).
char *search_hidden_fields(int epoch);


#endif // SEARCH_PAGE_H
