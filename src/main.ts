import './styles/main.css';
import { nav, hero, research, pubs, experience, robotsSection, projectsSection, skillsSection, contact } from './components/sections';
import { profile } from './data/profile';
import { startVision } from './vision';

const app = document.getElementById('app')!;
app.innerHTML = [nav(), `<main>`, hero(), research(), pubs(), experience(), robotsSection(), projectsSection(), skillsSection(), contact(), `</main>`].join('');

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- hero canvas + HUD ------------------------------------------------ */
const host = document.getElementById('vision')!;
const canvas = document.getElementById('vision-canvas') as HTMLCanvasElement;
const hud = {
  eps: document.getElementById('hud-eps')!,
  fps: document.getElementById('hud-fps')!,
  obj: document.getElementById('hud-obj')!,
};
startVision(canvas, host, (h) => {
  hud.eps.textContent = h.eps.toLocaleString();
  hud.fps.textContent = String(h.fps);
  hud.obj.textContent = String(h.objects);
});

/* ---- typewriter role line -------------------------------------------- */
const typed = document.getElementById('typed')!;
(function typeLoop() {
  const roles = profile.roles;
  if (reduced) {
    typed.textContent = roles.join(' · ');
    return;
  }
  let ri = 0;
  let ci = 0;
  let del = false;
  const tick = () => {
    const word = roles[ri];
    typed.textContent = word.slice(0, ci);
    if (!del && ci === word.length) {
      del = true;
      return void setTimeout(tick, 1700);
    }
    if (del && ci === 0) {
      del = false;
      ri = (ri + 1) % roles.length;
      return void setTimeout(tick, 280);
    }
    ci += del ? -1 : 1;
    setTimeout(tick, del ? 28 : 55);
  };
  tick();
})();

/* ---- count-up stats --------------------------------------------------- */
document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
  const target = parseFloat(el.dataset.count!);
  const dec = parseInt(el.dataset.dec ?? '0', 10);
  const suffix = el.dataset.suffix ?? '';
  const set = (v: number) => (el.textContent = v.toFixed(dec) + suffix);
  if (reduced) return set(target);
  const t0 = performance.now() + 500;
  const run = (now: number) => {
    const p = Math.min(1, Math.max(0, (now - t0) / 1400));
    set(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(run);
  };
  requestAnimationFrame(run);
});

/* ---- reveal on scroll -------------------------------------------------- */
const reveal = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        reveal.unobserve(e.target);
      }
    }),
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
);
document.querySelectorAll('.reveal').forEach((el) => reveal.observe(el));

/* ---- nav: scrolled state + active section ----------------------------- */
const navEl = document.querySelector<HTMLElement>('.nav')!;
const onScroll = () => navEl.classList.toggle('scrolled', window.scrollY > 24);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

const links = new Map<string, HTMLAnchorElement>();
document.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach((a) => links.set(a.dataset.nav!, a));
const spy = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((a) => a.classList.remove('active'));
        links.get(e.target.id)?.classList.add('active');
      }
    }),
  { rootMargin: '-45% 0px -50% 0px' },
);
links.forEach((_, id) => {
  const s = document.getElementById(id);
  if (s) spy.observe(s);
});

/* ---- filters ----------------------------------------------------------- */
function wireFilter(group: string, items: string, attr: string, all = 'all') {
  const bar = document.querySelector<HTMLElement>(`[data-filter-group="${group}"]`);
  if (!bar) return;
  bar.addEventListener('click', (ev) => {
    const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>('.fchip');
    if (!btn) return;
    bar.querySelectorAll('.fchip').forEach((b) => {
      b.classList.toggle('on', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    const f = btn.dataset.f!;
    document.querySelectorAll<HTMLElement>(items).forEach((el) => {
      el.classList.toggle('hide', f !== all && el.dataset[attr] !== f);
    });
  });
}
wireFilter('roles', '#timeline .role', 'kind');
wireFilter('projects', '#projects-grid .proj', 'cat');
