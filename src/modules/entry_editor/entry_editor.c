#include "entry_editor.h"
#include "entry_editor_blocks.h"
#include "../../utils/generate_url_theme.h"
#include "../../utils/entry_section.h"
#include "../../utils/html_safe.h"
#include "../../utils/http_utils.h"
#include "../../utils/read_file.h"
#include "../../utils/request_theme.h"
#include "../../utils/template_utils.h"
#include "../../utils/theme_catalog.h"
#include <stdlib.h>
#include <string.h>

static char *load_template(const char *subpath_fmt, int epoch) {
    char *path = generate_url_theme(subpath_fmt, epoch);
    char *tpl  = path ? read_file_to_string(path) : NULL;
    free(path);
    return tpl;
}

static int is_category_selected(const CmsEntryEdit *entry, const char *category_id) {
    for (size_t i = 0; i < entry->category_count; i++)
        if (strcmp(entry->category_ids[i], category_id) == 0) return 1;
    return 0;
}

// Renders meta_epoch%d.html: entry link, type <select>, categories
// <select multiple> (one category-option_epoch%d.html per category, "selected"
// if its id is in entry->category_ids[]), and the "Published" checkbox.
static char *render_meta_sidebar(const CmsEntryEdit *entry, const CmsCategoryItem *categories,
                                  size_t category_count, int epoch) {
    char *tpl = load_template("dashboard/entries/editor/meta_epoch%d.html", epoch);
    char *option_tpl = load_template("dashboard/entries/editor/category-option_epoch%d.html", epoch);
    if (!tpl || !option_tpl) {
        free(tpl);
        free(option_tpl);
        return NULL;
    }

    char *options = strdup("");
    for (size_t i = 0; options && i < category_count; i++) {
        const char *selected = is_category_selected(entry, categories[i].id) ? " selected" : "";
        char *option = render_template(option_tpl, categories[i].id, selected, categories[i].name);
        options = option ? str_append(options, option) : NULL;
        free(option);
    }

    char *result = NULL;
    if (options) {
        // Page, then each section's type (Blog, News - entry_section.h).
        char *types = render_template("          <option value=\"page\"%s>Page</option>\n",
                                      strcmp(entry->type, "page") == 0 ? " selected" : "");
        for (size_t i = 0; types && i < ENTRY_SECTION_COUNT; i++) {
            char *option = render_template("          <option value=\"%s\"%s>%s</option>\n",
                                           ENTRY_SECTIONS[i].type,
                                           strcmp(entry->type, ENTRY_SECTIONS[i].type) == 0 ? " selected" : "",
                                           ENTRY_SECTIONS[i].name);
            types = option ? str_append(types, option) : NULL;
            free(option);
        }
        const char *enabled_checked = entry->enabled ? " checked" : "";
        char *link = html_safe_field(entry->link);
        result = types && link ? render_template(tpl, link, types, options, enabled_checked) : NULL;
        free(link);
        free(types);
    }

    free(options);
    free(tpl);
    free(option_tpl);
    return result;
}

// Appends one <option> (category-option_epoch%d.html) to `options`, which it
// takes over. Returns the new string, NULL on failure.
static char *append_author_option(char *options, const char *option_tpl, const char *id,
                                   bool selected, const char *label) {
    char encoded[512];
    html_encode(encoded, label, sizeof(encoded));
    char *option = render_template(option_tpl, id, selected ? " selected" : "", encoded);
    if (!option) {
        free(options);
        return NULL;
    }
    options = str_append(options, option);
    free(option);
    return options;
}

// The header's author: its name (author-readonly_epoch%d.html), or with
// `users` a <select> of those who write entries (author-select_epoch%d.html).
// An author who is not one of them - no author at all, a deleted user, one
// whose role changed - stays as the first option, so saving keeps it.
static char *render_author_field(const CmsEntryEdit *entry, const CmsUserAdminItem *users,
                                  size_t user_count, int epoch) {
    const char *current_name = entry->header_author_name ? entry->header_author_name : "";

    if (!users) {
        char *tpl = load_template("dashboard/entries/editor/author-readonly_epoch%d.html", epoch);
        char encoded[512];
        html_encode(encoded, current_name, sizeof(encoded));
        char *result = tpl ? render_template(tpl, encoded) : NULL;
        free(tpl);
        return result;
    }

    char *tpl = load_template("dashboard/entries/editor/author-select_epoch%d.html", epoch);
    char *option_tpl = load_template("dashboard/entries/editor/category-option_epoch%d.html", epoch);
    char *options = tpl && option_tpl ? strdup("") : NULL;

    bool listed = false;
    for (size_t i = 0; i < user_count; i++) {
        if (cms_user_role_writes(users[i].role) && strcmp(users[i].id, entry->header_author_id) == 0)
            listed = true;
    }
    if (options && !listed) {
        const char *label = !entry->header_author_id[0] ? "No author"
                          : current_name[0] ? current_name : "Unknown user";
        options = append_author_option(options, option_tpl, entry->header_author_id, true, label);
    }
    for (size_t i = 0; options && i < user_count; i++) {
        if (!cms_user_role_writes(users[i].role)) continue;
        options = append_author_option(options, option_tpl, users[i].id,
                                        strcmp(users[i].id, entry->header_author_id) == 0,
                                        users[i].name[0] ? users[i].name : users[i].username);
    }

    char *result = options ? render_template(tpl, options) : NULL;
    free(options);
    free(option_tpl);
    free(tpl);
    return result;
}

// Renders header_epoch%d.html: image_url/date inputs plus one
// header-lang-tab_epoch%d.html per language (title/summary/author for
// entry->header_*_values[i]), wrapped as language panels.
static char *render_header_sidebar(const CmsEntryEdit *entry, const CmsLanguageItem *langs,
                                    size_t lang_count, const CmsUserAdminItem *users,
                                    size_t user_count, int epoch) {
    char *tpl = load_template("dashboard/entries/editor/header_epoch%d.html", epoch);
    char *panel_tpl = load_template("dashboard/entries/editor/header-lang-tab_epoch%d.html", epoch);
    if (!tpl || !panel_tpl) {
        free(tpl);
        free(panel_tpl);
        return NULL;
    }

    // A news entry's edition line (header.edition), which only the home
    // page's featured news shows - no other type has a field for it.
    bool is_news = entry->type && strcmp(entry->type, "news") == 0;
    char *edition_tpl = is_news ? load_template("dashboard/entries/editor/header-edition_epoch%d.html", epoch)
                                : NULL;

    char *panels = strdup("");
    for (size_t i = 0; panels && i < lang_count; i++) {
        char *edition = NULL;
        if (edition_tpl && entry->header_edition_values) {
            char encoded[1024];
            html_encode(encoded, entry->header_edition_values[i], sizeof(encoded));
            edition = render_template(edition_tpl, encoded);
        }
        char *title   = html_safe_field(entry->header_title_values[i]);
        char *summary = html_safe_field(entry->header_summary_values[i]);
        char *panel = title && summary
            ? render_template(panel_tpl, langs[i].code, title, summary, edition ? edition : "") : NULL;
        free(title);
        free(summary);
        panels = panel ? str_append(panels, panel) : NULL;
        free(panel);
        free(edition);
    }
    free(edition_tpl);

    char *author_html = render_author_field(entry, users, user_count, epoch);
    const char *hide_author = entry->header_hide_author ? "checked" : "";
    // A section's entries only (blog, news): pages never take comments.
    const char *closed = !entry_section_for_type(entry->type) ? ""
        : entry->comments_closed
            ? "<label class=\"boat-rudder-entry-editor__meta-check\"><input name=\"comments_closed\" type=\"checkbox\" checked onchange=\"setContentChanged()\"> Close comments</label>"
            : "<label class=\"boat-rudder-entry-editor__meta-check\"><input name=\"comments_closed\" type=\"checkbox\" onchange=\"setContentChanged()\"> Close comments</label>";
    char *image_url = html_safe_field(entry->header_image_url);
    char *result = panels && author_html && image_url
        ? render_template(tpl, image_url, entry->header_date, author_html,
                           hide_author, closed, panels)
        : NULL;
    free(image_url);

    free(author_html);
    free(panels);
    free(tpl);
    free(panel_tpl);
    return result;
}

// Renders one lang-tab-button_epoch%d.html per language - the global tab row
// that drives setLang() for both the header sidebar and every content block.
static char *render_lang_tab_buttons(const CmsLanguageItem *langs, size_t lang_count, int epoch) {
    char *tab_tpl = load_template("dashboard/entries/editor/lang-tab-button_epoch%d.html", epoch);
    if (!tab_tpl) return NULL;

    char *result = strdup("");
    for (size_t i = 0; result && i < lang_count; i++) {
        char *tab = render_template(tab_tpl, langs[i].code, langs[i].code, langs[i].name);
        result = tab ? str_append(result, tab) : NULL;
        free(tab);
    }

    free(tab_tpl);
    return result;
}

// Builds a JSON array literal of language codes, e.g. ["en","es"], for the
// editor's data-langs attribute / EDITOR_LANGS JS constant.
static char *build_editor_langs_json(const CmsLanguageItem *langs, size_t lang_count) {
    char *result = strdup("[");
    for (size_t i = 0; result && i < lang_count; i++) {
        char *item = render_template(i == 0 ? "\"%s\"" : ",\"%s\"", langs[i].code);
        result = item ? str_append(result, item) : NULL;
        free(item);
    }

    if (result) {
        char *closed = str_append(result, "]");
        result = closed;
    }

    return result;
}

// The #entryEditor attributes the translation script reads: data-translate-
// provider, and for a local translator its URL and key ("" with no provider).
static char *build_translate_attrs(const CmsTranslateSettings *t) {
    if (!t || !t->provider[0]) return strdup("");
    if (strcmp(t->provider, "local") != 0)
        return render_template(" data-translate-provider=\"%s\"", "azure");
    char url[sizeof(t->local_url) * 6], key[sizeof(t->local_key) * 6];
    html_encode(url, t->local_url, sizeof(url));
    html_encode(key, t->local_key, sizeof(key));
    return render_template(" data-translate-provider=\"local\" data-translate-url=\"%s\" data-translate-key=\"%s\"",
                           url, key);
}

// The editor's theme switch: data-themes (every theme, comma-separated) and
// data-theme (the one in use). "" with a single theme - nothing to switch to.
static char *build_theme_attrs(void) {
    char **keys = NULL;
    size_t count = 0;
    list_theme_keys(&keys, &count);
    char *list = strdup("");
    for (size_t i = 0; list && count > 1 && i < count; i++) {
        if (i > 0) list = str_append(list, ",");
        if (list) list = str_append(list, keys[i]);
    }
    free_theme_keys(keys, count);
    if (!list || !list[0]) return list;

    char list_enc[1024], active_enc[256];
    html_encode(list_enc, list, sizeof(list_enc));
    html_encode(active_enc, request_theme(), sizeof(active_enc));
    free(list);
    return render_template(" data-themes=\"%s\" data-theme=\"%s\"", list_enc, active_enc);
}

char *entry_editor_page(int epoch, const CmsEntryEdit *entry,
                         const CmsCategoryItem *categories, size_t category_count,
                         const CmsLanguageItem *langs, size_t lang_count,
                         const CmsTranslateSettings *translate,
                         const CmsUserAdminItem *users, size_t user_count) {
    char *container_tpl = load_template("dashboard/entries/editor/container_epoch%d.html", epoch);
    if (!container_tpl) return NULL;

    char *langs_json   = build_editor_langs_json(langs, lang_count);
    char *translate_attrs = build_translate_attrs(translate);
    char *theme_attrs  = build_theme_attrs();
    if (translate_attrs && theme_attrs) translate_attrs = str_append(translate_attrs, theme_attrs);
    // The Generic HTML block is an Administrador's (who also gets `users`).
    if (translate_attrs && !users) translate_attrs = str_append(translate_attrs, " data-no-raw-html");
    char *lang_tabs    = render_lang_tab_buttons(langs, lang_count, epoch);
    char *meta_html    = render_meta_sidebar(entry, categories, category_count, epoch);
    char *header_html  = render_header_sidebar(entry, langs, lang_count, users, user_count, epoch);
    char *blocks_html  = entry_editor_render_blocks(entry, langs, lang_count, epoch);

    char *result = NULL;
    if (langs_json && translate_attrs && lang_tabs && meta_html && header_html && blocks_html) {
        result = render_template(container_tpl, entry->id, langs_json, translate_attrs, lang_tabs,
                                  meta_html, header_html, blocks_html);
    }

    free(langs_json);
    free(translate_attrs);
    free(theme_attrs);
    free(lang_tabs);
    free(meta_html);
    free(header_html);
    free(blocks_html);
    free(container_tpl);
    return result;
}
