// The media library's image editor: crop, blur, draw, highlight, text, rotate,
// color and background removal, all on a canvas in the browser. The markup is
// html/templates/dashboard/media/image-editor_epoch3.html; the media page
// (media_epoch3.html) loads this file on the first "Edit image" and calls
//
//   openImageEditor(dialog, { id, name, url }, function (mode, name) {})
//
// Edits are a list of operations over the original picture; undo goes back to
// the previous list and draws it again. Every measure in them is in the
// picture's own pixels, never the screen's.
(function () {
  'use strict';
  if (window.openImageEditor) return;

  // The server takes requests up to 10 MB (MAX_BODY_SIZE).
  var MAX_UPLOAD = 9.5 * 1024 * 1024;
  // Longest side of the copy sent to find the background.
  var CUTOUT_SIDE = 1600;
  var SWATCHES = {
    'pen-color': ['#000000', '#ffffff', '#e11d48', '#f97316', '#facc15', '#16a34a', '#2563eb', '#9333ea'],
    'text-color': ['#000000', '#ffffff', '#e11d48', '#f97316', '#facc15', '#16a34a', '#2563eb', '#9333ea'],
    'mark-color': ['#fde047', '#86efac', '#93c5fd', '#f9a8d4', '#fdba74']
  };

  function newCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  // ---- Operations ----------------------------------------------------------

  function drawStroke(ctx, op) {
    var p = op.points;
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = op.size;
    ctx.strokeStyle = ctx.fillStyle = op.color;
    if (op.multiply) ctx.globalCompositeOperation = 'multiply';
    ctx.beginPath();
    if (p.length === 1) {
      ctx.arc(p[0].x, p[0].y, op.size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.moveTo(p[0].x, p[0].y);
      for (var i = 1; i < p.length; i++) ctx.lineTo(p[i].x, p[i].y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Where a text's lines and box go. The box starts at op.x, op.y; the lines
  // sit in it as a browser sets them at LINE_HEIGHT, so what was typed in the
  // textarea stays in place when it is drawn.
  var LINE_HEIGHT = 1.25;
  // How far around a text, in screen pixels, it can still be taken; the same
  // as .boat-rudder-image-editor__text::before.
  var TEXT_EDGE = 12;
  var measuring = document.createElement('canvas').getContext('2d');

  function textFont(op, size) { return (op.bold ? 'bold ' : '') + size + 'px ' + op.font; }

  function textLayout(op) {
    var lines = op.text.split('\n'), line = op.size * LINE_HEIGHT, width = 0;
    measuring.font = textFont(op, op.size);
    lines.forEach(function (l) { width = Math.max(width, measuring.measureText(l).width); });
    var m = measuring.measureText('Mg');
    var up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent;
    var pad = op.size * 0.3;
    return {
      lines: lines, line: line, pad: pad, baseline: (line - up - down) / 2 + up,
      textW: width, textH: line * lines.length,
      w: width + pad * 2, h: line * lines.length + pad * 2
    };
  }

  function drawText(ctx, op) {
    var l = textLayout(op);
    ctx.save();
    if (op.box) {
      ctx.fillStyle = op.box;
      ctx.fillRect(op.x, op.y, l.w, l.h);
    }
    ctx.font = textFont(op, op.size);
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = op.color;
    l.lines.forEach(function (s, i) { ctx.fillText(s, op.x + l.pad, op.y + l.pad + i * l.line + l.baseline); });
    ctx.restore();
  }

  // Replaces the area with the average colors of a few large cells, spread
  // smoothly: what was there is gone from the pixels, not only hard to read
  // (a gaussian blur can be undone). `cells` is how many fit its short side.
  function blurArea(ctx, r, cells) {
    var size = Math.max(Math.min(r.w, r.h) / cells, 8);
    var nx = Math.max(1, Math.round(r.w / size)), ny = Math.max(1, Math.round(r.h / size));
    var data = ctx.getImageData(r.x, r.y, r.w, r.h).data;
    var sums = new Float64Array(nx * ny * 5);
    for (var y = 0, i = 0; y < r.h; y++) {
      var row = Math.floor(y * ny / r.h) * nx;
      for (var x = 0; x < r.w; x++, i += 4) {
        var s = (row + Math.floor(x * nx / r.w)) * 5, a = data[i + 3];
        sums[s] += data[i] * a;
        sums[s + 1] += data[i + 1] * a;
        sums[s + 2] += data[i + 2] * a;
        sums[s + 3] += a;
        sums[s + 4]++;
      }
    }
    var small = newCanvas(nx, ny), sctx = small.getContext('2d');
    var out = sctx.createImageData(nx, ny);
    for (var c = 0; c < nx * ny; c++) {
      var alpha = sums[c * 5 + 3];
      for (var k = 0; k < 3; k++) out.data[c * 4 + k] = alpha ? sums[c * 5 + k] / alpha : 0;
      out.data[c * 4 + 3] = alpha / sums[c * 5 + 4];
    }
    sctx.putImageData(out, 0, 0);
    ctx.clearRect(r.x, r.y, r.w, r.h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(small, r.x, r.y, r.w, r.h);
  }

  // The same math as the CSS filter that previews it: brightness(), then
  // contrast(), then saturate(). (Safari has no filter on canvas contexts.)
  function adjustColor(ctx, w, h, op) {
    var img = ctx.getImageData(0, 0, w, h), d = img.data, lut = new Uint8ClampedArray(256), s = op.saturation;
    for (var v = 0; v < 256; v++) lut[v] = (clamp(v * op.brightness, 0, 255) - 127.5) * op.contrast + 127.5;
    for (var i = 0; i < d.length; i += 4) {
      var r = lut[d[i]], g = lut[d[i + 1]], b = lut[d[i + 2]];
      var gray = (0.213 * r + 0.715 * g + 0.072 * b) * (1 - s);
      d[i] = gray + r * s;
      d[i + 1] = gray + g * s;
      d[i + 2] = gray + b * s;
    }
    ctx.putImageData(img, 0, 0);
  }

  // Applies `op` to `canvas`; returns it, or a new one of another size.
  function apply(canvas, op) {
    var w = canvas.width, h = canvas.height, ctx = canvas.getContext('2d'), out, octx;
    switch (op.type) {
    case 'crop':
      out = newCanvas(op.w, op.h);
      out.getContext('2d').drawImage(canvas, -op.x, -op.y);
      return out;
    case 'rotate':
      out = newCanvas(h, w);
      octx = out.getContext('2d');
      octx.translate(op.dir > 0 ? h : 0, op.dir > 0 ? 0 : w);
      octx.rotate(op.dir * Math.PI / 2);
      octx.drawImage(canvas, 0, 0);
      octx.resetTransform(); // the next operation draws on this same context
      return out;
    case 'flip':
      out = newCanvas(w, h);
      octx = out.getContext('2d');
      octx.translate(op.horizontal ? w : 0, op.horizontal ? 0 : h);
      octx.scale(op.horizontal ? -1 : 1, op.horizontal ? 1 : -1);
      octx.drawImage(canvas, 0, 0);
      octx.resetTransform();
      return out;
    case 'stroke':
      drawStroke(ctx, op);
      return canvas;
    case 'text':
      drawText(ctx, op);
      return canvas;
    case 'blur':
      blurArea(ctx, op, op.cells);
      return canvas;
    case 'solid':
      ctx.fillStyle = op.color;
      ctx.fillRect(op.x, op.y, op.w, op.h);
      return canvas;
    case 'color':
      adjustColor(ctx, w, h, op);
      return canvas;
    case 'cutout':
      ctx.save();
      ctx.imageSmoothingQuality = 'high';
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(op.mask, 0, 0, w, h);
      ctx.globalCompositeOperation = 'destination-over';
      ctx.fillStyle = op.color;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      return canvas;
    }
    return canvas;
  }

  // ---- Helpers -------------------------------------------------------------

  function loadImage(url) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('The image could not be loaded.')); };
      img.src = url;
    });
  }

  function toBlob(canvas, type, quality) {
    return new Promise(function (resolve) { canvas.toBlob(resolve, type, quality); });
  }

  function onWhite(canvas) {
    var c = newCanvas(canvas.width, canvas.height), ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(canvas, 0, 0);
    return c;
  }

  // A 2xx response, else the server's plain-text reason. A page of the login
  // (an ended session redirects to it) is no reason to show.
  function okOrThrow(r) {
    if (r.ok && !r.redirected) return r;
    if (r.redirected) throw new Error('Your session has ended: sign in again in another tab, then retry.');
    return r.text().then(function (text) {
      throw new Error(text && text.length < 300 && text.indexOf('<') < 0 ? text : 'The server answered ' + r.status + '.');
    });
  }

  // How many frames a GIF has, up to 2: one graphic control block each.
  function isAnimatedGif(bytes) {
    var frames = 0;
    for (var i = 0; i + 7 < bytes.length && frames < 2; i++)
      if (bytes[i] === 0x21 && bytes[i + 1] === 0xF9 && bytes[i + 2] === 4 && bytes[i + 7] === 0) frames++;
    return frames > 1;
  }

  // ---- The editor ----------------------------------------------------------

  function Editor(dialog) {
    var self = this;
    this.dialog = dialog;
    this.parts = {};
    dialog.querySelectorAll('[data-part]').forEach(function (el) { self.parts[el.dataset.part] = el; });

    dialog.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn || self.busy) return;
      if (btn.dataset.tool) self.setTool(btn.dataset.tool);
      else if (btn.dataset.action) self.action(btn.dataset.action);
    });
    // A phone's back gesture; the Escape key comes through key().
    dialog.addEventListener('cancel', function (e) {
      e.preventDefault();
      if (!self.busy) self.escape();
    });
    // The page behind has shortcuts of its own.
    dialog.addEventListener('keydown', function (e) { self.key(e); e.stopPropagation(); });
    dialog.addEventListener('keyup', function (e) { e.stopPropagation(); });
    dialog.addEventListener('input', function (e) { if (e.target.dataset.field) self.fieldChanged(e.target.dataset.field); });

    var stage = this.parts.stage;
    stage.addEventListener('pointerdown', function (e) { self.down(e); });
    stage.addEventListener('pointermove', function (e) { self.move(e); });
    stage.addEventListener('pointerup', function (e) { self.up(e); });
    stage.addEventListener('pointercancel', function () { self.cancelDrag(); });
    stage.addEventListener('pointerleave', function () { if (!self.drag) self.parts.brush.hidden = true; });
    stage.addEventListener('dblclick', function () { if (self.tool === 'crop' && !self.busy) self.applyCrop(); });
    stage.addEventListener('wheel', function (e) {
      if (!e.ctrlKey) return;
      e.preventDefault();
      self.zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15, e);
    }, { passive: false });
    this.parts.textarea.addEventListener('input', function () {
      if (!self.typing) return;
      self.typing.text = this.value;
      self.placeText();
      self.refreshButtons();
    });
    new ResizeObserver(function () { requestAnimationFrame(function () { self.layout(); }); }).observe(stage);

    Object.keys(SWATCHES).forEach(function (field) {
      var box = dialog.querySelector('[data-swatches="' + field + '"]');
      SWATCHES[field].forEach(function (color) {
        var b = document.createElement('button');
        b.type = 'button';
        b.style.backgroundColor = color;
        b.dataset.color = color;
        b.title = color;
        b.setAttribute('aria-label', 'Color ' + color);
        b.addEventListener('click', function () { self.field(field).value = color; self.fieldChanged(field); });
        box.appendChild(b);
      });
    });

    var cutout = dialog.dataset.cutout;
    this.show('cutout-on', !!cutout);
    this.show('cutout-off', !cutout);
    this.show('cutout-external', cutout === 'removebg');
  }

  var E = Editor.prototype;

  E.field = function (name) { return this.dialog.querySelector('[data-field="' + name + '"]'); };
  E.text = function (name, value) { this.dialog.querySelector('[data-text="' + name + '"]').textContent = value; };
  E.show = function (name, on) {
    this.dialog.querySelectorAll('[data-show="' + name + '"]').forEach(function (el) { el.hidden = !on; });
  };
  E.status = function (message, isError) {
    this.text('status', message || '');
    this.dialog.querySelector('[data-text="status"]')
      .classList.toggle('boat-rudder-image-editor__status--error', !!isError);
  };

  E.open = function (item, onSaved) {
    var self = this;
    this.item = item;
    this.onSaved = onSaved;
    this.ops = [];       // never changed in place: `history` keeps the lists before it
    this.history = [];
    this.redone = [];
    this.source = this.canvas = this.crop = this.drag = this.lastPoint = null;
    this.typing = null;
    this.parts.text.hidden = true;
    this.zoom = 0;   // fit
    this.isGif = /\.gif$/i.test(item.name);
    this.parts.picture.textContent = '';
    this.resetColor();
    this.text('name', item.name);
    this.text('dims', '');
    this.setTool('crop');
    this.dialog.showModal();
    this.setBusy('Loading...');

    var note = '', session = this.session = {};
    fetch(item.url, { cache: 'no-store' }).then(okOrThrow).then(function (r) { return r.blob(); })
      .then(function (blob) {
        var url = URL.createObjectURL(blob);
        var animated = self.isGif
          ? blob.arrayBuffer().then(function (b) { return isAnimatedGif(new Uint8Array(b)); }) : false;
        return Promise.all([loadImage(url), animated]).finally(function () { URL.revokeObjectURL(url); });
      })
      .then(function (loaded) {
        if (self.session !== session) return;
        var img = loaded[0];
        if (loaded[1]) note = 'This GIF is animated: the edited picture keeps only its first frame.';
        var c = newCanvas(img.naturalWidth, img.naturalHeight), ctx = c.getContext('2d');
        // Past a browser's size limit a canvas silently stays blank, and
        // saving would replace the picture with nothing.
        if (ctx) { ctx.fillRect(c.width - 1, c.height - 1, 1, 1); }
        if (!ctx || ctx.getImageData(c.width - 1, c.height - 1, 1, 1).data[3] !== 255)
          throw new Error('This image is too large for this browser to edit.');
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0);
        self.source = c;
        var side = Math.max(c.width, c.height), max = Math.max(50, Math.round(side / 15));
        self.field('pen-size').max = self.field('mark-size').max = max;
        self.field('pen-size').value = Math.max(2, Math.round(side / 250));
        self.field('mark-size').value = Math.max(8, Math.round(side / 45));
        self.field('text-size').max = Math.max(100, Math.round(side / 5));
        self.field('text-size').value = Math.max(12, Math.round(side / 22));
        ['pen-size', 'mark-size', 'text-size', 'pen-color', 'mark-color', 'text-color', 'text-box', 'blur-mode'].forEach(function (f) { self.fieldChanged(f); });
        self.setBusy('');
        self.render();
        self.status(note);
      })
      .catch(function (err) {
        if (self.session !== session) return;
        self.setBusy('');
        self.status(err.message, true);
      });
  };

  E.close = function () {
    this.session = null;
    this.dialog.close();
    // Full-size pictures are large: don't keep them until the next edit.
    this.source = this.canvas = this.typing = null;
    this.ops = [];
    this.history = [];
    this.redone = [];
    this.parts.picture.textContent = '';
    this.parts.overlay.width = this.parts.overlay.height = 0;
  };

  E.setBusy = function (message) {
    this.busy = !!message;
    this.status(message);
    this.refreshButtons();
  };

  E.changed = function () { return this.ops.length > 0 || this.colorPending() || this.textPending(); };

  E.refreshButtons = function () {
    var self = this, ready = !this.busy && !!this.canvas;
    function set(action, on) {
      var b = self.dialog.querySelector('[data-action="' + action + '"]');
      b.disabled = !on;
    }
    set('undo', ready && (this.history.length > 0 || this.changed()));
    set('redo', ready && this.redone.length > 0);
    set('copy', ready && this.changed());
    set('replace', ready && this.changed());
    set('close', !this.busy || !this.canvas);
    set('crop', ready && !!this.crop);
    set('cutout', ready);
    set('text-apply', ready && this.textPending());
    set('color-apply', ready && this.colorPending());
    set('color-reset', ready && this.colorPending());

    // A button just disabled, or the textarea just hidden, had the focus:
    // without it the keys (Ctrl+Z, Escape) would no longer reach the editor.
    var focused = document.activeElement;
    if (this.dialog.open && (!this.dialog.contains(focused) || focused.disabled || !focused.offsetParent))
      this.parts.stage.focus({ preventScroll: true });
  };

  // ---- Drawing the picture -------------------------------------------------

  // From the original through every operation, but a text being edited.
  E.render = function () {
    var hidden = this.typing && this.typing.before;
    var c = newCanvas(this.source.width, this.source.height);
    c.getContext('2d').drawImage(this.source, 0, 0);
    this.ops.forEach(function (op) { if (op !== hidden) c = apply(c, op); });
    this.showCanvas(c);
  };

  E.showCanvas = function (c) {
    if (this.canvas !== c || !c.parentNode) {
      this.canvas = c;
      this.parts.picture.textContent = '';
      this.parts.picture.appendChild(c);
    }
    var overlay = this.parts.overlay;
    if (overlay.width !== c.width || overlay.height !== c.height) {
      overlay.width = c.width;
      overlay.height = c.height;
      this.setCrop(null);
      this.lastPoint = null;
    }
    this.clearOverlay();
    this.text('dims', c.width + ' x ' + c.height + ' px');
    this.layout();
    this.refreshButtons();
  };

  E.clearOverlay = function () {
    var o = this.parts.overlay;
    o.getContext('2d').clearRect(0, 0, o.width, o.height);
  };

  // A new list of operations, as one step of undo.
  E.setOps = function (ops) {
    this.history.push(this.ops);
    this.ops = ops;
    this.redone = [];
    this.status('');
  };

  E.push = function (op) {
    this.setOps(this.ops.concat(op));
    this.showCanvas(apply(this.canvas, op));
  };

  E.undo = function () {
    if (this.colorPending()) { this.resetColor(); return; }
    if (this.typing) { this.dropText(); return; }
    if (!this.history.length) return;
    this.redone.push(this.ops);
    this.ops = this.history.pop();
    this.lastPoint = null;
    this.render();
  };

  E.redo = function () {
    this.commitPending();
    if (!this.redone.length) return;
    this.history.push(this.ops);
    this.ops = this.redone.pop();
    this.lastPoint = null;
    this.render();
  };

  // ---- View ----------------------------------------------------------------

  E.scale = function () {
    var stage = this.parts.stage, c = this.canvas;
    if (this.zoom) return this.zoom;
    return Math.max(0.01, Math.min(1, (stage.clientWidth - 32) / c.width, (stage.clientHeight - 32) / c.height));
  };

  E.layout = function () {
    if (!this.canvas) return;
    var s = this.scale(), wrap = this.parts.wrap;
    wrap.style.width = Math.max(1, this.canvas.width * s) + 'px';
    wrap.style.height = Math.max(1, this.canvas.height * s) + 'px';
    this.text('zoom', Math.round(s * 100) + '%');
    this.placeCrop();
    this.placeText();
  };

  // Keeps the point under the pointer (or the middle) where it is.
  E.zoomBy = function (factor, e) {
    if (!this.canvas) return;
    var stage = this.parts.stage, box = stage.getBoundingClientRect();
    var cx = e ? e.clientX : box.left + box.width / 2, cy = e ? e.clientY : box.top + box.height / 2;
    var p = this.point({ clientX: cx, clientY: cy });
    this.zoom = clamp(this.scale() * factor, 0.05, 8);
    this.layout();
    var r = this.parts.wrap.getBoundingClientRect(), s = this.zoom;
    stage.scrollLeft += r.left + p.x * s - cx;
    stage.scrollTop += r.top + p.y * s - cy;
  };

  // The event's position in the picture's pixels, possibly outside it.
  E.point = function (e) {
    var r = this.parts.wrap.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * this.canvas.width / r.width,
      y: (e.clientY - r.top) * this.canvas.height / r.height
    };
  };

  E.place = function (el, r) {
    var w = this.canvas.width, h = this.canvas.height;
    el.style.left = r.x / w * 100 + '%';
    el.style.top = r.y / h * 100 + '%';
    el.style.width = r.w / w * 100 + '%';
    el.style.height = r.h / h * 100 + '%';
  };

  // ---- Tools ---------------------------------------------------------------

  E.setTool = function (tool) {
    if (this.canvas) this.commitPending();
    this.tool = tool;
    this.cancelDrag();
    this.lastPoint = null;
    this.setCrop(null);
    this.parts.brush.hidden = true;
    this.parts.stage.dataset.tool = tool;
    this.parts.wrap.style.cursor = '';
    this.parts.overlay.classList.toggle('boat-rudder-image-editor__overlay--mark', tool === 'mark');
    this.dialog.querySelectorAll('[data-tool]').forEach(function (b) {
      if (b.tagName !== 'BUTTON') return;
      b.classList.toggle('boat-rudder-btn--active', b.dataset.tool === tool);
      b.classList.toggle('boat-rudder-btn--ghost', b.dataset.tool !== tool);
      b.setAttribute('aria-pressed', String(b.dataset.tool === tool));
    });
    this.dialog.querySelectorAll('[data-panel]').forEach(function (p) { p.hidden = p.dataset.panel !== tool; });
  };

  E.action = function (name) {
    if (name === 'close') { this.requestClose(); return; }
    if (!this.canvas) return;
    switch (name) {
    case 'undo': this.undo(); break;
    case 'redo': this.redo(); break;
    case 'crop': this.applyCrop(); break;
    case 'rotate-left': this.push({ type: 'rotate', dir: -1 }); break;
    case 'rotate-right': this.push({ type: 'rotate', dir: 1 }); break;
    case 'flip-h': this.push({ type: 'flip', horizontal: true }); break;
    case 'flip-v': this.push({ type: 'flip', horizontal: false }); break;
    case 'text-apply': this.commitText(); break;
    case 'color-reset': this.resetColor(); break;
    case 'color-apply': this.commitColor(); break;
    case 'cutout': this.cutout(); break;
    case 'zoom-in': this.zoomBy(1.25); break;
    case 'zoom-out': this.zoomBy(0.8); break;
    case 'zoom-fit': this.zoom = 0; this.layout(); break;
    case 'copy': case 'replace': this.save(name); break;
    }
  };

  E.fieldChanged = function (name) {
    var value = this.field(name).value, self = this;
    var output = this.dialog.querySelector('[data-output="' + name + '"]');
    if (output) output.textContent = /-size$/.test(name) ? value + ' px' : value;
    if (SWATCHES[name])
      this.dialog.querySelectorAll('[data-swatches="' + name + '"] button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.color === value));
      });
    if (name === 'blur-mode') this.show('solid', value === 'solid');
    if (name === 'text-box') this.show('text-box', this.field(name).checked);
    if (!this.canvas || this.busy) return;

    if (name === 'ratio') {
      var ratio = this.ratio();
      if (ratio) {
        var c = this.canvas, box = this.crop || { x: 0, y: 0, w: c.width, h: c.height };
        var w = Math.min(box.w, box.h * ratio), h = w / ratio;
        this.setCrop({ x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w: w, h: h });
      }
    } else if (/^text-/.test(name)) {
      this.styleText();
    } else if (/^crop-/.test(name)) {
      this.cropFromFields(name);
    } else if (name === 'brightness' || name === 'contrast' || name === 'saturation') {
      var f = this.colorValues();
      this.canvas.style.filter = 'brightness(' + f.brightness + ') contrast(' + f.contrast + ') saturate(' + f.saturation + ')';
      this.refreshButtons();
    } else if (name === 'cutout-color') {
      // The last thing done was removing the background: another color for it.
      var last = self.ops[self.ops.length - 1];
      if (last && last.type === 'cutout') {
        self.ops = self.ops.slice(0, -1).concat(Object.assign({}, last, { color: value }));
        this.render();
      }
    }
  };

  // Color: the sliders preview through CSS; Apply, another tool or saving
  // turns them into an operation.
  E.colorValues = function () {
    var self = this;
    function factor(name) { return 1 + Number(self.field(name).value) / 100; }
    return { type: 'color', brightness: factor('brightness'), contrast: factor('contrast'), saturation: factor('saturation') };
  };
  E.colorPending = function () {
    var f = this.colorValues();
    return f.brightness !== 1 || f.contrast !== 1 || f.saturation !== 1;
  };
  E.resetColor = function () {
    var self = this;
    ['brightness', 'contrast', 'saturation'].forEach(function (f) {
      self.field(f).value = 0;
      self.dialog.querySelector('[data-output="' + f + '"]').textContent = '0';
    });
    if (this.canvas) this.canvas.style.filter = '';
    this.refreshButtons();
  };
  E.commitColor = function () {
    if (!this.colorPending()) return;
    var op = this.colorValues();
    this.resetColor();
    this.push(op);
  };

  // ---- Text ----------------------------------------------------------------

  // `typing` is the text being written, a 'text' operation shown in the
  // textarea until it is applied: by a click outside, another tool, saving,
  // Ctrl+Enter or Apply.
  E.textPending = function () { return !!this.typing && this.typing.text.trim() !== ''; };

  E.commitPending = function () {
    this.commitColor();
    this.commitText();
  };

  E.styleText = function () {
    var t = this.typing;
    if (!t) return;
    t.font = this.field('text-font').value;
    t.color = this.field('text-color').value;
    t.size = Number(this.field('text-size').value);
    t.bold = this.field('text-bold').checked;
    t.box = this.field('text-box').checked ? this.field('text-box-color').value : '';
    this.placeText();
  };

  // The applied text at a point, the topmost one, or null. Those from before
  // a crop or a rotation are left out: the picture moved since.
  E.textAt = function (p) {
    var edge = TEXT_EDGE / this.scale();
    for (var i = this.ops.length - 1; i >= 0; i--) {
      var op = this.ops[i];
      if (op.type === 'crop' || op.type === 'rotate' || op.type === 'flip') return null;
      if (op.type !== 'text') continue;
      var l = textLayout(op);
      if (p.x >= op.x - edge && p.y >= op.y - edge && p.x < op.x + l.w + edge && p.y < op.y + l.h + edge) return op;
    }
    return null;
  };

  // The pointer over an applied text, as over the one being typed: the
  // typing cursor on its letters, the hand on its edge.
  E.textCursor = function (p) {
    var op = this.textAt(p);
    if (!op) return '';
    var l = textLayout(op), x = p.x - op.x - l.pad, y = p.y - op.y - l.pad;
    return x >= 0 && y >= 0 && x < l.textW && y < l.textH ? 'text' : 'grab';
  };

  // The closed hand, wherever the pointer goes until it is released.
  E.setGrabbing = function (on) {
    this.dialog.classList.toggle('boat-rudder-image-editor--grabbing', on);
  };

  // Takes an applied text back into the textarea.
  E.editText = function (op) {
    var self = this;
    this.typing = Object.assign({}, op, { before: op });
    [['text-font', op.font], ['text-color', op.color], ['text-size', op.size],
     ['text-box-color', op.box || this.field('text-box-color').value]].forEach(function (f) { self.field(f[0]).value = f[1]; });
    this.field('text-bold').checked = op.bold;
    this.field('text-box').checked = !!op.box;
    this.parts.textarea.value = op.text;
    this.render();
    ['text-color', 'text-size', 'text-box'].forEach(function (f) { self.fieldChanged(f); });
  };

  // A new text, its first line centered on the pointer.
  E.startText = function (p) {
    this.typing = { type: 'text', x: 0, y: 0, text: '' };
    this.styleText();
    var size = textLayout(this.typing);
    this.typing.x = p.x - size.pad;
    this.typing.y = p.y - size.h / 2;
    this.parts.textarea.value = '';
    this.placeText();
    this.refreshButtons();
    this.parts.textarea.focus({ preventScroll: true });
  };

  E.placeText = function () {
    var t = this.typing, el = this.parts.text, area = this.parts.textarea;
    el.hidden = !t;
    if (!t || !this.canvas) return;
    var s = this.scale(), l = textLayout(t);
    el.style.left = t.x * s + 'px';
    el.style.top = t.y * s + 'px';
    el.style.padding = l.pad * s + 'px';
    el.style.backgroundColor = t.box || 'transparent';
    area.style.font = textFont(t, t.size * s);
    area.style.lineHeight = l.line * s + 'px';
    area.style.color = area.style.caretColor = t.color;
    area.style.width = Math.max(l.textW * s, 1) + 2 + 'px'; // room for the caret
    area.style.height = l.textH * s + 'px';
  };

  E.commitText = function () {
    var t = this.typing;
    if (!t) return;
    var pending = this.textPending(), before = t.before;
    this.typing = null;
    this.placeText();
    delete t.before;
    if (!before) {
      if (pending) this.push(t); else this.refreshButtons();
      return;
    }
    // An edited text keeps its place in the list; an emptied one leaves it.
    if (JSON.stringify(t) !== JSON.stringify(before)) {
      var i = this.ops.indexOf(before);
      this.setOps(this.ops.slice(0, i).concat(pending ? t : [], this.ops.slice(i + 1)));
    }
    this.render();
  };

  // Escape, Undo: a text that was already applied goes back as it was.
  E.dropText = function () {
    var before = this.typing.before;
    this.typing = null;
    this.placeText();
    if (before) this.render(); else this.refreshButtons();
  };

  // ---- Crop ----------------------------------------------------------------

  E.ratio = function () {
    var v = this.field('ratio').value;
    return v === 'original' ? this.canvas.width / this.canvas.height : Number(v) || 0;
  };

  // Whole pixels, inside the picture.
  E.setCrop = function (r) {
    if (r) {
      var W = this.canvas.width, H = this.canvas.height;
      var w = clamp(Math.round(r.w), 1, W), h = clamp(Math.round(r.h), 1, H);
      r = { x: clamp(Math.round(r.x), 0, W - w), y: clamp(Math.round(r.y), 0, H - h), w: w, h: h };
    }
    this.crop = r;
    this.placeCrop();
    this.refreshButtons();
  };

  E.placeCrop = function () {
    var r = this.crop, self = this;
    this.parts.crop.hidden = !r;
    if (r) this.place(this.parts.crop, r);
    ['x', 'y', 'w', 'h'].forEach(function (k) {
      var input = self.field('crop-' + k);
      if (document.activeElement !== input || !r) input.value = r ? r[k] : '';
    });
  };

  E.cropFromFields = function (changed) {
    var self = this, c = this.canvas, ratio = this.ratio();
    function n(k, fallback) {
      var v = self.field('crop-' + k).value;
      return v === '' || isNaN(v) ? fallback : Number(v);
    }
    if (this.field(changed).value === '') return;
    var r = { x: n('x', 0), y: n('y', 0), w: n('w', c.width), h: n('h', c.height) };
    if (ratio && changed === 'crop-h') r.w = r.h * ratio;
    else if (ratio) r.h = r.w / ratio;
    this.setCrop(r);
  };

  // The rectangle between a fixed corner and the pointer, kept in the picture
  // and, with a ratio, in proportion.
  E.rectFrom = function (a, p, ratio) {
    var W = this.canvas.width, H = this.canvas.height;
    var right = p.x >= a.x, down = p.y >= a.y;
    var maxW = right ? W - a.x : a.x, maxH = down ? H - a.y : a.y;
    var w = Math.min(Math.abs(p.x - a.x), maxW), h = Math.min(Math.abs(p.y - a.y), maxH);
    if (ratio) {
      w = Math.min(Math.max(w, h * ratio), maxW, maxH * ratio);
      h = w / ratio;
    }
    return { x: right ? a.x : a.x - w, y: down ? a.y : a.y - h, w: w, h: h };
  };

  E.resizeCrop = function (start, handle, p) {
    var ratio = this.ratio(), W = this.canvas.width, H = this.canvas.height;
    var r = start.x + start.w, b = start.y + start.h;
    if (handle.length === 2)
      return this.rectFrom({ x: handle[1] === 'w' ? r : start.x, y: handle[0] === 'n' ? b : start.y }, p, ratio);
    var out;
    if (handle === 'e' || handle === 'w') {
      out = this.rectFrom({ x: handle === 'w' ? r : start.x, y: start.y }, { x: p.x, y: b }, 0);
      if (ratio) {
        var cy = start.y + start.h / 2;
        out.h = Math.min(out.w / ratio, 2 * Math.min(cy, H - cy));
        if (out.x < start.x || handle === 'w') out.x += out.w - out.h * ratio;
        out.w = out.h * ratio;
        out.y = cy - out.h / 2;
      }
    } else {
      out = this.rectFrom({ x: start.x, y: handle === 'n' ? b : start.y }, { x: r, y: p.y }, 0);
      if (ratio) {
        var cx = start.x + start.w / 2;
        out.w = Math.min(out.h * ratio, 2 * Math.min(cx, W - cx));
        if (out.y < start.y || handle === 'n') out.y += out.h - out.w / ratio;
        out.h = out.w / ratio;
        out.x = cx - out.w / 2;
      }
    }
    return out;
  };

  E.applyCrop = function () {
    var r = this.crop;
    if (!r) return;
    this.setCrop(null);
    this.push({ type: 'crop', x: r.x, y: r.y, w: r.w, h: r.h });
  };

  // ---- Pointer -------------------------------------------------------------

  E.isBrush = function () { return this.tool === 'pen' || this.tool === 'mark'; };

  E.down = function (e) {
    var stage = this.parts.stage, box = stage.getBoundingClientRect();
    if (!this.canvas || this.busy || this.drag || e.button !== 0) return;
    // The stage's own scroll bars.
    if (e.clientX - box.left >= stage.clientWidth || e.clientY - box.top >= stage.clientHeight) return;
    var p = this.point(e), handle = e.target.dataset && e.target.dataset.handle;

    if (this.tool === 'crop') {
      if (handle) this.drag = { kind: 'handle', handle: handle, start: this.crop };
      else if (e.target === this.parts.crop) this.drag = { kind: 'move', from: p, start: this.crop };
      else this.drag = { kind: 'crop', from: this.inside(p), before: this.crop };
    } else if (this.tool === 'blur') {
      this.drag = { kind: 'blur', from: this.inside(p) };
    } else if (this.tool === 'text') {
      // On any part of a text, the one being typed or an applied one, a drag
      // moves it; without moving, a click is for typing in it.
      var typed = this.textPending(), own = e.target === this.parts.textarea;
      if (!own && e.target !== this.parts.text) {
        this.commitText();
        var hit = this.textAt(p);
        if (hit) this.editText(hit);
      }
      this.drag = this.typing
        ? { kind: 'text-move', x: this.typing.x, y: this.typing.y, px: e.clientX, py: e.clientY, own: own }
        : { kind: 'text', done: typed };
      if (own) return; // the browser places the caret
      // Taken by its edge: at once. By its letters, once it moves.
      if (this.typing && (e.target === this.parts.text || this.textCursor(p) === 'grab')) this.setGrabbing(true);
    } else if (this.isBrush()) {
      this.clearOverlay();
      this.drag = {
        kind: 'stroke', points: [p], anchor: null, moved: false, x: e.clientX, y: e.clientY,
        join: e.shiftKey ? this.lastPoint : null
      };
      this.strokeTo(e, [p]);
    } else {
      return;
    }
    e.preventDefault();
    stage.focus({ preventScroll: true });
    stage.setPointerCapture(e.pointerId);
  };

  E.inside = function (p) {
    return { x: clamp(p.x, 0, this.canvas.width), y: clamp(p.y, 0, this.canvas.height) };
  };

  E.move = function (e) {
    if (!this.canvas || this.busy) return;
    if (this.isBrush()) this.placeBrush(e);
    var d = this.drag, p = this.point(e);
    if (!d) {
      if (this.isBrush()) this.previewJoin(e, p);
      this.parts.wrap.style.cursor = this.tool === 'text' ? this.textCursor(p) : '';
      return;
    }
    if (d.kind === 'handle') this.setCrop(this.resizeCrop(d.start, d.handle, p));
    else if (d.kind === 'move')
      this.setCrop({ x: d.start.x + p.x - d.from.x, y: d.start.y + p.y - d.from.y, w: d.start.w, h: d.start.h });
    else if (d.kind === 'crop') {
      var r = this.rectFrom(d.from, p, this.ratio());
      d.moved = d.moved || r.w * this.scale() > 3 || r.h * this.scale() > 3;
      if (d.moved) this.setCrop(r);
    } else if (d.kind === 'text-move') {
      if (!d.moved) {
        if (Math.abs(e.clientX - d.px) + Math.abs(e.clientY - d.py) <= 4) return;
        d.moved = true;
        d.caret = this.parts.textarea.selectionEnd;
        this.parts.text.classList.add('boat-rudder-image-editor__text--moving');
        this.setGrabbing(true);
        if (d.own) this.parts.stage.setPointerCapture(e.pointerId);
      }
      // The browser is selecting text with the same drag.
      if (d.own) this.parts.textarea.setSelectionRange(d.caret, d.caret);
      // By how far the pointer went, not where it is: the options above may
      // change height as a text is taken, and the picture its size with them.
      var dx = (e.clientX - d.px) / this.scale(), dy = (e.clientY - d.py) / this.scale();
      // Some of it always stays inside, to take hold of it again.
      this.typing.x = clamp(d.x + dx, -textLayout(this.typing).w * 0.8, this.canvas.width * 0.98);
      this.typing.y = clamp(d.y + dy, -textLayout(this.typing).h * 0.5, this.canvas.height * 0.98);
      this.placeText();
    } else if (d.kind === 'blur') {
      d.rect = this.rectFrom(d.from, p, 0);
      this.place(this.parts.marquee, d.rect);
      this.parts.marquee.hidden = false;
    } else if (d.kind === 'stroke') {
      if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 3) d.moved = true;
      var events = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      var self = this;
      this.strokeTo(e, events.length ? events.map(function (ev) { return self.point(ev); }) : [p]);
    }
  };

  // Freehand adds points; with Shift (or "Straight lines") the end of the
  // stroke is one line from where it was pressed, following the pointer.
  E.strokeTo = function (e, added) {
    var d = this.drag, straight = e.shiftKey || this.field(this.tool + '-line').checked;
    var end = added[added.length - 1], ctx = this.parts.overlay.getContext('2d');
    if (straight) {
      if (d.anchor === null) d.anchor = d.points.length;
      d.points.length = d.anchor;
      var from = d.join && !d.moved ? d.join : d.points[d.anchor - 1];
      d.points.push(this.snap(e, from, end));
      this.clearOverlay();
      drawStroke(ctx, this.stroke(d.join && !d.moved ? [d.join, d.points[d.anchor]] : d.points));
      return;
    }
    d.anchor = null;
    var last = d.points[d.points.length - 1];
    d.points = d.points.concat(added);
    drawStroke(ctx, this.stroke([last].concat(added)));
  };

  E.snap = function (e, from, p) {
    if (!e.ctrlKey && !e.metaKey) return p;
    var step = Math.PI / 12, dx = p.x - from.x, dy = p.y - from.y, len = Math.hypot(dx, dy);
    var angle = Math.round(Math.atan2(dy, dx) / step) * step;
    return { x: from.x + Math.cos(angle) * len, y: from.y + Math.sin(angle) * len };
  };

  E.stroke = function (points) {
    return {
      type: 'stroke', points: points, multiply: false,
      color: this.field(this.tool + '-color').value, size: Number(this.field(this.tool + '-size').value)
    };
  };

  // Shift held between strokes: the line a click would draw.
  E.previewJoin = function (e, p) {
    if (e.shiftKey && this.lastPoint) {
      this.clearOverlay();
      drawStroke(this.parts.overlay.getContext('2d'), this.stroke([this.lastPoint, this.snap(e, this.lastPoint, p)]));
      this.previewing = true;
    } else if (this.previewing) {
      this.clearOverlay();
      this.previewing = false;
    }
  };

  E.up = function (e) {
    var d = this.drag;
    if (!d) return;
    if (d.kind === 'stroke') {
      var points = d.points;
      // Shift+click: joined to the end of the last stroke.
      if (d.join && !d.moved) points = [d.join, this.snap(e, d.join, this.point(e))];
      else if (!d.moved) points = [points[0]];
      this.drag = null;
      this.previewing = false;
      this.lastPoint = points[points.length - 1];
      var op = this.stroke(points);
      op.multiply = this.tool === 'mark';
      this.push(op);
      return;
    }
    this.drag = null;
    this.setGrabbing(false);
    this.parts.marquee.hidden = true;
    // A plain click outside the marked area lets it go.
    if (d.kind === 'crop' && !d.moved) this.setCrop(null);
    if (d.kind === 'blur' && d.rect) this.hideArea(d.rect);
    // On release: the press itself moves the focus away from the textarea.
    if (d.kind === 'text-move') {
      var area = this.parts.textarea;
      this.parts.text.classList.remove('boat-rudder-image-editor__text--moving');
      if (d.moved || !d.own) area.focus({ preventScroll: true });
      if (!d.own) d.caret = area.value.length;
      if (d.moved || !d.own) area.setSelectionRange(d.caret, d.caret);
    }
    if (d.kind === 'text' && !d.done) this.startText(this.inside(this.point(e)));
  };

  E.hideArea = function (r) {
    // Outwards to whole pixels: nothing at the edge is left out.
    var x = Math.floor(r.x), y = Math.floor(r.y);
    var w = Math.min(this.canvas.width, Math.ceil(r.x + r.w)) - x;
    var h = Math.min(this.canvas.height, Math.ceil(r.y + r.h)) - y;
    if (w < 2 || h < 2) return;
    var mode = this.field('blur-mode').value;
    if (mode === 'solid') this.push({ type: 'solid', x: x, y: y, w: w, h: h, color: this.field('solid-color').value });
    else this.push({ type: 'blur', x: x, y: y, w: w, h: h, cells: Number(mode) });
  };

  E.cancelDrag = function () {
    var d = this.drag;
    this.drag = null;
    this.previewing = false;
    this.setGrabbing(false);
    this.parts.marquee.hidden = true;
    this.parts.text.classList.remove('boat-rudder-image-editor__text--moving');
    if (!d || !this.canvas) return;
    if (d.kind === 'text-move' && this.typing) {
      this.typing.x = d.x;
      this.typing.y = d.y;
      this.placeText();
      return;
    }
    if (d.kind === 'stroke') this.clearOverlay();
    else if (d.kind === 'crop') this.setCrop(d.before);
    else if (d.start) this.setCrop(d.start);
  };

  E.placeBrush = function (e) {
    var p = this.point(e), size = Number(this.field(this.tool + '-size').value), brush = this.parts.brush;
    this.place(brush, { x: p.x - size / 2, y: p.y - size / 2, w: size, h: size });
    brush.hidden = e.pointerType === 'touch';
  };

  // ---- Keys ----------------------------------------------------------------

  E.escape = function () {
    if (this.drag) this.cancelDrag();
    else if (this.typing) this.dropText();
    else if (this.crop) this.setCrop(null);
    else this.requestClose();
  };

  E.key = function (e) {
    if (e.key === 'Escape') {
      // Here, not left to the dialog: a browser may close it on a second
      // Escape without asking.
      e.preventDefault();
      if (!this.busy) this.escape();
      return;
    }
    if (this.busy || !this.canvas) return;
    if (e.target === this.parts.textarea) {
      if (this.drag) { e.preventDefault(); return; }
      // Its own undo, arrows and Enter.
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this.commitText(); this.parts.stage.focus(); }
      return;
    }
    var field = e.target.matches('input, select'), key = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (key === 'z' || key === 'y')) {
      e.preventDefault();
      if (this.drag) return;
      if (key === 'y' || e.shiftKey) this.redo(); else this.undo();
    } else if (e.key === 'Enter' && this.crop && !e.target.closest('button')) {
      e.preventDefault();
      this.applyCrop();
    } else if (/^Arrow/.test(e.key) && this.crop && !field && !this.drag) {
      e.preventDefault();
      var step = e.shiftKey ? 10 : 1, r = this.crop;
      this.setCrop({
        x: r.x + (e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0),
        y: r.y + (e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0), w: r.w, h: r.h
      });
    }
  };

  // ---- Background ----------------------------------------------------------

  // Only the outline comes back from the server, from a smaller copy: it is
  // stretched over the picture, which keeps its own pixels.
  E.cutout = function () {
    var self = this, c = this.canvas, session = this.session;
    var k = Math.min(1, CUTOUT_SIDE / Math.max(c.width, c.height));
    var small = newCanvas(Math.max(1, Math.round(c.width * k)), Math.max(1, Math.round(c.height * k)));
    small.getContext('2d').drawImage(c, 0, 0, small.width, small.height);
    this.setBusy('Removing the background... this can take a minute.');
    toBlob(onWhite(small), 'image/jpeg', 0.92)
      .then(function (blob) {
        return fetch('/dashboard/api/media/cutout', {
          method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob
        });
      })
      .then(okOrThrow)
      .then(function (r) { return r.blob(); })
      .then(function (blob) {
        var url = URL.createObjectURL(blob);
        return loadImage(url).finally(function () { URL.revokeObjectURL(url); });
      })
      .then(function (img) {
        if (self.session !== session) return;
        var w = img.naturalWidth, h = img.naturalHeight;
        if (Math.abs(w / h - c.width / c.height) > 0.03 * c.width / c.height)
          throw new Error('The background remover answered a picture of another shape.');
        var mask = newCanvas(w, h);
        mask.getContext('2d').drawImage(img, 0, 0);
        self.setBusy('');
        self.push({ type: 'cutout', mask: mask, color: self.field('cutout-color').value });
      })
      .catch(function (err) {
        if (self.session !== session) return;
        self.setBusy('');
        self.status(err.message, true);
      });
  };

  // ---- Saving --------------------------------------------------------------

  // A GIF goes as PNG, which keeps its few colors exact and its transparency;
  // a photo as a high-quality JPEG. Lower quality only to fit the limit.
  E.export = function () {
    var tries = [['image/jpeg', 0.95], ['image/jpeg', 0.88], ['image/jpeg', 0.75], ['image/jpeg', 0.6]];
    if (this.isGif) tries.unshift(['image/png']);
    var canvas = this.canvas, flat = null;
    return (function next() {
      var t = tries.shift();
      if (!t) return Promise.reject(new Error('The edited picture is too large to save: crop it first.'));
      if (t[0] === 'image/jpeg') flat = flat || onWhite(canvas);
      return toBlob(t[0] === 'image/jpeg' ? flat : canvas, t[0], t[1]).then(function (blob) {
        return blob && blob.size <= MAX_UPLOAD ? blob : next();
      });
    })();
  };

  E.save = function (mode) {
    if (this.crop && window.confirm('Crop to the marked area before saving?')) this.applyCrop();
    this.commitPending();
    if (mode === 'replace' &&
        !window.confirm('Replace the original? Every entry that shows it will show the edited picture. This cannot be undone.'))
      return;
    var self = this, session = this.session;
    this.setBusy('Saving...');
    this.export()
      .then(function (blob) {
        var form = new FormData();
        form.append('id', self.item.id);
        form.append('mode', mode);
        form.append('file', blob, 'edited');
        return fetch('/dashboard/api/media/edit', { method: 'POST', body: form });
      })
      .then(okOrThrow)
      .then(function (r) { return r.json(); })
      .then(function (result) {
        if (self.session !== session) return;
        self.setBusy('');
        self.close();
        if (self.onSaved) self.onSaved(mode, result.name);
      })
      .catch(function (err) {
        if (self.session !== session) return;
        self.setBusy('');
        self.status('Not saved. ' + err.message, true);
      });
  };

  E.requestClose = function () {
    if (this.changed() && !window.confirm('Discard the changes to this image?')) return;
    this.close();
  };

  window.openImageEditor = function (dialog, item, onSaved) {
    if (!dialog) return;
    dialog.imageEditor = dialog.imageEditor || new Editor(dialog);
    dialog.imageEditor.open(item, onSaved);
  };
})();
