"""The documentation pages' icons, one SVG drawing per page link.

Each drawing sits on an 800x600 canvas (covers.css) and is scaled up 15%
around its center by render.py, so keep it inside x 180-620, y 110-490.
Classes (covers.css):
  ink   - the guide-colored line, 26 px wide
  fill  - a solid shape in the guide's color
  soft  - the dark panel behind a shape
  cut   - the background color, to punch a shape out of a fill
The guide decides the color: "user" (cyan) or "dev" (orange).
"""
import math

USER, DEV = "user", "dev"
ORANGE = "#f0a060"
CYAN = "#4fe0f5"
PURPLE = "#b04aa8"


def arrowhead(x, y, dx, dy, size=46, cls="ink"):
    """A chevron at (x, y) pointing along (dx, dy)."""
    n = math.hypot(dx, dy)
    dx, dy = dx / n, dy / n
    px, py = -dy, dx
    a = (x - dx * size + px * size * 0.8, y - dy * size + py * size * 0.8)
    b = (x - dx * size - px * size * 0.8, y - dy * size - py * size * 0.8)
    return '<polyline class="%s" points="%.0f,%.0f %.0f,%.0f %.0f,%.0f"/>' % (cls, a[0], a[1], x, y, b[0], b[1])


def helm():
    out = ['<circle class="ink" cx="400" cy="300" r="140"/>']
    for k in range(8):
        t = k * math.pi / 4
        x1, y1 = 400 + 40 * math.cos(t), 300 + 40 * math.sin(t)
        x2, y2 = 400 + 200 * math.cos(t), 300 + 200 * math.sin(t)
        out.append('<line class="ink" x1="%.0f" y1="%.0f" x2="%.0f" y2="%.0f"/>' % (x1, y1, x2, y2))
    out.append('<circle class="fill" cx="400" cy="300" r="50"/>')
    out.append('<circle class="cut" cx="400" cy="300" r="18"/>')
    return "".join(out)


def gear():
    pts = []
    teeth = 9
    for k in range(teeth * 4):
        t = k * 2 * math.pi / (teeth * 4) - math.pi / 2
        r = 165 if (k % 4) in (1, 2) else 128
        pts.append("%.0f,%.0f" % (400 + r * math.cos(t), 300 + r * math.sin(t)))
    return ('<polygon class="soft" points="%s"/><polygon class="ink" points="%s" style="stroke-width:22"/>'
            '<polygon class="fill" points="365,240 365,360 465,300"/>') % (" ".join(pts), " ".join(pts))


def qr():
    out = []
    for (x, y) in ((205, 115), (475, 115), (205, 365)):
        out.append('<rect class="ink" x="%d" y="%d" width="120" height="120" rx="8" style="stroke-width:22"/>' % (x, y))
        out.append('<rect class="fill" x="%d" y="%d" width="52" height="52" rx="4"/>' % (x + 34, y + 34))
    modules = [(355, 120), (400, 120), (355, 165), (400, 210), (355, 255), (445, 255), (490, 255),
               (535, 255), (580, 300), (355, 300), (400, 345), (490, 345), (535, 345), (445, 390),
               (580, 390), (355, 435), (400, 435), (490, 435), (535, 435), (580, 435), (210, 255),
               (255, 300), (300, 255), (445, 300)]
    for (x, y) in modules:
        out.append('<rect class="fill" x="%d" y="%d" width="38" height="38" rx="4"/>' % (x, y))
    return "".join(out)


def folder(x, y, w, h, cls="ink"):
    return ('<path class="soft" d="M{x} {y} H{a} L{b} {c} H{r} V{bt} H{x} Z"/>'
            '<path class="{cls}" d="M{x} {y} H{a} L{b} {c} H{r} V{bt} H{x} Z" style="stroke-width:20"/>').format(
        x=x, y=y, a=x + w * 0.38, b=x + w * 0.48, c=y + 22, r=x + w, bt=y + h, cls=cls)


def block_grid():
    out = []
    filled = {0, 3, 5, 6, 9, 10, 12, 15}
    for i in range(16):
        x = 228 + (i % 4) * 90
        y = 128 + (i // 4) * 90
        if i in filled:
            out.append('<rect class="fill" x="%d" y="%d" width="72" height="72" rx="10"/>' % (x, y))
        else:
            out.append('<rect class="ink" x="%d" y="%d" width="72" height="72" rx="10" style="stroke-width:14"/>' % (x + 7, y + 7))
    return "".join(out)


ICONS = {
    # ------------------------------------------------------- hub and guides
    "documentation": (USER,
        '<path class="soft" d="M400 175 C330 140 260 140 190 165 V445 C260 420 330 420 400 455 Z"/>'
        '<path class="soft" d="M400 175 C470 140 540 140 610 165 V445 C540 420 470 420 400 455 Z"/>'
        '<path class="ink" d="M400 175 C330 140 260 140 190 165 V445 C260 420 330 420 400 455 Z"/>'
        '<path class="ink" style="stroke:%s" d="M400 175 C470 140 540 140 610 165 V445 C540 420 470 420 400 455 Z"/>'
        '<line class="ink" x1="400" y1="175" x2="400" y2="455"/>'
        '<line class="ink" x1="245" y1="245" x2="345" y2="230" style="stroke-width:18"/>'
        '<line class="ink" x1="245" y1="310" x2="345" y2="295" style="stroke-width:18"/>'
        '<line class="ink" style="stroke:%s;stroke-width:18" x1="455" y1="230" x2="555" y2="245"/>'
        '<line class="ink" style="stroke:%s;stroke-width:18" x1="455" y1="295" x2="555" y2="310"/>'
        % (ORANGE, ORANGE, ORANGE)),
    "docs-guide": (USER,
        '<path class="soft" d="M400 175 C330 140 260 140 190 165 V445 C260 420 330 420 400 455 C470 420 540 420 610 445 V165 C540 140 470 140 400 175 Z"/>'
        '<path class="ink" d="M400 175 C330 140 260 140 190 165 V445 C260 420 330 420 400 455 C470 420 540 420 610 445 V165 C540 140 470 140 400 175 Z"/>'
        '<line class="ink" x1="400" y1="175" x2="400" y2="455"/>'
        '<path class="fill" d="M470 150 H540 V300 L505 270 L470 300 Z"/>'),
    "docs-dev": (DEV,
        '<polyline class="ink" points="300,190 190,300 300,410" style="stroke-width:34"/>'
        '<polyline class="ink" points="500,190 610,300 500,410" style="stroke-width:34"/>'
        '<line class="ink" x1="450" y1="160" x2="350" y2="440" style="stroke-width:34"/>'),

    # ------------------------------------------------------------ user guide
    "docs-what-is": (USER, helm()),
    "docs-visitors": (USER,
        '<circle class="soft" cx="380" cy="290" r="160"/>'
        '<circle class="ink" cx="380" cy="290" r="160"/>'
        '<ellipse class="ink" cx="380" cy="290" rx="70" ry="160" style="stroke-width:20"/>'
        '<line class="ink" x1="220" y1="290" x2="540" y2="290" style="stroke-width:20"/>'
        '<path class="ink" d="M242 210 Q380 245 518 210" style="stroke-width:20"/>'
        '<path class="ink" d="M242 370 Q380 335 518 370" style="stroke-width:20"/>'
        '<path class="fill" d="M500 340 L500 490 L540 452 L568 512 L598 498 L571 440 L622 436 Z" style="stroke:#0b0d12;stroke-width:12;stroke-linejoin:round"/>'),
    "docs-dashboard": (USER,
        # A window: title bar with its buttons, a side menu, and content.
        '<rect class="soft" x="190" y="125" width="420" height="350" rx="22"/>'
        '<rect class="ink" x="190" y="125" width="420" height="350" rx="22"/>'
        '<line class="ink" x1="190" y1="195" x2="610" y2="195" style="stroke-width:20"/>'
        '<circle class="fill" cx="235" cy="160" r="13"/>'
        '<circle class="fill" cx="275" cy="160" r="13"/>'
        '<circle class="fill" cx="315" cy="160" r="13"/>'
        '<line class="ink" x1="320" y1="195" x2="320" y2="475" style="stroke-width:20"/>'
        '<line class="ink" x1="225" y1="245" x2="285" y2="245" style="stroke-width:16"/>'
        '<line class="ink" x1="225" y1="290" x2="285" y2="290" style="stroke-width:16"/>'
        '<line class="ink" x1="225" y1="335" x2="285" y2="335" style="stroke-width:16"/>'
        '<rect class="fill" x="355" y="230" width="215" height="95" rx="10"/>'
        '<line class="ink" x1="365" y1="370" x2="565" y2="370" style="stroke-width:18"/>'
        '<line class="ink" x1="365" y1="420" x2="490" y2="420" style="stroke-width:18"/>'),
    "docs-entries": (USER,
        '<rect class="ink" x="320" y="120" width="240" height="300" rx="16" opacity="0.45"/>'
        '<path class="soft" d="M240 170 H420 L480 230 V480 H240 Z"/>'
        '<path class="ink" d="M240 170 H420 L480 230 V480 H240 Z"/>'
        '<polyline class="ink" points="420,170 420,230 480,230"/>'
        '<line class="ink" x1="285" y1="300" x2="435" y2="300" style="stroke-width:20"/>'
        '<line class="ink" x1="285" y1="355" x2="435" y2="355" style="stroke-width:20"/>'
        '<line class="ink" x1="285" y1="410" x2="390" y2="410" style="stroke-width:20"/>'),
    "docs-entry-editor": (USER,
        '<rect class="soft" x="210" y="130" width="270" height="350" rx="18"/>'
        '<rect class="ink" x="210" y="130" width="270" height="350" rx="18"/>'
        '<line class="ink" x1="255" y1="210" x2="430" y2="210" style="stroke-width:20"/>'
        '<line class="ink" x1="255" y1="265" x2="430" y2="265" style="stroke-width:20"/>'
        '<line class="ink" x1="255" y1="320" x2="350" y2="320" style="stroke-width:20"/>'
        '<g transform="translate(395 440) rotate(-50)">'
        '<rect class="fill" x="40" y="-34" width="250" height="68" rx="10" style="stroke:#0b0d12;stroke-width:12"/>'
        '<line x1="235" y1="-34" x2="235" y2="34" stroke="#0b0d12" stroke-width="12"/>'
        '<polygon class="fill" points="40,-34 -30,0 40,34" style="stroke:#0b0d12;stroke-width:12;stroke-linejoin:round"/>'
        '</g>'),
    "docs-block-types": (USER, block_grid()),
    "docs-translation": (USER,
        '<g transform="translate(0 -25)">'
        '<path class="soft" d="M200 130 H430 Q450 130 450 150 V290 Q450 310 430 310 H290 L240 350 V310 H220 Q200 310 200 290 V150 Q200 130 220 130 Z"/>'
        '<path class="ink" d="M200 130 H430 Q450 130 450 150 V290 Q450 310 430 310 H290 L240 350 V310 H220 Q200 310 200 290 V150 Q200 130 220 130 Z" style="stroke-width:22"/>'
        '<text x="325" y="270" text-anchor="middle" class="glyph" font-size="150">A</text>'
        '<path class="fill" d="M600 280 H380 Q360 280 360 300 V440 Q360 460 380 460 H510 L560 500 V460 H580 Q600 460 600 440 V300 Q600 280 580 280 Z"/>'
        '<text x="480" y="420" text-anchor="middle" class="glyph glyph--cut" font-size="130">文</text></g>'),
    "docs-media": (USER,
        '<g transform="rotate(-9 400 300)" opacity="0.45"><rect class="ink" x="230" y="150" width="340" height="260" rx="22"/></g>'
        '<rect class="soft" x="250" y="185" width="340" height="260" rx="22"/>'
        '<rect class="ink" x="250" y="185" width="340" height="260" rx="22"/>'
        '<polyline class="ink" points="285,405 375,315 440,375 480,340 555,405"/>'
        '<circle class="fill" cx="500" cy="260" r="32"/>'),
    "docs-maintainers": (USER,
        '<path class="soft" d="M200 300 L320 175 H600 V425 H320 Z"/>'
        '<path class="ink" d="M200 300 L320 175 H600 V425 H320 Z"/>'
        '<circle class="fill" cx="290" cy="300" r="26"/>'
        '<line class="ink" x1="385" y1="245" x2="540" y2="245" style="stroke-width:22"/>'
        '<line class="ink" x1="385" y1="300" x2="540" y2="300" style="stroke-width:22"/>'
        '<line class="ink" x1="385" y1="355" x2="540" y2="355" style="stroke-width:22"/>'),
    "docs-comments": (USER,
        '<path class="soft" d="M215 140 H585 Q605 140 605 160 V380 Q605 400 585 400 H330 L250 470 V400 H215 Q195 400 195 380 V160 Q195 140 215 140 Z"/>'
        '<path class="ink" d="M215 140 H585 Q605 140 605 160 V380 Q605 400 585 400 H330 L250 470 V400 H215 Q195 400 195 380 V160 Q195 140 215 140 Z"/>'
        '<circle class="fill" cx="300" cy="270" r="30"/>'
        '<circle class="fill" cx="400" cy="270" r="30"/>'
        '<circle class="fill" cx="500" cy="270" r="30"/>'),
    "docs-customize": (USER,
        '<path class="soft" d="M400 120 C560 120 640 220 620 315 C605 390 525 375 495 415 C465 460 515 495 430 495 C270 495 180 410 180 300 C180 190 280 120 400 120 Z"/>'
        '<path class="ink" d="M400 120 C560 120 640 220 620 315 C605 390 525 375 495 415 C465 460 515 495 430 495 C270 495 180 410 180 300 C180 190 280 120 400 120 Z"/>'
        '<circle class="fill" cx="290" cy="245" r="34"/>'
        '<circle cx="405" cy="195" r="34" fill="%s"/>'
        '<circle cx="520" cy="250" r="34" fill="%s"/>'
        '<circle cx="285" cy="375" r="34" fill="#e8eef0"/>' % (PURPLE, ORANGE)),
    "docs-epoch-preview": (USER,
        '<rect class="ink" x="200" y="110" width="400" height="320" rx="34"/>'
        '<rect class="soft" x="250" y="155" width="300" height="225" rx="18"/>'
        '<path class="ink" d="M285 268 Q400 178 515 268 Q400 358 285 268 Z" style="stroke-width:22"/>'
        '<circle class="fill" cx="400" cy="268" r="38"/>'
        '<circle class="cut" cx="400" cy="268" r="14"/>'
        '<polyline class="ink" points="345,430 325,485 475,485 455,430"/>'),
    "docs-users": (USER,
        '<g opacity="0.45"><circle class="ink" cx="475" cy="205" r="55"/>'
        '<path class="ink" d="M380 420 Q385 305 475 300 Q575 305 590 420"/></g>'
        '<circle class="soft" cx="330" cy="225" r="65"/><circle class="ink" cx="330" cy="225" r="65"/>'
        '<path class="soft" d="M200 460 Q205 330 330 325 Q455 330 460 460 Z"/>'
        '<path class="ink" d="M200 460 Q205 330 330 325 Q455 330 460 460 Z"/>'),
    "docs-analytics": (USER,
        '<polyline class="ink" points="210,130 210,460 600,460"/>'
        '<rect class="fill" x="260" y="330" width="70" height="100" rx="8"/>'
        '<rect class="fill" x="370" y="250" width="70" height="180" rx="8"/>'
        '<rect class="fill" x="480" y="160" width="70" height="270" rx="8"/>'),
    "docs-updates": (USER,
        '<path class="ink" d="M260 300 A140 140 0 0 1 499 201"/>' + arrowhead(499, 201, 0.707, 0.707) +
        '<path class="ink" d="M540 300 A140 140 0 0 1 301 399"/>' + arrowhead(301, 399, -0.707, -0.707) +
        '<line class="ink" x1="400" y1="240" x2="400" y2="350" style="stroke-width:24"/>'
        '<polyline class="ink" points="355,310 400,355 445,310" style="stroke-width:24"/>'),
    "docs-faq": (USER,
        '<circle class="soft" cx="400" cy="300" r="170"/>'
        '<circle class="ink" cx="400" cy="300" r="170"/>'
        '<text x="400" y="390" text-anchor="middle" class="glyph" font-size="260">?</text>'),

    # -------------------------------------------------------- developer guide
    "docs-requirements": (DEV,
        '<rect class="soft" x="240" y="150" width="320" height="330" rx="22"/>'
        '<rect class="ink" x="240" y="150" width="320" height="330" rx="22"/>'
        '<rect class="fill" x="330" y="118" width="140" height="64" rx="14"/>'
        '<polyline class="ink" points="285,250 305,270 340,232" style="stroke-width:20"/>'
        '<line class="ink" x1="375" y1="252" x2="510" y2="252" style="stroke-width:20"/>'
        '<polyline class="ink" points="285,325 305,345 340,307" style="stroke-width:20"/>'
        '<line class="ink" x1="375" y1="327" x2="510" y2="327" style="stroke-width:20"/>'
        '<polyline class="ink" points="285,400 305,420 340,382" style="stroke-width:20"/>'
        '<line class="ink" x1="375" y1="402" x2="470" y2="402" style="stroke-width:20"/>'),
    "docs-quick-start": (DEV,
        '<rect class="soft" x="180" y="140" width="440" height="320" rx="30"/>'
        '<rect class="ink" x="180" y="140" width="440" height="320" rx="30"/>'
        '<line class="ink" x1="180" y1="205" x2="620" y2="205"/>'
        '<polyline class="ink" points="265,270 335,320 265,370"/>'
        '<line class="ink" x1="370" y1="380" x2="470" y2="380"/>'
        '<circle class="fill" cx="600" cy="160" r="78"/>'
        '<path class="cut" d="M612 102 L566 170 L600 170 L586 222 L636 148 L602 148 Z"/>'),
    "docs-build-run": (DEV, gear()),
    "docs-configuration": (DEV,
        '<line class="ink" x1="210" y1="190" x2="590" y2="190"/>'
        '<line class="ink" x1="210" y1="300" x2="590" y2="300"/>'
        '<line class="ink" x1="210" y1="410" x2="590" y2="410"/>'
        '<circle class="fill" cx="300" cy="190" r="40" style="stroke:#0b0d12;stroke-width:12"/>'
        '<circle class="fill" cx="490" cy="300" r="40" style="stroke:#0b0d12;stroke-width:12"/>'
        '<circle class="fill" cx="370" cy="410" r="40" style="stroke:#0b0d12;stroke-width:12"/>'),
    "docs-tls": (DEV,
        '<path class="ink" d="M305 270 V210 A95 95 0 0 1 495 210 V270"/>'
        '<rect class="soft" x="245" y="265" width="310" height="215" rx="30"/>'
        '<rect class="ink" x="245" y="265" width="310" height="215" rx="30"/>'
        '<circle class="fill" cx="400" cy="350" r="30"/>'
        '<line class="ink" x1="400" y1="360" x2="400" y2="420" style="stroke-width:24"/>'),
    "docs-mongodb": (DEV,
        '<path class="soft" d="M230 165 V435 A170 50 0 0 0 570 435 V165 Z"/>'
        '<ellipse class="soft" cx="400" cy="165" rx="170" ry="50"/>'
        '<ellipse class="ink" cx="400" cy="165" rx="170" ry="50"/>'
        '<line class="ink" x1="230" y1="165" x2="230" y2="435"/>'
        '<line class="ink" x1="570" y1="165" x2="570" y2="435"/>'
        '<path class="ink" d="M230 255 A170 50 0 0 0 570 255" style="stroke-width:20"/>'
        '<path class="ink" d="M230 345 A170 50 0 0 0 570 345" style="stroke-width:20"/>'
        '<path class="ink" d="M230 435 A170 50 0 0 0 570 435"/>'),
    "docs-architecture": (DEV,
        '<rect class="fill" x="315" y="125" width="170" height="90" rx="16"/>'
        '<polyline class="ink" points="400,215 400,295" style="stroke-width:20"/>'
        '<polyline class="ink" points="255,375 255,295 545,295 545,375" style="stroke-width:20"/>'
        '<line class="ink" x1="400" y1="295" x2="400" y2="375" style="stroke-width:20"/>'
        '<rect class="soft" x="190" y="375" width="130" height="95" rx="16"/><rect class="ink" x="190" y="375" width="130" height="95" rx="16" style="stroke-width:20"/>'
        '<rect class="soft" x="335" y="375" width="130" height="95" rx="16"/><rect class="ink" x="335" y="375" width="130" height="95" rx="16" style="stroke-width:20"/>'
        '<rect class="soft" x="480" y="375" width="130" height="95" rx="16"/><rect class="ink" x="480" y="375" width="130" height="95" rx="16" style="stroke-width:20"/>'),
    "docs-request-lifecycle": (DEV,
        '<rect class="soft" x="180" y="170" width="150" height="260" rx="20"/>'
        '<rect class="ink" x="180" y="170" width="150" height="260" rx="20" style="stroke-width:22"/>'
        '<line class="ink" x1="180" y1="220" x2="330" y2="220" style="stroke-width:18"/>'
        '<rect class="fill" x="470" y="170" width="150" height="260" rx="20"/>'
        '<line class="cutline" x1="505" y1="240" x2="585" y2="240"/>'
        '<line class="cutline" x1="505" y1="300" x2="585" y2="300"/>'
        '<line class="cutline" x1="505" y1="360" x2="585" y2="360"/>'
        '<line class="ink" x1="355" y1="250" x2="440" y2="250" style="stroke-width:22"/>' + arrowhead(445, 250, 1, 0, 32) +
        '<line class="ink" x1="445" y1="350" x2="360" y2="350" style="stroke-width:22"/>' + arrowhead(355, 350, -1, 0, 32)),
    "docs-epochs": (DEV,
        '<g transform="translate(0 -30)">'
        '<line class="ink" x1="200" y1="270" x2="600" y2="270"/>'
        '<circle class="soft" cx="200" cy="270" r="30"/><circle class="ink" cx="200" cy="270" r="30" style="stroke-width:16"/>'
        '<circle class="soft" cx="300" cy="270" r="30"/><circle class="ink" cx="300" cy="270" r="30" style="stroke-width:16"/>'
        '<circle class="soft" cx="400" cy="270" r="30"/><circle class="ink" cx="400" cy="270" r="30" style="stroke-width:16"/>'
        '<circle class="soft" cx="500" cy="270" r="30"/><circle class="ink" cx="500" cy="270" r="30" style="stroke-width:16"/>'
        '<circle class="fill" cx="600" cy="270" r="40"/>'
        '<text x="200" y="390" text-anchor="middle" class="glyph glyph--mono" font-size="64">-1</text>'
        '<text x="300" y="390" text-anchor="middle" class="glyph glyph--mono" font-size="64">0</text>'
        '<text x="400" y="390" text-anchor="middle" class="glyph glyph--mono" font-size="64">1</text>'
        '<text x="500" y="390" text-anchor="middle" class="glyph glyph--mono" font-size="64">2</text>'
        '<text x="600" y="390" text-anchor="middle" class="glyph glyph--mono" font-size="64">3</text></g>'),
    "docs-content-model": (DEV,
        '<text x="400" y="395" text-anchor="middle" class="glyph glyph--mono" font-size="300">{ }</text>'
        '<circle class="fill" cx="345" cy="300" r="22"/>'
        '<circle class="fill" cx="400" cy="300" r="22"/>'
        '<circle class="fill" cx="455" cy="300" r="22"/>'),
    "docs-templates": (DEV,
        '<rect class="soft" x="190" y="130" width="420" height="340" rx="22"/>'
        '<rect class="ink" x="190" y="130" width="420" height="340" rx="22"/>'
        '<rect class="fill" x="220" y="160" width="360" height="45" rx="8"/>'
        '<rect class="fill" x="220" y="230" width="95" height="210" rx="8" opacity="0.5"/>'
        '<rect class="ink" x="345" y="235" width="235" height="100" rx="8" style="stroke-width:18"/>'
        '<line class="ink" x1="345" y1="380" x2="580" y2="380" style="stroke-width:18"/>'
        '<line class="ink" x1="345" y1="425" x2="500" y2="425" style="stroke-width:18"/>'),
    "docs-wap-gateway": (DEV,
        '<rect class="soft" x="290" y="170" width="200" height="310" rx="30"/>'
        '<rect class="ink" x="290" y="170" width="200" height="310" rx="30"/>'
        '<rect x="320" y="205" width="140" height="115" rx="8" fill="#c5d1b5"/>'
        '<line x1="340" y1="240" x2="430" y2="240" stroke="#1d2414" stroke-width="12" stroke-linecap="round"/>'
        '<line x1="340" y1="275" x2="405" y2="275" stroke="#1d2414" stroke-width="12" stroke-linecap="round"/>'
        '<circle class="fill" cx="340" cy="370" r="14"/><circle class="fill" cx="390" cy="370" r="14"/><circle class="fill" cx="440" cy="370" r="14"/>'
        '<circle class="fill" cx="340" cy="420" r="14"/><circle class="fill" cx="390" cy="420" r="14"/><circle class="fill" cx="440" cy="420" r="14"/>'
        '<line class="ink" x1="455" y1="170" x2="455" y2="115" style="stroke-width:20"/>'
        '<path class="ink" d="M510 95 A55 55 0 0 1 510 175" style="stroke-width:20"/>'
        '<path class="ink" d="M555 65 A100 100 0 0 1 555 205" style="stroke-width:20"/>'),
    "docs-retro-features": (DEV, qr()),
    "docs-source-map": (DEV,
        folder(200, 120, 200, 120) +
        '<polyline class="ink" points="255,240 255,440 330,440" style="stroke-width:20"/>'
        '<line class="ink" x1="255" y1="320" x2="330" y2="320" style="stroke-width:20"/>' +
        folder(330, 275, 230, 95) + folder(330, 395, 230, 95, cls="fill")),
    "docs-style-guide": (DEV,
        '<path class="soft" d="M400 115 L585 180 V295 C585 395 505 455 400 490 C295 455 215 395 215 295 V180 Z"/>'
        '<path class="ink" d="M400 115 L585 180 V295 C585 395 505 455 400 490 C295 455 215 395 215 295 V180 Z"/>'
        '<polyline class="ink" points="320,305 380,365 485,250" style="stroke-width:34"/>'),
    "docs-add-block-type": (DEV,
        '<rect class="soft" x="200" y="170" width="280" height="280" rx="24"/>'
        '<rect class="ink" x="200" y="170" width="280" height="280" rx="24"/>'
        '<rect class="fill" x="240" y="215" width="200" height="60" rx="8" opacity="0.55"/>'
        '<line class="ink" x1="245" y1="330" x2="435" y2="330" style="stroke-width:20"/>'
        '<line class="ink" x1="245" y1="385" x2="380" y2="385" style="stroke-width:20"/>'
        '<circle class="fill" cx="510" cy="190" r="85"/>'
        '<line class="cutline" x1="510" y1="145" x2="510" y2="235" style="stroke-width:26"/>'
        '<line class="cutline" x1="465" y1="190" x2="555" y2="190" style="stroke-width:26"/>'),
    "docs-add-route": (DEV,
        '<line class="ink" x1="400" y1="140" x2="400" y2="490"/>'
        '<path class="fill" d="M400 165 H560 L605 215 L560 265 H400 Z"/>'
        '<path class="soft" d="M400 300 H240 L195 350 L240 400 H400 Z"/>'
        '<path class="ink" d="M400 300 H240 L195 350 L240 400 H400 Z" style="stroke-width:22"/>'
        '<line class="ink" x1="350" y1="490" x2="450" y2="490"/>'),
    "docs-theming": (DEV,
        '<polyline class="ink" points="200,380 400,470 600,380" opacity="0.45"/>'
        '<polyline class="ink" points="200,310 400,400 600,310" opacity="0.7"/>'
        '<polygon class="fill" points="400,140 600,230 400,320 200,230"/>'),
    "docs-extensions": (DEV,
        '<path class="soft" d="M240 185 H335 A45 45 0 1 1 425 185 H520 V275 A45 45 0 1 1 520 365 V460 H240 Z"/>'
        '<path class="ink" d="M240 185 H335 A45 45 0 1 1 425 185 H520 V275 A45 45 0 1 1 520 365 V460 H240 Z"/>'
        '<circle class="fill" cx="380" cy="325" r="40"/>'),
    "docs-routes": (DEV,
        '<path class="ink" d="M200 470 Q300 420 380 450" style="stroke-width:16;stroke-dasharray:28 24"/>'
        '<path class="fill" d="M430 460 C370 380 300 320 300 245 A130 130 0 1 1 560 245 C560 320 490 380 430 460 Z"/>'
        '<circle class="cut" cx="430" cy="245" r="48"/>'),
    "docs-collections": (DEV,
        '<rect class="soft" x="195" y="145" width="410" height="310" rx="18"/>'
        '<path class="fill" d="M213 145 H587 Q605 145 605 163 V220 H195 V163 Q195 145 213 145 Z"/>'
        '<rect class="ink" x="195" y="145" width="410" height="310" rx="18"/>'
        '<line class="ink" x1="195" y1="300" x2="605" y2="300" style="stroke-width:18"/>'
        '<line class="ink" x1="195" y1="378" x2="605" y2="378" style="stroke-width:18"/>'
        '<line class="ink" x1="330" y1="220" x2="330" y2="455" style="stroke-width:18"/>'
        '<line class="ink" x1="468" y1="220" x2="468" y2="455" style="stroke-width:18"/>'),
    "docs-roadmap": (DEV,
        '<path class="ink" d="M180 470 Q300 420 400 455 T620 430" style="stroke-width:16;stroke-dasharray:28 24"/>'
        '<line class="ink" x1="300" y1="125" x2="300" y2="430"/>'
        '<path class="fill" d="M300 135 H560 L505 210 L560 285 H300 Z"/>'),
}
