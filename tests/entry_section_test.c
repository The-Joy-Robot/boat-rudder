// The site's sections (src/utils/entry_section.c): each type's section, the
// section a URL is in - not a path that only starts like one - and an
// entry's public URL.
//
// Run with: ctest --test-dir build/debug (or the binary directly).

#include "../src/utils/entry_section.h"
#include <stdio.h>
#include <string.h>

static int failures = 0;
static int checks = 0;

static void expect_str(const char *what, const char *got, const char *expected) {
    checks++;
    if ((got == NULL) != (expected == NULL) || (got && strcmp(got, expected) != 0)) {
        printf("FAIL %s: expected \"%s\", got \"%s\"\n", what, expected ? expected : "(null)", got ? got : "(null)");
        failures++;
    }
}

static const char *path_of(const EntrySection *s) { return s ? s->path : NULL; }

int main(void) {
    expect_str("blog", path_of(entry_section_for_type("blog")), "/blog");
    expect_str("news", path_of(entry_section_for_type("news")), "/news");
    expect_str("news name", entry_section_for_type("news")->name, "News");
    expect_str("news home heading", entry_section_for_type("news")->latest, "Latest News");
    expect_str("page is no section", path_of(entry_section_for_type("page")), NULL);
    expect_str("NULL type", path_of(entry_section_for_type(NULL)), NULL);

    const char *rest = NULL;
    expect_str("/news", path_of(entry_section_for_url("/news", &rest)), "/news");
    expect_str("/news rest", rest, "");
    expect_str("/news/x", path_of(entry_section_for_url("/news/x", &rest)), "/news");
    expect_str("/news/x rest", rest, "/x");
    expect_str("/blog/category/a", path_of(entry_section_for_url("/blog/category/a", &rest)), "/blog");
    expect_str("/blog/category/a rest", rest, "/category/a");
    expect_str("/newsletter is not /news", path_of(entry_section_for_url("/newsletter", NULL)), NULL);
    expect_str("/blogs is not /blog", path_of(entry_section_for_url("/blogs", NULL)), NULL);
    expect_str("/page/x", path_of(entry_section_for_url("/page/x", NULL)), NULL);

    char url[64];
    entry_url(url, sizeof(url), "news", "mars");
    expect_str("news url", url, "/news/mars");
    entry_url(url, sizeof(url), "blog", "mars");
    expect_str("blog url", url, "/blog/mars");
    entry_url(url, sizeof(url), "page", "about");
    expect_str("page url", url, "/page/about");

    printf("%d/%d checks passed\n", checks - failures, checks);
    return failures ? 1 : 0;
}
