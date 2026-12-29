#include "orchestrator.h"
#include "page_layout.h"
#include "../db/cms_entries.h"
#include "../db/cms_site_settings.h"
#include "../db/cms_themes.h"
#include "../utils/detect_epoch.h"
#include "../modules/blog_list/blog_list.h"
#include "../modules/home_content/home_content.h"
#include "../modules/home_news/home_news.h"
#include "../modules/menu/menu.h"
#include "../modules/mainbanner/mainbanner.h"
#include "../utils/generate_url_theme.h"
#include "../utils/read_file.h"
#include "../utils/request_theme.h"
#include "../utils/template_utils.h"
#include <stdlib.h>
#include <string.h>

// Home's page/page-home_epoch<N>.html, alongside the other three under page/:
// it is the one with four regions (menu, main banner, content, blog list),
// which is why it cannot be the same file as the rest. Takes ownership of
// every region; NULL in any of them fails the page.
static char *build_home_layout(int epoch, const char *page_title, char *html_menu,
                               char *html_content, char *html_home_blog) {
    char *path = generate_url_theme("page/page-home_epoch%d.html", epoch);
    char *raw  = path ? read_file_to_string(path) : NULL;
    free(path);

    char *html_mainbanner = mainbanner(epoch);

    char *result = NULL;
    if (raw && page_title && html_menu && html_mainbanner && html_content && html_home_blog) {
        char *fragment = render_template(raw, html_menu, html_mainbanner,
                                          html_content, html_home_blog);
        result = page_layout_wrap(fragment, page_title, epoch);
    }

    free(raw);
    free(html_menu);
    free(html_mainbanner);
    free(html_content);
    free(html_home_blog);

    return result;
}

// The digest layout's page/page-home-digest_epoch<N>.html: menu, main
// banner, featured news, home content, then the blog and news columns.
// Takes ownership of every region; NULL in any of them fails the page.
static char *build_home_digest_layout(int epoch, const char *page_title, char *html_menu,
                                      char *html_featured, char *html_content,
                                      char *html_columns) {
    char *path = generate_url_theme("page/page-home-digest_epoch%d.html", epoch);
    char *raw  = path ? read_file_to_string(path) : NULL;
    free(path);

    char *html_mainbanner = mainbanner(epoch);

    char *result = NULL;
    if (raw && page_title && html_menu && html_mainbanner && html_featured && html_content &&
        html_columns) {
        char *fragment = render_template(raw, html_menu, html_mainbanner, html_featured,
                                          html_content, html_columns);
        result = page_layout_wrap(fragment, page_title, epoch);
    }

    free(raw);
    free(html_menu);
    free(html_mainbanner);
    free(html_featured);
    free(html_content);
    free(html_columns);

    return result;
}

// The home page in the digest layout (site_settings.home_layout, see
// home_news.h): the newest news entry featured, the "/" entry under it, then
// the blog beside the news before the featured one. NULL when there is no
// published news to feature - or on failure - and the caller falls back to
// the classic layout, so a site never gets an empty digest.
static char *build_home_digest(int epoch, const char *lang, const char *title) {
    const EntrySection *news_section = entry_section_for_type("news");
    const EntrySection *blog_section = entry_section_for_type("blog");
    if (!news_section || !blog_section) return NULL;

    // One query: the featured entry and the ones listed beside the blog.
    CmsBlogListItem *news = NULL;
    size_t news_count = 0;
    cms_get_blog_entries(lang, news_section->type, 0, 1 + HOME_DIGEST_NEWS_SIDE_LIMIT,
                         &news, &news_count);
    cms_blog_list_escape(news, news_count, epoch);
    if (news_count == 0) {
        cms_blog_list_free(news, news_count);
        return NULL;
    }

    char *featured = home_news_featured(epoch, news_section, &news[0]);
    char *blog = cms_get_hide_home_section(blog_section->type)
        ? strdup("")
        : home_blog_limited(epoch, lang, blog_section, HOME_DIGEST_BLOG_LIMIT, news_count > 1);

    // With nothing before the featured entry there is no news column: the
    // blog keeps the full width, as in the classic layout.
    char *columns;
    if (news_count > 1) {
        char *side = home_news_previous(epoch, news_section, &news[1], news_count - 1);
        columns = home_news_columns(epoch, blog, side);
    } else {
        columns = blog;
    }
    cms_blog_list_free(news, news_count);

    return build_home_digest_layout(epoch, title, menu("/", epoch), featured,
                                    home_content_page(epoch, lang), columns);
}

char *buildHomeWebSite(int epoch, const char *lang) {
    // The site's own name (site_settings.site_name), not the hardcoded
    // "Boat Rudder" - that's the software, not any particular site built
    // with it (see the project README). cms_get_site_name() already
    // falls back to "Boat Rudder" itself when unset, so this still
    // reads that on a fresh install.
    char *site_name = cms_get_site_name();
    char *title = render_template("%s - Home", site_name ? site_name : "Boat Rudder");
    free(site_name);

    // The digest layout replaces both lists, and needs the news shown.
    if (title && cms_get_home_layout_digest() && !cms_get_hide_home_section("news")) {
        char *digest = build_home_digest(epoch, lang, title);
        if (digest) {
            free(title);
            return digest;
        }
    }

    // One list per section - "Latest Blog Posts", then "Latest News" - each
    // hidden from /dashboard/settings (no entries query then either). The
    // blog shows its "No entries found" on a new site; a later section
    // with nothing published simply isn't there.
    char *html_home_blog = strdup("");
    for (size_t i = 0; html_home_blog && i < ENTRY_SECTION_COUNT; i++) {
        const EntrySection *section = &ENTRY_SECTIONS[i];
        if (cms_get_hide_home_section(section->type)) continue;
        if (i > 0 && cms_count_blog_entries(section->type, NULL) == 0) continue;
        char *list = home_blog(epoch, lang, section);
        html_home_blog = list ? str_append(html_home_blog, list) : html_home_blog;
        free(list);
    }

    char *result = build_home_layout(epoch, title, menu("/", epoch),  // home is always "/"
                                     home_content(epoch, lang), html_home_blog);
    free(title);
    return result;
}

char *buildUnderConstructionWebSite(int epoch, const char *page_title, char *html_content) {
    return build_home_layout(epoch, page_title, menu_without_items(epoch), html_content, strdup(""));
}

char *buildPageWebSiteAtUrl(int epoch, const char *page_title, char *html_content,
                             const char *current_url) {
    char *path = generate_url_theme("page/page_epoch%d.html", epoch);
    char *raw  = path ? read_file_to_string(path) : NULL;
    free(path);

    char *html_menu = menu(current_url ? current_url : "/", epoch);

    char *result = NULL;
    if (raw && html_menu && html_content) {
        char *fragment;
        // Epoch 2 only: page_epoch2.html's page-entry container table
        // carries its own bgcolor attribute with no CSS to lean
        // on - epoch 3's equivalent is transparent to the body background
        // instead (see styles_epoch3.css) - so it takes an extra %s here.
        if (epoch == EPOCH_MIDDLE) {
            CmsThemeColors colors;
            cms_get_theme_colors(request_theme(), &colors);
            fragment = render_template(raw, html_menu, colors.body_background, html_content);
        } else {
            fragment = render_template(raw, html_menu, html_content);
        }
        result = page_layout_wrap(fragment, page_title, epoch);
    }

    free(raw);
    free(html_menu);
    free(html_content);

    return result;
}

char *buildPageWebSite(int epoch, const char *page_title, char *html_content) {
    return buildPageWebSiteAtUrl(epoch, page_title, html_content, "/");
}

// `has_container_bg`: whether `tpl_fmt` is the page-entry variant, whose
// page-entry container table carries its own bgcolor attribute
// (see buildPageWebSiteAtUrl()'s comment above) - the page-blog variant's
// wrapper has no such attribute, so buildBlogListWebSiteAtUrl() always
// passes 0. Only actually matters at epoch 2 (checked below): epoch 3's
// page-entry_epoch3.html is CSS-only, and every epoch < 2 falls back to
// the plain page_epoch%d.html, neither of which has the extra %s.
static char *build_blog_page_internal(const char *tpl_fmt, int epoch,
                                       const char *page_title, char *html_content,
                                       const char *current_url, char *category_menu_html,
                                       int has_container_bg) {
    char *path = generate_url_theme(tpl_fmt, epoch);
    char *raw  = path ? read_file_to_string(path) : NULL;
    free(path);

    char *html_menu = menu(current_url ? current_url : "/", epoch);

    char *combined_nav;
    if (category_menu_html) {
        // WML has no block-level separation of its own between two chunks
        // of markup concatenated back to back (no div/section, and margins
        // are a CSS concept it predates) - without a blank-line spacer the
        // language selector and the category list ran straight into each
        // other with no visible gap at all in a real WAP emulator.
        if (epoch == EPOCH_WML) {
            char *spaced = str_append(html_menu, "<p><br/></p>");
            html_menu = spaced ? spaced : html_menu;
        }
        combined_nav = str_append(html_menu, category_menu_html);
        free(category_menu_html);
        if (!combined_nav) combined_nav = strdup("");
    } else {
        combined_nav = html_menu;
    }

    char *result = NULL;
    if (raw && combined_nav && html_content) {
        char *fragment;
        if (epoch == EPOCH_MIDDLE && has_container_bg) {
            CmsThemeColors colors;
            cms_get_theme_colors(request_theme(), &colors);
            fragment = render_template(raw, combined_nav, colors.body_background, html_content);
        } else {
            fragment = render_template(raw, combined_nav, html_content);
        }
        result = page_layout_wrap(fragment, page_title, epoch);
    }

    free(raw);
    free(combined_nav);
    free(html_content);

    return result;
}

char *buildBlogListWebSiteAtUrl(int epoch, const char *page_title, char *html_content,
                                 const char *current_url, char *category_menu_html) {
    // Epochs 2-3 have a full-width listing wrapper; older ones fall back to the
    // generic page shell, which is all their layout supports.
    const char *tpl = (epoch >= EPOCH_MIDDLE) ? "page/page-blog_epoch%d.html"
                                              : "page/page_epoch%d.html";
    return build_blog_page_internal(tpl, epoch, page_title, html_content, current_url,
                                     category_menu_html, 0);
}

char *buildEntryWebSiteAtUrl(int epoch, const char *page_title, char *html_content,
                              const char *current_url, char *category_menu_html) {
    const char *tpl = (epoch >= 2) ? "page/page-entry_epoch%d.html" : "page/page_epoch%d.html";
    return build_blog_page_internal(tpl, epoch, page_title, html_content, current_url,
                                     category_menu_html, epoch >= 2);
}
