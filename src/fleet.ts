import { robots } from './data/robots';
import type { Robot } from './data/types';
import { art } from './components/art';
import { typeIcon } from './components/icons';
import { audio } from './audio';

const KEY = 'fleet-captured-v1';
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const T = reduced ? 0.35 : 1;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms * T));

const captured = new Set<string>();
try {
  (JSON.parse(localStorage.getItem(KEY) || '[]') as string[]).forEach((s) => captured.add(s));
} catch { /* storage unavailable */ }
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify([...captured])); } catch { /* ignore */ }
};

function refreshDex() {
  document.querySelectorAll<HTMLElement>('.grid-robots .robot').forEach((el) => {
    if (captured.has(el.dataset.slug!)) el.setAttribute('data-captured', '');
    else el.removeAttribute('data-captured');
  });
  const c = document.getElementById('dex-count');
  if (c) c.textContent = captured.size === robots.length ? 'Dex complete ✨' : `${captured.size} / ${robots.length} captured`;
}

const photo = (slug: string) => {
  const f = __FLEET_IMAGES__.find((n) => n.replace(/\.[^.]+$/, '').toLowerCase() === slug);
  return f ? `${import.meta.env.BASE_URL}assets/fleet/${f}` : null;
};
const media = (r: Robot) => {
  const p = photo(r.slug);
  return p ? `<img src="${p}" alt="${esc(r.codename)} (${esc(r.platform)})" />` : art(r.slug);
};
const idx = (r: Robot) => robots.indexOf(r) + 1;
const RARITY: Record<Robot['card']['rarity'], string> = { common: 'COMMON ●', uncommon: 'UNCOMMON ◆', rare: 'RARE ★', holo: 'RARE HOLO ★' };

let root: HTMLElement | null = null;
let body: HTMLElement;
let lastFocus: HTMLElement | null = null;
let token = { dead: false };

function open(r: Robot, trigger: HTMLElement) {
  lastFocus = trigger;
  if (!root) {
    root = document.createElement('div');
    root.className = 'fm';
    root.innerHTML = `<div class="fm-backdrop" data-close></div>
      <div class="fm-panel" role="dialog" aria-modal="true" aria-label="Robot details" tabindex="-1">
        <button class="fm-close" data-close aria-label="Close">&times;</button><div class="fm-body"></div></div>`;
    document.body.appendChild(root);
    body = root.querySelector('.fm-body')!;
    root.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('[data-close]')) close(); });
  }
  document.documentElement.classList.add('modal-open');
  root.classList.add('open');
  info(r);
  (root.querySelector('.fm-panel') as HTMLElement).focus();
}

function close() {
  if (!root) return;
  token.dead = true;
  audio.stop();
  root.classList.remove('open');
  document.documentElement.classList.remove('modal-open');
  body.innerHTML = '';
  lastFocus?.focus();
}

function view(r: Robot, html: string, cls: string) {
  token.dead = true;
  token = { dead: false };
  if (cls !== 'battle') audio.stop();
  const panel = root!.querySelector('.fm-panel') as HTMLElement;
  panel.dataset.view = cls;
  panel.style.setProperty('--h', String(r.card.hue));
  panel.style.setProperty('--accent', `hsl(${r.card.hue} 85% 58%)`);
  body.innerHTML = html;
}

/* ---------------- info ---------------- */
function info(r: Robot) {
  const isPhoto = !!photo(r.slug);
  view(r, `
    <div class="fm-info">
      <div class="fm-stage">${media(r)}${isPhoto ? '' : '<span class="fm-badge">Illustration</span>'}</div>
      <div class="fm-text">
        <span class="uid">UNIT-${String(idx(r)).padStart(2, '0')}</span>
        <h3>${esc(r.codename)}</h3>
        <p class="plat">${esc(r.platform)} &middot; ${esc(r.maker)}</p>
        <span class="tag">${esc(r.kind)}</span>
        <p class="blurb">${esc(r.blurb)}</p>
        <div class="chips">${r.specs.map((s) => `<span class="chip">${esc(s)}</span>`).join('')}</div>
        <div class="fm-actions">
          <button class="btn btn-primary" data-act="capture">${captured.has(r.slug) ? 'Capture again' : 'Try to capture'}</button>
          ${captured.has(r.slug) ? '<button class="btn" data-act="card">View card</button>' : ''}
        </div>
      </div>
    </div>`, 'info');
  body.querySelector('[data-act=capture]')!.addEventListener('click', () => battle(r));
  body.querySelector('[data-act=card]')?.addEventListener('click', () => card(r, false));
}

/* ---------------- battle (AR-style catch) ---------------- */
const BALL = `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><clipPath id="oc"><circle cx="24" cy="24" r="21"/></clipPath></defs><g clip-path="url(#oc)"><rect width="48" height="48" fill="#5ef2ff"/><path d="M0 0h24v48H0z" fill="#ff4d8d"/><path d="M28 0h8L20 48h-8z" fill="#10141c" opacity=".85"/></g><circle cx="24" cy="24" r="21" fill="none" stroke="#10141c" stroke-width="3"/><circle cx="24" cy="24" r="8" fill="#10141c"/><circle cx="24" cy="24" r="4.8" fill="#f4f6fa"/><circle cx="22.6" cy="22.6" r="1.4" fill="#5ef2ff"/></svg>`;
const RING: Record<Robot['card']['rarity'], string> = { common: '#4ade80', uncommon: '#facc15', rare: '#fb923c', holo: '#f43f5e' };

function battle(r: Robot) {
  view(r, `
    <div class="fm-arena">
      <div class="fm-sky"></div>
      <div class="fm-ground"></div>
      <div class="fm-cp"><small>CP</small> ${r.card.hp}<b>${esc(r.codename)}</b></div>
      <button class="fm-mute" type="button" aria-label="Toggle music"></button>
      <div class="fm-shadow"></div>
      <div class="fm-target">${media(r)}</div>
      <div class="fm-ring"></div>
      <div class="fm-toast"></div>
      <div class="fm-lights"><i></i><i></i><i></i></div>
      <div class="fm-ball" role="button" tabindex="0" aria-label="Throw capture ball (swipe up, or press Enter)">${BALL}</div>
      <p class="fm-hint"><span class="fm-arrow">&#8593;</span> swipe up to throw</p>
      <div class="fm-flash"></div>
    </div>`, 'battle');
  const arena = body.querySelector('.fm-arena') as HTMLElement;
  const target = arena.querySelector('.fm-target') as HTMLElement;
  const ring = arena.querySelector('.fm-ring') as HTMLElement;
  const ball = arena.querySelector('.fm-ball') as HTMLElement;
  const hint = arena.querySelector('.fm-hint') as HTMLElement;
  const flash = arena.querySelector('.fm-flash') as HTMLElement;
  const toast = arena.querySelector('.fm-toast') as HTMLElement;
  const lights = [...arena.querySelectorAll<HTMLElement>('.fm-lights i')];
  const lightsBox = arena.querySelector('.fm-lights') as HTMLElement;
  const shadow = arena.querySelector('.fm-shadow') as HTMLElement;
  const mute = arena.querySelector('.fm-mute') as HTMLElement;
  const tk = token;
  const say = (h: string, cls = '') => {
    toast.className = `fm-toast ${cls}`;
    toast.innerHTML = h;
    toast.getAnimations().forEach((a) => a.cancel());
    toast.animate([{ opacity: 0, transform: 'translateY(-8px) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 220 * T, fill: 'forwards' });
  };

  const paintMute = () => { mute.textContent = audio.muted ? '♪ off' : '♪ on'; };
  paintMute();
  mute.addEventListener('click', () => { audio.setMuted(!audio.muted); paintMute(); });
  audio.start();

  ring.style.setProperty('--rc', RING[r.card.rarity]);
  const dodgesNeeded = 1 + Math.floor(Math.random() * 3);
  let dodged = 0;
  let busy = false;
  let scale = 1;
  let ringOn = true;

  // idle: target bobs, ring pulses (shrinks and grows like the catch circle)
  target.firstElementChild?.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-8px)' }, { transform: 'translateY(0)' }], { duration: 2000, iterations: Infinity, easing: 'ease-in-out' });
  const t0 = performance.now();
  const loop = (now: number) => {
    if (tk.dead || !ringOn) return;
    scale = 0.3 + 0.7 * (0.5 + 0.5 * Math.cos(((now - t0) / 1900) * Math.PI * 2));
    ring.style.transform = `translate(-50%, -50%) scale(${scale})`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  ball.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 1600, iterations: Infinity, easing: 'ease-in-out' });
  say(`A wild <b>${esc(r.codename)}</b> appeared!`);

  // geometry (arena-relative px)
  const centers = () => {
    const hx = ball.offsetLeft + ball.offsetWidth / 2;
    const hy = ball.offsetTop + ball.offsetHeight / 2;
    return {
      hx, hy,
      tx: target.offsetLeft + target.offsetWidth / 2,
      ty: target.offsetTop + target.offsetHeight / 2,
      gy: arena.clientHeight * 0.74,
      W: arena.clientWidth,
    };
  };

  const resetBall = async () => {
    ball.getAnimations().forEach((a) => a.cancel());
    ball.style.transform = '';
    ball.className = 'fm-ball';
    ball.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 300 * T, easing: 'ease-out' });
    ball.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 1600, iterations: Infinity, easing: 'ease-in-out', delay: 300 * T });
  };

  const arc = (from: [number, number], to: [number, number], lift: number, s0: number, s1: number, spin: number) => {
    const out: Keyframe[] = [];
    const n = 16;
    for (let i = 0; i <= n; i++) {
      const p = i / n;
      const x = from[0] + (to[0] - from[0]) * p;
      const y = from[1] + (to[1] - from[1]) * p - 4 * lift * p * (1 - p);
      const s = s0 + (s1 - s0) * p;
      out.push({ transform: `translate(${x}px, ${y}px) scale(${s}) rotate(${spin * p}deg)` });
    }
    return out;
  };

  const sparks = (cx: number, cy: number, n = 16) => {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.className = i % 2 ? 'spark star' : 'spark';
      s.textContent = i % 2 ? '★' : '';
      s.style.left = `${cx}px`;
      s.style.top = `${cy}px`;
      arena.appendChild(s);
      const ang = (i / n) * Math.PI * 2;
      const d = 50 + Math.random() * 60;
      s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * d}px, ${Math.sin(ang) * d}px) scale(0.2) rotate(180deg)`, opacity: 0 }], { duration: 900 * T, easing: 'ease-out' }).finished.then(() => s.remove(), () => s.remove());
    }
  };

  const doThrow = async (ox: number, oy: number) => {
    if (busy || tk.dead) return;
    busy = true;
    hint.style.opacity = '0';
    ball.getAnimations().forEach((a) => a.cancel());
    const g = centers();
    const to: [number, number] = [g.tx - g.hx, g.ty - g.hy];
    const quality = scale < 0.45 ? 'Excellent!' : scale < 0.72 ? 'Great!' : 'Nice!';
    const dur = 750 * T;
    audio.throw();

    if (dodged < dodgesNeeded) {
      dodged++;
      const swat = Math.random() < 0.4;
      const dir = Math.random() < 0.5 ? -1 : 1;
      const side = Math.min(g.W * 0.2, 90) * dir;
      const kf = arc([ox, oy], [to[0] + (swat ? 0 : side * 0.4), to[1] - (swat ? 0 : 0)], 140, 1, 0.55, 540);
      const fly = ball.animate(kf, { duration: dur, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' });
      await wait(480);
      if (tk.dead) return;
      if (swat) {
        // target swats the ball away
        target.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${dir * 14}deg) scale(1.08)` }, { transform: 'rotate(0)' }], { duration: 420 * T });
        await fly.finished.catch(() => 0);
        if (tk.dead) return;
        audio.dodge();
        await ball.animate(arc(to, [dir * 120, g.gy - g.hy + 20], 80, 0.55, 0.9, 400), { duration: 500 * T, fill: 'forwards', easing: 'ease-in' }).finished.catch(() => 0);
      } else {
        target.animate([{ translate: '0 0', transform: 'rotate(0)' }, { translate: `${side}px -10px`, transform: `rotate(${dir * 10}deg)` }, { translate: '0 0', transform: 'rotate(0)' }], { duration: 900 * T, easing: 'ease-in-out' });
        await fly.finished.catch(() => 0);
        if (tk.dead) return;
        audio.dodge();
        await ball.animate(arc([to[0] + side * 0.4, to[1]], [to[0] + side * 0.8, g.gy - g.hy], 40, 0.55, 0.8, 300), { duration: 450 * T, fill: 'forwards', easing: 'ease-in' }).finished.catch(() => 0);
      }
      if (tk.dead) return;
      audio.bounce();
      say(`<b>${esc(r.codename)}</b> dodged the ball!`, 'warn');
      await wait(900);
      if (tk.dead) return;
      await resetBall();
      say('Try again!');
      hint.style.opacity = '';
      busy = false;
      return;
    }

    // ---- the hit ----
    await ball.animate(arc([ox, oy], to, 150, 1, 0.55, 480), { duration: dur, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' }).finished.catch(() => 0);
    if (tk.dead) return;
    ringOn = false;
    ring.style.opacity = '0';
    say('');
    audio.hit();
    audio.duck(0.25);
    flash.animate([{ opacity: 0 }, { opacity: 0.85 }, { opacity: 0 }], { duration: 380 * T });
    arena.classList.add('hit');
    // the target is pulled into the ball as a red beam
    ball.animate([{ transform: `translate(${to[0]}px, ${to[1]}px) scale(.55)` }, { transform: `translate(${to[0]}px, ${to[1]}px) scale(.7)` }, { transform: `translate(${to[0]}px, ${to[1]}px) scale(.55)` }], { duration: 300 * T, fill: 'forwards' });
    await target.animate([
      { transform: 'scale(1)', opacity: 1, filter: 'brightness(1)' },
      { transform: 'scale(.9)', opacity: 1, filter: 'brightness(3) sepia(1) saturate(8) hue-rotate(-30deg)', offset: 0.4 },
      { transform: 'scale(.04)', opacity: 0, filter: 'brightness(3) sepia(1) saturate(8) hue-rotate(-30deg)' },
    ], { duration: 650 * T, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => 0);
    if (tk.dead) return;
    // drop to the ground and bounce
    const gx = to[0], gyOff = g.gy - g.hy;
    const drop = (y0: number, y1: number) => ball.animate([{ transform: `translate(${gx}px, ${y0}px) scale(.55)` }, { transform: `translate(${gx}px, ${y1}px) scale(.8)` }], { duration: 320 * T, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => 0);
    shadow.style.opacity = '0';
    await drop(to[1], gyOff);
    audio.bounce();
    await ball.animate([{ transform: `translate(${gx}px, ${gyOff}px) scale(.8)` }, { transform: `translate(${gx}px, ${gyOff - 46}px) scale(.8)` }, { transform: `translate(${gx}px, ${gyOff}px) scale(.8)` }], { duration: 480 * T, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => 0);
    audio.bounce();
    if (tk.dead) return;
    const bx = ball.offsetLeft + ball.offsetWidth / 2 + gx;
    const by = ball.offsetTop + ball.offsetHeight / 2 + gyOff;
    lightsBox.style.left = `${bx}px`;
    lightsBox.style.top = `${by - 54}px`;
    lightsBox.classList.add('on');
    const base = `translate(${gx}px, ${gyOff}px) scale(.8)`;
    for (let i = 0; i < 3; i++) {
      if (tk.dead) return;
      await wait(450);
      audio.shake();
      lights[i].classList.add('lit');
      await ball.animate([{ transform: base }, { transform: `${base} rotate(-32deg)` }, { transform: `${base} rotate(26deg)` }, { transform: `${base} rotate(-8deg)` }, { transform: base }], { duration: 700 * T, fill: 'forwards' }).finished.catch(() => 0);
    }
    await wait(500);
    if (tk.dead) return;
    // gotcha!
    audio.catch();
    audio.duck(0.6);
    ball.classList.add('caught');
    lightsBox.classList.remove('on');
    flash.animate([{ opacity: 0 }, { opacity: 0.6 }, { opacity: 0 }], { duration: 450 * T });
    sparks(bx, by);
    arena.classList.add('won');
    say(`Gotcha! <b>${esc(r.codename)}</b> was caught!<small>${quality} throw &nbsp;&middot;&nbsp; +${100 + (quality === 'Excellent!' ? 100 : quality === 'Great!' ? 50 : 10)} XP</small>`, 'win');
    captured.add(r.slug);
    save();
    refreshDex();
    await wait(2300);
    if (tk.dead) return;
    card(r, true);
  };

  // swipe-to-throw (drag the ball up and let go); a tap or Enter also throws
  let drag: { x: number; y: number; ox: number; oy: number; moved: boolean } | null = null;
  ball.addEventListener('pointerdown', (e) => {
    if (busy) return;
    ball.setPointerCapture(e.pointerId);
    ball.getAnimations().forEach((a) => a.cancel());
    drag = { x: e.clientX, y: e.clientY, ox: 0, oy: 0, moved: false };
  });
  ball.addEventListener('pointermove', (e) => {
    if (!drag) return;
    drag.ox = e.clientX - drag.x;
    drag.oy = e.clientY - drag.y;
    if (Math.hypot(drag.ox, drag.oy) > 8) drag.moved = true;
    ball.style.transform = `translate(${drag.ox}px, ${drag.oy}px)`;
  });
  const release = (e: PointerEvent) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    try { ball.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    ball.style.transform = '';
    if (!d.moved || d.oy < -40) void doThrow(d.moved ? d.ox : 0, d.moved ? d.oy : 0);
    else void resetBall();
  };
  ball.addEventListener('pointerup', release);
  ball.addEventListener('pointercancel', () => { drag = null; void resetBall(); });
  ball.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); void doThrow(0, 0); } });
  ball.focus();
}

/* ---------------- card ---------------- */
function card(r: Robot, reveal: boolean) {
  const c = r.card;
  const orbs = (n: number) => Array.from({ length: n }, () => '<i class="orb"></i>').join('');
  const moves = c.moves.map((m) => `
    <div class="tc-move"><span class="tc-cost">${orbs(m.cost)}</span><span class="tc-mn"><b>${esc(m.name)}</b><small>${esc(m.text)}</small></span><span class="tc-dmg">${m.dmg}</span></div>`).join('');
  view(r, `
    <div class="fm-cardwrap">
      <div class="tc-scene">
        <div class="tc ${reveal ? 'flip' : ''}" data-rarity="${c.rarity}" style="--h:${c.hue}">
          <div class="tc-face tc-front">
            <div class="tc-head"><span class="tc-stage">BASIC</span><span class="tc-name">${esc(r.codename)}</span><span class="tc-hp"><small>HP</small>${c.hp}</span><span class="tc-type">${typeIcon(r.kind)}</span></div>
            <div class="tc-art"><div class="tc-artin">${media(r)}</div><i class="tc-foil"></i></div>
            <div class="tc-strip">${esc(r.kind)} &middot; ${esc(r.maker)} &middot; ${esc(r.platform)}</div>
            <div class="tc-moves">${moves}</div>
            <div class="tc-stats"><span><small>weakness</small>${esc(c.weakness)}</span><span><small>resistance</small>${esc(c.resistance)}</span><span><small>retreat</small>${orbs(c.retreat)}</span></div>
            <p class="tc-flavor">${esc(c.flavor)}</p>
            <div class="tc-foot"><span>Trainer: Apar Pokhrel &middot; 2026</span><span>${String(idx(r)).padStart(2, '0')}/${String(robots.length).padStart(2, '0')}</span><span>${RARITY[c.rarity]}</span></div>
            <i class="tc-holo"></i><i class="tc-glare"></i>
          </div>
          <div class="tc-face tc-back"><div class="tc-emblem">${BALL}<b>ROBO-DEX</b></div></div>
        </div>
      </div>
      <div class="fm-actions center">
        <button class="btn" data-act="close">Back to fleet</button>
        <button class="btn" data-act="again">Capture again</button>
        <button class="btn btn-primary" data-act="info">Details</button>
      </div>
    </div>`, 'card');
  const tc = body.querySelector('.tc') as HTMLElement;
  const scene = body.querySelector('.tc-scene') as HTMLElement;
  if (reveal) setTimeout(() => tc.classList.remove('flip'), 80);
  scene.addEventListener('pointermove', (e) => {
    const b = tc.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width;
    const y = (e.clientY - b.top) / b.height;
    tc.classList.add('tilt');
    tc.style.setProperty('--rx', `${(0.5 - y) * 16}deg`);
    tc.style.setProperty('--ry', `${(x - 0.5) * 20}deg`);
    tc.style.setProperty('--mx', `${x * 100}%`);
    tc.style.setProperty('--my', `${y * 100}%`);
  });
  scene.addEventListener('pointerleave', () => {
    tc.classList.remove('tilt');
    ['--rx', '--ry'].forEach((k) => tc.style.setProperty(k, '0deg'));
  });
  body.querySelector('[data-act=close]')!.addEventListener('click', close);
  body.querySelector('[data-act=again]')!.addEventListener('click', () => battle(r));
  body.querySelector('[data-act=info]')!.addEventListener('click', () => info(r));
}

export function initFleet() {
  refreshDex();
  const grid = document.querySelector('.grid-robots');
  if (!grid) return;
  const go = (el: HTMLElement) => {
    const r = robots.find((x) => x.slug === el.dataset.slug);
    if (r) open(r, el);
  };
  grid.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('.robot');
    if (el) go(el);
  });
  grid.addEventListener('keydown', (e) => {
    const k = e as KeyboardEvent;
    if (k.key !== 'Enter' && k.key !== ' ') return;
    const el = (k.target as HTMLElement).closest<HTMLElement>('.robot');
    if (el) { k.preventDefault(); go(el); }
  });
  document.addEventListener('keydown', (e) => {
    if (!root?.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = [...root.querySelectorAll<HTMLElement>('button, [tabindex="0"]')].filter((x) => x.offsetParent);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === root.querySelector('.fm-panel'))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
}
