#define _XOPEN_SOURCE 700
#include "cms_media.h"
#include "cms_search.h"
#include "cms_users_admin.h"
#include "mongodb_manager.h"
#include "../utils/log.h"
#include <bson/bson.h>
#include <mongoc/mongoc.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

// ---- helpers ----

static void copy_str(char *dst, size_t dst_size, const bson_iter_t *iter) {
    const char *val = bson_iter_utf8(iter, NULL);
    if (val) {
        strncpy(dst, val, dst_size - 1);
        dst[dst_size - 1] = '\0';
    }
}

// ---- directories ----

void cms_get_media_directories(const char *author_id, CmsMediaDirectory **out, size_t *out_count) {
    *out = NULL;
    *out_count = 0;

    mongoc_collection_t *col = mongodb_manager_get_collection(MEDIA_DIRECTORIES_COLLECTION);
    if (!col) return;

    bson_t *query = bson_new();
    if (author_id) {
        // An id that isn't one matches nothing rather than everything.
        bson_oid_t aoid;
        if (strlen(author_id) == 24 && bson_oid_is_valid(author_id, 24))
            bson_oid_init_from_string(&aoid, author_id);
        else
            memset(&aoid, 0, sizeof(aoid));
        BSON_APPEND_OID(query, "author_id", &aoid);
    }
    bson_t *opts = BCON_NEW("sort", "{", "_id", BCON_INT32(-1), "}",
                            "limit", BCON_INT64(MEDIA_LIST_LIMIT));

    mongoc_cursor_t *cursor = mongoc_collection_find_with_opts(col, query, opts, NULL);
    const bson_t *doc;

    size_t cap = 32;
    CmsMediaDirectory *list = calloc(cap, sizeof(*list));
    size_t count = 0;

    while (mongoc_cursor_next(cursor, &doc)) {
        if (count >= cap) {
            cap *= 2;
            list = realloc(list, cap * sizeof(*list));
        }
        CmsMediaDirectory *d = &list[count];
        memset(d, 0, sizeof(*d));

        bson_iter_t iter;
        if (bson_iter_init_find(&iter, doc, "_id") && BSON_ITER_HOLDS_OID(&iter))
            bson_oid_to_string(bson_iter_oid(&iter), d->id);
        if (bson_iter_init_find(&iter, doc, "name") && BSON_ITER_HOLDS_UTF8(&iter))
            copy_str(d->name, sizeof(d->name), &iter);
        if (bson_iter_init_find(&iter, doc, "parent") && BSON_ITER_HOLDS_UTF8(&iter))
            copy_str(d->parent, sizeof(d->parent), &iter);
        if (bson_iter_init_find(&iter, doc, "author_id") && BSON_ITER_HOLDS_OID(&iter))
            bson_oid_to_string(bson_iter_oid(&iter), d->author_id);

        count++;
    }

    mongoc_cursor_destroy(cursor);
    bson_destroy(opts);
    bson_destroy(query);
    mongoc_collection_destroy(col);

    *out = list;
    *out_count = count;
}

void cms_media_directories_free(CmsMediaDirectory *items, size_t count) {
    (void)count;
    free(items);
}

static void fill_media_directory_from_doc(CmsMediaDirectory *out, const bson_t *doc) {
    memset(out, 0, sizeof(*out));
    bson_iter_t iter;
    if (bson_iter_init_find(&iter, doc, "_id") && BSON_ITER_HOLDS_OID(&iter))
        bson_oid_to_string(bson_iter_oid(&iter), out->id);
    if (bson_iter_init_find(&iter, doc, "name") && BSON_ITER_HOLDS_UTF8(&iter))
        copy_str(out->name, sizeof(out->name), &iter);
    if (bson_iter_init_find(&iter, doc, "parent") && BSON_ITER_HOLDS_UTF8(&iter))
        copy_str(out->parent, sizeof(out->parent), &iter);
    if (bson_iter_init_find(&iter, doc, "author_id") && BSON_ITER_HOLDS_OID(&iter))
        bson_oid_to_string(bson_iter_oid(&iter), out->author_id);
}

bool cms_get_media_directory_by_id(const char *id_hex, CmsMediaDirectory *out) {
    memset(out, 0, sizeof(*out));
    if (!id_hex || strlen(id_hex) != 24 || !bson_oid_is_valid(id_hex, 24)) return false;

    mongoc_collection_t *col = mongodb_manager_get_collection(MEDIA_DIRECTORIES_COLLECTION);
    if (!col) return false;

    bson_oid_t oid;
    bson_oid_init_from_string(&oid, id_hex);
    bson_t *query = BCON_NEW("_id", BCON_OID(&oid));

    mongoc_cursor_t *cursor = mongoc_collection_find_with_opts(col, query, NULL, NULL);
    const bson_t *doc;
    bool found = false;

    if (mongoc_cursor_next(cursor, &doc)) {
        fill_media_directory_from_doc(out, doc);
        found = true;
    }

    mongoc_cursor_destroy(cursor);
    bson_destroy(query);
    mongoc_collection_destroy(col);
    return found;
}

bool cms_get_media_directory_by_name(const char *name, const char *author_id, CmsMediaDirectory *out) {
    memset(out, 0, sizeof(*out));
    if (!name || !author_id || !bson_oid_is_valid(author_id, strlen(author_id))) return false;

    mongoc_collection_t *col = mongodb_manager_get_collection(MEDIA_DIRECTORIES_COLLECTION);
    if (!col) return false;

    bson_oid_t author_oid;
    bson_oid_init_from_string(&author_oid, author_id);
    bson_t *query = BCON_NEW("name", BCON_UTF8(name), "author_id", BCON_OID(&author_oid));

    mongoc_cursor_t *cursor = mongoc_collection_find_with_opts(col, query, NULL, NULL);
    const bson_t *doc;
    bool found = false;

    if (mongoc_cursor_next(cursor, &doc)) {
        fill_media_directory_from_doc(out, doc);
        found = true;
    }

    mongoc_cursor_destroy(cursor);
    bson_destroy(query);
    mongoc_collection_destroy(col);
    return found;
}

int cms_create_media_directory(const char *name, const char *parent,
                               const char *author_id, char *out_id) {
    if (!name || !author_id || !bson_oid_is_valid(author_id, strlen(author_id)))
        return -1;

    mongoc_collection_t *col = mongodb_manager_get_collection(MEDIA_DIRECTORIES_COLLECTION);
    if (!col) return -1;

    bson_oid_t oid, author_oid;
    bson_oid_init(&oid, NULL);
    bson_oid_init_from_string(&author_oid, author_id);

    bson_t *doc = bson_new();
    BSON_APPEND_OID(doc, "_id", &oid);
    BSON_APPEND_UTF8(doc, "name", name);
    BSON_APPEND_UTF8(doc, "parent", parent ? parent : "posts");
    BSON_APPEND_OID(doc, "author_id", &author_oid);

    bson_error_t error;
    int ret = mongoc_collection_insert_one(col, doc, NULL, NULL, &error) ? 0 : -1;
    if (ret != 0) LOG_ERROR("cms_create_media_directory: %s", error.message);

    if (ret == 0) bson_oid_to_string(&oid, out_id);

    bson_destroy(doc);
    mongoc_collection_destroy(col);
    return ret;
}

int cms_rename_media_directory(const char *id_hex, const char *new_name) {
    if (!id_hex || strlen(id_hex) != 24 || !bson_oid_is_valid(id_hex, 24) || !new_name) return -1;

    mongoc_collection_t *col = mongodb_manager_get_collection(MEDIA_DIRECTORIES_COLLECTION);
    if (!col) return -1;

    bson_oid_t oid;
    bson_oid_init_from_string(&oid, id_hex);

    bson_t *selector = BCON_NEW("_id", BCON_OID(&oid));
    bson_t *update = BCON_NEW("$set", "{", "name", BCON_UTF8(new_name), "}");

    bson_error_t error;
    int ret = mongoc_collection_update_one(col, selector, update, NULL, NULL, &error) ? 0 : -1;
    if (ret != 0) LOG_ERROR("cms_rename_media_directory: %s", error.message);

    bson_destroy(selector);
    bson_destroy(update);
    mongoc_collection_destroy(col);
    return ret;
}

int cms_delete_media_directory(const char *id_hex) {
    if (!id_hex || strlen(id_hex) != 24 || !bson_oid_is_valid(id_hex, 24)) return -1;

    mongoc_collection_t *col = mongodb_manager_get_collection(MEDIA_DIRECTORIES_COLLECTION);
    if (!col) return -1;

    bson_oid_t oid;
    bson_oid_init_from_string(&oid, id_hex);
    bson_t *selector = BCON_NEW("_id", BCON_OID(&oid));

    bson_error_t error;
    int ret = mongoc_collection_delete_one(col, selector, NULL, NULL, &error) ? 0 : -1;
    if (ret != 0) LOG_ERROR("cms_delete_media_directory: %s", error.message);

    bson_destroy(selector);
    mongoc_collection_destroy(col);
    return ret;
}

int64_t cms_count_media_in_directory(const char *dir_id_hex) {
    if (!dir_id_hex || strlen(dir_id_hex) != 24 || !bson_oid_is_valid(dir_id_hex, 24)) return -1;

    mongoc_collection_t *col = mongodb_manager_get_collection(MEDIA_COLLECTION);
    if (!col) return -1;

    bson_oid_t oid;
    bson_oid_init_from_string(&oid, dir_id_hex);
    bson_t *filter = BCON_NEW("dir_id", BCON_OID(&oid));

    bson_error_t error;
    int64_t count = mongoc_collection_count_documents(col, filter, NULL, NULL, NULL, &error);
    if (count < 0) LOG_ERROR("cms_count_media_in_directory: %s", error.message);

    bson_destroy(filter);
    mongoc_collection_destroy(col);
    return count;
}

// ---- media items ----

// Fills one CmsMediaItem from an aggregate result document shaped by the
// $lookup/$unwind stages of find_media_items() (author_info, dir_info
// alongside the raw media fields).
static void fill_media_item_from_doc(CmsMediaItem *item, const bson_t *doc) {
    memset(item, 0, sizeof(*item));

    bson_iter_t iter;
    if (bson_iter_init_find(&iter, doc, "_id") && BSON_ITER_HOLDS_OID(&iter))
        bson_oid_to_string(bson_iter_oid(&iter), item->id);
    if (bson_iter_init_find(&iter, doc, "name") && BSON_ITER_HOLDS_UTF8(&iter))
        copy_str(item->name, sizeof(item->name), &iter);
    if (bson_iter_init_find(&iter, doc, "date") && BSON_ITER_HOLDS_UTF8(&iter))
        copy_str(item->date, sizeof(item->date), &iter);
    if (bson_iter_init_find(&iter, doc, "format") && BSON_ITER_HOLDS_UTF8(&iter))
        copy_str(item->format, sizeof(item->format), &iter);
    if (bson_iter_init_find(&iter, doc, "author_id") && BSON_ITER_HOLDS_OID(&iter))
        bson_oid_to_string(bson_iter_oid(&iter), item->author_id);

    if (bson_iter_init_find(&iter, doc, "author_info") && BSON_ITER_HOLDS_DOCUMENT(&iter)) {
        // The author's media folder, users.username - read the same way as
        // cms_get_username_by_id(), which named the directory the upload was
        // written to: the two must agree for the item's files to be found
        // (and this ends up in paths and in the media grid's <img src>).
        bson_iter_t sub;
        if (bson_iter_recurse(&iter, &sub) && bson_iter_find(&sub, "username") &&
            BSON_ITER_HOLDS_UTF8(&sub) && bson_iter_utf8(&sub, NULL)[0]) {
            copy_str(item->author_username, sizeof(item->author_username), &sub);
        } else if (bson_iter_recurse(&iter, &sub) && bson_iter_find(&sub, "email") &&
                   BSON_ITER_HOLDS_UTF8(&sub)) {
            cms_username_from_email(bson_iter_utf8(&sub, NULL), item->author_username,
                                    sizeof(item->author_username));
        }
    }
    if (bson_iter_init_find(&iter, doc, "dir_info") && BSON_ITER_HOLDS_DOCUMENT(&iter)) {
        bson_iter_t sub;
        if (bson_iter_recurse(&iter, &sub)) {
            if (bson_iter_find(&sub, "name") && BSON_ITER_HOLDS_UTF8(&sub))
                copy_str(item->dir_name, sizeof(item->dir_name), &sub);
            if (bson_iter_find(&sub, "parent") && BSON_ITER_HOLDS_UTF8(&sub))
                copy_str(item->dir_parent, sizeof(item->dir_parent), &sub);
        }
    }
    if (bson_iter_init_find(&iter, doc, "dir_id") && BSON_ITER_HOLDS_OID(&iter))
        bson_oid_to_string(bson_iter_oid(&iter), item->dir_id);
}

// {"$lookup": <collection> by <field>} and its $unwind, as `as`.
static void append_lookup(bson_t *pipeline, int *stage, const char *from, const char *field,
                          const char *as, const char *path) {
    char idx[8];
    bson_t s, d;
    snprintf(idx, sizeof(idx), "%d", (*stage)++);
    BSON_APPEND_DOCUMENT_BEGIN(pipeline, idx, &s);
    BSON_APPEND_DOCUMENT_BEGIN(&s, "$lookup", &d);
    BSON_APPEND_UTF8(&d, "from", from);
    BSON_APPEND_UTF8(&d, "localField", field);
    BSON_APPEND_UTF8(&d, "foreignField", "_id");
    BSON_APPEND_UTF8(&d, "as", as);
    bson_append_document_end(&s, &d);
    bson_append_document_end(pipeline, &s);

    snprintf(idx, sizeof(idx), "%d", (*stage)++);
    BSON_APPEND_DOCUMENT_BEGIN(pipeline, idx, &s);
    BSON_APPEND_DOCUMENT_BEGIN(&s, "$unwind", &d);
    BSON_APPEND_UTF8(&d, "path", path);
    BSON_APPEND_BOOL(&d, "preserveNullAndEmptyArrays", true);
    bson_append_document_end(&s, &d);
    bson_append_document_end(pipeline, &s);
}

// The media documents `match` selects, newest first, with their author and
// directory. The page is cut before the two $lookups, so they run for the
// items returned only. limit 0: no limit.
static void find_media_items(const bson_t *match, int skip, int limit,
                             CmsMediaItem **out, size_t *out_count) {
    *out = NULL;
    *out_count = 0;

    bson_t *pipeline = bson_new();
    int stage = 0;
    char idx[8];
    bson_t s, sort;

    snprintf(idx, sizeof(idx), "%d", stage++);
    BSON_APPEND_DOCUMENT_BEGIN(pipeline, idx, &s);
    BSON_APPEND_DOCUMENT(&s, "$match", match);
    bson_append_document_end(pipeline, &s);

    snprintf(idx, sizeof(idx), "%d", stage++);
    BSON_APPEND_DOCUMENT_BEGIN(pipeline, idx, &s);
    BSON_APPEND_DOCUMENT_BEGIN(&s, "$sort", &sort);
    BSON_APPEND_INT32(&sort, "_id", -1);
    bson_append_document_end(&s, &sort);
    bson_append_document_end(pipeline, &s);

    if (skip > 0) {
        snprintf(idx, sizeof(idx), "%d", stage++);
        BSON_APPEND_DOCUMENT_BEGIN(pipeline, idx, &s);
        BSON_APPEND_INT32(&s, "$skip", skip);
        bson_append_document_end(pipeline, &s);
    }
    if (limit > 0) {
        snprintf(idx, sizeof(idx), "%d", stage++);
        BSON_APPEND_DOCUMENT_BEGIN(pipeline, idx, &s);
        BSON_APPEND_INT32(&s, "$limit", limit);
        bson_append_document_end(pipeline, &s);
    }

    append_lookup(pipeline, &stage, USERS_COLLECTION, "author_id", "author_info", "$author_info");
    append_lookup(pipeline, &stage, MEDIA_DIRECTORIES_COLLECTION, "dir_id", "dir_info", "$dir_info");

    mongoc_cursor_t *cursor = mongodb_manager_aggregate(MEDIA_COLLECTION, pipeline);
    const bson_t *doc;

    size_t cap = 32;
    CmsMediaItem *list = calloc(cap, sizeof(*list));
    size_t count = 0;

    while (list && mongoc_cursor_next(cursor, &doc)) {
        if (count >= cap) {
            CmsMediaItem *grown = realloc(list, cap * 2 * sizeof(*list));
            if (!grown) break;
            list = grown;
            cap *= 2;
        }
        fill_media_item_from_doc(&list[count], doc);
        count++;
    }

    mongoc_cursor_destroy(cursor);
    bson_destroy(pipeline);

    *out = list;
    *out_count = count;
}

// Appends "author_id": an id that isn't one matches nothing, not everything.
static void append_author_scope(bson_t *match, const char *author_id) {
    if (!author_id) return;
    bson_oid_t aoid;
    if (strlen(author_id) == 24 && bson_oid_is_valid(author_id, 24))
        bson_oid_init_from_string(&aoid, author_id);
    else
        memset(&aoid, 0, sizeof(aoid));
    BSON_APPEND_OID(match, "author_id", &aoid);
}

void cms_get_media_items(const char *dir_id, const char *author_id, int skip, int limit,
                         CmsMediaItem **out, size_t *out_count) {
    bson_t *match = bson_new();
    if (dir_id && strlen(dir_id) == 24 && bson_oid_is_valid(dir_id, 24)) {
        bson_oid_t doid;
        bson_oid_init_from_string(&doid, dir_id);
        BSON_APPEND_OID(match, "dir_id", &doid);
    }
    append_author_scope(match, author_id);
    find_media_items(match, skip, limit, out, out_count);
    bson_destroy(match);
}

// {"$or": [{"name": /re/i}, {"dir_id": {"$in": [directories named /re/i]}}]}
static void append_word_clause(bson_t *clauses, int index, const char *re) {
    char key[16];
    bson_t clause, alternatives, by_name, by_dir, in, ids;
    snprintf(key, sizeof(key), "%d", index);
    BSON_APPEND_DOCUMENT_BEGIN(clauses, key, &clause);
    BSON_APPEND_ARRAY_BEGIN(&clause, "$or", &alternatives);

    BSON_APPEND_DOCUMENT_BEGIN(&alternatives, "0", &by_name);
    BSON_APPEND_REGEX(&by_name, "name", re, "i");
    bson_append_document_end(&alternatives, &by_name);

    BSON_APPEND_DOCUMENT_BEGIN(&alternatives, "1", &by_dir);
    BSON_APPEND_DOCUMENT_BEGIN(&by_dir, "dir_id", &in);
    BSON_APPEND_ARRAY_BEGIN(&in, "$in", &ids);
    mongoc_collection_t *col = mongodb_manager_get_collection(MEDIA_DIRECTORIES_COLLECTION);
    if (col) {
        bson_t *query = bson_new();
        BSON_APPEND_REGEX(query, "name", re, "i");
        bson_t *opts = BCON_NEW("projection", "{", "_id", BCON_INT32(1), "}");
        mongoc_cursor_t *cursor = mongoc_collection_find_with_opts(col, query, opts, NULL);
        const bson_t *doc;
        for (int i = 0; mongoc_cursor_next(cursor, &doc);) {
            bson_iter_t iter;
            if (!bson_iter_init_find(&iter, doc, "_id") || !BSON_ITER_HOLDS_OID(&iter)) continue;
            snprintf(key, sizeof(key), "%d", i++);
            BSON_APPEND_OID(&ids, key, bson_iter_oid(&iter));
        }
        mongoc_cursor_destroy(cursor);
        bson_destroy(opts);
        bson_destroy(query);
        mongoc_collection_destroy(col);
    }
    bson_append_array_end(&in, &ids);
    bson_append_document_end(&by_dir, &in);
    bson_append_document_end(&alternatives, &by_dir);

    bson_append_array_end(&clause, &alternatives);
    bson_append_document_end(clauses, &clause);
}

void cms_search_media_items(const char *query, const char *author_id, int skip, int limit,
                            CmsMediaItem **out, size_t *out_count) {
    *out = NULL;
    *out_count = 0;
    if (!query || !bson_utf8_validate(query, strlen(query), false)) return;

    char *words = strdup(query);
    if (!words) return;

    bson_t *match = bson_new();
    append_author_scope(match, author_id);

    bson_t clauses;
    int count = 0;
    char *save = NULL;
    BSON_APPEND_ARRAY_BEGIN(match, "$and", &clauses);
    for (char *w = strtok_r(words, " \t\r\n", &save); w && count < MEDIA_SEARCH_WORDS;
         w = strtok_r(NULL, " \t\r\n", &save)) {
        char *re = cms_search_regex_literal(w);
        if (!re) break;
        append_word_clause(&clauses, count++, re);
        free(re);
    }
    bson_append_array_end(match, &clauses);

    if (count > 0) find_media_items(match, skip, limit, out, out_count);
    bson_destroy(match);
    free(words);
}

bool cms_get_media_item_by_url(const char *url, const char *author_id, CmsMediaItem *out) {
    memset(out, 0, sizeof(*out));
    const char *name = url ? strrchr(url, '/') : NULL;
    if (!name || !name[1] || !bson_utf8_validate(url, strlen(url), false)) return false;

    bson_t *match = BCON_NEW("name", BCON_UTF8(name + 1));
    append_author_scope(match, author_id);
    CmsMediaItem *items = NULL;
    size_t count = 0;
    find_media_items(match, 0, 0, &items, &count);
    bson_destroy(match);

    bool found = false;
    for (size_t i = 0; i < count && !found; i++) {
        char path[1024];
        snprintf(path, sizeof(path), "/content/posts/%s/%s/%s",
                 items[i].author_username, items[i].dir_name, items[i].name);
        if (strcmp(path, url) == 0) {
            *out = items[i];
            found = true;
        }
    }
    cms_media_items_free(items, count);
    return found;
}

void cms_media_items_free(CmsMediaItem *items, size_t count) {
    (void)count;
    free(items);
}

int cms_insert_media(const char *filename, const char *author_id,
                     const char *dir_id, char *out_id) {
    if (!filename || !author_id || !dir_id) return -1;
    if (!bson_oid_is_valid(author_id, strlen(author_id))) return -1;
    if (!bson_oid_is_valid(dir_id, strlen(dir_id))) return -1;

    mongoc_collection_t *col = mongodb_manager_get_collection(MEDIA_COLLECTION);
    if (!col) return -1;

    bson_oid_t oid, a_oid, d_oid;
    bson_oid_init(&oid, NULL);
    bson_oid_init_from_string(&a_oid, author_id);
    bson_oid_init_from_string(&d_oid, dir_id);

    time_t now = time(NULL);
    struct tm tm_buf;
    char date_str[32];
    strftime(date_str, sizeof(date_str), "%Y-%m-%d %H:%M:%S", localtime_r(&now, &tm_buf));

    const char *ext = strrchr(filename, '.');
    const char *format = (ext && *(ext + 1)) ? ext + 1 : "unknown";

    bson_t *doc = bson_new();
    BSON_APPEND_OID(doc, "_id", &oid);
    BSON_APPEND_UTF8(doc, "name", filename);
    BSON_APPEND_UTF8(doc, "date", date_str);
    BSON_APPEND_UTF8(doc, "format", format);
    BSON_APPEND_OID(doc, "author_id", &a_oid);
    BSON_APPEND_OID(doc, "dir_id", &d_oid);

    bson_error_t error;
    int ret = mongoc_collection_insert_one(col, doc, NULL, NULL, &error) ? 0 : -1;
    if (ret != 0) LOG_ERROR("cms_insert_media: %s", error.message);
    if (ret == 0) bson_oid_to_string(&oid, out_id);

    bson_destroy(doc);
    mongoc_collection_destroy(col);
    return ret;
}

int cms_delete_media(const char *id_hex) {
    if (!id_hex || strlen(id_hex) != 24) return -1;

    mongoc_collection_t *col = mongodb_manager_get_collection(MEDIA_COLLECTION);
    if (!col) return -1;

    bson_oid_t oid;
    bson_oid_init_from_string(&oid, id_hex);
    bson_t *selector = BCON_NEW("_id", BCON_OID(&oid));

    bson_error_t error;
    int ret = mongoc_collection_delete_one(col, selector, NULL, NULL, &error) ? 0 : -1;
    if (ret != 0) LOG_ERROR("cms_delete_media: %s", error.message);

    bson_destroy(selector);
    mongoc_collection_destroy(col);
    return ret;
}

bool cms_get_media_item_by_id(const char *id_hex, CmsMediaItem *out) {
    memset(out, 0, sizeof(*out));
    if (!id_hex || strlen(id_hex) != 24 || !bson_oid_is_valid(id_hex, 24)) return false;

    bson_oid_t oid;
    bson_oid_init_from_string(&oid, id_hex);
    bson_t *match = BCON_NEW("_id", BCON_OID(&oid));

    CmsMediaItem *items = NULL;
    size_t count = 0;
    find_media_items(match, 0, 1, &items, &count);
    bson_destroy(match);

    bool found = count > 0;
    if (found) *out = items[0];
    cms_media_items_free(items, count);
    return found;
}

int cms_move_media(const char *id_hex, const char *dest_dir_id) {
    if (!id_hex || strlen(id_hex) != 24 || !bson_oid_is_valid(id_hex, 24)) return -1;
    if (!dest_dir_id || strlen(dest_dir_id) != 24 || !bson_oid_is_valid(dest_dir_id, 24)) return -1;

    mongoc_collection_t *col = mongodb_manager_get_collection(MEDIA_COLLECTION);
    if (!col) return -1;

    bson_oid_t oid, dest_oid;
    bson_oid_init_from_string(&oid, id_hex);
    bson_oid_init_from_string(&dest_oid, dest_dir_id);

    bson_t *selector = BCON_NEW("_id", BCON_OID(&oid));
    bson_t *update = BCON_NEW("$set", "{", "dir_id", BCON_OID(&dest_oid), "}");

    bson_error_t error;
    int ret = mongoc_collection_update_one(col, selector, update, NULL, NULL, &error) ? 0 : -1;
    if (ret != 0) LOG_ERROR("cms_move_media: %s", error.message);

    bson_destroy(selector);
    bson_destroy(update);
    mongoc_collection_destroy(col);
    return ret;
}
