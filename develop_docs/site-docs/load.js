// Writes the site documentation into the site's database as `page` entries.
//
//   mongosh "mongodb://localhost:27017/<db>" develop_docs/site-docs/load.js
//
// Idempotent: each page is found by its link and replaced in place (its _id
// and created_by are kept), so running it again after editing a page file only
// updates what changed. Entries that are not documentation are never touched.
//
// Optional, set with --eval before the script:
//   var only = "docs-entry-editor";   // load one page (plus the indexes)
//   var authorEmail = "me@site";      // the author recorded on the pages
//                                     // (default: the first Administrador)

const fs = require("fs");
const path = require("path");

load(path.join(__dirname, "lib.js"));
load(path.join(__dirname, "manifest.js"));

const uploadedFile = path.join(__dirname, "screenshots", "uploaded.json");
DOCS.uploaded = fs.existsSync(uploadedFile) ? JSON.parse(fs.readFileSync(uploadedFile, "utf8")) : {};

const pagesDir = path.join(__dirname, "pages");
fs.readdirSync(pagesDir).filter(f => f.endsWith(".js")).sort().forEach(f => {
    load(path.join(pagesDir, f));
});

const author = (typeof authorEmail !== "undefined")
    ? db.users.findOne({ email: authorEmail })
    : db.users.findOne({ role: "admin" }, { sort: { _id: 1 } });
if (!author) throw new Error("no author: set authorEmail to an existing user's email");

const date = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
const onlyLink = (typeof only !== "undefined") ? only : null;

print("Documentation pages written: " + Object.keys(DOCS.pages).length +
      " of " + Object.keys(MANIFEST.pages).length);

Object.keys(DOCS.pages).forEach(link => {
    if (onlyLink && link !== onlyLink) return;
    upsertPage(composePage(link), author._id, date);
});
upsertPage(composeGuideIndex("guide"), author._id, date);
upsertPage(composeGuideIndex("dev"), author._id, date);
upsertPage(composeHub(), author._id, date);
