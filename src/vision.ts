/**
 * Hero visual: a simulated event camera + object detector.
 *
 * Moving shapes emit sparse ON (cyan) / OFF (magenta) polarity events along
 * their leading / trailing edges, the way a DVS sensor would. A smoothed
 * bounding box with a label tracks each one, and the cursor is a tracked
 * object too. Everything is procedural, no assets.
 */

type Shape = 'circle' | 'square' | 'tri' | 'ring';

interface Body {
  label: string;
  shape: Shape;
  r: number;
  x: number;
  y: number;
  px: number;
  py: number;
  // Lissajous parameters
  ax: number;
  ay: number;
  fx: number;
  fy: number;
  ph: number;
  // detector state
  bx: number;
  by: number;
  bw: number;
  bh: number;
  conf: number;
  trail: { x: number; y: number }[];
}

interface Ev {
  x: number;
  y: number;
  t: number;
  on: boolean;
}

const ON = '94,242,255';
const OFF = '255,77,141';
const BOX = '212,255,58';
const LIFE = 140; // ms an event stays visible
const MAX_EV = 5000;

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

  let w = 0;
  let h = 0;
  let dpr = 1;

  const mouse = { x: -999, y: -999, px: -999, py: -999, active: false, lastMove: 0 };
  const events: Ev[] = [];
  let evCount = 0;

  const mk = (
    label: string,
    shape: Shape,
    r: number,
    ax: number,
    ay: number,
    fx: number,
    fy: number,
    ph: number,
  ): Body => ({
    label, shape, r, x: 0, y: 0, px: 0, py: 0, ax, ay, fx, fy, ph,
    bx: 0, by: 0, bw: r * 2, bh: r * 2, conf: 0.95, trail: [],
  });

  const bodies: Body[] = [
    mk('drone', 'tri', 22, 0.34, 0.22, 0.31, 0.47, 0.2),
    mk('robot', 'square', 26, 0.28, 0.3, 0.23, 0.37, 2.1),
    mk('ball', 'circle', 16, 0.4, 0.18, 0.43, 0.29, 4.0),
    mk('marker', 'ring', 20, 0.22, 0.28, 0.27, 0.51, 5.2),
  ];

  const human: Body = mk('you', 'ring', 24, 0, 0, 0, 0, 0);

  function resize() {
    const rect = host.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function place(b: Body, t: number) {
    // Keep objects in a clear zone: right half on desktop, a band above the text on mobile.
    const wide = w > 860;
    const cx = wide ? w * 0.73 : w * 0.5;
    const cy = wide ? h * 0.5 : 190;
    const ampX = (wide ? w * 0.19 : w * 0.34) * (b.ax / 0.4);
    const ampY = (wide ? h * 0.32 : 78) * (b.ay / 0.3);
    b.px = b.x;
    b.py = b.y;
    b.x = cx + Math.sin(t * b.fx + b.ph) * ampX;
    b.y = cy + Math.sin(t * b.fy + b.ph * 1.7) * ampY;
  }

  function perimeter(b: Body, n: number): { x: number; y: number; nx: number; ny: number }[] {
    const pts: { x: number; y: number; nx: number; ny: number }[] = [];
    if (b.shape === 'circle' || b.shape === 'ring') {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        pts.push({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, nx: Math.cos(a), ny: Math.sin(a) });
      }
      if (b.shape === 'ring') {
        for (let i = 0; i < n / 2; i++) {
          const a = Math.random() * Math.PI * 2;
          const r2 = b.r * 0.5;
          pts.push({ x: b.x + Math.cos(a) * r2, y: b.y + Math.sin(a) * r2, nx: -Math.cos(a), ny: -Math.sin(a) });
        }
      }
    } else if (b.shape === 'square') {
      for (let i = 0; i < n; i++) {
        const side = Math.floor(Math.random() * 4);
        const u = (Math.random() * 2 - 1) * b.r;
        if (side === 0) pts.push({ x: b.x + u, y: b.y - b.r, nx: 0, ny: -1 });
        else if (side === 1) pts.push({ x: b.x + u, y: b.y + b.r, nx: 0, ny: 1 });
        else if (side === 2) pts.push({ x: b.x - b.r, y: b.y + u, nx: -1, ny: 0 });
        else pts.push({ x: b.x + b.r, y: b.y + u, nx: 1, ny: 0 });
      }
    } else {
      // triangle (drone-ish): apex up
      const A = { x: b.x, y: b.y - b.r };
      const B = { x: b.x + b.r, y: b.y + b.r * 0.8 };
      const C = { x: b.x - b.r, y: b.y + b.r * 0.8 };
      const edges = [
        [A, B, { x: 0.9, y: -0.45 }],
        [B, C, { x: 0, y: 1 }],
        [C, A, { x: -0.9, y: -0.45 }],
      ] as const;
      for (let i = 0; i < n; i++) {
        const e = edges[Math.floor(Math.random() * 3)];
        const u = Math.random();
        pts.push({
          x: e[0].x + (e[1].x - e[0].x) * u,
          y: e[0].y + (e[1].y - e[0].y) * u,
          nx: e[2].x,
          ny: e[2].y,
        });
      }
    }
    return pts;
  }

  function emit(b: Body, now: number, dt: number) {
    const vx = (b.x - b.px) / Math.max(dt, 1);
    const vy = (b.y - b.py) / Math.max(dt, 1);
    const speed = Math.hypot(vx, vy);
    if (speed < 0.01) return;
    const n = Math.min(70, Math.floor(10 + speed * 900));
    for (const p of perimeter(b, n)) {
      const dot = (p.nx * vx + p.ny * vy) / speed;
      if (Math.abs(dot) < 0.15) continue;
      events.push({
        x: p.x + (Math.random() - 0.5) * 3,
        y: p.y + (Math.random() - 0.5) * 3,
        t: now - Math.random() * 12,
        on: dot > 0,
      });
      evCount++;
    }
    if (events.length > MAX_EV) events.splice(0, events.length - MAX_EV);
  }

  function noise(now: number) {
    // sparse background shot noise, like a real sensor
    const n = 4;
    for (let i = 0; i < n; i++) {
      events.push({ x: Math.random() * w, y: Math.random() * h, t: now, on: Math.random() > 0.5 });
      evCount++;
    }
  }

  function drawGrid() {
    ctx.fillStyle = '#07090d';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(120,150,190,0.06)';
    ctx.lineWidth = 1;
    const s = 48;
    ctx.beginPath();
    for (let x = 0; x <= w; x += s) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = 0; y <= h; y += s) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();
  }

  function drawEvents(now: number) {
    let i = 0;
    while (i < events.length && now - events[i].t > LIFE) i++;
    if (i > 0) events.splice(0, i);
    for (const e of events) {
      const age = (now - e.t) / LIFE;
      if (age < 0) continue;
      const a = Math.max(0, 1 - age);
      ctx.fillStyle = `rgba(${e.on ? ON : OFF},${a * 0.95})`;
      ctx.fillRect(e.x - 1, e.y - 1, 2.2, 2.2);
    }
  }

  function drawBox(b: Body, now: number) {
    const k = 0.18;
    const pad = 12;
    const tw = b.r * 2 + pad * 2;
    b.bx += (b.x - tw / 2 - b.bx) * k;
    b.by += (b.y - tw / 2 - b.by) * k;
    b.bw += (tw - b.bw) * k;
    b.bh += (tw - b.bh) * k;
    if (Math.floor(now / 260) !== Math.floor((now - 16) / 260)) {
      b.conf = Math.min(0.99, Math.max(0.86, b.conf + (Math.random() - 0.5) * 0.06));
    }

    // trail
    b.trail.push({ x: b.x, y: b.y });
    if (b.trail.length > 26) b.trail.shift();
    ctx.lineWidth = 1;
    for (let i = 1; i < b.trail.length; i++) {
      ctx.strokeStyle = `rgba(${BOX},${(i / b.trail.length) * 0.35})`;
      ctx.beginPath();
      ctx.moveTo(b.trail[i - 1].x, b.trail[i - 1].y);
      ctx.lineTo(b.trail[i].x, b.trail[i].y);
      ctx.stroke();
    }

    // corner brackets
    const { bx, by, bw, bh } = b;
    const L = Math.min(14, bw / 3);
    ctx.strokeStyle = `rgb(${BOX})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (const [cx, cy, dx, dy] of [
      [bx, by, 1, 1],
      [bx + bw, by, -1, 1],
      [bx, by + bh, 1, -1],
      [bx + bw, by + bh, -1, -1],
    ] as const) {
      ctx.moveTo(cx + dx * L, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * L);
    }
    ctx.stroke();

    // label
    const text = `${b.label} ${b.conf.toFixed(2)}`;
    ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
    const tW = ctx.measureText(text).width + 10;
    ctx.fillStyle = `rgb(${BOX})`;
    ctx.fillRect(bx, by - 17, tW, 16);
    ctx.fillStyle = '#07090d';
    ctx.fillText(text, bx + 5, by - 5);
  }

  function frame(now: number, last: number) {
    const dt = Math.min(48, now - last);
    const t = now / 1000;
    drawGrid();

    for (const b of bodies) {
      place(b, t);
      if (b.px === 0 && b.py === 0) {
        b.px = b.x;
        b.py = b.y;
        b.bx = b.x;
        b.by = b.y;
      }
      emit(b, now, dt);
    }

    // cursor object
    const recently = now - mouse.lastMove < 2500;
    if (mouse.active && recently) {
      human.px = mouse.px;
      human.py = mouse.py;
      human.x = mouse.x;
      human.y = mouse.y;
      emit(human, now, dt);
      mouse.px = mouse.x;
      mouse.py = mouse.y;
    }

    noise(now);
    drawEvents(now);
    for (const b of bodies) drawBox(b, now);
    if (mouse.active && recently) drawBox(human, now);
    else human.trail.length = 0;
  }

  // --- loop control -------------------------------------------------------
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
    if (!mouse.active) {
      mouse.px = x;
      mouse.py = y;
    }
    mouse.x = x;
    mouse.y = y;
    mouse.active = true;
    mouse.lastMove = performance.now();
  }
  function onLeave() {
    mouse.active = false;
  }

  const ro = new ResizeObserver(() => {
    resize();
    if (reduced) staticFrame();
  });
  ro.observe(host);
  resize();

  function staticFrame() {
    // Reduced motion: render a handful of frames once so there is still something to see.
    drawGrid();
    let t0 = 0;
    for (let i = 0; i < 6; i++) {
      t0 = 1000 + i * 16;
      for (const b of bodies) {
        place(b, t0 / 1000);
        if (i === 0) {
          b.px = b.x;
          b.py = b.y;
          b.bx = b.x - b.r - 12;
          b.by = b.y - b.r - 12;
        }
        emit(b, t0, 16);
      }
    }
    drawEvents(t0 + 20);
    for (const b of bodies) drawBox(b, t0);
    onHud({ eps: 0, fps: 0, objects: bodies.length });
  }

  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerleave', onLeave);

  const io = new IntersectionObserver(
    (entries) => (entries[0].isIntersecting ? start() : stop()),
    { threshold: 0.01 },
  );
  io.observe(host);

  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', onVis);

  if (reduced) staticFrame();

  return () => {
    stop();
    ro.disconnect();
    io.disconnect();
    host.removeEventListener('pointermove', onMove);
    host.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', onVis);
  };
}
