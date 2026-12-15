import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '..', 'app', 'assets', 'topics');

const wrapSvg = (defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">
  <defs>${defs}</defs>
  ${body}
</svg>
`;

const DACH_SVGS = {
  'dach-erdkunde': wrapSvg(
    `<linearGradient id="de-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0c4a6e"/><stop offset="55%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0f766e"/></linearGradient>`,
    `
    <rect width="800" height="450" fill="url(#de-g)"/>
    <circle cx="635" cy="110" r="46" fill="#fde047"/>
    <!-- Alpine peaks (Zugspitze / Großglockner / Dufourspitze) -->
    <polygon points="40,360 220,130 390,360" fill="#1e293b"/>
    <polygon points="168,196 220,130 272,196 238,184 220,204 200,184" fill="#f8fafc"/>
    <polygon points="240,360 445,95 650,360" fill="#334155"/>
    <polygon points="384,174 445,95 506,174 468,160 445,184 422,160" fill="#ffffff"/>
    <polygon points="490,360 660,165 810,360" fill="#1e293b"/>
    <polygon points="615,216 660,165 705,216 675,205 660,222 642,205" fill="#e2e8f0"/>
    <!-- Winding Danube/Rhine river -->
    <path d="M0 360 L800 360 L800 450 L0 450 Z" fill="#065f46"/>
    <path d="M0 400 C210 355 420 435 800 378" fill="none" stroke="#38bdf8" stroke-width="26" stroke-linecap="round"/>
    `
  ),

  'dach-unterhaltung': wrapSvg(
    `<linearGradient id="de-u" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#500724"/><stop offset="55%" stop-color="#be185d"/><stop offset="100%" stop-color="#ec4899"/></linearGradient>`,
    `
    <rect width="800" height="450" fill="url(#de-u)"/>
    <!-- Tatort-style crosshair & spotlight -->
    <g transform="translate(265 225)" stroke="#f8fafc" fill="none" opacity="0.82">
      <circle r="102" stroke-width="4"/>
      <circle r="54" stroke-width="3"/>
      <line x1="-130" y1="0" x2="130" y2="0" stroke-width="3"/>
      <line x1="0" y1="-130" x2="0" y2="130" stroke-width="3"/>
      <circle r="14" fill="#facc15" stroke="none"/>
    </g>
    <!-- Retro TV & music note -->
    <g transform="translate(555 235)">
      <rect x="-110" y="-82" width="220" height="156" rx="22" fill="#0f172a" stroke="#fbcfe8" stroke-width="5"/>
      <rect x="-86" y="-58" width="132" height="108" rx="12" fill="#38bdf8"/>
      <polygon points="-36,-22 14,4 -36,30" fill="#ffffff"/>
      <circle cx="74" cy="-22" r="14" fill="#facc15"/>
      <circle cx="74" cy="20" r="14" fill="#f43f5e"/>
    </g>
    `
  ),

  'dach-geschichte': wrapSvg(
    `<linearGradient id="de-h" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1c1917"/><stop offset="55%" stop-color="#78350f"/><stop offset="100%" stop-color="#ca8a04"/></linearGradient>`,
    `
    <rect width="800" height="450" fill="url(#de-h)"/>
    <!-- Imperial Crown & Brandenburg/Belvedere inspired gate -->
    <g transform="translate(400 130)" fill="#facc15">
      <path d="M-85 40 L-68 -32 L-22 10 L0 -46 L22 10 L68 -32 L85 40 Z"/>
      <rect x="-88" y="40" width="176" height="22" rx="6" fill="#eab308"/>
      <circle cx="0" cy="-54" r="10" fill="#fef08a"/>
      <circle cx="-68" cy="-40" r="8" fill="#fef08a"/>
      <circle cx="68" cy="-40" r="8" fill="#fef08a"/>
    </g>
    <!-- Classical columns -->
    <g transform="translate(400 325)" fill="#e7e5e4">
      <rect x="-195" y="-85" width="390" height="24" rx="4"/>
      <rect x="-170" y="-61" width="34" height="145"/>
      <rect x="-92" y="-61" width="34" height="145"/>
      <rect x="-17" y="-61" width="34" height="145"/>
      <rect x="58" y="-61" width="34" height="145"/>
      <rect x="136" y="-61" width="34" height="145"/>
      <rect x="-215" y="84" width="430" height="26" rx="4" fill="#a8a29e"/>
    </g>
    `
  ),

  'dach-kunst-literatur': wrapSvg(
    `<linearGradient id="de-k" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#292524"/><stop offset="55%" stop-color="#7c2d12"/><stop offset="100%" stop-color="#b45309"/></linearGradient>`,
    `
    <rect width="800" height="450" fill="url(#de-k)"/>
    <!-- Klimt-inspired golden mosaic squares -->
    <g fill="#facc15" opacity="0.22">
      <rect x="65" y="65" width="36" height="36" rx="4"/>
      <rect x="115" y="110" width="26" height="26" rx="4"/>
      <rect x="665" y="75" width="44" height="44" rx="6"/>
      <rect x="625" y="135" width="28" height="28" rx="4"/>
    </g>
    <!-- Violin & Open Classics Book -->
    <g transform="translate(260 225) rotate(-14)">
      <ellipse cx="0" cy="-45" rx="42" ry="52" fill="#f59e0b"/>
      <ellipse cx="0" cy="48" rx="58" ry="66" fill="#d97706"/>
      <rect x="-8" y="-155" width="16" height="125" rx="6" fill="#fef3c7"/>
      <rect x="-26" y="34" width="52" height="10" rx="4" fill="#451a03"/>
    </g>
    <g transform="translate(530 250)">
      <path d="M-130 -44 Q-62 -72 0 -38 Q62 -72 130 -44 L130 78 Q62 50 0 80 Q-62 50 -130 78 Z" fill="#fef3c7"/>
      <line x1="0" y1="-38" x2="0" y2="80" stroke="#d6d3d1" stroke-width="4"/>
      <line x1="-102" y1="-12" x2="-22" y2="-12" stroke="#78716c" stroke-width="5" stroke-linecap="round"/>
      <line x1="-102" y1="14" x2="-30" y2="14" stroke="#78716c" stroke-width="5" stroke-linecap="round"/>
      <line x1="22" y1="-12" x2="102" y2="-12" stroke="#78716c" stroke-width="5" stroke-linecap="round"/>
      <line x1="22" y1="14" x2="92" y2="14" stroke="#78716c" stroke-width="5" stroke-linecap="round"/>
    </g>
    `
  ),

  'dach-wissenschaft': wrapSvg(
    `<linearGradient id="de-w" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#052e16"/><stop offset="55%" stop-color="#15803d"/><stop offset="100%" stop-color="#0d9488"/></linearGradient>`,
    `
    <rect width="800" height="450" fill="url(#de-w)"/>
    <!-- Gearwheel (Benz/Diesel/Zuse) -->
    <g transform="translate(260 225)" fill="#dcfce7" opacity="0.9">
      <circle r="86" fill="none" stroke="#86efac" stroke-width="26" stroke-dasharray="28 17"/>
      <circle r="54" fill="#052e16"/>
      <circle r="22" fill="#4ade80"/>
    </g>
    <!-- X-Ray / Atom wave rings (Röntgen / Meitner / Lamarr) -->
    <g transform="translate(535 225)" stroke="#fde047" stroke-width="5" fill="none">
      <ellipse rx="125" ry="46" transform="rotate(28)"/>
      <ellipse rx="125" ry="46" transform="rotate(-28)"/>
      <ellipse rx="125" ry="46" transform="rotate(90)"/>
      <circle r="20" fill="#fde047" stroke="none"/>
    </g>
    `
  ),

  'dach-sport-freizeit': wrapSvg(
    `<linearGradient id="de-s" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#431407"/><stop offset="55%" stop-color="#c2410c"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient>`,
    `
    <rect width="800" height="450" fill="url(#de-s)"/>
    <!-- Ski jump ramp silhouette (Vierschanzentournee) -->
    <path d="M70 110 C150 260 270 300 410 295 L410 330 C250 335 125 290 45 125 Z" fill="#f8fafc"/>
    <path d="M0 365 L800 325 L800 450 L0 450 Z" fill="#1e293b"/>
    <!-- Game pawns (Mensch ärgere Dich nicht!) -->
    <g transform="translate(555 245)">
      <path d="M-80 85 L-56 -20 L-32 85 Z" fill="#ef4444"/>
      <circle cx="-56" cy="-34" r="22" fill="#ef4444"/>
      <path d="M-24 85 L0 -32 L24 85 Z" fill="#facc15"/>
      <circle cx="0" cy="-46" r="24" fill="#facc15"/>
      <path d="M36 85 L60 -20 L84 85 Z" fill="#38bdf8"/>
      <circle cx="60" cy="-34" r="22" fill="#38bdf8"/>
    </g>
    `
  ),
};

await fs.mkdir(OUT_DIR, { recursive: true });
for (const [slug, svg] of Object.entries(DACH_SVGS)) {
  await fs.writeFile(path.join(OUT_DIR, `${slug}.svg`), svg, 'utf8');
}
console.log(`${Object.keys(DACH_SVGS).length} DACH-Themen-SVGs erstellt.`);
