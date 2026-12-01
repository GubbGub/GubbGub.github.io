/* Charts for the "Plugged In" article.
   LEARN: this file borrows the drawing helpers from charts.js (window.CHART_KIT), so
   both articles' charts look the same and switch to dark mode the same way.
   charts.js has to load first. The numbers come from energy-data.js. */

(function () {
  var D = window.ENERGY_DATA, K = window.CHART_KIT;
  if (!D || !K) return;
  var add = K.add, tip = K.tip, point = K.point, W = K.W;

  var CHARTS = {};

  // 1. Florida's fuel switch: a "slope chart". Each fuel is one line from 2002 to 2022.
  CHARTS["fuel-shift"] = function (box) {
    var rows = D.fuelShift, H = 360, xa = 250, xb = 470, Tp = 40, B = 300, vmax = 80;
    var svg = K.newSvg(box, H, "Share of Florida's electricity by fuel, 2002 and 2022");
    var y = function (v) { return B - v / vmax * (B - Tp); };

    [xa, xb].forEach(function (xx, i) {
      add(svg, "line", { x1: xx, x2: xx, y1: Tp - 14, y2: B, class: "ch-grid" });
      point(svg, xx, B + 30, D.fuelYears[i], "middle", "ch-axis");
    });

    // LEARN: labels can collide when two values are close (gas 31% and coal 33% in 2002),
    // so place them top to bottom and push each one down if it's too near the one above.
    function place(key) {
      var prev = -100;
      return rows.slice().sort(function (p, q) { return q[key] - p[key]; }).map(function (r) {
        var ly = Math.max(y(r[key]) + 5, prev + 18);
        prev = ly;
        return { r: r, ly: ly };
      });
    }

    rows.forEach(function (r) {
      var cls = r.main ? "" : "-muted";
      add(svg, "line", { x1: xa, y1: y(r.a), x2: xb, y2: y(r.b), class: "ch-line" + cls });
      tip(add(svg, "circle", { cx: xa, cy: y(r.a), r: 5, class: "ch-dot" + cls }), r.fuel + ", " + D.fuelYears[0] + ": " + r.a + "%");
      tip(add(svg, "circle", { cx: xb, cy: y(r.b), r: 5, class: "ch-dot" + cls }), r.fuel + ", " + D.fuelYears[1] + ": " + r.b + "%");
    });
    place("a").forEach(function (p) {
      point(svg, xa - 14, p.ly, p.r.fuel + " " + p.r.a + "%", "end", p.r.main ? "ch-label ch-bold" : "ch-note");
    });
    place("b").forEach(function (p) {
      point(svg, xb + 14, p.ly, p.r.b + "% " + p.r.fuel, "start", p.r.main ? "ch-label ch-bold" : "ch-note");
    });
  };

  // 2. Hours without power each year: normal days (grey) + hurricanes (blue), stacked.
  CHARTS["fl-outages"] = function (box) {
    var rows = D.outages, H = 360, L = 52, R = W - 10, Tp = 40, B = H - 44, vmax = 50;
    var svg = K.newSvg(box, H, "Hours without power per Florida customer, 2015 to 2025");
    var band = (R - L) / rows.length, bw = band * 0.62;
    var y = function (h) { return B - h / vmax * (B - Tp); };
    var hrs = function (m) { return m / 60; };
    var fmt = function (h) { return h.toFixed(1) + " h"; };

    [0, 10, 20, 30, 40, 50].forEach(function (v) {
      add(svg, "line", { x1: L, x2: R, y1: y(v), y2: y(v), class: "ch-grid" });
      point(svg, L - 10, y(v) + 5, v + (v === 50 ? " h" : ""), "end", "ch-axis");
    });

    rows.forEach(function (r, i) {
      var cx = L + i * band + band / 2, n = hrs(r.normal), s = hrs(r.all - r.normal), total = hrs(r.all);
      // LEARN: "stacked" means the storm bar sits on top of the normal-day bar.
      tip(add(svg, "rect", { x: cx - bw / 2, y: y(n), width: bw, height: B - y(n), class: "ch-bar-muted" }),
        r.year + ": " + fmt(n) + " on normal days");
      if (s > 0.05) tip(add(svg, "rect", { x: cx - bw / 2, y: y(n + s), width: bw, height: y(n) - y(n + s), rx: 2, class: "ch-bar" }),
        r.year + ": " + fmt(s) + " from major events" + (r.storm ? " (" + r.storm + ")" : "") + ", " + fmt(total) + " total");
      point(svg, cx, B + 22, r.year, "middle", "ch-axis");
      if (total > 10) {
        point(svg, cx, y(total) - 24, r.storm, "middle", "ch-note");
        point(svg, cx, y(total) - 8, fmt(total), "middle", "ch-label ch-bold");
      }
    });
    add(svg, "line", { x1: L, x2: R, y1: B, y2: B, class: "ch-axis-line" });
  };

  // 3. Normal-day outage minutes only, zoomed in, so the slow improvement is visible.
  CHARTS["fl-normal-days"] = function (box) {
    var rows = D.outages.map(function (r) { return [r.year + "-01", r.normal]; });
    var T = K.WORDS.en;
    K.lineChart(box, T, "Minutes without power on normal days in Florida, 2015 to 2025", rows,
      function (v) { return Math.round(v) + " min"; }, {
        dateFmt: function (d) { return d.slice(0, 4); },
        extra: function (svg, x, y) {
          var first = 1, last = rows.length - 1;   // 2016 was the high point
          point(svg, x(first), y(rows[first][1]) - 14, rows[first][1] + " min", "middle", "ch-label ch-bold");
          point(svg, x(last), y(rows[last][1]) + 26, rows[last][1] + " min", "end", "ch-label ch-bold");
        }
      });
  };

  document.querySelectorAll("[data-chart]").forEach(function (box) {
    var draw = CHARTS[box.dataset.chart];
    if (draw) draw(box);
  });
})();
