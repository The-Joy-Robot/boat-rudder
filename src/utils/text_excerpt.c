#include "text_excerpt.h"
#include <stdlib.h>
#include <string.h>

// The longest character reference worth protecting: "&thetasym;" is 10
// bytes, a numeric one "&#x1F600;" 9.
#define ENTITY_MAX 12

static int is_trailing_junk(char c) {
    return c == ' ' || c == '\t' || c == '\n' || c == '\r' ||
           c == ',' || c == ';' || c == ':' || c == '-' || c == '.';
}

char *text_excerpt(const char *text, size_t max_bytes) {
    if (!text) text = "";
    size_t len = strlen(text);
    if (len <= max_bytes) return strdup(text);

    size_t cut = max_bytes;

    // Never in the middle of a UTF-8 sequence: back off continuation bytes.
    while (cut > 0 && ((unsigned char)text[cut] & 0xC0) == 0x80) cut--;

    // At a word boundary when one is close enough to keep most of the text.
    for (size_t i = cut; i > max_bytes / 2; i--) {
        if (text[i] == ' ') {
            cut = i;
            break;
        }
    }

    // Never inside "&...;": an '&' shortly before the cut with no ';' after it.
    size_t from = cut > ENTITY_MAX ? cut - ENTITY_MAX : 0;
    for (size_t i = cut; i > from; i--) {
        char c = text[i - 1];
        if (c == ';') break;
        if (c == '&') {
            cut = i - 1;
            break;
        }
    }

    while (cut > 0 && is_trailing_junk(text[cut - 1])) cut--;

    char *out = malloc(cut + 4);
    if (!out) return NULL;
    memcpy(out, text, cut);
    memcpy(out + cut, "...", 4);
    return out;
}
