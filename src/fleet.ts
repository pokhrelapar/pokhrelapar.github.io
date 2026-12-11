import { robots } from './data/robots';
import type { Robot } from './data/types';
import { art } from './components/art';
import { typeIcon } from './components/icons';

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
  root.classList.remove('open');
  document.documentElement.classList.remove('modal-open');
  body.innerHTML = '';
  lastFocus?.focus();
}

function view(r: Robot, html: string, cls: string) {
  token.dead = true;
  token = { dead: false };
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

/* ---------------- battle ---------------- */
const BALL = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#f4f6fa" stroke="#10141c" stroke-width="3"/><path d="M3 24a21 21 0 0 1 42 0z" fill="#ff4d4d" stroke="#10141c" stroke-width="3"/><path d="M3 24h42" stroke="#10141c" stroke-width="3"/><circle cx="24" cy="24" r="6.5" fill="#f4f6fa" stroke="#10141c" stroke-width="3"/></svg>`;

function battle(r: Robot) {
  view(r, `
    <div class="fm-arena">
      <div class="fm-floor"></div>
      <div class="fm-target">${media(r)}</div>
      <div class="fm-ball" role="button" tabindex="0" aria-label="Throw capture ball">${BALL}</div>
      <p class="fm-hint">tap the ball to throw</p>
      <div class="fm-flash"></div>
      <div class="fm-dialog">A wild <b>${esc(r.codename)}</b> appeared!</div>
    </div>`, 'battle');
  const arena = body.querySelector('.fm-arena') as HTMLElement;
  const target = arena.querySelector('.fm-target') as HTMLElement;
  const ball = arena.querySelector('.fm-ball') as HTMLElement;
  const hint = arena.querySelector('.fm-hint') as HTMLElement;
  const flash = arena.querySelector('.fm-flash') as HTMLElement;
  const dialog = arena.querySelector('.fm-dialog') as HTMLElement;
  const tk = token;
  const say = (h: string) => { dialog.innerHTML = h; };
  const dodgesNeeded = 1 + Math.floor(Math.random() * 3);
  let dodged = 0;
  let busy = false;

  const bob = target.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 2200, iterations: Infinity, easing: 'ease-in-out' });
  void bob;

  const throwBall = async () => {
    if (busy || tk.dead) return;
    busy = true;
    hint.style.opacity = '0';
    const A = arena.getBoundingClientRect();
    const b0 = ball.getBoundingClientRect();
    const t0 = target.getBoundingClientRect();
    const dx = t0.left + t0.width / 2 - (b0.left + b0.width / 2);
    const dy = t0.top + t0.height * 0.45 - (b0.top + b0.height / 2);
    const lift = Math.min(150, A.height * 0.4);
    const willDodge = dodged < dodgesNeeded;

    if (willDodge) {
      // robot sidesteps; ball overshoots
      const room = A.width / 2 - t0.width / 2 - 14;
      const dir = t0.left + t0.width / 2 < A.left + A.width / 2 ? 1 : -1;
      const side = Math.max(30, room * (0.6 + Math.random() * 0.4)) * dir;
      const fly = ball.animate([
        { transform: 'translate(0,0) rotate(0) scale(1)' },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - lift}px) rotate(360deg) scale(.85)`, offset: 0.5 },
        { transform: `translate(${dx * 1.15}px, ${dy * 0.9 + 40}px) rotate(640deg) scale(.7)`, opacity: 0.2 },
      ], { duration: 650 * T, easing: 'ease-in', fill: 'forwards' });
      await wait(330);
      target.animate([{ translate: '0 0' }, { translate: `${side}px 0` }], { duration: 220 * T, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' });
      await fly.finished.catch(() => 0);
      if (tk.dead) return;
      ball.getAnimations().forEach((a) => a.cancel());
      dodged++;
      say(`<b>${esc(r.codename)}</b> dodged the ball!`);
      await wait(900);
      if (tk.dead) return;
      say('Try again!');
      hint.style.opacity = '';
      busy = false;
      return;
    }

    // clean hit
    const fly = ball.animate([
      { transform: 'translate(0,0) rotate(0) scale(1)' },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - lift}px) rotate(300deg) scale(.85)` , offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) rotate(560deg) scale(.7)` },
    ], { duration: 650 * T, easing: 'ease-in', fill: 'forwards' });
    await fly.finished.catch(() => 0);
    if (tk.dead) return;
    const pos = `translate(${dx}px, ${dy}px) scale(.7)`;
    flash.animate([{ opacity: 0 }, { opacity: 0.9 }, { opacity: 0 }], { duration: 350 * T });
    await target.animate([{ transform: 'scale(1)', opacity: 1, filter: 'brightness(1)' }, { transform: 'scale(.1)', opacity: 0, filter: 'brightness(4)' }], { duration: 420 * T, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => 0);
    if (tk.dead) return;
    say('...');
    const floorY = dy + t0.height * 0.35;
    await ball.animate([{ transform: pos }, { transform: `translate(${dx}px, ${floorY}px) scale(.7)` }, { transform: `translate(${dx}px, ${floorY - 26}px) scale(.7)` }, { transform: `translate(${dx}px, ${floorY}px) scale(.7)` }], { duration: 600 * T, fill: 'forwards' }).finished.catch(() => 0);
    const base = `translate(${dx}px, ${floorY}px) scale(.7)`;
    for (let i = 0; i < 3; i++) {
      if (tk.dead) return;
      await ball.animate([{ transform: base }, { transform: `${base} rotate(-28deg)` }, { transform: `${base} rotate(24deg)` }, { transform: base }], { duration: 650 * T, fill: 'forwards' }).finished.catch(() => 0);
      await wait(250);
    }
    if (tk.dead) return;
    // click + sparks
    arena.classList.add('caught');
    const cx = b0.left + b0.width / 2 - A.left + dx;
    const cy = b0.top + b0.height / 2 - A.top + floorY;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('i');
      s.className = 'spark';
      s.style.left = `${cx}px`;
      s.style.top = `${cy}px`;
      arena.appendChild(s);
      const ang = (i / 14) * Math.PI * 2;
      const d = 40 + Math.random() * 40;
      s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * d}px, ${Math.sin(ang) * d}px) scale(0)`, opacity: 0 }], { duration: 700 * T, easing: 'ease-out' }).finished.then(() => s.remove(), () => s.remove());
    }
    say(`Gotcha! <b>${esc(r.codename)}</b> was captured!`);
    captured.add(r.slug);
    save();
    refreshDex();
    await wait(1500);
    if (tk.dead) return;
    card(r, true);
  };

  ball.addEventListener('click', throwBall);
  ball.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); void throwBall(); } });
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
