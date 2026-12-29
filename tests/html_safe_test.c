// src/utils/html_safe.c: what a writer types can't run a script in a page.

#include "../src/utils/detect_epoch.h"
#include "../src/utils/html_safe.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int failures = 0;
static int checks = 0;

static void check(const char *what, const char *input, char *got, const char *want) {
    checks++;
    if (!got || strcmp(got, want) != 0) {
        printf("FAIL %s \"%s\":\n  got    \"%s\"\n  wanted \"%s\"\n", what, input ? input : "(null)",
               got ? got : "(null)", want);
        failures++;
    }
    free(got);
}

static void text(const char *in, const char *want) { check("text", in, html_safe_text(in, EPOCH_MODERN), want); }
static void url(const char *in, const char *want)  { check("url", in, html_safe_url(in, EPOCH_MODERN), want); }
static void rich(const char *in, const char *want) { check("rich", in, html_safe_rich(in), want); }
static void same(const char *in)                   { rich(in, in); }

int main(void) {
    text(NULL, "");
    text("a <b> & \"c\"", "a &lt;b&gt; &amp; &quot;c&quot;");
    text("AT&amp;T &#124; &;x &# &#60;", "AT&amp;T &#124; &amp;;x &amp;# &#60;");
    text("$5", "$5");
    check("wml", "$5 <", html_safe_text("$5 <", EPOCH_WML), "$$5 &lt;");

    check("field", "&lt;\"</textarea>", html_safe_field("&lt;\"</textarea>"),
          "&amp;lt;&quot;&lt;/textarea&gt;");

    url("https://e.org/?a=1&b=2", "https://e.org/?a=1&amp;b=2");
    url("/page/docs?x=1&amp;y=2#z", "/page/docs?x=1&amp;y=2#z");
    url("//e.org/a", "//e.org/a");
    url("mailto:a@b.c", "mailto:a@b.c");
    url("  HTTP://e.org", "HTTP://e.org");
    url("page.html", "page.html");
    url("/a:b", "/a:b");
    url("?t=10:30", "?t=10:30");
    url("javascript:alert(1)", "#");
    url(" \x01JaVaScRiPt:alert(1)", "#");
    url("java\tscript:alert(1)", "#");
    url("java\nscript:alert(1)", "#");
    url("javascript&colon;alert(1)", "#");
    url("&#106;avascript:alert(1)", "#");
    url("&#x6A&#x61vascript:alert(1)", "#");
    url("data:text/html,<script>alert(1)</script>", "#");
    url("vbscript:x", "#");
    url("/x\" onclick=\"alert(1)", "/x&quot; onclick=&quot;alert(1)");

    // What the editor and the importers write stays as it is.
    same("plain & simple &amp; caf\xc3\xa9");
    same("<p>A <strong>b</strong>, <em>i</em>, <code>x &lt;b&gt;</code>, <s>s</s><br>end</p>");
    same("<a href=\"https://e.org/a?b=1&amp;c=2\" class=\"x\" target=\"_blank\" rel=\"noopener noreferrer\">l</a>");
    same("<ol start=\"3\"><li>a<ul><li><p>b</p></li></ul></li></ol>");
    same("<div style=\"text-align: center;\">c</div>");
    same("<font color=\"#ff0000\" size=\"2\">c</font>");
    same("<img src=\"/a.png\" alt=\"A\" width=\"10\">");
    same("<p>one<p>two");
    rich("<BR/><Br />", "<br><br>");
    rich("<a href=/x>l</a>", "<a href=\"/x\">l</a>");
    rich("<a href='/x?a=1&b=\"'>l</a>", "<a href=\"/x?a=1&amp;b=&quot;\">l</a>");
    rich("<p data-id=\"1\" id=\"x\">t</p>", "<p>t</p>");
    rich("a < b <3 c", "a &lt; b &lt;3 c");
    rich("a<!-- x --><!doctype html><?php x ?>b", "ab");

    // Tags that are not formatting.
    rich("a<script>alert(1)</script>b", "ab");
    rich("a<SCRIPT\n>alert(1)</script >b", "ab");
    rich("a<script/x>alert(1)</script>b", "ab");
    rich("a<script>alert(1)", "a");
    rich("<scr<script>ipt>alert(1)</script>", "ipt>alert(1)");
    rich("<iframe src=\"javascript:alert(1)\"></iframe>x", "x");
    rich("<svg><a xlink:href=\"javascript:alert(1)\">x</a></svg>y", "y");
    rich("<svg onload=alert(1)>", "");
    rich("<math><mi>x</mi></math>y", "y");
    rich("<style>*{}</style>x", "x");
    rich("<textarea><img src=x onerror=alert(1)></textarea>x", "x");
    rich("<meta http-equiv=refresh content=0><base href=//e><link rel=x><embed src=x>x", "x");
    rich("<form action=/x><input value=1><button>go</button></form>", "go");
    rich("<custom-tag onclick=alert(1)>x</custom-tag>", "x");
    rich("<details open ontoggle=alert(1)>x</details>", "x");

    // Attributes.
    rich("<img src=x onerror=alert(1)>", "<img src=\"x\">");
    rich("<img/src=x/onerror=alert(1)>", "<img src=\"x/onerror=alert(1)\">");
    rich("<img src=\"x\"onerror=\"alert(1)\">", "<img src=\"x\">");
    rich("<img src=x\nonerror\n=\nalert(1)>", "<img src=\"x\">");
    rich("<img alt=\"a>b\" onerror=alert(1) src=x>", "<img alt=\"a&gt;b\" src=\"x\">");
    rich("<b ONCLICK=\"alert(1)\" =x title='a\"b'>x</b>", "<b title=\"a&quot;b\">x</b>");
    rich("<a href=\"javascript:alert(1)\">x</a>", "<a>x</a>");
    rich("<a href=\"java\nscript:alert(1)\">x</a>", "<a>x</a>");
    rich("<a href=\" &#x6a;avascript:alert(1)\">x</a>", "<a>x</a>");
    rich("<a href=x href=javascript:alert(1)>x</a>", "<a href=\"x\">x</a>");
    rich("<p style=\"position:fixed;top:0\">x</p>", "<p>x</p>");
    rich("<p style=\"background:url(//e)\">x</p>", "<p>x</p>");
    rich("<p style=\"p\\6fsition:fixed\">x</p>", "<p>x</p>");

    // The page around the text.
    rich("a</div></div>b", "ab");
    rich("<b>a", "<b>a</b>");
    rich("<b><i>a</b>c</i>", "<b><i>a</i></b>c");
    rich("<div><p>a</div>b", "<div><p>a</div>b");
    rich("a<b title=\"x", "a");
    rich("a<b", "a");
    rich("a<!-- x", "a");
    rich("a</", "a");

    char deep[4096] = "";
    for (int i = 0; i < 200; i++) strcat(deep, "<b>");
    char *out = html_safe_rich(deep);
    checks++;
    if (!out || strlen(out) != 64 * 7) {
        printf("FAIL depth\n");
        failures++;
    }
    free(out);

    printf("%d/%d checks passed\n", checks - failures, checks);
    return failures ? 1 : 0;
}
