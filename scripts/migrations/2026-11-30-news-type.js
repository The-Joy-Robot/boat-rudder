// Turns the blog entries of one category into news (type "news"), for a
// site that kept its news as blog posts in a "News" category before the
// news section existed.
//
//   mongosh "mongodb://localhost:27017/<mongodb_db>" \
//     --eval 'var category = "News"' scripts/migrations/2026-11-30-news-type.js
//
// `category` is the category's name in any language ("News", "Noticias").
// Add `var dropCategory = true` to the --eval to also take that category off
// the entries moved - as news, being in "News" says nothing more. The
// category itself is never deleted.
//
// Their visits move along (entry_visits_daily: entry_type "blog" -> "news"),
// so the news' category ranking starts with their history. Their old
// /blog/<link> addresses answer a 301 to /news/<link>. Running it again is
// a no-op.

if (typeof category === 'undefined' || !category) {
  print('Name the category: --eval \'var category = "News"\'');
  quit(1);
}
var drop = typeof dropCategory !== 'undefined' && dropCategory === true;

var cat = null;
db.entry_categories.find().forEach(function (c) {
  var names = c.name || {};
  for (var lang in names) if (names[lang] === category) cat = c;
});
if (!cat) {
  print('No category is called "' + category + '" in any language.');
  quit(1);
}

var moved = 0, visits = 0;
db.entries.find({ type: 'blog', categories: cat._id }).forEach(function (e) {
  var update = { $set: { type: 'news' } };
  if (drop) update.$pull = { categories: cat._id };
  db.entries.updateOne({ _id: e._id, type: 'blog' }, update);
  moved++;

  // A day's bucket is keyed "<type>__<slug>__<date>": a new one for news,
  // added to any news bucket already there, then the blog one goes.
  db.entry_visits_daily.find({ entry_type: 'blog', slug: e.link }).forEach(function (v) {
    var inc = { total: v.total || 0 };
    for (var k in (v.by_epoch || {})) inc['by_epoch.' + k] = v.by_epoch[k];
    db.entry_visits_daily.updateOne(
      { _id: 'news__' + v.slug + '__' + v.date },
      { $setOnInsert: { date: v.date, year: v.year, month: v.month, week: v.week,
                        entry_type: 'news', slug: v.slug },
        $inc: inc },
      { upsert: true });
    db.entry_visits_daily.deleteOne({ _id: v._id });
    visits++;
  });
  print('news: ' + e.link);
});
print(moved + ' entries are news now, ' + visits + ' days of visits moved' +
      (drop ? '; "' + category + '" taken off them' : ''));
