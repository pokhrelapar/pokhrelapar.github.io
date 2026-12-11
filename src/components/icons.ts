import type { RobotKind } from '../data/types';

const S = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';

export function icon(name: string): string {
  switch (name) {
    case 'arrow':
      return `<svg class="ico" viewBox="0 0 24 24" ${S}><path d="M7 17 17 7M8 7h9v9"/></svg>`;
    case 'sun':
      return `<svg class="i-sun" viewBox="0 0 24 24" ${S}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;
    case 'moon':
      return `<svg class="i-moon" viewBox="0 0 24 24" ${S}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>`;
    case 'reticle':
      return `<svg viewBox="0 0 32 32" ${S}><path d="M6 12V6h6M20 6h6v6M26 20v6h-6M12 26H6v-6"/><circle cx="16" cy="16" r="3" fill="currentColor" stroke="none"/></svg>`;
    case 'foundation':
      return `<svg viewBox="0 0 48 48" ${S}><rect x="6" y="6" width="10" height="10" rx="2"/><rect x="19" y="6" width="10" height="10" rx="2"/><rect x="32" y="6" width="10" height="10" rx="2"/><rect x="6" y="19" width="10" height="10" rx="2"/><rect x="19" y="19" width="10" height="10" rx="2" fill="currentColor" fill-opacity=".25"/><rect x="32" y="19" width="10" height="10" rx="2"/><rect x="6" y="32" width="10" height="10" rx="2"/><rect x="19" y="32" width="10" height="10" rx="2"/><rect x="32" y="32" width="10" height="10" rx="2"/></svg>`;
    case 'neuromorphic':
      return `<svg viewBox="0 0 48 48" ${S}><path d="M4 24h6l3-10 5 22 5-28 4 20 3-8h14"/><circle cx="13" cy="14" r="1.6" fill="currentColor"/><circle cx="28" cy="8" r="1.6" fill="currentColor"/><circle cx="18" cy="36" r="1.6" fill="currentColor"/></svg>`;
    case 'embodied':
      return `<svg viewBox="0 0 48 48" ${S}><rect x="6" y="38" width="20" height="5" rx="1.5"/><path d="M16 38V26l12-12"/><circle cx="16" cy="26" r="3"/><circle cx="28" cy="14" r="3"/><path d="M31 15l8 4M31 13l8-4"/></svg>`;
    default:
      return '';
  }
}

/** Small white glyph used in the type badge on trading cards. */
export function typeIcon(kind: RobotKind): string {
  const wrap = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  switch (kind) {
    case 'Event camera':
      return wrap('<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>');
    case 'Depth camera':
      return wrap('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>');
    case 'Humanoid':
      return wrap('<circle cx="12" cy="5" r="2.6"/><path d="M8 10h8l1 5M8 10l-1 5M9.5 21v-7h5v7"/>');
    case 'Dual-arm':
      return wrap('<path d="M12 3v18M4 8l8 3 8-3M4 8v7m16-7v7"/>');
    case 'Manipulator':
      return wrap('<path d="M4 21h7M7.5 21v-6l6-7H19"/><circle cx="7.5" cy="15" r="2"/><circle cx="13.5" cy="8" r="2"/>');
    case 'Mobile':
      return wrap('<rect x="3" y="11" width="18" height="6" rx="2"/><circle cx="7" cy="19" r="1.8"/><circle cx="17" cy="19" r="1.8"/><path d="M12 11V5"/>');
    case 'Companion':
    default:
      return wrap('<circle cx="12" cy="12" r="8"/><path d="M9 10.5h.01M15 10.5h.01M9 14.5c1.6 1.5 4.4 1.5 6 0M12 4V2"/>');
  }
}
