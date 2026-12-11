import { profile, researchAreas } from '../data/profile';
import { publications } from '../data/publications';
import { robots } from '../data/robots';
import { roles } from '../data/experience';
import { projects } from '../data/projects';
import { news } from '../data/news';
import { teaching } from '../data/misc';
import type { Publication, Robot, Role } from '../data/types';
import { icon } from './icons';
import { art } from './art';

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const linkify = (t: string) =>
  esc(t).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

const statusLabel: Record<Publication['status'], string> = {
  published: 'published',
  accepted: 'accepted',
  preprint: 'preprint',
  revision: 'under revision',
};

const chips = (xs: string[] = []) => xs.map((x) => `<span class="chip">${esc(x)}</span>`).join('');

const head = (n: string, kicker: string, title: string, sub?: string) => `
  <header class="section-head reveal">
    <span class="kicker"><b>${n}</b> / ${esc(kicker)}</span>
    <h2>${title}</h2>
    ${sub ? `<p class="sub">${sub}</p>` : ''}
  </header>`;

export function nav(): string {
  const items = [
    ['research', 'Research'],
    ['publications', 'Papers'],
    ['experience', 'Experience'],
    ['robots', 'Robots'],
    ['projects', 'Projects'],
    ['teaching', 'Teaching'],
  ];
  return `
  <nav class="nav" aria-label="Primary">
    <a class="brand" href="#top" aria-label="Home"><span class="brand-mark">${icon('reticle')}</span><span>apar<em>/</em>pokhrel</span></a>
    <ul>
      ${items.map(([id, label]) => `<li><a href="#${id}" data-nav="${id}">${label}</a></li>`).join('')}
    </ul>
    <button class="theme-toggle" id="theme-toggle" type="button" aria-label="Switch between light and dark theme">${icon('sun')}${icon('moon')}</button>
    ${__HAS_CV__ ? `<a class="btn btn-sm" href="${profile.cv}" target="_blank" rel="noopener">CV ${icon('arrow')}</a>` : ''}
  </nav>`;
}

export function hero(): string {
  return `
  <section id="top" class="hero">
    <div class="vision" id="vision">
      <canvas id="vision-canvas" aria-hidden="true"></canvas>
      <div class="vision-fade"></div>
    </div>

    <div class="hero-inner">
      <p class="eyebrow"><span class="dot"></span> perception &middot; robotics &middot; embodied-ai</p>
      <h1>${esc(profile.name.split(' ')[0])}<br /><span class="grad">${esc(profile.name.split(' ')[1])}</span></h1>
      <p class="role" aria-live="polite"><span class="prompt">&gt;</span> <span id="typed"></span><span class="caret"></span></p>
      <p class="lede">${esc(profile.tagline)}</p>

      <div class="cta">
        <a class="btn btn-primary" href="#publications">View research ${icon('arrow')}</a>
        <a class="btn" href="#robots">Meet the robots</a>
      </div>

      <ul class="hero-links">
        <li><a href="mailto:${profile.email}">Email ${icon('arrow')}</a></li>
        ${profile.links.map((l) => `<li><a href="${l.href}" target="_blank" rel="noopener">${esc(l.label)} ${icon('arrow')}</a></li>`).join('')}
      </ul>
    </div>

    <aside class="hud" aria-hidden="true">
      <div class="hud-title">EVENT STREAM</div>
      <div class="hud-row"><span id="hud-eps">0</span><small>ev/s</small></div>
      <div class="hud-row small"><span id="hud-obj">0</span><small>tracked</small><span id="hud-fps">0</span><small>fps</small></div>
      <div class="legend"><i class="on"></i>ON <i class="off"></i>OFF <i class="box"></i>DET</div>
      <div class="hint">move your cursor &mdash; you&rsquo;re an object too</div>
    </aside>

    <a class="scroll" href="#research" aria-label="Scroll to research">scroll</a>
  </section>`;
}

export function research(): string {
  return `
  <section id="research" class="section">
    ${head('01', 'research', 'Teaching machines to <span class="grad">see, learn and act</span>', `${esc(profile.affiliation)}<br/>${esc(profile.advisor)}`)}
    <div class="grid-3">
      ${researchAreas
        .map(
          (a, i) => `
        <article class="card area reveal" style="--d:${i * 80}ms" data-area="${a.id}">
          <div class="area-ico">${icon(a.id)}</div>
          <h3>${esc(a.title)}</h3>
          <p>${esc(a.blurb)}</p>
          <div class="chips">${chips(a.tags)}</div>
        </article>`,
        )
        .join('')}
    </div>
  </section>`;
}

export function pubs(): string {
  const authors = (xs: string[]) =>
    xs.map((a) => (a === 'Apar Pokhrel' ? `<b class="me">${esc(a)}</b>` : esc(a))).join(', ');
  return `
  <section id="publications" class="section">
    ${head('02', 'publications', 'Papers', 'Peer-reviewed work and preprints.')}
    <ol class="pubs">
      ${publications
        .map(
          (p, i) => `
        <li class="pub reveal" style="--d:${i * 80}ms">
          <div class="pub-year"><span>${esc(p.year)}</span>${p.venue ? `<em class="venue">${esc(p.venue)}</em>` : ''}</div>
          <div class="pub-body">
            <h3>${esc(p.title)}</h3>
            <p class="authors">${authors(p.authors)}</p>
            <div class="pub-meta">
              <span class="status ${p.status}">${statusLabel[p.status]}</span>
              ${p.highlight ? `<span class="hl">${esc(p.highlight)}</span>` : ''}
              ${p.links
                .map((l) => `<a class="pill" href="${l.href}" target="_blank" rel="noopener">${esc(l.label)} ${icon('arrow')}</a>`)
                .join('')}
            </div>
          </div>
        </li>`,
        )
        .join('')}
    </ol>
    <p class="more reveal"><a href="${profile.links[1].href}" target="_blank" rel="noopener">All citations on Google Scholar ${icon('arrow')}</a></p>
  </section>`;
}

const roleCard = (r: Role) => `
  <li class="role reveal" data-kind="${r.kind}" data-featured="${r.featured ? 'true' : 'false'}">
    <span class="node ${r.kind}"></span>
    <div class="role-card">
      <div class="role-top">
        <time>${esc(r.start)} &ndash; ${esc(r.end)}</time>
        <span class="tag ${r.kind}">${r.kind === 'swe' ? 'SWE' : r.kind}</span>
      </div>
      <h3>${esc(r.title)}</h3>
      <p class="org">${esc(r.org)}</p>
      ${r.location ? `<p class="loc">${esc(r.location)}</p>` : ''}
      ${r.summary ? `<p>${esc(r.summary)}</p>` : ''}
      ${r.highlights?.length ? `<ul class="bul">${r.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
      ${r.stack?.length ? `<div class="chips">${chips(r.stack)}</div>` : ''}
    </div>
  </li>`;

export function experience(): string {
  const filters = [
    ['all', 'All'],
    ['research', 'Research'],
    ['swe', 'Software'],
    ['teaching', 'Teaching'],
  ];
  return `
  <section id="experience" class="section">
    ${head('03', 'experience', 'From <span class="grad">production code</span> to research labs', 'Industry software engineering, research and teaching, in one timeline.')}
    <div class="filters reveal" role="tablist" aria-label="Filter experience" data-filter-group="roles">
      ${filters.map(([k, l], i) => `<button class="fchip${i === 0 ? ' on' : ''}" data-f="${k}" role="tab" aria-selected="${i === 0}">${l}</button>`).join('')}
    </div>
    <ol class="timeline" id="timeline">${roles.map(roleCard).join('')}</ol>
    <div class="more-roles show-more reveal"><button id="roles-more" class="btn" type="button" aria-expanded="false" hidden></button></div>

  </section>`;
}

export function newsSection(): string {
  const years = Array.from(new Set(news.map((n) => n.date.split(' ')[1])));
  return `
  <section id="news" class="section">
    ${head('04', 'news', 'Latest <span class="grad">news</span>')}
    <div class="news-wrap reveal" id="news-wrap">
      <div class="news-scroll" id="news-scroll" tabindex="0" role="region" aria-label="News, scrollable">
        <ol class="news">
          ${years
            .map(
              (y) => `
            <li class="news-year" aria-hidden="true">${y}</li>
            ${news
              .filter((n) => n.date.endsWith(y))
              .map((n) => `<li class="news-item" data-year="${y}"><time>${esc(n.date.split(' ')[0])}</time><p>${linkify(n.text)}</p></li>`)
              .join('')}`,
            )
            .join('')}
        </ol>
      </div>
      <div class="news-fade" aria-hidden="true"><span>scroll for earlier news ↓</span></div>
    </div>
  </section>`;
}

const robotCard = (r: Robot, i: number) => `
  <article class="robot reveal" style="--d:${i * 60}ms;--h:${r.card.hue}" data-slug="${r.slug}" tabindex="0" role="button" aria-haspopup="dialog" aria-label="Inspect ${esc(r.codename)}">
    <div class="robot-top"><span class="uid">UNIT-${String(i + 1).padStart(2, '0')}</span><span class="robot-meta"><span class="cap">&#9733; captured</span><span class="robot-cta">inspect &#8599;</span><span class="led"></span></span></div>
    <div class="glyph">${art(r.slug)}</div>
    <h3>${esc(r.codename)}</h3>
    <p class="plat">${esc(r.platform)}</p>
    <div class="robot-foot"><span>${esc(r.maker)}</span><span class="tag">${esc(r.kind)}</span></div>
    <i class="scan"></i>
  </article>`;

export function robotsSection(): string {
  return `
  <section id="robots" class="section">
    ${head('05', 'robots', 'The <span class="grad">fleet</span>', 'Hardware I work with, from tabletop arms to humanoids, mobile platforms and event and depth cameras.')}
    <p class="dex"><span id="dex-count">0 / ${robots.length} captured</span><span class="dex-hint">Tap a card to inspect it, then try to capture it.</span></p>
    <div class="grid-robots">${robots.map(robotCard).join('')}</div>
  </section>`;
}

export function projectsSection(): string {
  const cats = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];
  return `
  <section id="projects" class="section">
    ${head('06', 'projects', 'Selected <span class="grad">builds</span>', 'Research, robotics, hackathons and tools.')}
    <div class="filters reveal" role="tablist" aria-label="Filter projects" data-filter-group="projects">
      ${cats.map((c, i) => `<button class="fchip${i === 0 ? ' on' : ''}" data-f="${c.toLowerCase()}" role="tab" aria-selected="${i === 0}">${c}</button>`).join('')}
    </div>
    <div class="grid-projects" id="projects-grid">
      ${projects
        .map(
          (p, i) => `
        <a class="card proj reveal${i === 0 ? ' feature' : ''}" data-cat="${p.category.toLowerCase()}" ${p.href ? `href="${p.href}" target="_blank" rel="noopener"` : ''} style="--d:${(i % 3) * 70}ms">
          <div class="proj-top"><span class="tag ${p.category.toLowerCase()}">${p.category}</span>${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}</div>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.blurb)}</p>
          <div class="chips">${chips(p.tags)}</div>
          <span class="go">${icon('arrow')}</span>
        </a>`,
        )
        .join('')}
    </div>
    <div class="show-more reveal"><button id="projects-more" class="btn" type="button" aria-expanded="false" hidden></button></div>
  </section>`;
}

export function teachingSection(): string {
  return `
  <section id="teaching" class="section">
    ${head('07', 'teaching', 'Teaching', 'Courses, tutoring and outreach.')}
    <div class="grid-teach">
      ${teaching
        .map(
          (c, i) => `
        <article class="card teach reveal" style="--d:${(i % 3) * 70}ms">
          <span class="tag ${c.where === 'UT Arlington' ? 'research' : 'teaching'}">${esc(c.where)}</span>
          <h3>${esc(c.name)}</h3>
          <p>${esc(c.note)}</p>
        </article>`,
        )
        .join('')}
    </div>
  </section>`;
}

export function footer(): string {
  return `
  <section class="section foot-section">
    <footer class="foot">
      <span>&copy; ${new Date().getFullYear()} ${esc(profile.name)}</span>
      <span class="mono">built with Vite + TypeScript</span>
    </footer>
  </section>`;
}
