#ifndef SEARCH_PAGE_H
#define SEARCH_PAGE_H

// /search?q=...: the search form (search/search_epoch<N>.html) with the
// published blog entries and pages matching `raw_query` (as decoded from the
// query string; may be NULL or empty - then just the form). Every epoch.
// Returns a malloc'd fragment for buildPageWebSite(), or NULL on failure.
char *search_page(int epoch, const char *raw_query);

// `src` HTML-escaped, and on WML with '$' doubled (a lone one starts a
// variable reference there). Malloc'd; NULL on allocation failure.
char *search_escape(const char *src, int epoch);

// The hidden fields a GET form to /search carries for `epoch` - what links
// get from the response layer but a form's action does not: the language
// (epochs 0-1), the theme (1-2), a Host-less request's site. "" on WML.
// Malloc'd; NULL on allocation failure. Also /content's form (content_page.h).
char *search_hidden_fields(int epoch);

// The entry's picture at the left of a result row
// (search/search-image_epoch<N>.html: `link`, the picture's URL) - the
// "_small" variant on epoch 3, the "_micro" GIF on epochs 1-2 - or "" when
// `image_url` is empty or the epoch shows none (0 and WML). `link` is
// already escaped. Malloc'd; NULL on failure. Also /content's rows.
char *search_result_image(int epoch, const char *link, const char *image_url);

#endif // SEARCH_PAGE_H
