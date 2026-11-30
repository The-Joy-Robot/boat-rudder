#include "entry_section.h"
#include <stdio.h>
#include <string.h>

const EntrySection ENTRY_SECTIONS[] = {
    { "blog", "/blog", "Blog", "Latest Blog Posts" },
    { "news", "/news", "News", "Latest News" },
};
const size_t ENTRY_SECTION_COUNT = sizeof(ENTRY_SECTIONS) / sizeof(ENTRY_SECTIONS[0]);

const EntrySection *entry_section_for_type(const char *type) {
    for (size_t i = 0; type && i < ENTRY_SECTION_COUNT; i++)
        if (strcmp(ENTRY_SECTIONS[i].type, type) == 0) return &ENTRY_SECTIONS[i];
    return NULL;
}

const EntrySection *entry_section_for_url(const char *url, const char **rest) {
    for (size_t i = 0; url && i < ENTRY_SECTION_COUNT; i++) {
        size_t n = strlen(ENTRY_SECTIONS[i].path);
        if (strncmp(url, ENTRY_SECTIONS[i].path, n) == 0 && (url[n] == '\0' || url[n] == '/')) {
            if (rest) *rest = url + n;
            return &ENTRY_SECTIONS[i];
        }
    }
    return NULL;
}

void entry_url(char *out, size_t out_size, const char *type, const char *link) {
    const EntrySection *s = entry_section_for_type(type);
    snprintf(out, out_size, "%s/%s", s ? s->path : "/page", link ? link : "");
}
