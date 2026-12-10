/**
 * Hero visual: a simulated event camera + object detector.
 *
 * Animated line-art drones, humanoids, a car, a person and a rover move around
 * the scene. Every frame we diff each line segment against its previous
 * position; points that moved emit a pair of events across the segment
 * (ON on the leading side, OFF on the trailing side), the way a DVS sensor
 * would. Spinning rotors, swinging limbs and rolling wheels light up on their
 * own. Smoothed YOLO-style boxes track each object, and the cursor is one too.
 */

type Kind = 'drone' | 'humanoid' | 'car' | 'person' | 'robot';
type Seg = [number, number, number, number];

interface Body {
  label: string;
  kind: Kind;
  r: number;
  // wandering
  vmax: number;
  gait: number;
  vx: number;
  vy: number;
  tgx: number;
  tgy: number;
  // animation
  freq: number;
  ap: number;
  // kinematics
  x: number;
  y: number;
  px: number;
  py: number;
  face: 1 | -1;
  flipped: boolean;
  segs: Seg[];
  prev: Seg[];
  // detector
  tx: number;
  ty: number;
  tw: number;
  th: number;
  bx: number;
  by: number;
  bw: number;
  bh: number;
  conf: number;
  trail: { x: number; y: number }[];
  ready: boolean;
}

interface Ev {
  x: number;
  y: number;
  t: number;
  on: boolean;
}

interface Palette { bg: string; grid: string; on: string; off: string; box: string; boxText: string }
function readPalette(): Palette {
  const cs = getComputedStyle(document.documentElement);
  const g = (n: string, d: string) => cs.getPropertyValue(n).trim() || d;
  return {
    bg: g('--cv-bg', '#07090d'),
    grid: g('--cv-grid', '120, 150, 190'),
    on: g('--cv-on', '94, 242, 255'),
    off: g('--cv-off', '255, 77, 141'),
    box: g('--cv-box', '212, 255, 58'),
    boxText: g('--cv-box-text', '#07090d'),
  };
}
const LIFE = 140;
const MAX_EV = 7000;

/* ---------- line-art builders (unit coords, y down, ~2 units tall) ---------- */

const rect = (x1: number, y1: number, x2: number, y2: number): Seg[] => [
  [x1, y1, x2, y1],
  [x2, y1, x2, y2],
  [x2, y2, x1, y2],
  [x1, y2, x1, y1],
];
const poly = (cx: number, cy: number, rad: number, n: number, rot = 0): Seg[] => {
  const out: Seg[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = rot + (i / n) * Math.PI * 2;
    const a1 = rot + ((i + 1) / n) * Math.PI * 2;
    out.push([cx + Math.cos(a0) * rad, cy + Math.sin(a0) * rad, cx + Math.cos(a1) * rad, cy + Math.sin(a1) * rad]);
  }
  return out;
};
const limb = (x: number, y: number, len: number, ang: number): Seg => [x, y, x + Math.sin(ang) * len, y + Math.cos(ang) * len];
const foot = (s: Seg): Seg => [s[2], s[3], s[2] + 0.18, s[3]];

function build(kind: Kind, ap: number): Seg[] {
  switch (kind) {
    case 'drone': {
      const L1 = 0.06 + 0.34 * Math.abs(Math.cos(ap * 18));
      const L2 = 0.06 + 0.34 * Math.abs(Math.sin(ap * 17));
      return [
        ...rect(-0.35, -0.12, 0.35, 0.12),
        [-0.35, -0.12, -0.8, -0.38],
        [0.35, -0.12, 0.8, -0.38],
        [-0.8 - L1, -0.38, -0.8 + L1, -0.38],
        [0.8 - L2, -0.38, 0.8 + L2, -0.38],
        [-0.25, 0.12, -0.32, 0.4],
        [0.25, 0.12, 0.32, 0.4],
        [-0.5, 0.4, 0.5, 0.4],
      ];
    }
    case 'humanoid': {
      const a = Math.sin(ap) * 0.55;
      const l1 = limb(-0.16, 0.02, 0.9, -a * 0.8);
      const l2 = limb(0.16, 0.02, 0.9, a * 0.8);
      return [
        ...rect(-0.2, -1.0, 0.2, -0.62),
        ...rect(-0.32, -0.58, 0.32, 0.02),
        limb(-0.32, -0.5, 0.62, a),
        limb(0.32, -0.5, 0.62, -a),
        l1, l2, foot(l1), foot(l2),
      ];
    }
    case 'person': {
      const a = Math.sin(ap) * 0.6;
      const l1 = limb(0, 0.02, 0.95, -a * 0.9);
      const l2 = limb(0, 0.02, 0.95, a * 0.9);
      return [
        ...poly(0, -0.82, 0.17, 8),
        [0, -0.65, 0, 0.02],
        limb(0, -0.55, 0.55, a),
        limb(0, -0.55, 0.55, -a),
        l1, l2, foot(l1), foot(l2),
      ];
    }
    case 'car': {
      const w = ap * 4;
      const wheel = (cx: number): Seg[] => [
        ...poly(cx, 0.18, 0.22, 8, w),
        [cx + Math.cos(w) * 0.22, 0.18 + Math.sin(w) * 0.22, cx - Math.cos(w) * 0.22, 0.18 - Math.sin(w) * 0.22],
      ];
      const body: [number, number][] = [
        [-1, 0.1], [-1, -0.25], [-0.55, -0.3], [-0.3, -0.65], [0.4, -0.65], [0.7, -0.3], [1, -0.25], [1, 0.1], [-1, 0.1],
      ];
      const segs: Seg[] = [];
      for (let i = 0; i < body.length - 1; i++) segs.push([body[i][0], body[i][1], body[i + 1][0], body[i + 1][1]]);
      segs.push([0.05, -0.62, 0.05, -0.3]);
      return [...segs, ...wheel(-0.55), ...wheel(0.55)];
    }
    case 'robot':
    default: {
      const w = ap * 3;
      const wheel = (cx: number): Seg[] => [
        ...poly(cx, 0.46, 0.18, 8, w),
        [cx + Math.cos(w) * 0.18, 0.46 + Math.sin(w) * 0.18, cx - Math.cos(w) * 0.18, 0.46 - Math.sin(w) * 0.18],
      ];
      const e = 0.6 + 0.5 * Math.sin(ap * 2);
      const ex = 0.3 + 0.45 * Math.cos(e);
      const ey = -0.3 - 0.45 * Math.sin(e);
      const e2 = e - 1.1;
      return [
        ...rect(-0.65, 0, 0.65, 0.4),
        ...rect(-0.3, -0.5, 0.3, 0),
        ...rect(-0.15, -0.38, 0.15, -0.2),
        [0, -0.5, 0, -0.8],
        ...poly(0, -0.86, 0.07, 6),
        [0.3, -0.3, ex, ey],
        [ex, ey, ex + 0.35 * Math.cos(e2), ey - 0.35 * Math.sin(e2)],
        ...wheel(-0.42),
        ...wheel(0.42),
      ];
    }
  }
}

export interface VisionHud {
  eps: number;
  fps: number;
  objects: number;
}

export function startVision(
  canvas: HTMLCanvasElement,
  host: HTMLElement,
  onHud: (h: VisionHud) => void,
): () => void {
  const ctx = canvas.getContext('2d', { alpha: false })!;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pal = readPalette();

  let w = 0;
  let h = 0;
  let dpr = 1;
  let sc = 1;
  let inited = false;

  const mouse = { x: -999, y: -999, px: -999, py: -999, active: false, lastMove: 0 };
  const events: Ev[] = [];
  let evCount = 0;

  const mk = (label: string, kind: Kind, r: number, vmax: number, gait: number, freq: number): Body => ({
    label, kind, r, vmax, gait, freq, ap: Math.random() * 6.28,
    x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, tgx: 0, tgy: 0, face: 1, flipped: false, segs: [], prev: [],
    tx: 0, ty: 0, tw: 0, th: 0, bx: 0, by: 0, bw: 0, bh: 0, conf: 0.95, trail: [], ready: false,
  });

  // label, kind, size(px), max speed(px/s), walk/roll cycle per px, rotor rate
  const bodies: Body[] = [
    mk('drone', 'drone', 40, 170, 0, 3.0),
    mk('humanoid', 'humanoid', 34, 55, 0.09, 0),
    mk('car', 'car', 40, 150, 0.03, 0),
    mk('person', 'person', 32, 62, 0.09, 0),
    mk('robot', 'robot', 38, 75, 0.05, 0),
  ];
  const human = mk('you', 'person', 32, 0, 0.09, 0);
  let meActive = false;

  function resize() {
    const rect = host.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    sc = w > 860 ? 1 : 0.64;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (inited) for (const b of bodies) retarget(b);
  }

  /** Region the objects roam: right half on desktop, a band above the text on mobile. */
  function field() {
    return w > 860
      ? { x0: w * 0.5, x1: w * 0.95, y0: 120, y1: h * 0.72 }
      : { x0: w * 0.14, x1: w * 0.86, y0: 112, y1: 340 };
  }

  /** Best-candidate sampling: random point, but biased away from everything in `avoid`. */
  function pickPoint(avoid: { x: number; y: number }[]) {
    const f = field();
    let best = { x: (f.x0 + f.x1) / 2, y: (f.y0 + f.y1) / 2 };
    let bd = -1;
    for (let i = 0; i < 14; i++) {
      const x = f.x0 + Math.random() * (f.x1 - f.x0);
      const y = f.y0 + Math.random() * (f.y1 - f.y0);
      let d = Infinity;
      for (const a of avoid) d = Math.min(d, Math.hypot(a.x - x, a.y - y));
      if (d > bd) { bd = d; best = { x, y }; }
    }
    return best;
  }

  const avoidFor = (b: Body) => {
    const out: { x: number; y: number }[] = [];
    for (const o of bodies) if (o !== b) out.push({ x: o.x, y: o.y }, { x: o.tgx, y: o.tgy });
    return out;
  };

  function retarget(b: Body) {
    const p = pickPoint(avoidFor(b));
    b.tgx = p.x;
    b.tgy = p.y;
  }

  function ensureInit() {
    if (inited || w === 0) return;
    inited = true;
    const placed: { x: number; y: number }[] = [];
    for (const b of bodies) {
      const p = pickPoint(placed);
      b.x = b.px = p.x;
      b.y = b.py = p.y;
      placed.push(p);
    }
    for (const b of bodies) {
      retarget(b);
      const d = Math.hypot(b.tgx - b.x, b.tgy - b.y) || 1;
      b.vx = ((b.tgx - b.x) / d) * b.vmax * 0.6;
      b.vy = ((b.tgy - b.y) / d) * b.vmax * 0.6;
    }
  }

  /** Wander toward a random waypoint, steering away from neighbours (and the cursor). */
  function move(b: Body, dtMs: number) {
    const dt = Math.min(dtMs, 48) / 1000;
    b.px = b.x;
    b.py = b.y;
    let dx = b.tgx - b.x;
    let dy = b.tgy - b.y;
    let dist = Math.hypot(dx, dy);
    if (dist < 24) {
      retarget(b);
      dx = b.tgx - b.x;
      dy = b.tgy - b.y;
      dist = Math.hypot(dx, dy);
    }
    const sp = b.vmax * (0.15 + 0.85 * Math.min(1, dist / 80));
    let wx = (dx / (dist || 1)) * sp;
    let wy = (dy / (dist || 1)) * sp;

    const minD = w > 860 ? 170 : 110;
    const others: { x: number; y: number }[] = bodies.filter((o) => o !== b);
    if (meActive) others.push(human);
    for (const o of others) {
      const ox = b.x - o.x;
      const oy = b.y - o.y;
      const od = Math.hypot(ox, oy);
      if (od < minD && od > 0.1) {
        const push = (1 - od / minD) * b.vmax * 2.2;
        wx += (ox / od) * push;
        wy += (oy / od) * push;
      }
    }
    const k = Math.min(1, dt * 2.2);
    b.vx += (wx - b.vx) * k;
    b.vy += (wy - b.vy) * k;
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    const f = field();
    b.x = Math.min(f.x1 + 30, Math.max(f.x0 - 30, b.x));
    b.y = Math.min(f.y1 + 30, Math.max(f.y0 - 30, b.y));

    b.ap += b.kind === 'drone' ? dt * b.freq : Math.hypot(b.x - b.px, b.y - b.py) * b.gait;
  }

  /** Rebuild world-space segments, update the box target, and emit events. */
  function step(b: Body, now: number, dt: number) {
    const vx = b.x - b.px;
    const nf: 1 | -1 = vx > 0.05 ? 1 : vx < -0.05 ? -1 : b.face;
    b.flipped = nf !== b.face;
    b.face = nf;

    const s = b.r * sc;
    const segs: Seg[] = build(b.kind, b.ap).map(([x1, y1, x2, y2]) => [
      b.x + x1 * b.face * s,
      b.y + y1 * s,
      b.x + x2 * b.face * s,
      b.y + y2 * s,
    ]);
    b.prev = b.segs.length ? b.segs : segs;
    b.segs = segs;

    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const g of segs) {
      x0 = Math.min(x0, g[0], g[2]); x1 = Math.max(x1, g[0], g[2]);
      y0 = Math.min(y0, g[1], g[3]); y1 = Math.max(y1, g[1], g[3]);
    }
    const pad = 12;
    b.tx = x0 - pad; b.ty = y0 - pad; b.tw = x1 - x0 + pad * 2; b.th = y1 - y0 + pad * 2;
    if (!b.ready) {
      b.bx = b.tx; b.by = b.ty; b.bw = b.tw; b.bh = b.th;
      b.ready = true;
    }

    if (b.flipped) return; // turning around would spike every edge at once
    const d = Math.max(dt, 1);
    for (let i = 0; i < segs.length; i++) {
      const g = segs[i];
      const q = b.prev[i];
      if (!q) continue;
      const dx = g[2] - g[0];
      const dy = g[3] - g[1];
      const len = Math.hypot(dx, dy);
      if (len < 1) continue;
      const nx = -dy / len;
      const ny = dx / len;
      const n = Math.ceil(len * 0.3);
      for (let k = 0; k < n; k++) {
        const u = Math.random();
        const pxx = g[0] + dx * u;
        const pyy = g[1] + dy * u;
        const vxx = (pxx - (q[0] + (q[2] - q[0]) * u)) / d;
        const vyy = (pyy - (q[1] + (q[3] - q[1]) * u)) / d;
        const sp = Math.hypot(vxx, vyy);
        if (sp < 0.015) continue;
        if (Math.random() > Math.min(1, 0.2 + sp * 9)) continue;
        const nd = (nx * vxx + ny * vyy) / sp;
        if (Math.abs(nd) < 0.2) continue;
        const sg = nd > 0 ? 1 : -1;
        const tt = now - Math.random() * 12;
        events.push({ x: pxx + nx * sg * 1.6 + (Math.random() - 0.5) * 1.5, y: pyy + ny * sg * 1.6 + (Math.random() - 0.5) * 1.5, t: tt, on: true });
        events.push({ x: pxx - nx * sg * 1.6 + (Math.random() - 0.5) * 1.5, y: pyy - ny * sg * 1.6 + (Math.random() - 0.5) * 1.5, t: tt, on: false });
        evCount += 2;
      }
    }
    if (events.length > MAX_EV) events.splice(0, events.length - MAX_EV);
  }

  function noise(now: number) {
    for (let i = 0; i < 4; i++) {
      events.push({ x: Math.random() * w, y: Math.random() * h, t: now, on: Math.random() > 0.5 });
      evCount++;
    }
  }

  function drawGrid() {
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = `rgba(${pal.grid},0.07)`;
    ctx.lineWidth = 1;
    const s = 48;
    ctx.beginPath();
    for (let x = 0; x <= w; x += s) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); }
    for (let y = 0; y <= h; y += s) { ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); }
    ctx.stroke();
  }

  function drawEvents(now: number) {
    let i = 0;
    while (i < events.length && now - events[i].t > LIFE) i++;
    if (i > 0) events.splice(0, i);
    for (const e of events) {
      const age = (now - e.t) / LIFE;
      if (age < 0) continue;
      ctx.fillStyle = `rgba(${e.on ? pal.on : pal.off},${Math.max(0, 1 - age) * 0.95})`;
      ctx.fillRect(e.x - 1, e.y - 1, 2.2, 2.2);
    }
  }

  function drawBox(b: Body, now: number) {
    const k = 0.2;
    b.bx += (b.tx - b.bx) * k;
    b.by += (b.ty - b.by) * k;
    b.bw += (b.tw - b.bw) * k;
    b.bh += (b.th - b.bh) * k;
    if (Math.floor(now / 260) !== Math.floor((now - 16) / 260)) {
      b.conf = Math.min(0.99, Math.max(0.86, b.conf + (Math.random() - 0.5) * 0.06));
    }

    b.trail.push({ x: b.x, y: b.y });
    if (b.trail.length > 26) b.trail.shift();
    ctx.lineWidth = 1;
    for (let i = 1; i < b.trail.length; i++) {
      ctx.strokeStyle = `rgba(${pal.box},${(i / b.trail.length) * 0.4})`;
      ctx.beginPath();
      ctx.moveTo(b.trail[i - 1].x, b.trail[i - 1].y);
      ctx.lineTo(b.trail[i].x, b.trail[i].y);
      ctx.stroke();
    }

    const { bx, by, bw, bh } = b;
    const L = Math.min(14, bw / 3, bh / 3);
    ctx.strokeStyle = `rgb(${pal.box})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (const [cx, cy, dx, dy] of [
      [bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1],
    ] as const) {
      ctx.moveTo(cx + dx * L, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * L);
    }
    ctx.stroke();

    const text = `${b.label} ${b.conf.toFixed(2)}`;
    ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
    const tW = ctx.measureText(text).width + 10;
    ctx.fillStyle = `rgb(${pal.box})`;
    ctx.fillRect(bx, by - 17, tW, 16);
    ctx.fillStyle = pal.boxText;
    ctx.fillText(text, bx + 5, by - 5);
  }

  function frame(now: number, last: number) {
    const dt = Math.min(48, now - last);
    ensureInit();
    drawGrid();

    const showMe = mouse.active && now - mouse.lastMove < 2500;
    meActive = showMe;
    if (showMe) { human.x = mouse.x; human.y = mouse.y; }

    for (const b of bodies) {
      move(b, dt);
      step(b, now, dt);
    }

    if (showMe) {
      human.px = mouse.px;
      human.py = mouse.py;
      human.x = mouse.x;
      human.y = mouse.y;
      human.ap += Math.hypot(mouse.x - mouse.px, mouse.y - mouse.py) * 0.09; // walk cycle follows distance
      step(human, now, dt);
      mouse.px = mouse.x;
      mouse.py = mouse.y;
    } else {
      human.segs = [];
      human.ready = false;
      human.trail.length = 0;
    }

    noise(now);
    drawEvents(now);
    for (const b of bodies) drawBox(b, now);
    if (showMe) drawBox(human, now);
  }

  /* ---------- loop control ---------- */
  let raf = 0;
  let running = false;
  let lastT = performance.now();
  let hudT = lastT;
  let hudFrames = 0;
  let hudEv = 0;

  function loop(now: number) {
    if (!running) return;
    frame(now, lastT);
    lastT = now;
    hudFrames++;
    if (now - hudT > 400) {
      const s = (now - hudT) / 1000;
      onHud({
        eps: Math.round((evCount - hudEv) / s),
        fps: Math.round(hudFrames / s),
        objects: bodies.length + (mouse.active && now - mouse.lastMove < 2500 ? 1 : 0),
      });
      hudT = now;
      hudFrames = 0;
      hudEv = evCount;
    }
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (running || reduced) return;
    running = true;
    lastT = performance.now();
    raf = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  function onMove(e: PointerEvent) {
    const r = host.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (!mouse.active) { mouse.px = x; mouse.py = y; }
    mouse.x = x;
    mouse.y = y;
    mouse.active = true;
    mouse.lastMove = performance.now();
  }
  function onLeave() {
    mouse.active = false;
  }

  function staticFrame() {
    // Reduced motion: a few frames rendered once so there is still something to see.
    ensureInit();
    drawGrid();
    let now = 1000;
    for (let i = 0; i < 6; i++) {
      now = 1000 + i * 16;
      for (const b of bodies) {
        move(b, 16);
        step(b, now, 16);
      }
    }
    drawEvents(now + 20);
    for (const b of bodies) {
      b.bx = b.tx; b.by = b.ty; b.bw = b.tw; b.bh = b.th;
      drawBox(b, now);
    }
    onHud({ eps: 0, fps: 0, objects: bodies.length });
  }

  const ro = new ResizeObserver(() => {
    resize();
    if (reduced) staticFrame();
  });
  ro.observe(host);
  resize();

  const mo = new MutationObserver(() => {
    pal = readPalette();
    if (reduced) staticFrame();
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerleave', onLeave);

  const io = new IntersectionObserver((entries) => (entries[0].isIntersecting ? start() : stop()), { threshold: 0.01 });
  io.observe(host);

  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', onVis);

  if (reduced) staticFrame();

  return () => {
    stop();
    ro.disconnect();
    io.disconnect();
    mo.disconnect();
    host.removeEventListener('pointermove', onMove);
    host.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', onVis);
  };
}
