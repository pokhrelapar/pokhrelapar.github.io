/**
 * Hand-drawn line illustrations of each piece of hardware. They are stand-ins for
 * real photos: if public/assets/fleet/<slug>.jpg|png|webp exists, the modal and
 * the trading card use that instead.
 *
 * Strokes use currentColor; tints use the --accent custom property of the host.
 */
const S = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
const A = 'fill="var(--accent)" fill-opacity=".28"';
const shadow = '<ellipse cx="120" cy="192" rx="74" ry="6" fill="currentColor" fill-opacity=".1" stroke="none"/>';
const dots = (pts: [number, number, boolean][]) =>
  pts.map(([x, y, on]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="${on ? 'var(--on)' : 'var(--off)'}" stroke="none"/>`).join('');
const svg = (inner: string) =>
  `<svg viewBox="0 0 240 200" ${S} aria-hidden="true" focusable="false">${shadow}${inner}</svg>`;
/** A rounded link between two joints (x, y, length, angle in degrees). */
const link = (x: number, y: number, len: number, deg: number, w = 16) =>
  `<g transform="translate(${x} ${y}) rotate(${deg})"><rect x="0" y="${-w / 2}" width="${len}" height="${w}" rx="${w / 2}" ${A}/></g>`;

const ART: Record<string, string> = {
  kilua: svg(`
    <rect x="66" y="166" width="108" height="18" rx="7" ${A}/>
    <circle cx="86" cy="187" r="8"/><circle cx="154" cy="187" r="8"/>
    <path d="M112 166V118M128 166V118"/>
    <rect x="86" y="68" width="68" height="50" rx="11" ${A}/>
    <rect x="102" y="30" width="36" height="30" rx="9"/>
    <circle cx="112" cy="45" r="3.4" fill="currentColor"/><circle cx="128" cy="45" r="3.4" fill="currentColor"/>
    <path d="M120 60v8M88 80 62 104 54 138M152 80 178 104 186 138"/>
    <circle cx="62" cy="104" r="4.5" fill="currentColor"/><circle cx="178" cy="104" r="4.5" fill="currentColor"/>
    <circle cx="54" cy="143" r="6"/><circle cx="186" cy="143" r="6"/>`),
  naruto: svg(`
    <path d="M92 186h56l-10-40h-36z" ${A}/>
    <rect x="86" y="98" width="68" height="48" rx="7" ${A}/>
    <path d="M120 98V84"/>
    <rect x="98" y="42" width="44" height="38" rx="5"/>
    <circle cx="110" cy="57" r="3.6" fill="currentColor"/><circle cx="130" cy="57" r="3.6" fill="currentColor"/>
    <path d="M108 69q12 6 24 0"/>
    <path d="M86 108 54 96 34 132 50 156M154 108l32-12 20 36-16 24"/>
    <circle cx="54" cy="96" r="5.5"/><circle cx="34" cy="132" r="5.5"/><circle cx="186" cy="96" r="5.5"/><circle cx="206" cy="132" r="5.5"/>
    <path d="M50 156 42 170M50 156 58 170M190 156l-8 14M190 156l8 14"/>`),
  asta: svg(`
    <circle cx="120" cy="86" r="46" ${A}/>
    <circle cx="104" cy="82" r="5.5" fill="currentColor"/><circle cx="136" cy="82" r="5.5" fill="currentColor"/>
    <path d="M100 104q20 18 40 0M120 40V25"/><circle cx="120" cy="19" r="6" fill="var(--accent)"/>
    <rect x="92" y="136" width="56" height="40" rx="15" ${A}/>
    <path d="M92 150 72 168M148 150l20 18M106 176l-4 16M134 176l4 16"/>`),
  yuno: svg(`
    <rect x="44" y="118" width="152" height="34" rx="9" ${A}/>
    <circle cx="76" cy="160" r="19"/><circle cx="76" cy="160" r="6"/>
    <circle cx="164" cy="160" r="19"/><circle cx="164" cy="160" r="6"/>
    <path d="M64 148l24 24M152 148l24 24"/>
    <rect x="100" y="100" width="40" height="18" rx="5" ${A}/>
    <path d="M110 100V88M130 100V88"/><ellipse cx="120" cy="86" rx="22" ry="7"/>
    <circle cx="120" cy="86" r="2.6" fill="var(--off)" stroke="none"/>
    <path d="M172 118V94"/><rect x="162" y="82" width="24" height="12" rx="3"/><circle cx="174" cy="88" r="3" fill="currentColor"/>`),
  luffy: svg(`
    <rect x="44" y="176" width="72" height="10" rx="4" ${A}/>
    ${link(80, 172, 52, -90)}${link(80, 120, 71, -49.6)}${link(126, 66, 44, 0)}${link(170, 66, 45, 69)}
    <circle cx="80" cy="120" r="9" fill="var(--accent)" fill-opacity=".55"/>
    <circle cx="126" cy="66" r="9" fill="var(--accent)" fill-opacity=".55"/>
    <circle cx="170" cy="66" r="9" fill="var(--accent)" fill-opacity=".55"/>
    <path d="M180 112v20M194 112v20M176 112h22"/>`),
  levi: svg(`
    <rect x="76" y="156" width="88" height="14" rx="5" ${A}/>
    <rect x="92" y="84" width="56" height="72" rx="10" ${A}/>
    <rect x="102" y="38" width="36" height="32" rx="8"/>
    <circle cx="112" cy="52" r="3" fill="currentColor"/><circle cx="128" cy="52" r="3" fill="currentColor"/>
    <path d="M112 62h16M120 70v14M92 98 64 108 54 82M148 98l28 10 10-26"/>
    <circle cx="64" cy="108" r="5.5"/><circle cx="176" cy="108" r="5.5"/>
    <circle cx="54" cy="80" r="5" fill="currentColor"/><circle cx="186" cy="80" r="5" fill="currentColor"/>`),
  davis346: svg(`
    <rect x="50" y="64" width="128" height="76" rx="9" ${A}/>
    <circle cx="98" cy="102" r="28"/><circle cx="98" cy="102" r="18"/><circle cx="98" cy="102" r="7" fill="currentColor"/>
    <path d="M144 80h22M144 92h22"/><rect x="144" y="116" width="22" height="10" rx="3"/>
    <path d="M100 140v14h32v-14"/>
    ${dots([[196, 80, true], [210, 96, false], [202, 112, true], [222, 104, true], [214, 128, false], [226, 82, false], [196, 138, false], [220, 140, true]])}`),
  evk4: svg(`
    <rect x="92" y="76" width="82" height="62" rx="7" ${A}/>
    <rect x="42" y="88" width="54" height="38" rx="6"/><path d="M58 88v38M76 88v38"/>
    <ellipse cx="42" cy="107" rx="6" ry="19" fill="currentColor" fill-opacity=".25"/>
    <rect x="166" y="96" width="12" height="20" rx="3"/><path d="M110 92h40M110 104h40"/>
    <path d="M120 138v14h28v-14"/>
    ${dots([[198, 84, true], [212, 98, true], [204, 116, false], [224, 108, false], [216, 132, true], [196, 140, false]])}`),
  d435i: svg(`
    <path d="M96 130 46 190h100z" stroke-dasharray="5 6" stroke-opacity=".55"/>
    <rect x="26" y="84" width="188" height="46" rx="16" ${A}/>
    <circle cx="62" cy="107" r="10"/><circle cx="62" cy="107" r="4" fill="currentColor"/>
    <circle cx="96" cy="107" r="6"/>
    <circle cx="130" cy="107" r="10"/><circle cx="130" cy="107" r="4" fill="currentColor"/>
    <circle cx="182" cy="107" r="9"/><circle cx="182" cy="107" r="3.5" fill="var(--accent)" stroke="none"/>
    <path d="M108 130v14h24v-14"/>`),
};

export function art(slug: string): string {
  return ART[slug] ?? '';
}
