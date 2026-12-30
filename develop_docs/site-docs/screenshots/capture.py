#!/usr/bin/env python3
"""Capture the documentation screenshots and upload them to the media library.

    BR_USER=... BR_PASS=... python capture.py [--upload | --upload-only] [--only NAME[,NAME...]] [--replace]

Every capture is a function below, named after the image it writes. Captures
land in ./out/<name>.png. With --upload, each one is uploaded to the media
directory named by DOCS_MEDIA_DIR (default "documentation") and its public path
is recorded in uploaded.json, which the page loader (../load.js) reads. An image
already in uploaded.json is not uploaded again unless --replace is given.

The site must use the theme the docs are shot in (dark); the script sets it
through /theme/set before shooting.
"""
import argparse
import math
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from brshot import Shooter, BASE, OUT, load_uploaded, save_uploaded  # noqa: E402

MEDIA_DIR = os.environ.get("DOCS_MEDIA_DIR", "documentation")
DB_URI = os.environ.get("BR_MONGO", "mongodb://localhost:27017/boat_rudder")

# An entry whose editor is shown in the screenshots: a published news item
# with a picture, a heading, paragraphs and a list. Read-only use: nothing is
# typed and nothing is saved.
SAMPLE_ENTRY_LINK = os.environ.get("DOCS_SAMPLE_ENTRY", "boat-rudder-launch-retro-compatible-cms")


def mongo(js):
    return subprocess.run(["mongosh", "--quiet", DB_URI, "--eval", js],
                          capture_output=True, text=True, check=True).stdout.strip()


def entry_id(link):
    return mongo(f'print(db.entries.findOne({{link:"{link}"}},{{_id:1}})._id.toHexString())')


def tag_by_text(s, selector, text, name):
    """Give the first `selector` whose text contains `text` a data-docmark."""
    s.page.evaluate("""([sel, text, name]) => {
        const el = [...document.querySelectorAll(sel)].find(e => e.innerText.trim().includes(text));
        if (el) el.setAttribute('data-docmark', name);
    }""", [selector, text, name])
    return f'[data-docmark="{name}"]'


def tag_parent(s, selector, name):
    """Give the parent of the first `selector` a data-docmark (a switch with its label)."""
    s.page.evaluate("""([sel, name]) => {
        const el = document.querySelector(sel);
        if (el && el.parentElement) el.parentElement.setAttribute('data-docmark', name);
    }""", [selector, name])
    return f'[data-docmark="{name}"]'


# ---------------------------------------------------------------- user guide

def guide_entries_list(s):
    s.goto("/dashboard/entries")
    new = tag_by_text(s, "a,button", "New entry", "new")
    s.shot("guide-entries-list", [
        {"sel": new},
        {"sel": "tbody tr:first-child .boat-rudder-badge", "pos": "right"},
        {"sel": "tbody tr:first-child td:last-child", "pad": 2},
    ], clip={"x": 0, "y": 76, "width": 1440, "height": 520})


def editor(s):
    s.goto(f"/dashboard/entries/{entry_id(SAMPLE_ENTRY_LINK)}/edit", 1500)


def guide_editor_overview(s):
    editor(s)
    s.shot("guide-editor-overview", [
        {"sel": ".boat-rudder-entry-editor__topbar", "pad": -2, "pos": "inside", "dx": 280},
        {"sel": "#editorContext", "pad": -2, "pos": "inside", "dx": 280},
        {"sel": "#entryBlocks", "pad": 0, "pos": "inside"},
        {"sel": "#editorSettings", "pad": -4, "pos": "inside", "dx": 150}, 
    ])


def guide_editor_topbar(s):
    editor(s)
    back = tag_by_text(s, ".boat-rudder-entry-editor__topbar a", "Entries", "back")
    view = tag_by_text(s, ".boat-rudder-entry-editor__topbar button, .boat-rudder-entry-editor__topbar a", "View post", "view")
    s.shot("guide-editor-topbar", [
        {"sel": back, "pos": "below", "inset": -4, "dx": 36},
        {"sel": view, "pos": "below", "inset": -4},
        {"sel": "#editor-save-btn", "pos": "below", "inset": -4},
        {"sel": tag_parent(s, "#autosave-switch", "autosave"), "pos": "below", "inset": -4},
        {"sel": tag_parent(s, "#publish-switch", "publish"), "pos": "below", "inset": -4},
        {"sel": "#editorTheme", "pos": "below", "inset": -4},
        {"sel": tag_parent(s, ".boat-rudder-entry-editor__lang-btn", "langs"), "pos": "below", "inset": -4},
        {"sel": "#editorSettingsBtn", "pos": "below", "inset": -4},
    ], clip={"x": 0, "y": 0, "width": 1440, "height": 96})


def guide_editor_block_open(s):
    editor(s)
    s.page.locator('#entryBlocks .boat-rudder-entry-editor-block[data-type="image"]').first.click()
    s.page.wait_for_timeout(800)
    s.shot("guide-editor-block-open", [
        {"sel": ".boat-rudder-entry-editor-block--editing", "inset": -5},
        {"sel": ".boat-rudder-entry-editor-block--editing .boat-rudder-entry-editor-block__tools",
         "inset": [-3, 2], "pos": "inside", "dx": 700},
        {"sel": "#editorContextActions", "inset": -3, "pos": "below"},
    ], clip={"x": 0, "y": 0, "width": 1440, "height": 740})


def guide_editor_insert_menu(s):
    editor(s)
    s.page.locator(".boat-rudder-entry-editor-context__insert").first.click()
    s.page.wait_for_timeout(500)
    s.shot("guide-editor-insert-menu", [
        {"sel": "#addBlockMenu", "pad": 2},
    ], clip={"x": 0, "y": 0, "width": 900, "height": 600})


def guide_editor_paragraph(s):
    editor(s)
    s.page.locator('#entryBlocks .boat-rudder-entry-editor-block[data-type="paragraph"] .boat-rudder-entry-editor__richtext').first.click()
    s.page.wait_for_timeout(600)
    s.shot("guide-editor-paragraph", [
        {"sel": "#editorContextSwitch", "inset": -3, "pos": "below"},
        {"sel": ".boat-rudder-entry-editor-block--editing .boat-rudder-entry-editor-block__tools",
         "inset": [-3, 4], "pos": "inside", "dx": 700},
        {"sel": "#editorContextActions", "inset": -3, "pos": "below"},
    ], clip={"x": 0, "y": 0, "width": 1440, "height": 380})


def guide_editor_settings(s):
    editor(s)
    s.shot("guide-editor-settings", [
        {"sel": "#metaSidebar", "pad": 6, "pos": "inside", "dx": 250},
        {"sel": "#header-img-preview", "pad": 4, "pos": "inside", "dx": 250},
        {"sel": "#headerDate", "pad": 4, "pos": "inside", "dx": 215, "dy": -4},
        {"sel": "#headerLangPanels", "pad": 4, "pos": "inside", "dx": 250},
    ], clip_sel="#editorSettings")


# ----------------------------------------------------------- developer guide

def dev_updates_page(s):
    s.goto("/dashboard/settings/updates")
    s.shot("dev-updates-page", clip={"x": 0, "y": 76, "width": 1440, "height": 640})


def dev_site_running(s):
    s.goto("/", 1000)
    s.shot("dev-site-running")


# ------------------------------------------------- helpers for the pages below

SAMPLE_NEWS = "/news/" + SAMPLE_ENTRY_LINK
UA = {
    "ep2": "Mozilla/4.08 [en] (Win98; I)",
    "ep1": "NCSA_Mosaic/2.0 (Windows 3.1)",
    "ep0": "Lynx/2.8.9rel.1 libwww-FM/2.14",
}


class as_browser:
    """Temporarily shoot from another browser identity (a fresh, signed-out
    context with that User-Agent): `with as_browser(s, ua, 1024, 700): ...`"""
    def __init__(self, s, ua=None, width=1440, height=900):
        self.s, self.ua, self.size = s, ua, {"width": width, "height": height}

    def __enter__(self):
        opts = dict(ignore_https_errors=True, viewport=self.size)
        if self.ua:
            opts["user_agent"] = self.ua
        self.ctx = self.s.browser.new_context(**opts)
        self.saved = self.s.page
        self.s.page = self.ctx.new_page()
        return self.s

    def __exit__(self, *exc):
        self.s.page = self.saved
        self.ctx.close()


def section(s, heading, name):
    """Tag a settings section - its <h2> and everything after it up to the
    next <h2> - and return a clip around all of it."""
    box = s.page.evaluate("""([text, name]) => {
        const h = [...document.querySelectorAll('h2')].find(e => e.innerText.trim() === text);
        if (!h) return null;
        let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0, first = null;
        for (let el = h; el && (el === h || el.tagName !== 'H2'); el = el.nextElementSibling) {
            const r = el.getBoundingClientRect();
            if (!r.width) continue;
            if (el !== h && !first) first = el;
            x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top);
            x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
        }
        if (first) first.setAttribute('data-docmark', name);
        return {x: x0 - 16 + scrollX, y: y0 - 28 + scrollY, width: x1 - x0 + 32, height: y1 - y0 + 48};
    }""", [heading, name])
    if not box:
        raise RuntimeError("no settings section " + heading)
    return box


def content_clip(s, y=76, height=None):
    """The page's content column, under the navbar."""
    h = height or 900 - y
    return {"x": 230, "y": y, "width": 980, "height": h}


def text_browser_shot(s, name, path, width=80, rows=40):
    """Epoch 0 as Lynx really draws it: the page fetched with Lynx's
    User-Agent, dumped by lynx itself, drawn on a terminal-like screen."""
    import html as htmlmod
    import tempfile
    with as_browser(s, UA["ep0"]):
        r = s.page.request.get(BASE + path)
        body = r.body()
    with tempfile.NamedTemporaryFile("wb", suffix=".html", delete=False) as f:
        f.write(body)
        tmp = f.name
    try:
        dump = subprocess.run(["lynx", "-dump", "-nolist", f"-width={width}", "-assume_charset=utf-8",
                               "-display_charset=utf-8", tmp], capture_output=True, text=True).stdout
    finally:
        os.unlink(tmp)
    lines = dump.splitlines()[:rows]
    page = ("<html><body style='margin:0;background:#000'><pre style='margin:0;padding:14px 18px;"
            "font:15px/1.35 DejaVu Sans Mono,monospace;color:#c8c8c8;background:#000;display:inline-block'>"
            + htmlmod.escape("\n".join(lines)) + "</pre></body></html>")
    with as_browser(s, None, 820, 200):
        s.page.set_content(page)
        s.shot(name, clip_sel="pre")


# ------------------------------------------------- user guide: the rest

def guide_epoch_3(s):
    with as_browser(s, None, 1024, 700):
        s.goto(SAMPLE_NEWS, 800)
        s.shot("guide-epoch-3")


def guide_epoch_2(s):
    with as_browser(s, UA["ep2"], 1024, 700):
        s.goto(SAMPLE_NEWS, 800)
        s.shot("guide-epoch-2", clip={"x": 0, "y": 0, "width": 1024, "height": 700})


def guide_epoch_1(s):
    with as_browser(s, UA["ep1"], 1024, 700):
        s.goto(SAMPLE_NEWS, 800)
        s.shot("guide-epoch-1", clip={"x": 0, "y": 0, "width": 1024, "height": 700})


def guide_epoch_0(s):
    text_browser_shot(s, "guide-epoch-0", SAMPLE_NEWS, rows=34)


def guide_epoch_wap(s):
    s.goto("/dashboard/settings/themes/dark/customize", 1200)
    s.page.locator("button, a, label").filter(has_text="WAP").first.click()
    s.page.wait_for_timeout(2500)
    s.shot("guide-epoch-wap", clip_sel=".boat-rudder-customizer__wap-phone")


def guide_visitor_navbar(s):
    with as_browser(s):
        s.goto("/", 800)
        s.shot("guide-visitor-navbar", [
            {"sel": "#navbarMenu", "pos": "right", "inset": [0, 6]},
            {"sel": "#navbarSearch", "pos": "below", "inset": -4},
            {"sel": "#navbarTheme", "pos": "below", "inset": -4},
            {"sel": "#navbarLang", "pos": "below", "inset": -4},
        ], clip={"x": 0, "y": 0, "width": 1440, "height": 120})


def guide_visitor_home(s):
    with as_browser(s):
        s.goto("/", 800)
        s.shot("guide-visitor-home", clip={"x": 0, "y": 0, "width": 1440, "height": 1100})


def guide_visitor_content(s):
    with as_browser(s):
        s.goto("/content", 800)
        s.shot("guide-visitor-content", clip={"x": 190, "y": 76, "width": 1060, "height": 820})


def guide_visitor_search(s):
    with as_browser(s):
        s.goto("/search?q=browser", 800)
        s.shot("guide-visitor-search", clip={"x": 190, "y": 76, "width": 1060, "height": 700})


def guide_login(s):
    with as_browser(s):
        s.goto("/login", 600)
        s.shot("guide-login", clip={"x": 230, "y": 76, "width": 980, "height": 520})


def guide_dashboard_menu(s):
    s.goto("/dashboard", 600)
    s.page.locator("details summary").first.click()
    s.page.wait_for_timeout(300)
    s.shot("guide-dashboard-menu", [
        {"sel": "details summary", "pos": "left"},
    ], clip={"x": 560, "y": 76, "width": 660, "height": 335})


def guide_home_settings(s):
    s.goto("/dashboard/settings", 600)
    s.shot("guide-home-settings", clip=section(s, "Home page", "home"))


def guide_home_featured(s):
    with as_browser(s):
        s.goto("/", 800)
        s.page.evaluate("() => window.scrollTo(0, 0)")
        s.shot("guide-home-featured", clip={"x": 0, "y": 560, "width": 1440, "height": 900})


def guide_languages(s):
    s.goto("/dashboard/languages", 500)
    s.shot("guide-languages", clip=content_clip(s, 76, 520))


def guide_translation_settings(s):
    s.goto("/dashboard/settings", 600)
    s.shot("guide-translation-settings", clip=section(s, "Translation", "tr"))


def guide_media_library(s):
    s.goto("/dashboard/media", 600)
    s.page.locator("#media-directory-label_" + news_dir_id()).click()
    s.page.wait_for_timeout(1500)
    s.shot("guide-media-library", [
        {"sel": tag_parent(s, ".boat-rudder-media__dir-item", "dirs"), "pos": "inside", "dx": 150, "dy": 300, "inset": 3},
        {"sel": "#drop-zone", "pos": "inside", "dx": 380, "inset": 3},
        {"sel": tag_parent(s, "#btn-media-copy", "tools"), "inset": 3},
        {"sel": "#media-search", "inset": -3, "pos": "right", "dx": -48},
        {"sel": "#media-content-dynamically", "pos": "inside", "dx": 330, "dy": 60, "inset": 3},
    ], clip={"x": 230, "y": 76, "width": 980, "height": 760})


# The picture opened in the image editor's captures. Nothing is saved: the page
# is left with the changes undone.
SAMPLE_PICTURE = os.environ.get("DOCS_SAMPLE_PICTURE", "20261217_093647.jpg")


def pick_picture(s, first=False):
    """The media library with SAMPLE_PICTURE - or the first one of its folder,
    which needs no scrolling to be seen - checked."""
    dir_id = mongo(f'print(db.media.findOne({{name:"{SAMPLE_PICTURE}"}}).dir_id.toHexString())')
    s.goto("/dashboard/media", 600)
    s.page.locator("#media-directory-label_" + dir_id).click()
    s.page.wait_for_timeout(1500)
    photo = s.page.locator(".boat-rudder-media__photo", has_text="" if first else SAMPLE_PICTURE).first
    photo.locator("[type=checkbox]").check()
    photo.evaluate("el => el.setAttribute('data-docmark', 'picked')")


def image_editor(s, tool):
    """Open SAMPLE_PICTURE in the image editor, with one of its tools."""
    pick_picture(s)
    s.page.locator("#btn-media-edit").click()
    s.page.wait_for_function("() => document.querySelector('#image-editor').imageEditor?.canvas")
    s.page.locator(f"#image-editor button[data-tool={tool}]").click()
    s.page.wait_for_timeout(500)


def picture_drag(s, points):
    """Press, move through the points and release; each is a fraction of the
    picture's width and height. One point is a click."""
    r = s.page.locator("#image-editor [data-part=wrap]").bounding_box()
    at = [(r["x"] + x * r["width"], r["y"] + y * r["height"]) for x, y in points]
    s.page.mouse.move(*at[0])
    s.page.mouse.down()
    for x, y in at[1:]:
        s.page.mouse.move(x, y, steps=6)
    s.page.mouse.up()
    s.page.wait_for_timeout(200)


def editor_field(s, field, value):
    s.page.evaluate("""([field, value]) => {
        const el = document.querySelector(`#image-editor [data-field=${field}]`);
        if (el.type === 'checkbox') el.checked = value; else el.value = value;
        el.dispatchEvent(new Event('input', {bubbles: true}));
        el.dispatchEvent(new Event('change', {bubbles: true}));
    }""", [field, value])


def editor_shot(s, name, marks=None):
    """The dialog is in the browser's top layer: callouts must go inside it."""
    s.page.mouse.move(2, 2)
    s.page.wait_for_timeout(300)
    s.shot(name, marks, clip={"x": 0, "y": 0, "width": 1440, "height": 900}, root="#image-editor")


def guide_image_editor_open(s):
    pick_picture(s, first=True)
    s.shot("guide-image-editor-open", [
        {"sel": '[data-docmark="picked"]', "inset": -3},
        {"sel": "#btn-media-edit", "pos": "above", "inset": -4, "dy": -4},
    ], clip={"x": 230, "y": 76, "width": 980, "height": 520})


def guide_image_editor(s):
    image_editor(s, "crop")
    picture_drag(s, [(0.14, 0.12), (0.86, 0.80)])
    editor_shot(s, "guide-image-editor", [
        {"sel": "#image-editor .boat-rudder-image-editor__tools", "inset": 1, "pos": "inside", "dx": 1000},
        {"sel": "#image-editor [data-panel=crop]", "inset": 1, "pos": "inside", "dx": 1150},
        {"sel": "#image-editor [data-part=crop]", "inset": -4},
        {"sel": "#image-editor [data-action=undo]", "inset": -2, "pos": "right", "dx": 44},
        {"sel": "#image-editor [data-action=copy]", "inset": -2, "pos": "below"},
        {"sel": "#image-editor [data-action=replace]", "inset": -2, "pos": "below"},
    ])


def guide_image_editor_blur(s):
    image_editor(s, "blur")
    picture_drag(s, [(0.272, 0.284), (0.768, 0.328)])
    editor_shot(s, "guide-image-editor-blur")


def guide_image_editor_draw(s):
    image_editor(s, "mark")
    editor_field(s, "mark-size", "50")
    picture_drag(s, [(0.175, 0.367), (0.43, 0.363)])
    s.page.locator("#image-editor button[data-tool=pen]").click()
    editor_field(s, "pen-size", "24")
    picture_drag(s, [(0.548 + 0.10 * math.cos(a / 10), 0.55 + 0.15 * math.sin(a / 10)) for a in range(64)])
    editor_shot(s, "guide-image-editor-draw")


def guide_image_editor_text(s):
    image_editor(s, "text")
    editor_field(s, "text-size", "160")
    editor_field(s, "text-bold", True)
    editor_field(s, "text-box", True)
    picture_drag(s, [(0.20, 0.76)])
    s.page.keyboard.type("Mosaic, 1993", delay=20)
    editor_shot(s, "guide-image-editor-text")


def news_dir_id():
    return mongo('print(db.media_directories.findOne({name:"News"})._id.toHexString())')


def guide_categories(s):
    s.goto("/dashboard/categories", 500)
    s.shot("guide-categories", clip=content_clip(s, 76, 480))


def guide_menu(s):
    s.goto("/dashboard/menu", 500)
    s.shot("guide-menu", clip=content_clip(s, 76, 420))


def guide_menu_form(s):
    s.goto("/dashboard/menu", 500)
    s.page.locator("a[href$='/edit']").nth(2).click()
    s.page.wait_for_load_state("networkidle")
    s.page.wait_for_timeout(400)
    s.shot("guide-menu-form", clip=content_clip(s, 76, 640))


def guide_comments(s):
    s.goto("/dashboard/comments", 500)
    s.shot("guide-comments", clip=content_clip(s, 76, 400))


def guide_comment_settings(s):
    s.goto("/dashboard/settings", 600)
    s.shot("guide-comment-settings", clip=section(s, "Comments", "cm"))


def guide_themes(s):
    s.goto("/dashboard/settings/themes", 500)
    s.shot("guide-themes", clip=content_clip(s, 76, 360))


def guide_customizer(s):
    s.goto("/dashboard/settings/themes/dark/customize", 1500)
    # The customizer remembers the last epoch per browser: pick Modern.
    s.page.locator("button, a, label").filter(has_text="Modern").first.click()
    s.page.wait_for_timeout(2500)
    tabs = tag_parent(s, "button[data-epoch='3'], [data-epoch-pick='3']", "epochs")
    s.shot("guide-customizer", [
        {"sel": tabs, "pos": "above", "pad": 0},
        {"sel": "select", "pos": "above"},
        {"sel": ".boat-rudder-customizer__sidebar", "pos": "inside", "dx": 330, "dy": 300, "inset": -3},
        {"sel": "iframe", "pos": "inside", "dx": 250, "dy": 16, "inset": 0},
        {"sel": ".boat-rudder-customizer__drawer", "pos": "inside", "dx": 300, "inset": 0},
    ], clip={"x": 0, "y": 76, "width": 1440, "height": 830})


def guide_site_name(s):
    s.goto("/dashboard/settings", 600)
    s.shot("guide-site-name", clip=section(s, "Site name", "sn"))


def guide_favicon(s):
    s.goto("/dashboard/settings", 600)
    s.shot("guide-favicon", clip=section(s, "Favicon", "fav"))


def guide_fonts(s):
    s.goto("/dashboard/settings/fonts", 500)
    s.shot("guide-fonts", clip=content_clip(s, 76, 640))


def guide_epoch_preview(s):
    s.goto("/dashboard/settings/preview", 800)
    s.page.locator("select").first.select_option(index=1)
    s.page.wait_for_timeout(2000)
    s.shot("guide-epoch-preview", clip=content_clip(s, 76, 820))


def guide_browser_rules(s):
    s.goto("/dashboard/settings/browsers", 800)
    s.shot("guide-browser-rules", [
        {"sel": "textarea", "pos": "inside", "dx": 820},
        {"sel": tag_by_text(s, "h2", "Rules", "rules"), "pos": "right"},
        {"sel": tag_by_text(s, "button, a", "Restore factory rules", "factory"), "pos": "below"},
    ], clip=content_clip(s, 76, 820))


def guide_users(s):
    s.goto("/dashboard/users", 500)
    s.shot("guide-users", clip=content_clip(s, 76, 380))


def guide_user_form(s):
    s.goto("/dashboard/users/new", 500)
    s.shot("guide-user-form", clip=content_clip(s, 76, 600))


def guide_analytics(s):
    s.goto("/dashboard/analytics", 800)
    s.shot("guide-analytics", clip=content_clip(s, 76, 284))


def guide_maintenance(s):
    s.goto("/dashboard/settings", 600)
    s.shot("guide-maintenance", clip=section(s, "Maintenance mode", "mm"))


def guide_extensions(s):
    s.goto("/dashboard/settings/extensions", 500)
    # Only ARK is shown: the documentation uses it as the example extension.
    s.page.evaluate("""() => document.querySelectorAll('tr').forEach(tr => {
        const name = tr.querySelector('td code');
        if (name && name.textContent !== 'ark') tr.remove(); })""")
    s.shot("guide-extensions", clip=content_clip(s, 76, 340))


def guide_editor_spanish(s):
    editor(s)
    s.page.locator(".boat-rudder-entry-editor__lang-btn[data-lang='es']").click()
    s.page.wait_for_timeout(600)
    s.shot("guide-editor-spanish", [
        {"sel": tag_parent(s, ".boat-rudder-entry-editor__lang-btn", "langs"), "pos": "below"},
    ], clip={"x": 0, "y": 0, "width": 1440, "height": 560})


CAPTURES = [
    guide_entries_list, guide_editor_overview, guide_editor_topbar,
    guide_editor_block_open, guide_editor_insert_menu, guide_editor_paragraph,
    guide_editor_settings, dev_updates_page, dev_site_running,
    guide_epoch_3, guide_epoch_2, guide_epoch_1, guide_epoch_0, guide_epoch_wap,
    guide_visitor_navbar, guide_visitor_home, guide_visitor_content, guide_visitor_search,
    guide_login, guide_dashboard_menu, guide_home_settings, guide_home_featured,
    guide_languages, guide_translation_settings, guide_editor_spanish, guide_media_library,
    guide_image_editor_open, guide_image_editor, guide_image_editor_blur, guide_image_editor_draw,
    guide_image_editor_text,
    guide_categories, guide_menu, guide_menu_form, guide_comments, guide_comment_settings,
    guide_themes, guide_customizer, guide_site_name, guide_favicon, guide_fonts,
    guide_epoch_preview, guide_browser_rules, guide_users, guide_user_form, guide_analytics,
    guide_maintenance, guide_extensions,
]


def image_name(fn):
    return fn.__name__.replace("_", "-")


def media_dir_id():
    return mongo(f'const d=db.media_directories.findOne({{name:"{MEDIA_DIR}"}}); print(d ? d._id.toHexString() : "")')


HTML_ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "html")
VARIANTS = ("full.jpg", "half.jpg", "medium.gif", "micro.gif", "small.jpg")


def take_original_name(name):
    """A replaced shot is stored by the server as <name>_<N> (the name is
    taken). Move its variants over <name>'s and drop the duplicate record, so
    the pages keep the address they already use."""
    js = (f'const d=db.media_directories.findOne({{name:"{MEDIA_DIR}"}});'
          f'const u=db.users.findOne({{_id:d.author_id}});'
          f'const ms=db.media.find({{dir_id:d._id, name:/^{re.escape(name)}_[0-9]+\\./}}).sort({{_id:-1}}).toArray();'
          f'print(JSON.stringify({{user:u.username, dir:d.name, items:ms.map(m=>[m._id.toHexString(), m.name])}}))')
    import json
    info = json.loads(mongo(js))
    if not info["items"]:
        return
    folder = os.path.join(HTML_ROOT, "content", "posts", info["user"], info["dir"])
    newest = os.path.splitext(info["items"][0][1])[0]
    for v in VARIANTS:
        src = os.path.join(folder, f"{newest}_{v}")
        if os.path.exists(src):
            os.replace(src, os.path.join(folder, f"{name}_{v}"))
    for _id, stored in info["items"]:
        base = os.path.splitext(stored)[0]
        for v in VARIANTS:
            p = os.path.join(folder, f"{base}_{v}")
            if os.path.exists(p):
                os.remove(p)
    ids = ",".join(f'ObjectId("{i}")' for i, _ in info["items"])
    mongo(f'db.media.deleteMany({{_id:{{$in:[{ids}]}}}})')


def stored_path(name):
    """The public path of the newest media item uploaded as <name>.*"""
    js = (f'const d=db.media_directories.findOne({{name:"{MEDIA_DIR}"}});'
          f'const u=db.users.findOne({{_id:d.author_id}});'
          f'const m=db.media.find({{dir_id:d._id, name:/^{re.escape(name)}(-[0-9]+)?\\./}}).sort({{_id:-1}}).limit(1).toArray()[0];'
          f'print(m ? "/content/posts/"+u.username+"/"+d.name+"/"+m.name : "")')
    return mongo(js)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--upload", action="store_true")
    ap.add_argument("--replace", action="store_true")
    ap.add_argument("--upload-only", action="store_true", help="upload what is in out/ without shooting again")
    ap.add_argument("--only", default="")
    args = ap.parse_args()
    only = {n.strip() for n in args.only.split(",") if n.strip()}

    s = Shooter()
    try:
        s.login()
        s.goto("/theme/set?key=dark&return=/dashboard")
        todo = [fn for fn in CAPTURES if not only or image_name(fn) in only]
        failed = []
        for fn in ([] if args.upload_only else todo):
            try:
                fn(s)
            except Exception as e:  # keep going: one broken screen must not stop the rest
                print(f"  ! {image_name(fn)}: {str(e).splitlines()[0]}")
                failed.append(fn)
        todo = [fn for fn in todo if fn not in failed]

        if args.upload or args.upload_only:
            dir_id = media_dir_id()
            if not dir_id:
                sys.exit(f'No media directory "{MEDIA_DIR}": create it in the media library first.')
            uploaded = load_uploaded()
            for fn in todo:
                name = image_name(fn)
                if name in uploaded and not args.replace:
                    print("  kept", name, uploaded[name])
                    continue
                status, body = s.upload(os.path.join(OUT, name + ".png"), dir_id)
                if status != 200:
                    print(f"  ! upload {name}: {status} {body[:200]}")
                    continue
                if args.replace:
                    take_original_name(name)
                uploaded[name] = stored_path(name)
                print("  uploaded", name, uploaded[name])
            save_uploaded(uploaded)
    finally:
        s.close()


if __name__ == "__main__":
    main()
