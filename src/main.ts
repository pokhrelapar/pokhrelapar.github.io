import './styles/main.css';
import './styles/fleet.css';
import { initFleet } from './fleet';
import { nav, hero, research, pubs, experience, newsSection, robotsSection, projectsSection, teachingSection, footer } from './components/sections';
import { profile } from './data/profile';
import { startVision } from './vision';

const app = document.getElementById('app')!;
app.innerHTML = [nav(), `<main>`, hero(), research(), pubs(), experience(), newsSection(), robotsSection(), projectsSection(), teachingSection(), footer(), `</main>`].join('');

initFleet();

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
/* experience: filter chips + "show more" (All view shows only the featured roles) */
(function experienceFilter() {
  const bar = document.querySelector<HTMLElement>('[data-filter-group="roles"]');
  const more = document.getElementById('roles-more') as HTMLButtonElement | null;
  const items = Array.from(document.querySelectorAll<HTMLElement>('#timeline .role'));
  if (!bar || !more) return;
  const extra = items.filter((el) => el.dataset.featured !== 'true').length;
  let filter = 'all';
  let expanded = false;
  const apply = () => {
    for (const el of items) {
      const match = filter === 'all' || el.dataset.kind === filter;
      const collapsed = filter === 'all' && !expanded && el.dataset.featured !== 'true';
      el.classList.toggle('hide', !match || collapsed);
    }
    more.hidden = filter !== 'all' || extra === 0;
    more.setAttribute('aria-expanded', String(expanded));
    more.textContent = expanded ? 'Show less' : `Show ${extra} more`;
  };
  bar.addEventListener('click', (ev) => {
    const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>('.fchip');
    if (!btn) return;
    bar.querySelectorAll('.fchip').forEach((b) => {
      b.classList.toggle('on', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    filter = btn.dataset.f!;
    apply();
  });
  more.addEventListener('click', () => {
    expanded = !expanded;
    apply();
  });
  apply();
})();

/* projects: filter chips + "show more" (All view shows two rows) */
(function projectsFilter() {
  const bar = document.querySelector<HTMLElement>('[data-filter-group="projects"]');
  const grid = document.getElementById('projects-grid');
  const more = document.getElementById('projects-more') as HTMLButtonElement | null;
  if (!bar || !grid || !more) return;
  const items = Array.from(grid.querySelectorAll<HTMLElement>('.proj'));
  let filter = 'all';
  let expanded = false;
  const apply = () => {
    for (const el of items) el.classList.toggle('hide', filter !== 'all' && el.dataset.cat !== filter);
    // Row count depends on the breakpoint, so measure it from the layout.
    const tops: number[] = [];
    const over: HTMLElement[] = [];
    for (const el of items) {
      if (el.classList.contains('hide')) continue;
      const t = el.offsetTop;
      if (!tops.includes(t)) tops.push(t);
      if (tops.indexOf(t) >= 2) over.push(el);
    }
    if (filter === 'all' && !expanded) over.forEach((el) => el.classList.add('hide'));
    more.hidden = filter !== 'all' || over.length === 0;
    more.setAttribute('aria-expanded', String(expanded));
    more.textContent = expanded ? 'Show less' : `Show ${over.length} more`;
  };
  bar.addEventListener('click', (ev) => {
    const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>('.fchip');
    if (!btn) return;
    bar.querySelectorAll('.fchip').forEach((b) => {
      b.classList.toggle('on', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    filter = btn.dataset.f!;
    apply();
  });
  more.addEventListener('click', () => {
    expanded = !expanded;
    apply();
  });
  let t = 0;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = window.setTimeout(apply, 120);
  });
  apply();
})();

/* news: the box is sized to fit the newest year; older years scroll */
(function newsScroller() {
  const wrap = document.getElementById('news-wrap');
  const box = document.getElementById('news-scroll');
  if (!wrap || !box) return;
  const items = Array.from(box.querySelectorAll<HTMLElement>('.news-item'));
  const current = items.filter((i) => i.dataset.year === items[0]?.dataset.year);
  const update = () => wrap.classList.toggle('at-end', box.scrollTop + box.clientHeight >= box.scrollHeight - 4);
  const size = () => {
    const last = current[current.length - 1];
    if (!last || current.length === items.length) {
      box.style.height = '';
    } else {
      box.style.height = `${last.offsetTop + last.offsetHeight + 32}px`;
    }
    update();
  };
  box.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', size);
  document.fonts?.ready.then(size);
  size();
})();

/* ---- theme toggle (the choice is remembered; otherwise follows the OS) ---- */
(function theme() {
  const root = document.documentElement;
  const btn = document.getElementById('theme-toggle');
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const apply = (t: 'light' | 'dark') => {
    root.dataset.theme = t;
    if (meta) meta.content = t === 'light' ? '#f5f7fb' : '#07090d';
  };
  btn?.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    apply(next);
    try { localStorage.setItem('theme', next); } catch { /* private mode */ }
  });
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
    let saved: string | null = null;
    try { saved = localStorage.getItem('theme'); } catch { /* ignore */ }
    if (!saved) apply(e.matches ? 'light' : 'dark');
  });
})();
