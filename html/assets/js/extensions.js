// /dashboard/settings/extensions (extensions/list_epoch3.html): keeps the
// table in step with the extensions' processes. Polls GET
// /dashboard/api/extensions - every second while one starts or stops, every
// five otherwise, not at all while the tab is hidden - and swaps the rows in,
// rendered by the server, when they differ.
(function () {
  'use strict';

  var CHANGING_MS = 1000;
  var SETTLED_MS = 5000;

  var tbody = document.getElementById('extensions-rows');
  if (!tbody) return;

  var shown = null;      // the rows on screen, as the server sent them
  var timer = null;
  var submitting = false;

  // One click per action; the answer is this page again.
  tbody.addEventListener('submit', function () {
    submitting = true;
    clearTimeout(timer);
    // After the submit has gone out with its fields.
    setTimeout(function () {
      tbody.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    }, 0);
  });

  // Back to this page from the browser's cache, with its buttons off.
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) location.reload();
  });

  // The focused button may be replaced: focus the same one in the new rows.
  function focusKey(el) {
    if (!el || !tbody.contains(el)) return null;
    return el.form ? el.form.getAttribute('action') : el.getAttribute('href');
  }
  function swap(rows) {
    var key = focusKey(document.activeElement);
    tbody.innerHTML = rows;
    if (!key) return;
    tbody.querySelectorAll('a, button').forEach(function (el) {
      if (focusKey(el) === key) el.focus();
    });
  }

  function schedule(ms) {
    clearTimeout(timer);
    if (!submitting && !document.hidden) timer = setTimeout(poll, ms);
  }

  function poll() {
    fetch('/dashboard/api/extensions', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (response) {
        // Signed out: the answer is the login page. Nothing left to follow.
        if (response.redirected) return null;
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(function (data) {
        if (!data || submitting) return;
        if (data.rows !== shown) {
          swap(data.rows);
          shown = data.rows;
        }
        schedule(data.changing ? CHANGING_MS : SETTLED_MS);
      })
      .catch(function () { schedule(SETTLED_MS); });   // server restarting
  }

  document.addEventListener('visibilitychange', function () { schedule(0); });
  schedule(CHANGING_MS);
})();
