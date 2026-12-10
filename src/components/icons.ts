import type { Robot } from '../data/types';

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

export function robotGlyph(kind: Robot['kind']): string {
  switch (kind) {
    case 'Humanoid':
      return `<svg viewBox="0 0 64 64" ${S}><rect x="24" y="6" width="16" height="13" rx="4"/><circle cx="29" cy="12" r="1.5" fill="currentColor"/><circle cx="35" cy="12" r="1.5" fill="currentColor"/><rect x="22" y="22" width="20" height="20" rx="4"/><path d="M22 26l-9 12M42 26l9 12M28 42v14M36 42v14"/></svg>`;
    case 'Dual-arm':
      return `<svg viewBox="0 0 64 64" ${S}><rect x="26" y="8" width="12" height="10" rx="3"/><rect x="24" y="22" width="16" height="22" rx="3"/><path d="M24 28 12 34 8 24M40 28l12 6 4-10"/><circle cx="12" cy="34" r="2"/><circle cx="52" cy="34" r="2"/><path d="M28 44v12M36 44v12"/></svg>`;
    case 'Manipulator':
      return `<svg viewBox="0 0 64 64" ${S}><rect x="10" y="52" width="26" height="6" rx="2"/><path d="M23 52V38l16-18"/><circle cx="23" cy="38" r="3.5"/><circle cx="39" cy="20" r="3.5"/><path d="M42 20h10M42 22l8 6M42 18l8-6"/></svg>`;
    case 'Mobile':
      return `<svg viewBox="0 0 64 64" ${S}><rect x="10" y="30" width="44" height="14" rx="4"/><circle cx="20" cy="48" r="5"/><circle cx="44" cy="48" r="5"/><path d="M32 30V18M26 18h12M32 18v-6"/><circle cx="32" cy="10" r="2.5"/></svg>`;
    case 'Event camera':
      return `<svg viewBox="0 0 64 64" ${S}><rect x="8" y="22" width="30" height="26" rx="4"/><circle cx="23" cy="35" r="8"/><circle cx="23" cy="35" r="2.5" fill="currentColor"/><path d="M45 27h.01M53 33h.01M47 40h.01M55 24h.01M54 43h.01M43 48h.01" stroke-width="3.4"/></svg>`;
    case 'Companion':
    default:
      return `<svg viewBox="0 0 64 64" ${S}><circle cx="32" cy="28" r="16"/><circle cx="26" cy="26" r="2" fill="currentColor"/><circle cx="38" cy="26" r="2" fill="currentColor"/><path d="M26 34c3 3 9 3 12 0M32 12V6M30 6h4M22 44l-4 10M42 44l4 10"/></svg>`;
  }
}
