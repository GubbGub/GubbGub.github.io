/*
  MATH ART GALLERY (math-art.html)
  Draws every attractor live in the browser, from its equations.

  LEARN: this is the same math as the Python repo (github.com/GubbGub/math-art),
  translated to JavaScript. Two kinds of drawing:
    FLOWS (Lorenz, Rössler, ...) follow one point in tiny time steps (RK4) and
      draw its path as one glowing line, colored from dark (start) to bright (end).
    MAPS (Clifford, de Jong, logistic) jump many points around and count how many
      land on each pixel. Brightness = log of the count, like a long exposure.
  The prose lives in the HTML. This file only holds numbers and drawing code.
*/
(function () {
  "use strict";

  /* ---------- Palettes: copied from mathart/palettes.py ---------- */
  // colors run from darkest (start of the trail) to brightest; bg is [bottom, top]
  var PALETTES = {
    glacier:  { colors: ["#0A1A2F", "#1D4E89", "#4DA4EA", "#8FD3F4", "#DFF6FF"], bg: ["#0A0A0C", "#1A1A1C"] },
    indigo:   { colors: ["#0B1230", "#1B2A6B", "#264E9E", "#5B8DEF", "#CFE0FF"], bg: ["#05070F", "#10152A"] },
    ember:    { colors: ["#1A0A05", "#6B1E0E", "#C2410C", "#F59E0B", "#FFF1C1"], bg: ["#0A0706", "#1A1310"] },
    kintsugi: { colors: ["#14110B", "#4A3A16", "#A67C2E", "#E3B75C", "#FFF4D6"], bg: ["#0B0A08", "#1A1814"] },
    aurora:   { colors: ["#04131A", "#0F5257", "#2BB3A3", "#9BE564", "#F4FFE0"], bg: ["#030A0D", "#0E1A1E"] },
    neon:     { colors: ["#12071D", "#3D1B5F", "#8A2BE2", "#FF5C8A", "#FFC857", "#F2F7FF"], bg: ["#0B1020", "#121828"] },
    paper:    { colors: ["#E9E4D8", "#9AA7B8", "#3B6EA8", "#1D3B6B", "#111827"], bg: ["#EDE8DC", "#F7F4EC"] }
  };
  var PALETTE_NAMES = Object.keys(PALETTES);

  /* ---------- The systems: copied from mathart/systems.py ---------- */
  // LEARN: each flow returns the velocity [dx/dt, dy/dt, dz/dt] at a point.
  var PIECES = {
    lorenz: {
      kind: "flow", palette: "indigo", view: [-60, 12],
      start: [1, 1, 20], dt: 0.0025, steps: 36000, burn: 0,   // no warm-up, so a low ρ shows the spiral into rest
      params: { sigma: 10, rho: 28, beta: 8 / 3 },
      sliders: [{ key: "rho", label: "ρ", min: 1, max: 200, step: 0.1 }],
      f: function (x, y, z, p) { return [p.sigma * (y - x), x * (p.rho - z) - y, x * y - p.beta * z]; }
    },
    rossler: {
      kind: "flow", palette: "ember", view: [30, 28],
      start: [1, 1, 0], dt: 0.012, steps: 40000, burn: 4000,
      params: { a: 0.2, b: 0.2, c: 5.7 },
      sliders: [{ key: "c", label: "c", min: 2, max: 12, step: 0.01 }],
      f: function (x, y, z, p) { return [-y - z, x + p.a * y, p.b + z * (x - p.c)]; }
    },
    aizawa: {
      kind: "flow", palette: "glacier", view: [225, 20],
      start: [0.1, 0, 0], dt: 0.0025, steps: 60000, burn: 4000,
      params: { a: 0.95, b: 0.7, c: 0.6, d: 3.5, e: 0.25, f: 0.1 },
      sliders: [],
      f: function (x, y, z, p) {
        return [(z - p.b) * x - p.d * y,
                p.d * x + (z - p.b) * y,
                p.c + p.a * z - z * z * z / 3 - (x * x + y * y) * (1 + p.e * z) + p.f * z * x * x * x];
      }
    },
    thomas: {
      kind: "flow", palette: "kintsugi", view: [45, 35.26],
      start: [0.1, 0, 0], dt: 0.03, steps: 60000, burn: 4000,
      params: { b: 0.18 },
      sliders: [{ key: "b", label: "b", min: 0.05, max: 0.4, step: 0.001 }],
      f: function (x, y, z, p) { return [Math.sin(y) - p.b * x, Math.sin(z) - p.b * y, Math.sin(x) - p.b * z]; }
    },
    halvorsen: {
      kind: "flow", palette: "aurora", view: [45, 35.26],
      start: [-1.48, -1.51, 2.04], dt: 0.004, steps: 60000, burn: 4000,
      params: { a: 1.4 },
      sliders: [{ key: "a", label: "a", min: 1.2, max: 2.2, step: 0.01 }],
      f: function (x, y, z, p) {
        return [-p.a * x - 4 * y - 4 * z - y * y,
                -p.a * y - 4 * z - 4 * x - z * z,
                -p.a * z - 4 * x - 4 * y - x * x];
      }
    },
    dadras: {
      kind: "flow", palette: "neon", view: [200, 25],
      start: [1, 1, 1], dt: 0.004, steps: 60000, burn: 8000,
      params: { a: 3, b: 2.7, c: 1.7, d: 2, e: 9 },
      sliders: [],
      f: function (x, y, z, p) { return [y - p.a * x + p.b * y * z, p.c * y - x * z + z, p.d * x * y - p.e * z]; }
    },
    clifford: {
      kind: "map", palette: "neon",
      params: { a: 1.7, b: 1.3, c: 1.5, d: 0.2 },   // the original clifford_attractor.py piece
      sliders: [{ key: "a", label: "a", min: -3, max: 3, step: 0.01 },
                { key: "b", label: "b", min: -3, max: 3, step: 0.01 }],
      step: function (x, y, p) { return [Math.sin(p.a * y) + p.c * Math.cos(p.a * x), Math.sin(p.b * x) + p.d * Math.cos(p.b * y)]; }
    },
    dejong: {
      kind: "map", palette: "indigo",
      params: { a: 1.4, b: -2.3, c: 2.4, d: -2.1 },
      sliders: [{ key: "a", label: "a", min: -3, max: 3, step: 0.01 },
                { key: "b", label: "b", min: -3, max: 3, step: 0.01 }],
      step: function (x, y, p) { return [Math.sin(p.a * y) - Math.cos(p.b * x), Math.sin(p.c * x) - Math.cos(p.d * y)]; }
    },
    logistic: {
      kind: "bifurcation", palette: "paper",
      params: { rMin: 2.8 },
      sliders: [{ key: "rMin", label: "start r at", min: 2.5, max: 3.95, step: 0.005 }]
    }
  };

  /* ---------- Small helpers ---------- */
  function rgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // A 256-step lookup table that blends smoothly through the palette's colors.
  // LEARN: same idea as matplotlib's LinearSegmentedColormap.
  var lutCache = {};
  function lut(name) {
    if (lutCache[name]) return lutCache[name];
    var stops = PALETTES[name].colors.map(rgb), table = [];
    for (var i = 0; i < 256; i++) {
      var t = i / 255 * (stops.length - 1), k = Math.min(Math.floor(t), stops.length - 2), f = t - k;
      table.push([0, 1, 2].map(function (c) { return Math.round(stops[k][c] + (stops[k + 1][c] - stops[k][c]) * f); }));
    }
    return (lutCache[name] = table);
  }
  function css(c) { return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; }

  function background(ctx, W, H, name) {
    var bg = PALETTES[name].bg, g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, bg[1]);   // top
    g.addColorStop(1, bg[0]);   // bottom
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  /* ---------- Flows ---------- */
  // LEARN: RK4 (4th-order Runge-Kutta) samples the velocity four times per step
  // (start, two midpoints, end) and averages them. Far more accurate than one
  // straight Euler step, so the shape doesn't slowly smear.
  function integrate(piece, params) {
    var f = piece.f, h = piece.dt, n = piece.steps, out = new Float64Array(n * 3);
    var x = piece.start[0], y = piece.start[1], z = piece.start[2];
    for (var i = -piece.burn; i < n; i++) {
      var k1 = f(x, y, z, params);
      var k2 = f(x + h / 2 * k1[0], y + h / 2 * k1[1], z + h / 2 * k1[2], params);
      var k3 = f(x + h / 2 * k2[0], y + h / 2 * k2[1], z + h / 2 * k2[2], params);
      var k4 = f(x + h * k3[0], y + h * k3[1], z + h * k3[2], params);
      x += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
      y += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      z += h / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
      if (!(Math.abs(x) + Math.abs(y) + Math.abs(z) < 1e5)) return { diverged: true };
      if (i >= 0) { out[3 * i] = x; out[3 * i + 1] = y; out[3 * i + 2] = z; }
    }
    return { pts: out, n: n };
  }

  // An orthographic camera: spin by azim around the vertical axis, tilt by elev,
  // then drop the depth. Same as project() in mathart/render.py.
  function project(trail, azim, elev) {
    var p = trail.pts, n = trail.n, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (var i = 0; i < n; i++) for (var c = 0; c < 3; c++) {
      var v = p[3 * i + c]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v;
    }
    var mid = [0, 1, 2].map(function (c) { return (lo[c] + hi[c]) / 2; });
    var a = azim * Math.PI / 180, e = elev * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e);
    var u = new Float32Array(n), w = new Float32Array(n);
    for (i = 0; i < n; i++) {
      var x = p[3 * i] - mid[0], y = p[3 * i + 1] - mid[1], z = p[3 * i + 2] - mid[2];
      u[i] = x * ca - y * sa;
      w[i] = z * ce - (x * sa + y * ca) * se;
    }
    return [u, w];
  }

  // Scale and center the shape inside a box, keeping its proportions.
  function fit(u, v, W, H, box) {
    var n = u.length, u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (var i = 0; i < n; i++) {
      if (u[i] < u0) u0 = u[i]; if (u[i] > u1) u1 = u[i];
      if (v[i] < v0) v0 = v[i]; if (v[i] > v1) v1 = v[i];
    }
    var bw = (box[2] - box[0]) * W, bh = (box[3] - box[1]) * H;
    var k = Math.min(bw / ((u1 - u0) || 1), bh / ((v1 - v0) || 1));
    var cx = (box[0] + box[2]) / 2 * W, cy = (box[1] + box[3]) / 2 * H;
    var px = new Float32Array(n), py = new Float32Array(n);
    for (i = 0; i < n; i++) {
      px[i] = cx + (u[i] - (u0 + u1) / 2) * k;
      py[i] = cy - (v[i] - (v0 + v1) / 2) * k;   // canvas y runs downward
    }
    return [px, py];
  }

  // Draw trail points [from, to) as a glowing line.
  // LEARN: three passes, like the Python version: a wide faint one and a medium one
  // underneath make the glow, then the thin bright core on top. The trail is cut
  // into short pieces of 24 steps, each one color, so overlaps still build up light.
  var CHUNK = 24;
  function drawTrail(ctx, px, py, from, to, W, palette) {
    var table = lut(palette), n = px.length;
    var lw = 2.64 * 1.05 * Math.max(W, 1000) / 2560;   // a touch heavier than the wallpapers, since it shows smaller
    var passes = [[lw * 5, 0.025], [lw * 2.4, 0.07], [lw, 0.6]];
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (var p = 0; p < passes.length; p++) {
      ctx.lineWidth = passes[p][0];
      ctx.globalAlpha = passes[p][1];
      for (var c = Math.floor(from / CHUNK) * CHUNK; c < to - 1; c += CHUNK) {
        var i0 = Math.max(c, from), i1 = Math.min(c + CHUNK, to - 1);
        if (i1 <= i0) continue;
        // skip the darkest quarter of the palette so the start of the trail still shows
        ctx.strokeStyle = css(table[Math.round((0.25 + 0.75 * (i0 + i1) / 2 / (n - 1)) * 255)]);
        ctx.beginPath();
        ctx.moveTo(px[i0], py[i0]);
        for (var i = i0 + 1; i <= i1; i++) ctx.lineTo(px[i], py[i]);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- Maps (density images) ---------- */
  // Count hits per pixel, then color: log1p for the long-exposure look, a gamma to
  // lift the faint parts, and the same level sets how opaque the color is.
  function paintDensity(ctx, W, H, hist, palette, gamma, contrast) {
    var max = 0, i;
    for (i = 0; i < hist.length; i++) if (hist[i] > max) max = hist[i];
    var norm = Math.log1p(max * contrast) || 1, table = lut(palette);
    var img = ctx.getImageData(0, 0, W, H), d = img.data;
    for (i = 0; i < hist.length; i++) {
      if (!hist[i]) continue;
      var level = Math.pow(Math.log1p(hist[i] * contrast) / norm, gamma);
      var a = Math.min(1, level * 1.6), col = table[Math.round(level * 255)], j = i * 4;
      d[j] = d[j] * (1 - a) + col[0] * a;
      d[j + 1] = d[j + 1] * (1 - a) + col[1] * a;
      d[j + 2] = d[j + 2] * (1 - a) + col[2] * a;
    }
    ctx.putImageData(img, 0, 0);
  }

  // A tiny random number generator with a seed, so every redraw looks the same.
  function rng(seed) {
    return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  }

  function mapHistogram(piece, params, W, H, seeds) {
    var steps = 50, burn = 15, step = piece.step, rand = rng(7), i, s, xy;
    // First, a small sample to find how big the shape is.
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (s = 0; s < 3000; s++) {
      xy = [rand() * 2 - 1, rand() * 2 - 1];
      for (i = 0; i < burn + steps; i++) {
        xy = step(xy[0], xy[1], params);
        if (i >= burn) {
          if (xy[0] < x0) x0 = xy[0]; if (xy[0] > x1) x1 = xy[0];
          if (xy[1] < y0) y0 = xy[1]; if (xy[1] > y1) y1 = xy[1];
        }
      }
    }
    var mx = (x1 - x0) * 0.02 + 1e-9, my = (y1 - y0) * 0.02 + 1e-9;
    x0 -= mx; x1 += mx; y0 -= my; y1 += my;
    var box = [0.08, 0.08, 0.92, 0.92];
    var k = Math.min((box[2] - box[0]) * W / (x1 - x0), (box[3] - box[1]) * H / (y1 - y0));
    var ox = W / 2 - (x0 + x1) / 2 * k, oy = H / 2 + (y0 + y1) / 2 * k;
    // Then the real run, dropping every visit into its pixel.
    var hist = new Float32Array(W * H);
    for (s = 0; s < seeds; s++) {
      var x = rand() * 2 - 1, y = rand() * 2 - 1;
      for (i = 0; i < burn + steps; i++) {
        xy = step(x, y, params); x = xy[0]; y = xy[1];
        if (i < burn) continue;
        var px = (ox + x * k) | 0, py = (oy - y * k) | 0;
        if (px >= 0 && px < W && py >= 0 && py < H) hist[py * W + px]++;
      }
    }
    return hist;
  }

  // The logistic map's bifurcation diagram. Here the shape is stretched to fill the
  // box (r and x are different quantities, so there's no true shape to keep).
  function bifurcationHistogram(params, W, H, detail) {
    var rMin = params.rMin, rMax = 4, box = [0.05, 0.06, 0.95, 0.94];
    var x0 = box[0] * W, x1 = box[2] * W, y0 = box[1] * H, y1 = box[3] * H;
    var hist = new Float32Array(W * H), cols = Math.round((x1 - x0) * 3 * detail), rand = rng(3);
    for (var c = 0; c < cols; c++) {
      var r = rMin + (rMax - rMin) * (c + rand()) / cols, px = (x0 + (r - rMin) / (rMax - rMin) * (x1 - x0)) | 0;
      for (var s = 0; s < 2; s++) {
        var x = 0.05 + 0.9 * rand();
        for (var i = 0; i < 600; i++) x = r * x * (1 - x);       // throw away the start
        for (i = 0; i < 300; i++) {                                // keep where it settles
          x = r * x * (1 - x);
          var py = (y1 - x * (y1 - y0)) | 0;
          hist[py * W + px]++;
        }
      }
    }
    return hist;
  }

  /* ---------- One gallery piece ---------- */
  function Piece(el) {
    var id = el.getAttribute("data-piece");
    this.el = el;
    this.def = PIECES[id];
    this.canvas = el.querySelector("canvas");
    this.ctx = this.canvas.getContext("2d");
    this.status = el.querySelector(".ma-status");
    this.reset(false);
    this.buildControls(el.querySelector(".ma-controls"));
    if (this.def.kind === "flow") this.enableDrag();
  }

  Piece.prototype.reset = function (redraw) {
    this.params = Object.assign({}, this.def.params);
    this.palette = this.def.palette;
    if (this.def.view) { this.azim = this.def.view[0]; this.elev = this.def.view[1]; }
    this.trail = null;
    if (this.inputs) this.syncControls();
    if (redraw !== false) this.render();
  };

  Piece.prototype.buildControls = function (box) {
    var self = this, html = '<div class="ma-swatches" role="group" aria-label="Colors">';
    PALETTE_NAMES.forEach(function (name) {
      var c = PALETTES[name].colors;
      html += '<button type="button" class="ma-swatch" data-palette="' + name + '" title="' + name + '" aria-label="' + name + ' colors" ' +
        'style="background:linear-gradient(135deg,' + PALETTES[name].bg[1] + ' 0 30%,' + c[2] + ' 30% 62%,' + c[c.length - 2] + ' 62%)"></button>';
    });
    html += '</div>';
    this.def.sliders.forEach(function (s) {
      var inputId = self.el.id + "-" + s.key;
      html += '<label class="ma-slider" for="' + inputId + '"><span>' + s.label + '</span>' +
        '<input type="range" id="' + inputId + '" data-key="' + s.key + '" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '">' +
        '<output></output></label>';
    });
    html += '<div class="ma-buttons">' +
      (this.def.kind === "flow" ? '<button type="button" class="ma-btn" data-action="draw">Watch it draw</button>' : '') +
      '<button type="button" class="ma-btn" data-action="reset">Reset</button></div>';
    box.innerHTML = html;

    box.querySelectorAll(".ma-swatch").forEach(function (b) {
      b.addEventListener("click", function () { self.setPalette(b.getAttribute("data-palette")); });
    });
    this.inputs = box.querySelectorAll('input[type="range"]');
    this.inputs.forEach(function (input) {
      // LEARN: "input" fires continuously while dragging, "change" once when you let go.
      // Maps take longer to draw, so while dragging they draw a quick, rougher version.
      input.addEventListener("input", function () {
        self.params[input.getAttribute("data-key")] = parseFloat(input.value);
        self.trail = null;
        self.showValues();
        self.schedule(true);
      });
      input.addEventListener("change", function () { self.schedule(false); });
    });
    box.querySelector('[data-action="reset"]').addEventListener("click", function () { self.reset(); });
    var draw = box.querySelector('[data-action="draw"]');
    if (draw) draw.addEventListener("click", function () { self.animate(); });
    this.syncControls();
  };

  Piece.prototype.syncControls = function () {
    var self = this;
    this.inputs.forEach(function (input) { input.value = self.params[input.getAttribute("data-key")]; });
    this.el.querySelectorAll(".ma-swatch").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-palette") === self.palette));
    });
    this.showValues();
  };

  Piece.prototype.showValues = function () {
    this.inputs.forEach(function (input) {
      var dec = (input.step.split(".")[1] || "").length;
      input.parentNode.querySelector("output").textContent = parseFloat(input.value).toFixed(dec);
    });
  };

  Piece.prototype.setPalette = function (name) {
    this.palette = name;
    this.syncControls();
    this.render();
  };

  // Turn the 3D flows by dragging (mouse or finger).
  // LEARN: pointer events cover mouse, pen and touch with one set of handlers.
  Piece.prototype.enableDrag = function () {
    var self = this, last = null, cv = this.canvas;
    cv.addEventListener("pointerdown", function (e) {
      last = [e.clientX, e.clientY];
      cv.setPointerCapture(e.pointerId);
      cv.classList.add("dragging");
    });
    cv.addEventListener("pointermove", function (e) {
      if (!last) return;
      self.azim -= (e.clientX - last[0]) * 0.4;
      self.elev = Math.max(-89, Math.min(89, self.elev + (e.clientY - last[1]) * 0.3));
      last = [e.clientX, e.clientY];
      self.schedule(false);
    });
    function end() { last = null; cv.classList.remove("dragging"); }
    cv.addEventListener("pointerup", end);
    cv.addEventListener("pointercancel", end);
  };

  // Redraw at most once per screen refresh, however many slider events arrive.
  Piece.prototype.schedule = function (quick) {
    var self = this;
    this.quick = quick;
    if (this.pending) return;
    this.pending = requestAnimationFrame(function () { self.pending = null; self.render(self.quick); });
  };

  Piece.prototype.size = function () {
    // LEARN: a canvas has its own pixel grid. Matching it to the screen's real
    // pixels (devicePixelRatio, 2 on most phones and Macs) keeps the lines sharp.
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = Math.min(Math.round(this.canvas.clientWidth * dpr), 1800), H = Math.round(W * 0.625);
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    return [W, H];
  };

  Piece.prototype.say = function (text) {
    this.status.textContent = text || "";
    this.status.hidden = !text;
  };

  Piece.prototype.layout = function (W, H) {
    if (!this.trail) this.trail = integrate(this.def, this.params);
    if (this.trail.diverged) return null;
    var uv = project(this.trail, this.azim, this.elev);
    // If the whole trail sits on one spot, the point has come to rest: nothing to draw.
    var span = 0;
    for (var i = 0; i < uv[0].length; i += 50) span = Math.max(span, Math.abs(uv[0][i] - uv[0][0]), Math.abs(uv[1][i] - uv[1][0]));
    if (span < 1e-3) return "rest";
    return fit(uv[0], uv[1], W, H, [0.1, 0.08, 0.9, 0.92]);
  };

  Piece.prototype.render = function (quick) {
    if (!this.visible) { this.stale = true; return; }
    this.stale = false;
    this.stopAnimation();
    var wh = this.size(), W = wh[0], H = wh[1], ctx = this.ctx, def = this.def;
    background(ctx, W, H, this.palette);
    this.say("");
    if (def.kind === "flow") {
      var xy = this.layout(W, H);
      if (!xy) return this.say("At this value the point flies off to infinity. Try another.");
      if (xy === "rest") return this.say("At this value friction wins: the point comes to rest and stays there.");
      drawTrail(ctx, xy[0], xy[1], 0, xy[0].length, W, this.palette);
    } else if (def.kind === "map") {
      var seeds = Math.round((quick ? 12000 : 60000) * W * H / (1600 * 1000));
      paintDensity(ctx, W, H, mapHistogram(def, this.params, W, H, seeds), this.palette, 0.5, 1);
    } else {
      paintDensity(ctx, W, H, bifurcationHistogram(this.params, W, H, quick ? 0.35 : 1), this.palette, 0.45, 0.5);
    }
  };

  // "Watch it draw": add the trail a little at a time, starting slow.
  Piece.prototype.animate = function () {
    var self = this;
    if (!this.visible) return;
    this.stopAnimation();
    var wh = this.size(), W = wh[0], H = wh[1], xy = this.layout(W, H);
    if (!xy || xy === "rest") return;
    background(this.ctx, W, H, this.palette);
    var n = xy[0].length, drawn = 0, t0 = performance.now(), duration = 7000;
    function frame(now) {
      var f = Math.min(1, (now - t0) / duration), target = Math.max(2, Math.round(n * Math.pow(f, 1.6)));
      if (target > drawn) { drawTrail(self.ctx, xy[0], xy[1], Math.max(0, drawn - 1), target, W, self.palette); drawn = target; }
      self.anim = f < 1 ? requestAnimationFrame(frame) : null;
    }
    this.anim = requestAnimationFrame(frame);
  };

  Piece.prototype.stopAnimation = function () {
    if (this.anim) { cancelAnimationFrame(this.anim); this.anim = null; }
  };

  /* ---------- Wire up the page ---------- */
  var pieces = Array.prototype.map.call(document.querySelectorAll("[data-piece]"), function (el) { return new Piece(el); });

  // Only draw a piece when it's near the screen, so the page opens fast.
  // LEARN: IntersectionObserver tells you when an element scrolls into view.
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var piece = pieces.filter(function (p) { return p.el === entry.target; })[0];
      piece.visible = entry.isIntersecting || piece.visible;
      if (piece.visible && (piece.stale || !piece.drawn)) { piece.drawn = true; piece.render(); }
    });
  }, { rootMargin: "400px 0px" });
  pieces.forEach(function (p) { seen.observe(p.el); });

  // Redraw when the window changes width (phones rotating, windows resizing).
  var lastWidth = window.innerWidth, timer;
  window.addEventListener("resize", function () {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    clearTimeout(timer);
    timer = setTimeout(function () { pieces.forEach(function (p) { p.render(); }); }, 150);
  });

  // "Color everything" buttons at the top.
  var all = document.getElementById("ma-all-colors");
  if (all) {
    var html = PALETTE_NAMES.map(function (name) {
      var c = PALETTES[name].colors;
      return '<button type="button" class="ma-chip" data-palette="' + name + '">' +
        '<i style="background:linear-gradient(135deg,' + c[2] + ',' + c[c.length - 2] + ')"></i>' + name + '</button>';
    }).join("") + '<button type="button" class="ma-chip" data-palette="">Each its own</button>';
    all.innerHTML = html;
    all.querySelectorAll(".ma-chip").forEach(function (b) {
      b.addEventListener("click", function () {
        var name = b.getAttribute("data-palette");
        pieces.forEach(function (p) { p.palette = name || p.def.palette; p.syncControls(); p.render(); });
      });
    });
  }

  // Loops play only while on screen, and never on their own for people who asked for less motion.
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var videos = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (calm) return;
      if (entry.isIntersecting) { var play = entry.target.play(); if (play) play.catch(function () {}); }
      else entry.target.pause();
    });
  }, { threshold: 0.4 });
  document.querySelectorAll(".ma-loop video").forEach(function (v) { videos.observe(v); });
})();
