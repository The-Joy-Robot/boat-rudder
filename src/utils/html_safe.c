#define _GNU_SOURCE // strcasestr()
#include "html_safe.h"
#include "detect_epoch.h"
#include <ctype.h>
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>
#include <strings.h>

// ---- Output ----

typedef struct {
    char  *s;
    size_t len, cap;
    bool   failed;
} Buf;

static void put(Buf *b, const char *s, size_t n) {
    if (b->failed) return;
    if (b->len + n + 1 > b->cap) {
        size_t cap = (b->len + n + 1) * 2;
        char *grown = realloc(b->s, cap);
        if (!grown) {
            b->failed = true;
            return;
        }
        b->s = grown;
        b->cap = cap;
    }
    memcpy(b->s + b->len, s, n);
    b->len += n;
    b->s[b->len] = '\0';
}

static void puts_(Buf *b, const char *s) { put(b, s, strlen(s)); }

static char *finish(Buf *b) {
    put(b, "", 0);
    if (!b->failed) return b->s;
    free(b->s);
    return NULL;
}

// ---- Text ----

size_t html_char_ref_len(const char *s) {
    if (*s != '&') return 0;
    size_t i = 1;
    if (s[i] == '#') i++;
    size_t from = i;
    while (i < 12 && isalnum((unsigned char)s[i])) i++;
    return i > from && s[i] == ';' ? i + 1 : 0;
}

static void put_text(Buf *b, const char *text, int epoch) {
    while (*text) {
        size_t ref = html_char_ref_len(text);
        if (ref)                                    put(b, text, ref);
        else if (*text == '&')                      puts_(b, "&amp;");
        else if (*text == '<')                      puts_(b, "&lt;");
        else if (*text == '>')                      puts_(b, "&gt;");
        else if (*text == '"')                      puts_(b, "&quot;");
        else if (*text == '$' && epoch == EPOCH_WML) puts_(b, "$$");
        else                                        put(b, text, 1);
        text += ref ? ref : 1;
    }
}

char *html_safe_text(const char *text, int epoch) {
    Buf b = {0};
    put_text(&b, text ? text : "", epoch);
    return finish(&b);
}

char *html_safe_field(const char *text) {
    Buf b = {0};
    for (const char *p = text ? text : ""; *p; p++) {
        if (*p == '&') puts_(&b, "&amp;");
        else {
            char one[2] = { *p, '\0' };
            put_text(&b, one, EPOCH_MODERN);
        }
    }
    return finish(&b);
}

// ---- Addresses ----

static bool url_allowed(const char *url) {
    static const char *const schemes[] = { "http", "https", "mailto", "tel", "ftp",
                                           "gopher", "gemini", "news", "irc" };
    for (const char *p = url; *p; p++)
        if ((unsigned char)*p < 0x20 || *p == 0x7f) return false; // browsers drop some: "java\tscript:"

    // Up to where a scheme can be. A character reference there could spell
    // one the check below doesn't see ("javascript&colon;").
    size_t n = strcspn(url, ":/?#&");
    if (url[n] == '&') return false;
    if (url[n] != ':') return true;
    for (size_t i = 0; i < sizeof(schemes) / sizeof(schemes[0]); i++)
        if (strlen(schemes[i]) == n && strncasecmp(url, schemes[i], n) == 0) return true;
    return false;
}

static const char *skip_blanks(const char *s) {
    while (*s && (unsigned char)*s <= 0x20) s++;
    return s;
}

char *html_safe_url(const char *url, int epoch) {
    url = skip_blanks(url ? url : "");
    return html_safe_text(url_allowed(url) ? url : "#", epoch);
}

// ---- Rich text ----

typedef enum {
    T_PLAIN,   // <b>...</b>
    T_LOOSE,   // its end tag is optional: left open, it is not closed for it
    T_VOID,    // <br>
} TagKind;

typedef struct {
    const char *name;
    TagKind     kind;
} Tag;

static const Tag TAGS[] = {
    {"a", T_PLAIN}, {"abbr", T_PLAIN}, {"address", T_PLAIN}, {"b", T_PLAIN}, {"big", T_PLAIN},
    {"blockquote", T_PLAIN}, {"br", T_VOID}, {"caption", T_PLAIN}, {"center", T_PLAIN},
    {"cite", T_PLAIN}, {"code", T_PLAIN}, {"dd", T_LOOSE}, {"del", T_PLAIN}, {"dfn", T_PLAIN},
    {"div", T_PLAIN}, {"dl", T_PLAIN}, {"dt", T_LOOSE}, {"em", T_PLAIN}, {"figcaption", T_PLAIN},
    {"figure", T_PLAIN}, {"font", T_PLAIN}, {"h1", T_PLAIN}, {"h2", T_PLAIN}, {"h3", T_PLAIN},
    {"h4", T_PLAIN}, {"h5", T_PLAIN}, {"h6", T_PLAIN}, {"hr", T_VOID}, {"i", T_PLAIN},
    {"img", T_VOID}, {"ins", T_PLAIN}, {"kbd", T_PLAIN}, {"li", T_LOOSE}, {"mark", T_PLAIN},
    {"ol", T_PLAIN}, {"p", T_LOOSE}, {"pre", T_PLAIN}, {"q", T_PLAIN}, {"s", T_PLAIN},
    {"samp", T_PLAIN}, {"small", T_PLAIN}, {"span", T_PLAIN}, {"strike", T_PLAIN},
    {"strong", T_PLAIN}, {"sub", T_PLAIN}, {"sup", T_PLAIN}, {"table", T_PLAIN},
    {"tbody", T_LOOSE}, {"td", T_LOOSE}, {"tfoot", T_LOOSE}, {"th", T_LOOSE}, {"thead", T_LOOSE},
    {"time", T_PLAIN}, {"tr", T_LOOSE}, {"tt", T_PLAIN}, {"u", T_PLAIN}, {"ul", T_PLAIN},
    {"var", T_PLAIN}, {"wbr", T_VOID},
};

// Gone with everything up to their end tag: it is not text to read.
static const char *const DROPPED[] = {
    "script", "style", "iframe", "object", "noscript", "template", "svg", "math", "textarea",
    "title", "select", "noframes", "noembed", "xmp",
};

static const char *const ATTRS[] = {
    "align", "alt", "bgcolor", "border", "class", "color", "colspan", "datetime", "dir", "face",
    "height", "href", "hspace", "lang", "rel", "rowspan", "size", "src", "start", "style",
    "target", "title", "type", "valign", "value", "vspace", "width",
};

#define COUNT(a) (sizeof(a) / sizeof((a)[0]))
#define NAME_MAX_LEN 16
#define DEPTH_MAX    64

static const Tag *find_tag(const char *name) {
    for (size_t i = 0; i < COUNT(TAGS); i++)
        if (strcmp(TAGS[i].name, name) == 0) return &TAGS[i];
    return NULL;
}

static bool in_list(const char *name, const char *const *list, size_t count) {
    for (size_t i = 0; i < count; i++)
        if (strcmp(list[i], name) == 0) return true;
    return false;
}

// A style can format the text, not load anything nor leave its place (a layer
// over the whole page). A backslash or a reference could spell either.
static bool style_allowed(const char *style) {
    static const char *const bad[] = { "url", "expression", "import", "behavior", "binding",
                                       "position", "\\", "&", "/*", "<" };
    for (size_t i = 0; i < COUNT(bad); i++)
        if (strcasestr(style, bad[i])) return false;
    return true;
}

// An attribute's or a tag's name, lowercase; "" when it does not fit in one
// we know. Returns where it ends.
static const char *read_name(const char *p, char *out, const char *stop) {
    size_t n = 0;
    bool fits = true;
    while (*p && !isspace((unsigned char)*p) && !strchr(stop, *p)) {
        if (n + 1 < NAME_MAX_LEN) out[n++] = (char)tolower((unsigned char)*p);
        else fits = false;
        p++;
    }
    out[fits ? n : 0] = '\0';
    return p;
}

// Reads the attributes from `p` to the tag's '>' as a browser does, writing
// the allowed ones to `b` (NULL: none). Returns past the '>', NULL when the
// tag never ends.
static const char *read_attrs(const char *p, Buf *b) {
    char seen[COUNT(ATTRS)] = {0};
    for (;;) {
        while (isspace((unsigned char)*p) || *p == '/') p++;
        if (!*p) return NULL;
        if (*p == '>') return p + 1;

        char name[NAME_MAX_LEN];
        // A '=' here is part of the name, as in the HTML parser.
        const char *start = p;
        p = read_name(*p == '=' ? p + 1 : p, name, "=/>");
        if (*start == '=') name[0] = '\0';

        const char *value = "", *after = p;
        size_t len = 0;
        while (isspace((unsigned char)*after)) after++;
        if (*after == '=') {
            p = after + 1;
            while (isspace((unsigned char)*p)) p++;
            if (*p == '"' || *p == '\'') {
                value = p + 1;
                const char *end = strchr(value, *p);
                if (!end) return NULL;
                len = (size_t)(end - value);
                p = end + 1;
            } else {
                value = p;
                while (*p && *p != '>' && !isspace((unsigned char)*p)) p++;
                len = (size_t)(p - value);
            }
        }

        size_t known = 0;
        while (known < COUNT(ATTRS) && strcmp(ATTRS[known], name) != 0) known++;
        if (!b || known == COUNT(ATTRS) || seen[known]) continue;
        seen[known] = 1; // a browser takes the first one

        char *copy = malloc(len + 1);
        if (!copy) {
            b->failed = true;
            return NULL;
        }
        memcpy(copy, value, len);
        copy[len] = '\0';
        for (char *c = copy; *c; c++) if (isspace((unsigned char)*c)) *c = ' ';

        const char *clean = copy;
        bool ok = true;
        if (strcmp(name, "href") == 0 || strcmp(name, "src") == 0) {
            clean = skip_blanks(copy);
            ok = url_allowed(clean);
        } else if (strcmp(name, "style") == 0) {
            ok = style_allowed(copy);
        }
        if (ok) {
            puts_(b, " ");
            puts_(b, name);
            puts_(b, "=\"");
            put_text(b, clean, EPOCH_MODERN);
            puts_(b, "\"");
        }
        free(copy);
    }
}

// Past the end tag of `name`, or the end of the text.
static const char *skip_element(const char *p, const char *name) {
    size_t n = strlen(name);
    while ((p = strstr(p, "</"))) {
        p += 2;
        if (strncasecmp(p, name, n) == 0 && !isalnum((unsigned char)p[n])) {
            const char *end = strchr(p, '>');
            return end ? end + 1 : p + strlen(p);
        }
    }
    return NULL;
}

static void close_tag(Buf *b, const Tag *tag) {
    puts_(b, "</");
    puts_(b, tag->name);
    puts_(b, ">");
}

char *html_safe_rich(const char *html) {
    Buf b = {0};
    const Tag *open[DEPTH_MAX];
    size_t depth = 0;

    const char *p = html ? html : "";
    while (*p && !b.failed) {
        size_t text = strcspn(p, "<");
        put(&b, p, text);
        p += text;
        if (!*p) break;

        if (strncmp(p, "<!--", 4) == 0) {
            const char *end = strstr(p + 4, "-->");
            p = end ? end + 3 : p + strlen(p);
            continue;
        }
        bool closing = p[1] == '/';
        const char *name_at = p + 1 + closing;
        if (!isalpha((unsigned char)*name_at)) {
            if (p[1] == '!' || p[1] == '?' || closing) { // <!doctype>, <?xml?>, </ >
                const char *end = strchr(p, '>');
                p = end ? end + 1 : p + strlen(p);
            } else {                                     // "a < b"
                puts_(&b, "&lt;");
                p++;
            }
            continue;
        }

        char name[NAME_MAX_LEN];
        const char *attrs = read_name(name_at, name, "/>");
        const Tag *tag = find_tag(name);

        if (closing) {
            const char *end = read_attrs(attrs, NULL);
            p = end ? end : p + strlen(p);
            size_t at = depth;
            while (tag && at > 0 && open[at - 1] != tag) at--;
            if (!tag || at == 0) continue;
            while (depth > at) {
                const Tag *inner = open[--depth];
                if (inner->kind == T_PLAIN) close_tag(&b, inner);
            }
            close_tag(&b, open[--depth]);
            continue;
        }

        if (!tag || (tag->kind != T_VOID && depth == DEPTH_MAX)) {
            const char *end = read_attrs(attrs, NULL);
            if (end && in_list(name, DROPPED, COUNT(DROPPED))) end = skip_element(end, name);
            p = end ? end : p + strlen(p);
            continue;
        }

        size_t before = b.len;
        puts_(&b, "<");
        puts_(&b, tag->name);
        const char *end = read_attrs(attrs, &b);
        if (!end) { // never closed: a browser shows none of it
            if (b.s) b.s[b.len = before] = '\0';
            break;
        }
        puts_(&b, ">");
        if (tag->kind != T_VOID) open[depth++] = tag;
        p = end;
    }

    while (depth > 0)
        if (open[--depth]->kind == T_PLAIN) close_tag(&b, open[depth]);
    return finish(&b);
}
