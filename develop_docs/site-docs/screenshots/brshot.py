"""Screenshot helpers for the site documentation: sign in, annotate, capture, upload.

Credentials come from the environment (BR_USER, BR_PASS) and are never written
to disk. BR_BASE overrides the site address (default https://localhost).
"""
import json
import os

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BR_BASE", "https://localhost")
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
UPLOADED = os.path.join(HERE, "uploaded.json")

# Numbered callouts drawn over the page before a capture: a box around the
# element and a round badge with its number at the box's top-left corner.
ANNOTATE_JS = """
([marks, root]) => {
  // An open <dialog> covers everything outside it: the callouts go inside.
  const parent = document.querySelector(root);
  document.querySelectorAll('.br-doc-mark').forEach(e => e.remove());
  const missing = [];
  marks.forEach((m, i) => {
    const el = document.querySelector(m.sel);
    if (!el) { missing.push(m.sel); return; }
    const r = el.getBoundingClientRect();
    // `inset` keeps the whole box, border included, that many pixels inside
    // the element (negative: outside it), so neighbours' boxes never cross.
    // [x, y] sets the two directions apart.
    const inset = m.inset === undefined ? null : [].concat(m.inset, m.inset);
    const pad = inset ? -inset[0] : (m.pad ?? 4), padY = inset ? -inset[1] : pad;
    const box = document.createElement('div');
    box.className = 'br-doc-mark';
    Object.assign(box.style, {
      position: 'absolute', zIndex: 2147483646, pointerEvents: 'none',
      left: (r.left + scrollX - pad) + 'px', top: (r.top + scrollY - padY) + 'px',
      width: (r.width + pad * 2) + 'px', height: (r.height + padY * 2) + 'px',
      boxSizing: inset ? 'border-box' : 'content-box',
      border: '3px solid #ffb000', borderRadius: '6px',
      boxShadow: '0 0 0 2px rgba(0,0,0,.6)'
    });
    const tag = document.createElement('div');
    tag.className = 'br-doc-mark';
    tag.textContent = String(m.n ?? (i + 1));
    // Where the badge goes: 'tl' (top-left corner, default), 'above', 'below',
    // 'left', 'right' or 'inside' (top-left, inside the box).
    const pos = m.pos ?? 'tl';
    const cx = r.left + r.width / 2 - 14, cy = r.top + r.height / 2 - 14;
    let left = r.left - pad - 14, top = r.top - padY - 14;
    if (pos === 'above')  { left = cx; top = r.top - padY - 32; }
    if (pos === 'below')  { left = cx; top = r.bottom + padY + 4; }
    if (pos === 'left')   { left = r.left - pad - 34; top = cy; }
    if (pos === 'right')  { left = r.right + pad + 6; top = cy; }
    if (pos === 'inside') { left = r.left + 6; top = r.top + 6; }
    left += scrollX + (m.dx ?? 0);
    top += scrollY + (m.dy ?? 0);
    Object.assign(tag.style, {
      position: 'absolute', zIndex: 2147483647, pointerEvents: 'none',
      left: Math.max(2, left) + 'px', top: Math.max(2, top) + 'px',
      width: '28px', height: '28px', textAlign: 'center',
      // The line height goes inside the shorthand: `font` resets it.
      background: '#ffb000', color: '#111', font: 'bold 16px/28px sans-serif',
      borderRadius: '50%', boxShadow: '0 0 0 2px #111'
    });
    parent.appendChild(box);
    parent.appendChild(tag);
  });
  return missing;
}
"""


# Text replaced in every capture. Any other address is masked as
# user@example.com. Extend with DOCS_ANON="real=shown;real2=shown2".
ANON_MAP = [[k, v] for k, v in (
    pair.split("=", 1) for pair in os.environ.get("DOCS_ANON", "").split(";") if "=" in pair)]

ANON_JS = """
(pairs) => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  // Addresses first (a name replaced inside one would break it), then names.
  const fix = t => {
    t = t.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}/g,
                  m => m.endsWith('@example.com') ? m : 'user@example.com');
    for (const [a, b] of pairs) t = t.split(a).join(b);
    return t;
  };
  let n;
  while ((n = walker.nextNode())) { const t = fix(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; }
  document.querySelectorAll('input').forEach(i => { if (i.value) i.value = fix(i.value); });
}
"""


def load_uploaded():
    try:
        with open(UPLOADED, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {}


def save_uploaded(data):
    with open(UPLOADED, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, sort_keys=True)
        f.write("\n")


class Shooter:
    def __init__(self, width=1440, height=900, user_agent=None):
        os.makedirs(OUT, exist_ok=True)
        self.pw = sync_playwright().start()
        self.browser = self.pw.chromium.launch(channel="chrome", headless=True)
        opts = dict(ignore_https_errors=True,
                    viewport={"width": width, "height": height},
                    device_scale_factor=1)
        if user_agent:
            opts["user_agent"] = user_agent
        self.ctx = self.browser.new_context(**opts)
        self.page = self.ctx.new_page()

    def login(self):
        self.page.goto(BASE + "/login")
        self.page.fill("input[name=user]", os.environ["BR_USER"])
        self.page.fill("input[name=password]", os.environ["BR_PASS"])
        self.page.click("button[type=submit], input[type=submit]")
        self.page.wait_for_load_state("networkidle")
        if "/dashboard" not in self.page.url:
            raise RuntimeError("sign-in failed: " + self.page.url)

    def csrf(self):
        r = self.ctx.request.get(BASE + "/dashboard/api/session")
        return r.json().get("csrf", "")

    def goto(self, path, wait=600):
        # The server's anti-DDoS layer bans an IP for a few seconds after a
        # burst (the customizer's preview alone is many requests): wait it out.
        for attempt in range(4):
            try:
                self.page.goto(BASE + path)
                break
            except Exception as e:
                if "ERR_CONNECTION" not in str(e) or attempt == 3:
                    raise
                self.page.wait_for_timeout(12000)
        self.page.wait_for_load_state("networkidle")
        self.page.wait_for_timeout(wait)

    def anonymize(self):
        """Replace real email addresses and account names on the page with
        example ones: these pictures are published on the site."""
        self.page.evaluate(ANON_JS, ANON_MAP)

    def shot(self, name, marks=None, full_page=False, clip_sel=None, clip=None, root="body"):
        self.anonymize()
        if marks:
            missing = self.page.evaluate(ANNOTATE_JS, [marks, root])
            if missing:
                print(f"  ! {name}: no element for {missing}")
            self.page.wait_for_timeout(100)
        path = os.path.join(OUT, name + ".png")
        if clip_sel:
            self.page.locator(clip_sel).first.screenshot(path=path)
        else:
            # A clip may lie below the fold: measure it against the whole page.
            self.page.screenshot(path=path, full_page=full_page or clip is not None, clip=clip)
        self.page.evaluate("() => document.querySelectorAll('.br-doc-mark').forEach(e => e.remove())")
        print("  captured", name)
        return path

    def upload(self, path, dir_id):
        """Upload through the dashboard API, so the optimizer builds every
        per-epoch variant exactly as for an editor's upload."""
        with open(path, "rb") as f:
            data = f.read()
        r = self.ctx.request.post(
            BASE + "/dashboard/api/media/upload",
            headers={"X-CSRF-Token": self.csrf()},
            multipart={
                "media-directory-selected": dir_id,
                "file": {"name": os.path.basename(path), "mimeType": "image/png", "buffer": data},
            })
        return r.status, r.text()

    def close(self):
        self.browser.close()
        self.pw.stop()
