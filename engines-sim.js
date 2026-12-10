/*
  BUILD A CAR: the slider widget in engines.html (section 6).

  LEARN: this is the whole article in about 100 lines. Every number on screen comes from
  three ideas, each explained in the article:
    1. An engine is an air pump. Power = how much air it moves per second x the energy that
       air can release with fuel x the engine's efficiency.            (section 2)
    2. At the tires, push = power / speed.                              (section 3)
    3. Drag force grows with speed squared, so drag POWER grows with speed cubed. (section 4)

  It's a toy model, not a simulator. It assumes the engine gives the same efficiency at
  every setting and a perfect gearbox. The two "fudge factors" below are labeled, and the
  article says how well the model matches real cars.
*/
(function () {
  "use strict";

  // ---------- Constants (all in SI units: meters, kilograms, seconds, watts) ----------
  // LEARN: "const" means the name can't be pointed at a new value later. Good for constants.
  var AIR_DENSITY = 1.2;          // kg per cubic meter, sea-level air
  var ENERGY_PER_KG_AIR = 3.0e6;  // J: 44 MJ per kg of gasoline / 14.7 kg of air per kg of fuel
  var EFFICIENCY = 0.30;          // fraction of the fuel's heat that becomes work at full power
  var DRIVETRAIN = 0.85;          // about 15% is lost between the crankshaft and the tires
  var LAUNCH = 0.65;              // FUDGE FACTOR 1: during a launch the engine averages well
                                  // below peak power (it's not at peak rpm the whole time, and
                                  // shifting takes time). 0.65 makes the presets land near
                                  // their published 0-60 times.
  var GRIP = 1.0;                 // FUDGE FACTOR 2: good tires can push about 1 g before slipping
  var ROLLING = 0.012;            // rolling resistance, as a fraction of the car's weight
  var G = 9.81;                   // m/s^2
  var MPH = 0.44704;              // 1 mph in m/s
  var HP = 745.7;                 // 1 horsepower in watts

  // ---------- Presets ----------
  // LEARN: these are rough inputs, not official specs. Mass includes a driver and fuel,
  // and the drag numbers (cd, area) are typical for each body shape.
  var PRESETS = {
    sedan:   { label: "Family sedan",            disp: 2.0, rpm: 6500, boost: 0,    mass: 1400, cd: 0.30, area: 2.2 },
    police:  { label: "Police SUV (3.0 turbo)",  disp: 3.0, rpm: 5500, boost: 1.0,  mass: 2200, cd: 0.38, area: 2.9 },
    porsche: { label: "Porsche 911 Carrera",     disp: 3.0, rpm: 6500, boost: 0.65, mass: 1550, cd: 0.33, area: 2.0 },
    hyper:   { label: "V12 hypercar",            disp: 6.5, rpm: 9000, boost: 0,    mass: 1500, cd: 0.33, area: 1.9 }
  };

  // ---------- The physics ----------

  // Idea 1: an engine is an air pump. Each cylinder breathes once every TWO turns,
  // so the volume pumped per second is displacement x rpm / 2 / 60.
  function enginePower(c) {
    var litersPerSecond = c.disp * c.rpm / 120;
    var airKgPerSecond = (litersPerSecond / 1000) * AIR_DENSITY * (1 + c.boost); // boost packs the air denser
    return EFFICIENCY * airKgPerSecond * ENERGY_PER_KG_AIR;                       // watts
  }

  // k in "drag force = k v^2": one half x air density x drag coefficient x frontal area
  function dragK(c) { return 0.5 * AIR_DENSITY * c.cd * c.area; }

  // Idea 3: top speed is where the power at the wheels exactly pays for drag + rolling.
  // LEARN: there's no neat formula for v in  k v^3 + r v = P , so we use BISECTION:
  // guess the middle of a range, see if it's too fast or too slow, throw away half, repeat.
  // 60 halvings pin it down far more precisely than we need.
  function topSpeed(c) {
    var P = enginePower(c) * DRIVETRAIN, k = dragK(c), r = ROLLING * c.mass * G;
    var lo = 0, hi = 200;
    for (var i = 0; i < 60; i++) {
      var v = (lo + hi) / 2;
      if (k * v * v * v + r * v > P) hi = v; else lo = v;
    }
    return lo; // m/s
  }

  // Idea 2: step through time in tiny slices (Euler's method, the same idea as a Riemann sum).
  // Each slice: push = min(power / speed, what the tires can grip), minus drag and rolling.
  function zeroToSixty(c) {
    var P = enginePower(c) * DRIVETRAIN * LAUNCH, k = dragK(c), r = ROLLING * c.mass * G;
    var v = 0, t = 0, dt = 0.002, target = 60 * MPH;
    while (v < target) {
      var push = Math.min(P / Math.max(v, 0.1), GRIP * c.mass * G);
      var a = (push - k * v * v - r) / c.mass;
      if (a <= 0) return Infinity;      // drag wins before 60 mph
      v += a * dt;
      t += dt;
      if (t > 60) return Infinity;
    }
    return t; // seconds
  }

  // Power needed just to hold a steady speed (drag + rolling), at the engine
  function cruisePower(c, mph) {
    var v = mph * MPH;
    return (dragK(c) * v * v * v + ROLLING * c.mass * G * v) / DRIVETRAIN;
  }

  // ---------- The page ----------
  var root = document.getElementById("build-a-car");
  if (!root) return;

  var FIELDS = ["disp", "rpm", "boost", "mass", "cd", "area"];
  var inputs = {};
  FIELDS.forEach(function (f) { inputs[f] = root.querySelector('input[name="' + f + '"]'); });

  function read() {
    var c = {};
    FIELDS.forEach(function (f) { c[f] = parseFloat(inputs[f].value); });
    return c;
  }

  // LEARN: toLocaleString adds the thousands commas (2200 -> "2,200").
  function fmt(x, digits) {
    return x.toLocaleString("en-US", { minimumFractionDigits: digits || 0, maximumFractionDigits: digits || 0 });
  }

  function show(name, text) {
    var el = root.querySelector('[data-out="' + name + '"]');
    if (el) el.textContent = text;
  }

  function update() {
    var c = read();

    // the value printed next to each slider
    show("disp", fmt(c.disp, 1) + " L");
    show("rpm", fmt(c.rpm) + " rpm");
    show("boost", c.boost === 0 ? "none" : fmt(c.boost, 2) + " bar");
    show("mass", fmt(c.mass) + " kg (" + fmt(c.mass * 2.2046) + " lb)");
    show("cd", fmt(c.cd, 2));
    show("area", fmt(c.area, 1) + " m²");

    var P = enginePower(c);
    var tonnes = c.mass / 1000;
    var t60 = zeroToSixty(c);
    var vmax = topSpeed(c);

    show("power", fmt(P / HP) + " hp");
    show("ratio", fmt(P / HP / tonnes));   // the label under it says "hp per tonne"
    show("t60", isFinite(t60) ? fmt(t60, 1) + " s" : "never");
    show("vmax", fmt(vmax / MPH) + " mph");
    show("cruise", fmt(cruisePower(c, 70) / HP) + " hp");
  }

  function load(key) {
    var p = PRESETS[key];
    FIELDS.forEach(function (f) { inputs[f].value = p[f]; });
    root.querySelectorAll("[data-preset]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-preset") === key ? "true" : "false");
    });
    update();
  }

  // LEARN: "input" fires continuously while a slider is dragged; "change" only fires on release.
  FIELDS.forEach(function (f) {
    inputs[f].addEventListener("input", function () {
      root.querySelectorAll("[data-preset]").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      update();
    });
  });
  root.querySelectorAll("[data-preset]").forEach(function (b) {
    b.addEventListener("click", function () { load(b.getAttribute("data-preset")); });
  });

  load("sedan");

  // Exposed only so the numbers in the article can be re-checked from the browser console:
  // try  EngineSim.run("police")
  window.EngineSim = {
    run: function (key) {
      var c = PRESETS[key];
      return { hp: Math.round(enginePower(c) / HP), zeroToSixty: +zeroToSixty(c).toFixed(1),
               topMph: Math.round(topSpeed(c) / MPH), cruiseHp70: Math.round(cruisePower(c, 70) / HP) };
    }
  };
})();
