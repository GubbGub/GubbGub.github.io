/*
  TURN THE CRANK: the interactive piston + P–V diagram in engines.html (section 2).

  LEARN: one number, the crank angle, drives everything on screen, the same idea as the
  Manim video. From the angle we get the piston's height (slider-crank formula), from the
  height we get the gas volume, and from the volume we get the pressure (the ideal Otto
  cycle). The orange dot on the right is the gas's state, so dragging the slider "draws"
  the P–V loop from AP Physics 2.
*/
(function () {
  "use strict";
  var root = document.getElementById("turn-the-crank");
  if (!root) return;

  var NS = "http://www.w3.org/2000/svg";
  var svg = root.querySelector("svg");
  var slider = root.querySelector('input[type="range"]');
  var out = root.querySelector("output");
  var button = root.querySelector("button");

  // ---------- Geometry (in SVG units) ----------
  var CX = 150, CRANK_Y = 292, R = 50, L = 150;   // crank radius and rod length
  var BORE = 120, PISTON_H = 44;
  var TDC_TOP = wristY(0) - 30;                    // piston crown at top dead center
  var HEAD = TDC_TOP - 13;                         // the gap left over = combustion chamber
  var GAMMA = 1.4, HEAT = 3;                        // ideal-gas ratio; how much the spark multiplies pressure

  function wristY(alphaDeg) {
    var a = alphaDeg * Math.PI / 180;
    return CRANK_Y - (R * Math.cos(a) + Math.sqrt(L * L - Math.pow(R * Math.sin(a), 2)));
  }

  // Cycle angle phi: 0–180 intake, 180–360 compression, 360–540 power, 540–720 exhaust.
  // The piston is at the top (alpha = 0) at phi = 0, 360 and 720.
  var STROKES = ["Intake", "Compression", "Power", "Exhaust"];
  var GAS = ["gas-intake", "gas-comp", "gas-fire", "gas-exhaust"];

  function volume(phi) { return (wristY(phi % 360) - 30) - HEAD; }   // chamber height ∝ volume
  var VMIN = volume(0), VMAX = volume(180);
  var P_COMP_END = Math.pow(VMAX / VMIN, GAMMA);    // pressure after squeezing (atmospheres, ideal)
  var P_PEAK = P_COMP_END * HEAT;

  // LEARN: this is the ideal Otto cycle. Squeezing and expanding happen too fast for heat to
  // escape, so P·V^γ stays constant along each stroke. The spark adds heat instantly at the top.
  function pressure(phi) {
    var V = volume(phi);
    if (phi < 180) return 1;                                   // intake: about atmospheric
    if (phi < 360) return Math.pow(VMAX / V, GAMMA);           // compression
    if (phi < 540) return P_PEAK * Math.pow(VMIN / V, GAMMA);  // power
    return 1;                                                  // exhaust
  }

  // ---------- P–V plot area ----------
  var PX0 = 360, PX1 = 650, PY0 = 30, PY1 = 270, PMAX = P_PEAK * 1.08;
  function px(V) { return PX0 + (PX1 - PX0) * (V - VMIN * 0.6) / (VMAX * 1.05 - VMIN * 0.6); }
  function py(P) { return PY1 - (PY1 - PY0) * P / PMAX; }

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  }
  function text(x, y, str, cls, anchor) {
    var t = el("text", { x: x, y: y, "class": cls || "lbl", "text-anchor": anchor || "start" });
    t.textContent = str;
    return t;
  }

  // static parts of the P–V plot: axes, the full loop, the shaded work area
  el("line", { x1: PX0, y1: PY1, x2: PX1, y2: PY1, "class": "axis" });
  el("line", { x1: PX0, y1: PY0, x2: PX0, y2: PY1, "class": "axis" });
  text(PX0, PY0 - 12, "pressure", "tick");
  text(PX1, PY1 + 22, "volume", "tick", "end");
  var area = [], loop = [];
  for (var d = 180; d <= 540; d += 2) area.push(px(volume(d)) + "," + py(pressure(d)));
  el("polygon", { points: area.join(" "), "class": "pv-area" });
  for (var e = 0; e <= 720; e += 2) loop.push(px(volume(e)) + "," + py(pressure(e === 720 ? 719.9 : e)));
  el("polyline", { points: loop.join(" "), "class": "pv-line" });
  // label in the empty upper-right corner, pointing down at the shaded area
  var lx = px(VMIN + 0.55 * (VMAX - VMIN)), ly = py(P_PEAK * 0.55);
  text(lx, ly, "shaded area =", "lbl small", "middle");
  text(lx, ly + 17, "work out per cycle", "lbl small", "middle");
  el("line", { x1: lx - 30, y1: ly + 26, x2: px(VMIN + 0.3 * (VMAX - VMIN)), y2: py(pressure(360 + 50)) + 30, "class": "leader" });

  // moving parts of the engine
  var gas = el("rect", { x: CX - BORE / 2, y: HEAD, width: BORE });
  el("rect", { x: CX - BORE / 2 - 12, y: HEAD, width: 12, height: CRANK_Y - 70 - HEAD, "class": "metal" });
  el("rect", { x: CX + BORE / 2, y: HEAD, width: 12, height: CRANK_Y - 70 - HEAD, "class": "metal" });
  el("rect", { x: CX - BORE / 2 - 24, y: HEAD - 30, width: BORE + 48, height: 30, "class": "metal" });
  el("rect", { x: CX - 5, y: HEAD - 46, width: 10, height: 46, rx: 2, "class": "plug" });
  var spark = el("path", { "class": "spark", d: "M0 0 l6 11 l11 -4 l-6 11 l10 7 l-12 1 l1 12 l-10 -8 l-10 8 l1 -12 l-12 -1 l10 -7 l-6 -11 l11 4 z" });
  var valves = [CX - 30, CX + 30].map(function (vx) {
    el("line", { x1: vx, y1: HEAD - 44, x2: vx, y2: HEAD, "class": "stem" });
    return el("path", { "class": "valve" });
  });
  el("circle", { cx: CX, cy: CRANK_Y, r: R, "class": "crank-path" });
  var web = el("line", { "class": "web thin" });
  var rod = el("line", { "class": "rod" });
  var piston = el("rect", { x: CX - BORE / 2 + 3, width: BORE - 6, height: PISTON_H, rx: 5, "class": "part" });
  var wrist = el("circle", { cx: CX, r: 7, "class": "part" });
  var pin = el("circle", { r: 8, "class": "part" });
  el("circle", { cx: CX, cy: CRANK_Y, r: 9, "class": "part" });
  var dot = el("circle", { r: 7, "class": "pv-dot" });
  var stroke = text(CX, CRANK_Y + R + 30, "", "lbl strong", "middle");

  function valvePath(vx, drop) {
    var y = HEAD + drop;
    return "M" + (vx - 14) + " " + y + " L" + (vx + 14) + " " + y + " L" + (vx + 4) + " " + (y - 7) + " L" + (vx - 4) + " " + (y - 7) + " Z";
  }

  function draw(phi) {
    var alpha = phi % 360, a = alpha * Math.PI / 180;
    var wy = wristY(alpha), top = wy - 30;
    var pinX = CX + R * Math.sin(a), pinY = CRANK_Y - R * Math.cos(a);
    var k = Math.min(3, Math.floor(phi / 180));

    gas.setAttribute("height", top - HEAD);
    gas.setAttribute("class", GAS[k]);
    piston.setAttribute("y", top);
    wrist.setAttribute("cy", wy);
    rod.setAttribute("x1", CX); rod.setAttribute("y1", wy); rod.setAttribute("x2", pinX); rod.setAttribute("y2", pinY);
    web.setAttribute("x1", CX); web.setAttribute("y1", CRANK_Y); web.setAttribute("x2", pinX); web.setAttribute("y2", pinY);
    pin.setAttribute("cx", pinX); pin.setAttribute("cy", pinY);

    // valves open on their stroke, most at mid-stroke (a smooth bump)
    var lift = function (from) { return (phi >= from && phi < from + 180) ? 12 * Math.sin((phi - from) * Math.PI / 180) : 0; };
    var li = lift(0), le = lift(540);
    valves[0].setAttribute("d", valvePath(CX - 30, li));
    valves[1].setAttribute("d", valvePath(CX + 30, le));
    valves[0].setAttribute("class", li > 0.5 ? "valve open" : "valve");
    valves[1].setAttribute("class", le > 0.5 ? "valve open" : "valve");

    var sparkOn = phi >= 360 && phi < 395;
    spark.setAttribute("transform", "translate(" + CX + "," + (HEAD + 2) + ")");
    spark.style.display = sparkOn ? "" : "none";

    dot.setAttribute("cx", px(volume(phi)));
    dot.setAttribute("cy", py(pressure(phi)));
    stroke.textContent = STROKES[k];
    out.textContent = STROKES[k] + " · " + Math.round(phi) + "°";
  }

  slider.addEventListener("input", function () { stop(); draw(+slider.value); });

  // ---------- Play / pause ----------
  // LEARN: requestAnimationFrame asks the browser to call us before the next repaint,
  // about 60 times a second. We advance by elapsed time, so the speed is the same on any screen.
  var playing = false, last = 0, phiNow = +slider.value;
  function tick(t) {
    if (!playing) return;
    if (last) phiNow = (phiNow + (t - last) * 0.12) % 720;   // 120 degrees per second
    last = t;
    slider.value = phiNow;
    draw(phiNow);
    requestAnimationFrame(tick);
  }
  function stop() { playing = false; last = 0; phiNow = +slider.value; button.textContent = "Play"; }
  button.addEventListener("click", function () {
    if (playing) { stop(); return; }
    playing = true; last = 0; phiNow = +slider.value; button.textContent = "Pause";
    requestAnimationFrame(tick);
  });

  draw(+slider.value);
})();
