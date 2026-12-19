#ifndef ENTRY_SECTION_H
#define ENTRY_SECTION_H

#include <stddef.h>

// The kinds of entry the site publishes as dated articles, each its own
// section of the site: "blog" at /blog and "news" at /news. Both work alike -
// a paged listing, a page per entry, category listings, comments, search,
// analytics - so every place that used to say "blog" asks this table instead.
// A "page" (About, Contact...) is not a section: it lives at /page/<link>,
// undated, outside any listing.
typedef struct {
    const char *type;     // entries.type: "blog", "news"
    const char *path;     // "/blog", "/news"
    const char *name;     // "Blog", "News" - listing heading, dashboard label
    const char *latest;   // the home page's heading: "Latest Blog Posts"
} EntrySection;

extern const EntrySection ENTRY_SECTIONS[];
extern const size_t ENTRY_SECTION_COUNT;

// The section of entries.type `type`, NULL for "page" or anything else.
const EntrySection *entry_section_for_type(const char *type);

// The section `url` is in - "/news", "/news/..." - NULL for none. *rest, when
// given, points just past the section's path ("" or "/...").
const EntrySection *entry_section_for_url(const char *url, const char **rest);

// The public URL of an entry: "/blog/<link>", "/news/<link>", or
// "/page/<link>" for every other type. Writes into out (NUL-terminated,
// truncated to out_size - 1).
void entry_url(char *out, size_t out_size, const char *type, const char *link);

#endif // ENTRY_SECTION_H
