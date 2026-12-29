#ifndef CMS_ENTRIES_H
#define CMS_ENTRIES_H

#include <stdbool.h>
#include <stddef.h>

// Maximum number of "entries" documents (type == "blog", enabled == true) returned by
// cms_get_blog_entries() for the home blog list, newest header.date first.
#define HOME_BLOG_LIMIT 10

// Entries per page of the /blog and /blog/category/<slug> listings, newest
// header.date first; ?page=N moves through the rest.
#define BLOG_LIST_LIMIT 10

// The home page's "digest" layout (site_settings.home_layout, see
// cms_get_home_layout_digest()): the blog cards in its main column, and the
// news entries listed beside them after the featured one.
#define HOME_DIGEST_BLOG_LIMIT 4
#define HOME_DIGEST_NEWS_SIDE_LIMIT 4

// Maximum number of "entries" documents (any type, enabled == true) returned by
// cms_get_admin_entries() for the /dashboard/entries listing, newest header.date first.
#define ENTRIES_LIST_LIMIT 100

// One ordered, typed content block from `entries.content[]` (see
// develop_docs/plans/cms-entry-model-plan.md). `text` is the block's
// `map<lang,string>` resolved to the requested language (falling back to
// "en", then ""). `extra_data` is untranslated, type-specific configuration.
typedef struct {
    char *type;
    int   order;
    char *text;
    char *extra_data;
} CmsContentBlock;

// One self-contained `entries` document, with `header` and `content[]`
// already resolved to the requested language.
typedef struct {
    char *id;   // entries._id as 24-char hex
    char *link;
    char *type; // "page" | "blog" | ...
    bool  enabled; // false = a draft (only ever returned with include_drafts)
    char  created_by[25]; // entries.created_by as 24-char hex (who may edit it), "" if absent;
                          // filled by cms_get_entry_by_link() only
    bool  raw_html_allowed; // may a "generic" block publish raw HTML: created_by is an
                            // Administrador, or absent (only they can edit it then).
                            // Looked up only for an entry with such a block

    char *header_image_url;
    char *header_title;
    char *header_summary;
    char *header_edition; // header.edition: "Issue #01 · December 1-15" on a news digest, "" if absent
    char *header_author;
    char  header_date[16]; // "YYYY-MM-DD", empty if absent
    bool  header_hide_author; // header.hide_author: public views omit the byline

    // entries.categories[] (ObjectId[]) resolved to entry_categories.name,
    // for the requested lang. NULL/0 if the entry has no categories.
    char  **category_names; // display name
    char  **category_links; // URL slug: "/blog/category/<slug>"
    size_t  category_count;

    // entries.categories[] as 24-char hex, whatever their names resolve to.
    char  **category_ids;
    size_t  category_id_count;

    CmsContentBlock *content;
    size_t content_count; // sorted by content[].order
} CmsEntry;

// Looks up db.entries.findOne({link, enabled: true}) - or just {link} when
// include_drafts is set (a signed-in dashboard user previewing a draft) - and
// fills *out with the document's header and content blocks, with all
// map<lang,string> fields resolved to `lang` (Boat Rudder's
// configs/settings.conf "Eng"/"Esp" convention, mapped internally to ISO
// 639-1 "en"/"es", falling back to "en"). Returns 1 and fills *out on
// success, 0 if not found, mongodb is not ready, or on a DB error. *out is
// zero-initialized on failure and must be passed to cms_entry_free() in
// either case.
int cms_get_entry_by_link(const char *link, const char *lang, int include_drafts, CmsEntry *out);

// Frees every malloc'd field of *entry and zeroes it.
void cms_entry_free(CmsEntry *entry);

// One "entries" document, for blog/admin list views. Lighter than CmsEntry:
// no content[] (not needed for a list view).
typedef struct {
    char *id;   // entries._id as 24-char hex, for /dashboard/entries/<id>/edit and /delete
    char *link; // entries.link, for building /page/<link> or /blog/<link>
    char *type; // "page" | "blog" | ...
    bool  enabled; // false = a draft, not published yet

    char *header_image_url;
    char *header_title;
    char *header_summary;
    char *header_edition; // header.edition: "Issue #01 · December 1-15" on a news digest, "" if absent
    char *header_author;
    char  header_date[16]; // "YYYY-MM-DD", empty if absent
    bool  header_hide_author; // header.hide_author: public views omit the byline

    // entries.categories[] (ObjectId[]) resolved to entry_categories.name,
    // for the requested lang. NULL/0 if the entry has no categories.
    char  **category_names; // display name
    char  **category_links; // URL slug: "/blog/category/<slug>"
    size_t  category_count;
} CmsBlogListItem;

// Looks up db.entries.find({type: type ("blog", "news" - entry_section.h), enabled: true})
//   .sort({"header.date": -1}).skip(skip).limit(limit),
// resolving header.* and categories[] to `lang` for each match (same lang convention as
// cms_get_entry_by_link). `limit` is HOME_BLOG_LIMIT for the home blog list or
// BLOG_LIST_LIMIT for a page of /blog, `skip` the entries of the pages before it. On success, *out points to a malloc'd
// array of *out_count items (possibly 0) that must be passed to cms_blog_list_free(). On a
// DB error or if mongodb is not ready, *out = NULL and *out_count = 0 - both callers are
// decorative and must never fail the page.
void cms_get_blog_entries(const char *lang, const char *type, size_t skip, size_t limit,
                          CmsBlogListItem **out, size_t *out_count);

// How many entries the two queries above (and below, with `category_id_hex`)
// page through: published blog entries, in that category when non-NULL. 0 on
// a DB error or if mongodb is not ready.
size_t cms_count_blog_entries(const char *type, const char *category_id_hex);

// The categories (hex ObjectIds, malloc'd, free each and the array) that at
// least one published entry of `type` carries - a section's category bar
// leaves out the others, the categories being shared by every section.
void cms_section_category_ids(const char *type, char ***out, size_t *out_count);

// Looks up db.entries.find({}).sort({"header.date": -1}).limit(ENTRIES_LIST_LIMIT) - no
// `enabled` filter, so admins can find and edit disabled/draft entries too - resolving
// header.*, categories[], type and id for each match (same lang convention as
// cms_get_entry_by_link), for the /dashboard/entries listing. `type_filter` (e.g. "blog")
// and `created_by_hex` (a 24-char hex ObjectId), if non-NULL, are added to the query as
// {type: type_filter} / {created_by: ObjectId(created_by_hex)} - used by Autor users to see
// only their own blog entries. Pass NULL for both to list every entry (Administrador).
// `unpublished_only` adds {enabled: {$ne: true}} - the dashboard home's "Entries pending
// publication" list; false lists published entries and drafts alike (/dashboard/entries). On
// success, *out points to a malloc'd array of *out_count items (possibly 0) that must be
// passed to cms_blog_list_free(). On a DB error or if mongodb is not ready, *out = NULL and
// *out_count = 0.
void cms_get_admin_entries(const char *lang, const char *type_filter, const char *created_by_hex,
                            bool unpublished_only,
                            CmsBlogListItem **out, size_t *out_count);

// Like cms_get_blog_entries() but filtered to entries whose categories[] array
// contains `category_id_hex` (a 24-char hex ObjectId). Pass BLOG_LIST_LIMIT
// as `limit`. Same lang convention, paging and allocation contract.
void cms_get_blog_entries_by_category(const char *lang, const char *type, size_t skip, size_t limit,
                                       const char *category_id_hex,
                                       CmsBlogListItem **out, size_t *out_count);

// The newest published blog or news entry, other than `exclude_id_hex`, sharing at
// least one of `category_ids`. *out is NULL and *out_count 0 when there is
// none (or no categories to compare); else one item for cms_blog_list_free().
void cms_get_latest_related_entry(const char *lang, const char *exclude_id_hex,
                                  const char *const *category_ids, size_t category_count,
                                  CmsBlogListItem **out, size_t *out_count);

// The published blog and news entries among `ids`, in the order of `ids`, with
// one query: one that is gone or a draft is left out, and so is a page unless
// `include_pages` (an entry-index block may list pages; related posts may not).
void cms_get_blog_entries_by_ids(const char *lang, const char *const *ids, size_t id_count,
                                 bool include_pages,
                                 CmsBlogListItem **out, size_t *out_count);

// Published blog and news entries whose title contains `query` (a literal,
// case-insensitive; "" for any), in `lang` or English, newest first, up to
// `limit`, without `exclude_id_hex` (may be NULL).
void cms_find_blog_entries_by_title(const char *query, const char *lang, const char *exclude_id_hex,
                                    size_t limit, CmsBlogListItem **out, size_t *out_count);

// Escapes what a writer typed in each item's header (html_safe.h), and its
// link, for a page of `epoch`: call it once, before the items go into markup.
void cms_blog_list_escape(CmsBlogListItem *items, size_t count, int epoch);

// Frees every item's fields and the array itself. Safe to call with items == NULL.
void cms_blog_list_free(CmsBlogListItem *items, size_t count);

#endif // CMS_ENTRIES_H
