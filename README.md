# Boat Rudder

**One website for every browser in the history of the web.**

[![Version](https://img.shields.io/badge/version-1.0.0-0a7?style=flat-square)](CHANGELOG.md)
[![Written in C17](https://img.shields.io/badge/C-17-555?style=flat-square)](develop_docs/reference/style-guide.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-a33?style=flat-square)](LICENSE)

[Español](LEAME.md)

<p align="center">
  <img src="develop_docs/images/epoch-3.jpg" alt="A Boat Rudder site in a current browser, with the dark theme" width="820">
</p>

Boat Rudder is a web server and content management system written in C. It has one unusual
goal: a site built with it should open in **any browser ever made**. That means the line-mode
browser of 1991, NCSA Mosaic on Windows 3.1, Netscape 4, a Nokia 7110 phone over WAP, and the
browser you are using now.

It does not do this with a "lite" version of the site. Each page is rendered on the fly, for each
visitor, in the simplest markup that visitor's browser can read. The same articles, menu, theme
and comments reach a 1993 computer as HTML 3.2 tables and reach a phone as compiled WML.

---

## The idea

Most of the old web is gone, and the machines that browsed it can no longer open today's sites.
A 1996 computer does not fail on a modern page because it is slow. It fails because it has never
heard of CSS, UTF-8 or HTTPS.

Boat Rudder lets collectors, museums and retro-computing communities publish a living site that
those machines can still use. It also works as a modern site for everyone else. You write in a
current browser, and every visitor gets something their machine can show.

## Five epochs, one site

The server reads each request's User-Agent and assigns it one of five **epochs**. Each epoch has
its own templates and rules:

| Epoch | Built for | What it gets | Browsers |
|---|---|---|---|
| **3** Modern | 2021 onward | HTML5, CSS grid, JavaScript | Chrome, Firefox, Safari, Edge |
| **2** Middle | 1997-2006 | HTML 4.01, inline CSS1 | Netscape 4, Internet Explorer 5 |
| **1** Early | 1993-1996 | HTML 3.2 tables and `<font>`, Latin-1 | NCSA Mosaic, Netscape 2 |
| **0** Text | 1991 onward | HTML 2.0, plain text, even HTTP/0.9 | Line Mode Browser, Lynx, Cello |
| **-1** WAP | 1999-2005 | WML 1.1, compiled to WBXML | Nokia 7110, UP.Browser |

<table>
  <tr>
    <td align="center" width="50%"><img src="develop_docs/images/epoch-2.jpg" alt="Epoch 2"><br><sub><b>Epoch 2</b>: HTML 4.01 and CSS1, as Internet Explorer 5 shows it</sub></td>
    <td align="center" width="50%"><img src="develop_docs/images/epoch-1.jpg" alt="Epoch 1"><br><sub><b>Epoch 1</b>: HTML 3.2, no CSS, as NCSA Mosaic shows it</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="develop_docs/images/epoch-0.gif" alt="Epoch 0"><br><sub><b>Epoch 0</b>: text, as Lynx shows it</sub></td>
    <td align="center"><img src="develop_docs/images/epoch-wap.jpg" alt="WAP"><br><sub><b>WAP</b>: WML on a Palm screen with Neomar</sub></td>
  </tr>
</table>

When an old browser cannot show something, Boat Rudder offers an alternative instead of leaving
a hole:

- **Videos, pictures and galleries** become **QR codes**, which you scan with the phone sitting
  next to the old machine. On text browsers the QR codes are drawn with characters.
- **Source code** is syntax-highlighted on the server in 22 languages, from C and Python to 6502
  assembly and BASIC. Each epoch gets the colors it can draw.
- **Accented text** is sent as Latin-1 to browsers that predate Unicode.
- **WAP phones / Palm** get pages split into single-packet decks. A built-in WAP 1.x gateway serves them
  to real devices over UDP.

The rules that decide each browser's epoch are data, not code. You can test and change them from
the dashboard.

---

## What it does

**For readers**

- A blog, a news section and pages, with categories, search and a `/content` overview
- Comments from every epoch, with email confirmation and a built-in challenge (no third-party captcha)
- Several languages per site, and dark and light themes the visitor can choose
- No tracking cookies. Analytics count visits by day, epoch, browser, system and country, and
  never store IP addresses.

**For writers**

- A visual editor that shows the page as it will be published. It has 16 block types: text,
  images, galleries, tables, code, terminal sessions, YouTube videos, related articles and more.
- Drafts, autosave, and translation of an entry into the site's other languages
- A media library that makes every size each epoch needs (JPEG for modern browsers, small GIFs
  for old ones) from a single upload
- An image editor in the library: crop, hide sensitive areas, draw, write text, rotate, adjust the
  color and remove the background

**For administrators**

- Five roles: Administrator, Author, Moderator, read-only Viewer, and Commenter
- A theme customizer with a live preview for each epoch: colors, logo, banner, footer, fonts and CSS
- A preview of any page as each epoch renders it, without old hardware
- Signed updates from the dashboard, with rollback
- Extensions: separate programs that add their own pages to the dashboard, updated and restarted
  with one click

**Under the hood**

- A single C17 binary on POSIX threads. It needs MongoDB, OpenSSL, libsodium, libqrencode and libcurl.
- Optional HTTPS, anti-DDoS limits, CSRF protection, Argon2id passwords
- Runs alone or behind a layer-4 proxy (PROXY protocol v1/v2)

<table>
  <tr>
    <td align="center" width="50%"><img src="develop_docs/images/editor-overview.jpg" alt="Entry editor"><br><sub>The entry editor</sub></td>
    <td align="center" width="50%"><img src="develop_docs/images/customizer.jpg" alt="Theme customizer"><br><sub>The theme customizer, epoch by epoch</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="develop_docs/images/epoch-preview.jpg" alt="Epoch preview"><br><sub>Previewing the site as epoch 1</sub></td>
    <td align="center"><img src="develop_docs/images/analytics.jpg" alt="Analytics"><br><sub>Visits per epoch, without cookies</sub></td>
  </tr>
</table>

---

## Quick start

On Debian or Ubuntu, with MongoDB already running:

```bash
sudo apt install cmake gcc pkg-config libssl-dev libmongoc-dev libsodium-dev libqrencode-dev libcurl4-openssl-dev
./boat_rudder_builder.sh compiledebug rundebug
```

The server reads `configs/settings.conf` and serves `html/`. That file holds a development
machine's values (port 80, HTTPS on), so copy it to `configs/local.conf`, adjust the copy, and run
it with `rundebug@local`. Every key is documented in
[configuration.md](develop_docs/reference/configuration.md).

There is no setup wizard: the first administrator account goes straight into the database. The
*Quick start* page of the site documentation (below) shows how, step by step.
[scripts.md](develop_docs/reference/scripts.md) covers macOS, Fedora and installing as a systemd
service.

---

## Documentation

- **Site documentation**: a user guide and a developer guide, in English and Spanish, published as
  pages of a Boat Rudder site. Their sources are in
  [develop_docs/site-docs/](develop_docs/site-docs/), and one command loads them into any site.
- **[Project overview](develop_docs/boat-rudder.md)**: the server, the epoch strategy, the
  request lifecycle and the roadmap.
- **[Reference](develop_docs/reference/)**: one document per subsystem, covering routes, data
  model, rendering, themes, security, the WAP gateway and extensions.
- **[CHANGELOG](CHANGELOG.md)**: what changed in each release.

## Roadmap

These are next, in order of priority:

1. RSS and JSON feeds
2. A news and blog API for client applications
3. A RealPlayer video server
4. Content and comments through a Micro-BBS
5. Chat over IRC

## Project layout

```
src/            the server: web_server, html_builder, modules, db, utils, wap_gateway, extensions
html/           templates, themes, assets and the site's uploaded content
configs/        settings.conf
scripts/        build, run, install, update and backup scripts
sdk/            brext, the C SDK for extensions
tests/          unit tests (ctest)
develop_docs/   overview, reference, plans, diagrams and the site documentation
```

---

## License

MIT. See [LICENSE](LICENSE).

## Contact

**Jonathan Pablo Toledo Moya**
info@thejoyrobot.com
