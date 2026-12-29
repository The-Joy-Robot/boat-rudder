#include "background_remover.h"
#include "log.h"
#include <bson/bson.h>
#include <curl/curl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define REMOVEBG_URL         "https://api.remove.bg/v1.0/removebg"
#define CONNECT_TIMEOUT_SECS 10
#define TIMEOUT_SECS         120   // rembg downloads its model on first use
#define MAX_RESPONSE_BYTES   (30 * 1024 * 1024)

typedef struct {
    char  *data;
    size_t len, cap;
} Buffer;

static size_t collect(char *ptr, size_t size, size_t nmemb, void *userdata) {
    Buffer *b = userdata;
    size_t n = size * nmemb;
    if (b->len + n > MAX_RESPONSE_BYTES) return 0;
    if (b->len + n + 1 > b->cap) {
        size_t cap = (b->len + n + 1) * 2;
        char *grown = realloc(b->data, cap);
        if (!grown) return 0;
        b->data = grown;
        b->cap = cap;
    }
    memcpy(b->data + b->len, ptr, n);
    b->len += n;
    b->data[b->len] = '\0';
    return n;
}

// remove.bg's reason: {"errors": [{"title": ..., "code": ...}]}.
static void removebg_error(long status, const Buffer *body, char *error, size_t error_size) {
    bson_t *doc = body->data ? bson_new_from_json((const uint8_t *)body->data, (ssize_t)body->len, NULL) : NULL;
    bson_iter_t iter;
    const char *title = doc && bson_iter_init(&iter, doc) &&
                                bson_iter_find_descendant(&iter, "errors.0.title", &iter) &&
                                BSON_ITER_HOLDS_UTF8(&iter)
                            ? bson_iter_utf8(&iter, NULL) : NULL;
    if (status == 402)
        snprintf(error, error_size, "remove.bg: this month's free images are used up");
    else if (status == 429)
        snprintf(error, error_size, "remove.bg is busy, try again in a moment");
    else if (title)
        snprintf(error, error_size, "remove.bg: %.160s", title);
    else
        snprintf(error, error_size, "remove.bg answered %ld", status);
    if (doc) bson_destroy(doc);
}

static void add_field(curl_mime *form, const char *name, const char *value) {
    curl_mimepart *part = curl_mime_addpart(form);
    curl_mime_name(part, name);
    curl_mime_data(part, value, CURL_ZERO_TERMINATED);
}

int background_remove(const char *provider, const char *key, const char *url,
                      const char *image, size_t image_len, char **out, size_t *out_len,
                      char *error, size_t error_size) {
    int removebg = strcmp(provider, "removebg") == 0;
    if (!removebg && strcmp(provider, "rembg") != 0) {
        snprintf(error, error_size, "Background removal is off: an administrator can turn it on in Settings");
        return -1;
    }

    char address[400];
    if (removebg) {
        snprintf(address, sizeof(address), "%s", REMOVEBG_URL);
    } else {
        size_t len = strlen(url);
        while (len > 0 && url[len - 1] == '/') len--;
        snprintf(address, sizeof(address), "%.*s/api/remove", (int)len, url);
    }

    CURL *curl = curl_easy_init();
    if (!curl) {
        snprintf(error, error_size, "Out of memory");
        return -1;
    }
    curl_mime *form = curl_mime_init(curl);
    curl_mimepart *file = curl_mime_addpart(form);
    curl_mime_name(file, removebg ? "image_file" : "file");
    curl_mime_filename(file, "image.jpg");
    curl_mime_type(file, "image/jpeg");
    curl_mime_data(file, image, image_len);

    struct curl_slist *headers = NULL;
    if (removebg) {
        // The free size (0.25 megapixels), even on an account with credits:
        // the editor only takes the outline from it.
        add_field(form, "size", "preview");
        add_field(form, "format", "png");
        char auth[200];
        snprintf(auth, sizeof(auth), "X-Api-Key: %s", key);
        headers = curl_slist_append(headers, auth);
    }

    Buffer body = { 0 };
    char curl_error[CURL_ERROR_SIZE] = "";
    curl_easy_setopt(curl, CURLOPT_URL, address);
    curl_easy_setopt(curl, CURLOPT_HTTPHEADER, headers);
    curl_easy_setopt(curl, CURLOPT_MIMEPOST, form);
    curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, collect);
    curl_easy_setopt(curl, CURLOPT_WRITEDATA, &body);
    curl_easy_setopt(curl, CURLOPT_CONNECTTIMEOUT, (long)CONNECT_TIMEOUT_SECS);
    curl_easy_setopt(curl, CURLOPT_TIMEOUT, (long)TIMEOUT_SECS);
    curl_easy_setopt(curl, CURLOPT_NOSIGNAL, 1L);
    curl_easy_setopt(curl, CURLOPT_ERRORBUFFER, curl_error);

    int rc = -1;
    const char *name = removebg ? "remove.bg" : "the rembg server";
    CURLcode res = curl_easy_perform(curl);
    long status = 0;
    curl_easy_getinfo(curl, CURLINFO_RESPONSE_CODE, &status);
    if (res != CURLE_OK) {
        LOG_WARN("background remover: %s: %s", address, curl_error[0] ? curl_error : curl_easy_strerror(res));
        snprintf(error, error_size, "Could not reach %s", name);
    } else if (status != 200) {
        LOG_WARN("background remover: %s answered %ld", address, status);
        if (removebg) removebg_error(status, &body, error, error_size);
        else snprintf(error, error_size, "The rembg server answered %ld", status);
    } else if (body.len < 8 || memcmp(body.data, "\x89PNG\r\n\x1a\n", 8) != 0) {
        LOG_WARN("background remover: %s did not answer a PNG", address);
        snprintf(error, error_size, "The answer of %s is not an image", name);
    } else {
        *out = body.data;
        *out_len = body.len;
        body.data = NULL;
        rc = 0;
    }

    free(body.data);
    curl_mime_free(form);
    curl_slist_free_all(headers);
    curl_easy_cleanup(curl);
    return rc;
}
