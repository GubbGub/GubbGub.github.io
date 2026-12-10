# Regenerate: python tools/engine_figs.py  (writes the SVGs to figs/; paste each into engines.html)
"""Generates the static SVG diagrams for engines.html.
Every color comes from a CSS class (see the .diagram rules in style.css), so the
drawings follow the site's light/dark theme. Geometry is computed, not hand-placed."""
import math

def fmt(x):
    return f"{x:.1f}".rstrip("0").rstrip(".")

def label(x, y, text, anchor="start", cls="lbl"):
    return f'<text class="{cls}" x="{fmt(x)}" y="{fmt(y)}" text-anchor="{anchor}">{text}</text>'

def leader(x1, y1, x2, y2):
    return (f'<line class="leader" x1="{fmt(x1)}" y1="{fmt(y1)}" x2="{fmt(x2)}" y2="{fmt(y2)}"/>'
            f'<circle class="leader-dot" cx="{fmt(x2)}" cy="{fmt(y2)}" r="2.5"/>')

def arrow_defs(idp):
    return (f'<defs><marker id="{idp}-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
            f'<path class="arrowhead" d="M0 0L10 5L0 10z"/></marker></defs>')

# ---------------------------------------------------------------- piston kinematics
def wrist_y(crank_y, r, L, alpha_deg):
    a = math.radians(alpha_deg)
    return crank_y - (r * math.cos(a) + math.sqrt(L * L - (r * math.sin(a)) ** 2))

def pin_xy(cx, crank_y, r, alpha_deg):
    a = math.radians(alpha_deg)
    return cx + r * math.sin(a), crank_y - r * math.cos(a)

# ================================================================ 1. CUTAWAY
def cutaway():
    cx, crank_y, r, L = 340, 372, 42, 150
    alpha = 40
    wy = wrist_y(crank_y, r, L, alpha)          # wrist pin height
    px, py = pin_xy(cx, crank_y, r, alpha)
    bore_l, bore_r = 272, 408
    piston_top = wy - 46
    head_b = wrist_y(crank_y, r, L, 0) - 46 - 16  # small gap above top dead center = combustion chamber
    s = []
    s.append('<svg viewBox="0 0 680 450" role="img" aria-labelledby="cut-t">')
    s.append('<title id="cut-t">Cutaway of one cylinder: valves, spark plug, piston, connecting rod and crankshaft</title>')
    # combustion chamber
    s.append(f'<rect class="gas-intake" x="{bore_l}" y="{fmt(head_b)}" width="{bore_r-bore_l}" height="{fmt(piston_top-head_b)}"/>')
    # cylinder walls
    s.append(f'<rect class="metal" x="{bore_l-16}" y="{fmt(head_b)}" width="16" height="{fmt(crank_y-60-head_b)}"/>')
    s.append(f'<rect class="metal" x="{bore_r}" y="{fmt(head_b)}" width="16" height="{fmt(crank_y-60-head_b)}"/>')
    # head with two ports
    hy = head_b - 46
    s.append(f'<path class="metal" d="M{bore_l-32} {fmt(hy)} H{bore_r+32} V{fmt(head_b)} H{bore_r+16} V{fmt(head_b)} H{bore_l-16} V{fmt(head_b)} H{bore_l-32} Z"/>')
    # ports (cut through the head)
    s.append(f'<path class="port" d="M{bore_l-32} {fmt(hy+10)} L{bore_l+18} {fmt(hy+10)} L{bore_l+42} {fmt(head_b)} L{bore_l+8} {fmt(head_b)} L{bore_l-32} {fmt(hy+30)} Z"/>')
    s.append(f'<path class="port" d="M{bore_r+32} {fmt(hy+10)} L{bore_r-18} {fmt(hy+10)} L{bore_r-42} {fmt(head_b)} L{bore_r-8} {fmt(head_b)} L{bore_r+32} {fmt(hy+30)} Z"/>')
    # valves (closed: heads seated at the bottom of the head)
    for vx in (bore_l + 25, bore_r - 25):
        s.append(f'<line class="stem" x1="{vx}" y1="{fmt(hy-30)}" x2="{vx}" y2="{fmt(head_b-3)}"/>')
        s.append(f'<path class="valve" d="M{vx-18} {fmt(head_b)} L{vx+18} {fmt(head_b)} L{vx+4} {fmt(head_b-8)} L{vx-4} {fmt(head_b-8)} Z"/>')
    # spark plug
    s.append(f'<rect class="plug" x="{cx-7}" y="{fmt(hy-34)}" width="14" height="{fmt(head_b-hy+28)}" rx="3"/>')
    s.append(f'<line class="stem" x1="{cx}" y1="{fmt(head_b-6)}" x2="{cx}" y2="{fmt(head_b+4)}"/>')
    # piston with rings
    s.append(f'<rect class="part" x="{bore_l+3}" y="{fmt(piston_top)}" width="{bore_r-bore_l-6}" height="64" rx="5"/>')
    for k in range(3):
        y = piston_top + 9 + 7 * k
        s.append(f'<line class="ring" x1="{bore_l+3}" y1="{fmt(y)}" x2="{bore_r-3}" y2="{fmt(y)}"/>')
    # rod, crank web, counterweight, pins
    s.append(f'<line class="rod" x1="{cx}" y1="{fmt(wy)}" x2="{fmt(px)}" y2="{fmt(py)}"/>')
    a = math.radians(alpha + 180)
    cwx, cwy = cx + 34 * math.sin(a), crank_y - 34 * math.cos(a)
    s.append(f'<circle class="crank-path" cx="{cx}" cy="{crank_y}" r="{r}"/>')
    s.append(f'<line class="web" x1="{fmt(cwx)}" y1="{fmt(cwy)}" x2="{fmt(px)}" y2="{fmt(py)}"/>')
    s.append(f'<circle class="weight" cx="{fmt(cwx)}" cy="{fmt(cwy)}" r="24"/>')
    s.append(f'<circle class="part" cx="{cx}" cy="{crank_y}" r="11"/>')
    s.append(f'<circle class="part" cx="{fmt(px)}" cy="{fmt(py)}" r="9"/>')
    s.append(f'<circle class="part" cx="{cx}" cy="{fmt(wy)}" r="8"/>')
    # labels, left side (right-aligned)
    lx = 222
    for text, ty, tx, tyy in [
        ("Intake valve", hy + 4, bore_l + 25, head_b - 6),
        ("Combustion chamber", head_b + 22, bore_l + 30, (head_b + piston_top) / 2),
        ("Piston", piston_top + 40, bore_l + 10, piston_top + 40),
        ("Wrist pin", wy + 30, cx - 8, wy),
        ("Connecting rod", (wy + py) / 2 + 30, (cx + px) / 2 - 4, (wy + py) / 2 + 6),
    ]:
        s.append(label(lx, ty + 4, text, "end"))
        s.append(leader(lx + 6, ty, tx, tyy))
    rx_ = 458
    for text, ty, tx, tyy in [
        ("Spark plug", hy - 24, cx + 7, hy - 24),
        ("Exhaust valve", hy + 4, bore_r - 25, head_b - 6),
        ("Piston rings", piston_top + 16, bore_r - 4, piston_top + 16),
        ("Cylinder wall", piston_top + 80, bore_r + 16, piston_top + 80),
        ("Crank pin", py - 4, px + 9, py),
        ("Crankshaft", crank_y + 4, cx + 11, crank_y),
        ("Counterweight", crank_y + 46, cwx + 20, cwy + 10),
    ]:
        s.append(label(rx_, ty + 4, text))
        s.append(leader(rx_ - 6, ty, tx, tyy))
    s.append('</svg>')
    return "".join(s)

# ================================================================ 2. FOUR STROKES
STROKES = [
    # name, alpha, chamber class, intake open, exhaust open, piston dir, two lines
    ("1. Intake", 110, "gas-intake", True, False, "down", "Piston drops; air and", "fuel rush in"),
    ("2. Compression", 250, "gas-comp", False, False, "up", "Valves shut; the mix", "is squeezed ~10 to 1"),
    ("3. Power", 30, "gas-fire", False, False, "down", "Spark fires; hot gas", "shoves the piston"),
    ("4. Exhaust", 290, "gas-exhaust", False, True, "up", "Piston pushes the", "burned gas out"),
]

def four_strokes():
    W = 170
    crank_y, r, L = 262, 24, 84
    head_b = wrist_y(crank_y, r, L, 0) - 22 - 10
    s = ['<svg viewBox="0 0 680 360" role="img" aria-labelledby="fs-t">',
         '<title id="fs-t">The four strokes: intake, compression, power, exhaust</title>', arrow_defs("fs")]
    for i, (name, alpha, gas, iopen, eopen, pdir, l1, l2) in enumerate(STROKES):
        cx = W / 2 + W * i
        bl, br = cx - 42, cx + 42
        wy = wrist_y(crank_y, r, L, alpha)
        top = wy - 22
        px, py = pin_xy(cx, crank_y, r, alpha)
        s.append(f'<rect class="{gas}" x="{fmt(bl)}" y="{fmt(head_b)}" width="84" height="{fmt(top-head_b)}"/>')
        if name == "3. Power":
            s.append(f'<path class="spark" d="M{fmt(cx)} {fmt(head_b+4)} l5 9 l9 -3 l-5 9 l8 6 l-10 1 l1 10 l-8 -7 l-8 7 l1 -10 l-10 -1 l8 -6 l-5 -9 l9 3 z"/>')
        s.append(f'<rect class="metal" x="{fmt(bl-9)}" y="{fmt(head_b)}" width="9" height="{fmt(crank_y-44-head_b)}"/>')
        s.append(f'<rect class="metal" x="{fmt(br)}" y="{fmt(head_b)}" width="9" height="{fmt(crank_y-44-head_b)}"/>')
        s.append(f'<rect class="metal" x="{fmt(bl-18)}" y="{fmt(head_b-26)}" width="{fmt(br-bl+36)}" height="26"/>')
        s.append(f'<rect class="plug" x="{fmt(cx-4)}" y="{fmt(head_b-40)}" width="8" height="40" rx="2"/>')
        for vx, open_, side in ((cx - 22, iopen, -1), (cx + 22, eopen, 1)):
            drop = 12 if open_ else 0
            s.append(f'<line class="stem" x1="{fmt(vx)}" y1="{fmt(head_b-38)}" x2="{fmt(vx)}" y2="{fmt(head_b+drop-2)}"/>')
            s.append(f'<path class="valve{" open" if open_ else ""}" d="M{fmt(vx-11)} {fmt(head_b+drop)} L{fmt(vx+11)} {fmt(head_b+drop)} L{fmt(vx+3)} {fmt(head_b+drop-6)} L{fmt(vx-3)} {fmt(head_b+drop-6)} Z"/>')
            if open_:
                if side < 0:
                    s.append(f'<path class="flow" d="M{fmt(vx-44)} {fmt(head_b-46)} Q{fmt(vx-20)} {fmt(head_b-30)} {fmt(vx-6)} {fmt(head_b+22)}" marker-end="url(#fs-arr)"/>')
                else:
                    s.append(f'<path class="flow" d="M{fmt(vx+6)} {fmt(head_b+22)} Q{fmt(vx+20)} {fmt(head_b-30)} {fmt(vx+44)} {fmt(head_b-46)}" marker-end="url(#fs-arr)"/>')
        s.append(f'<rect class="part" x="{fmt(bl+2)}" y="{fmt(top)}" width="80" height="36" rx="4"/>')
        s.append(f'<circle class="crank-path" cx="{fmt(cx)}" cy="{crank_y}" r="{r}"/>')
        s.append(f'<line class="web thin" x1="{fmt(cx)}" y1="{crank_y}" x2="{fmt(px)}" y2="{fmt(py)}"/>')
        s.append(f'<line class="rod thin" x1="{fmt(cx)}" y1="{fmt(wy)}" x2="{fmt(px)}" y2="{fmt(py)}"/>')
        s.append(f'<circle class="part" cx="{fmt(cx)}" cy="{fmt(wy)}" r="4"/>')
        s.append(f'<circle class="part" cx="{fmt(px)}" cy="{fmt(py)}" r="5"/>')
        s.append(f'<circle class="part" cx="{fmt(cx)}" cy="{crank_y}" r="4"/>')
        # piston direction arrow beside the cylinder
        ax = br + 22
        y1, y2 = (top - 6, top + 34) if pdir == "down" else (top + 34, top - 6)
        s.append(f'<line class="motion" x1="{fmt(ax)}" y1="{fmt(y1)}" x2="{fmt(ax)}" y2="{fmt(y2)}" marker-end="url(#fs-arr)"/>')
        s.append(label(cx, 318, name, "middle", "lbl strong"))
        s.append(label(cx, 337, l1, "middle", "lbl small"))
        s.append(label(cx, 352, l2, "middle", "lbl small"))
    s.append('</svg>')
    return "".join(s)

# ================================================================ 3. CRANKSHAFTS END-ON
def cranks():
    s = ['<svg viewBox="0 0 680 330" role="img" aria-labelledby="cr-t">',
         '<title id="cr-t">A flat-plane crank looks like a minus sign end-on; a cross-plane crank looks like a plus sign</title>']
    for cx, pins, name, l1, l2, weights in (
        (170, (90, 270), "Flat-plane", "Pins 180° apart: a “−”", "Light, revs high, even exhaust pulses", False),
        (510, (0, 90, 180, 270), "Cross-plane", "Pins 90° apart: a “+”", "Smooth, but needs heavy counterweights", True),
    ):
        cy = 140
        s.append(f'<circle class="crank-path" cx="{cx}" cy="{cy}" r="78"/>')
        if weights:
            for ang in (45, 225):
                a0, a1 = math.radians(ang - 32), math.radians(ang + 32)
                x0, y0 = cx + 70 * math.sin(a0), cy - 70 * math.cos(a0)
                x1, y1 = cx + 70 * math.sin(a1), cy - 70 * math.cos(a1)
                s.append(f'<path class="weight" d="M{cx} {cy} L{fmt(x0)} {fmt(y0)} A70 70 0 0 1 {fmt(x1)} {fmt(y1)} Z"/>')
        for ang in pins:
            a = math.radians(ang)
            x, y = cx + 62 * math.sin(a), cy - 62 * math.cos(a)
            s.append(f'<line class="web" x1="{cx}" y1="{cy}" x2="{fmt(x)}" y2="{fmt(y)}"/>')
            s.append(f'<circle class="pin" cx="{fmt(x)}" cy="{fmt(y)}" r="15"/>')
        s.append(f'<circle class="part" cx="{cx}" cy="{cy}" r="13"/>')
        s.append(label(cx, 255, name, "middle", "lbl strong"))
        s.append(label(cx, 278, l1, "middle", "lbl"))
        s.append(label(cx, 300, l2, "middle", "lbl small"))
    s.append(label(340, 144, "vs.", "middle", "lbl small"))
    s.append('</svg>')
    return "".join(s)

# ================================================================ 4. GEARS
def gear(cx, cy, R, teeth, cls):
    pts = []
    depth = 9
    for k in range(teeth):
        base = 2 * math.pi * k / teeth
        step = 2 * math.pi / teeth
        for frac, rad in ((0.0, R - depth / 2), (0.2, R + depth / 2), (0.5, R + depth / 2), (0.7, R - depth / 2)):
            a = base + frac * step
            pts.append(f"{fmt(cx + rad * math.cos(a))},{fmt(cy + rad * math.sin(a))}")
    return (f'<polygon class="{cls}" points="{" ".join(pts)}"/>'
            f'<circle class="part" cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(R*0.18)}"/>')

def gears():
    s = ['<svg viewBox="0 0 680 330" role="img" aria-labelledby="gr-t">',
         '<title id="gr-t">A small engine-side gear driving a gear 2.5 times bigger: speed goes down, torque goes up, power stays the same</title>',
         arrow_defs("gr")]
    small_c, big_c = (230, 150), (230 + 44 + 110 + 2, 150)
    s.append(gear(*small_c, 44, 10, "gear"))
    s.append(gear(*big_c, 110, 25, "gear big"))
    # rotation arrows
    s.append(f'<path class="motion" d="M{small_c[0]-30} {small_c[1]-58} A60 60 0 0 0 {small_c[0]-60} {small_c[1]-8}" marker-end="url(#gr-arr)"/>')
    s.append(f'<path class="motion" d="M{big_c[0]-60} {big_c[1]-118} A132 132 0 0 1 {big_c[0]+30} {big_c[1]-128}" marker-end="url(#gr-arr)"/>')
    s.append(label(small_c[0] - 70, 236, "From the engine", "start", "lbl strong"))
    s.append(label(small_c[0] - 70, 256, "fast, gentle twist", "start", "lbl"))
    s.append(label(small_c[0] - 70, 276, "e.g. 3,000 rpm × 200 N·m", "start", "lbl small"))
    s.append(label(big_c[0] + 136, 120, "To the wheels", "start", "lbl strong"))
    s.append(label(big_c[0] + 136, 140, "2.5× slower,", "start", "lbl"))
    s.append(label(big_c[0] + 136, 158, "2.5× the twist", "start", "lbl"))
    s.append(label(big_c[0] + 136, 178, "1,200 rpm × 500 N·m", "start", "lbl small"))
    s.append(label(340, 316, "Power = torque × spin speed is the same on both sides (minus a little friction).", "middle", "lbl"))
    s.append('</svg>')
    return "".join(s)

# ================================================================ 5. DRAG CHART
def drag_chart():
    RHO, G, CRR, DT, MPH, HP = 1.2, 9.81, 0.012, 0.85, 0.44704, 745.7
    cars = [  # name, mass, cd, area, engine hp, css class, label position nudge
        ("Police SUV", 2200, 0.38, 2.9, 398, "c-police"),
        ("Porsche 911 Carrera", 1550, 0.33, 2.0, 388, "c-porsche"),
    ]
    x0, x1, y0, y1 = 70, 640, 40, 300           # plot box
    vmax, pmax = 220, 500
    X = lambda mph: x0 + (x1 - x0) * mph / vmax
    Y = lambda hp: y1 - (y1 - y0) * hp / pmax
    s = ['<svg viewBox="0 0 680 360" role="img" aria-labelledby="dr-t">',
         '<title id="dr-t">Horsepower needed to hold a speed rises steeply; the police SUV runs out of power around 158 mph, the 911 around 187</title>']
    for hp in range(0, 501, 100):
        s.append(f'<line class="grid" x1="{x0}" y1="{fmt(Y(hp))}" x2="{x1}" y2="{fmt(Y(hp))}"/>')
        s.append(label(x0 - 10, Y(hp) + 4, f"{hp}", "end", "tick"))
    for mph in range(0, 221, 40):
        s.append(label(X(mph), y1 + 20, f"{mph}", "middle", "tick"))
    s.append(label(x0, y0 - 16, "horsepower needed", "start", "tick"))
    s.append(label(x1, y1 + 42, "speed (mph)", "end", "tick"))
    s.append(f'<line class="axis" x1="{x0}" y1="{y1}" x2="{x1}" y2="{y1}"/>')
    # available power line
    s.append(f'<line class="avail" x1="{x0}" y1="{fmt(Y(393))}" x2="{x1}" y2="{fmt(Y(393))}"/>')
    s.append(label(x0 + 8, Y(393) - 8, "both engines: about 400 hp", "start", "lbl small"))
    tops = []
    for name, m, cd, A, hp, cls in cars:
        k = 0.5 * RHO * cd * A
        pts = []
        for mph in range(0, 221, 2):
            v = mph * MPH
            need = (k * v**3 + CRR * m * G * v) / DT / HP
            if need > pmax:
                break
            pts.append(f"{fmt(X(mph))},{fmt(Y(need))}")
        s.append(f'<polyline class="curve {cls}" points="{" ".join(pts)}"/>')
        # top speed: bisection
        lo, hi = 0, 200
        for _ in range(60):
            mid = (lo + hi) / 2
            if (k * mid**3 + CRR * m * G * mid) / DT / HP > hp: hi = mid
            else: lo = mid
        top = lo / MPH
        tops.append((name, top, cls, hp))
    for name, top, cls, hp in tops:
        s.append(f'<circle class="dot {cls}" cx="{fmt(X(top))}" cy="{fmt(Y(hp))}" r="5"/>')
        s.append(f'<line class="drop {cls}" x1="{fmt(X(top))}" y1="{fmt(Y(hp)+6)}" x2="{fmt(X(top))}" y2="{y1}"/>')
    (n1, t1, c1, _), (n2, t2, c2, _) = tops
    s.append(label(X(128), Y(330), f"{n1}", "end", f"lbl strong {c1}-t"))
    s.append(label(X(128), Y(330) + 18, f"tops out ≈ {round(t1)} mph", "end", "lbl small"))
    s.append(label(X(t2) + 6, Y(150), f"911", "start", f"lbl strong {c2}-t"))
    s.append(label(X(t2) + 6, Y(150) + 18, f"≈ {round(t2)} mph", "start", "lbl small"))
    s.append('</svg>')
    print("top speeds", [(n, round(t)) for n, t, _, _ in tops])
    return "".join(s)

if __name__ == "__main__":
    out = {"cutaway": cutaway(), "strokes": four_strokes(), "cranks": cranks(), "gears": gears(), "drag": drag_chart()}
    import json, os
    os.makedirs("figs", exist_ok=True)
    json.dump(out, open("figs/figs.json", "w"))
    for k, v in out.items():
        open(f"figs/{k}.svg", "w").write(v)
