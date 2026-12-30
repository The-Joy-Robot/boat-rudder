#include "extensions_admin.h"
#include "../../extensions/extensions.h"
#include "../../utils/detect_epoch.h"
#include "../../utils/generate_url_theme.h"
#include "../../utils/http_utils.h"
#include "../../utils/json_utils.h"
#include "../../utils/read_file.h"
#include "../../utils/template_utils.h"
#include <stdlib.h>
#include <string.h>

static char *load_template(const char *subpath_fmt, int epoch) {
    char *path = generate_url_theme(subpath_fmt, epoch);
    char *tpl  = path ? read_file_to_string(path) : NULL;
    free(path);
    return tpl;
}

// html_encode() needs a caller-sized buffer; worst case every byte of `src`
// expands to "&quot;" (6 bytes), so 6x + 1 is always enough.
static char *html_encode_alloc(const char *src) {
    size_t cap = strlen(src) * 6 + 1;
    char *out = malloc(cap);
    if (!out) return NULL;
    html_encode(out, src, cap);
    return out;
}

// The badge, with the version of the process while there is one, and under it
// the reason when the extension can't run.
static char *status_html(int epoch, const ExtensionInfo *in) {
    const char *label = "", *badge = "";
    switch (in->state) {
    case EXTENSION_RUNNING:  label = "Running"; badge = " boat-rudder-badge--accent"; break;
    case EXTENSION_STARTING: label = "Starting";     break;
    case EXTENSION_STOPPING: label = "Stopping";     break;
    case EXTENSION_DISABLED: label = "Disabled";     break;
    case EXTENSION_FAILED:   label = "Failed";       break;
    case EXTENSION_INVALID:  label = "Can't be used"; break;
    }

    char *tpl         = load_template("dashboard/extensions/status_epoch%d.html", epoch);
    char *problem_tpl = load_template("dashboard/extensions/status-problem_epoch%d.html", epoch);
    char *version     = html_encode_alloc(in->running_version);
    char *problem     = html_encode_alloc(in->problem);
    char *problem_html = NULL, *html = NULL;
    if (problem && problem_tpl)
        problem_html = problem[0] ? render_template(problem_tpl, problem) : strdup("");
    if (tpl && version && problem_html)
        html = render_template(tpl, badge, label, version[0] ? " " : "", version, problem_html);
    free(tpl);
    free(problem_tpl);
    free(version);
    free(problem);
    free(problem_html);
    return html;
}

// One button of a row, from its template: name, then `arg` (escaped).
static char *action_html(int epoch, const char *subpath_fmt, const char *name, const char *arg) {
    char *tpl     = load_template(subpath_fmt, epoch);
    char *encoded = html_encode_alloc(arg);
    char *html    = tpl && encoded ? render_template(tpl, name, encoded) : NULL;
    free(tpl);
    free(encoded);
    return html;
}

static char *actions_html(int epoch, const ExtensionInfo *in) {
    char *html = strdup("");
    int outdated = in->running_version[0] && strcmp(in->running_version, in->version) != 0;
    int can_restart = in->enabled && in->state != EXTENSION_STOPPING;
    const struct { int show; const char *tpl; const char *arg; } buttons[] = {
        { in->state == EXTENSION_RUNNING && in->nav_label[0],
          "dashboard/extensions/open_epoch%d.html", in->nav_path },
        { can_restart && outdated,
          "dashboard/extensions/update_epoch%d.html", in->version },
        { can_restart && !outdated,
          "dashboard/extensions/restart_epoch%d.html", "" },
        { in->enabled,  "dashboard/extensions/disable_epoch%d.html", "" },
        { !in->enabled, "dashboard/extensions/enable_epoch%d.html", "" },
    };
    if (in->state == EXTENSION_INVALID) return html;

    for (size_t i = 0; html && i < sizeof(buttons) / sizeof(buttons[0]); i++) {
        if (!buttons[i].show) continue;
        char *button = action_html(epoch, buttons[i].tpl, in->name, buttons[i].arg);
        html = button ? str_append(html, button) : (free(html), NULL);
        free(button);
    }
    return html;
}

// The table's rows. *changing (may be NULL): whether any extension is on its
// way to another state.
static char *rows_html(int epoch, int *changing) {
    ExtensionInfo *list = NULL;
    size_t count = extensions_list(&list);
    if (changing) *changing = 0;
    if (count == 0) return load_template("dashboard/extensions/list-empty_epoch%d.html", epoch);

    char *row_tpl = load_template("dashboard/extensions/list-row_epoch%d.html", epoch);
    char *rows = row_tpl ? strdup("") : NULL;
    for (size_t i = 0; rows && i < count; i++) {
        const ExtensionInfo *in = &list[i];
        if (changing && (in->state == EXTENSION_STARTING || in->state == EXTENSION_STOPPING))
            *changing = 1;
        char *title  = html_encode_alloc(in->title[0] ? in->title : in->name);
        char *desc   = html_encode_alloc(in->description);
        char *ver    = html_encode_alloc(in->version[0] ? in->version : "-");
        char *status = status_html(epoch, in);
        char *acts   = actions_html(epoch, in);
        char *row    = (title && desc && ver && status && acts)
            ? render_template(row_tpl, title, in->name, desc, ver, status, acts) : NULL;
        rows = row ? str_append(rows, row) : (free(rows), NULL);
        free(title); free(desc); free(ver); free(status); free(acts); free(row);
    }
    free(row_tpl);
    free(list);
    return rows;
}

char *extensions_admin_status_json(int epoch) {
    int changing = 0;
    char *rows    = rows_html(epoch, &changing);
    char *escaped = rows ? json_escape_alloc(rows) : NULL;
    char *json    = escaped ? render_template("{\"changing\":%s,\"rows\":\"%s\"}",
                                              changing ? "true" : "false", escaped) : NULL;
    free(rows);
    free(escaped);
    return json;
}

char *extensions_admin_page(int epoch, const char *error_message) {
    char *list_tpl = load_template("dashboard/extensions/list_epoch%d.html", epoch);
    char *rows = rows_html(epoch, NULL);
    char *error_html = NULL, *result = NULL;

    if (error_message && error_message[0]) {
        char *error_tpl = load_template("dashboard/extensions/list-error_epoch%d.html", epoch);
        char *encoded = html_encode_alloc(error_message);
        if (error_tpl && encoded) error_html = render_template(error_tpl, encoded);
        free(error_tpl);
        free(encoded);
    }

    if (list_tpl && rows)
        result = render_template(list_tpl, error_html ? error_html : "", rows);

    free(list_tpl);
    free(rows);
    free(error_html);
    return result;
}

char *extensions_admin_nav(int epoch) {
    if (epoch != EPOCH_MODERN) return strdup("");

    ExtensionInfo *list = NULL;
    size_t count = extensions_list(&list);
    char *group_tpl = load_template("dashboard/extensions/nav-group_epoch%d.html", epoch);
    char *item_tpl  = load_template("dashboard/extensions/nav-item_epoch%d.html", epoch);
    char *items = strdup("");
    char *result = NULL;

    for (size_t i = 0; items && item_tpl && i < count; i++) {
        const ExtensionInfo *in = &list[i];
        if (!in->enabled || !in->nav_label[0] || in->state == EXTENSION_INVALID) continue;
        char *label = html_encode_alloc(in->nav_label);
        char *item = label ? render_template(item_tpl, in->name, in->nav_path, label) : NULL;
        items = item ? str_append(items, item) : (free(items), NULL);
        free(label);
        free(item);
    }

    if (items && group_tpl)
        result = items[0] ? render_template(group_tpl, items) : strdup("");
    else if (items && !group_tpl)
        result = strdup("");

    free(items);
    free(group_tpl);
    free(item_tpl);
    free(list);
    return result;
}
