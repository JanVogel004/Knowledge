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

const EXTRA_SVGS = {
  'erster-weltkrieg': wrapSvg(
    `
    <linearGradient id="ewk-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="58%" stop-color="#475569"/>
      <stop offset="100%" stop-color="#9a3412"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#ewk-sky)"/>
    <circle cx="585" cy="125" r="58" fill="#fdba74" opacity="0.28"/>
    <path d="M0 320 L180 285 L370 315 L560 278 L800 310 L800 450 L0 450 Z" fill="#1e293b"/>
    <path d="M0 370 L240 345 L490 375 L700 340 L800 360 L800 450 L0 450 Z" fill="#0f172a"/>
    <!-- Stylized WWI Biplane -->
    <g transform="translate(320 155) rotate(-7)">
      <rect x="-118" y="-26" width="236" height="15" rx="6" fill="#f8fafc"/>
      <rect x="-92" y="13" width="184" height="12" rx="5" fill="#cbd5e1"/>
      <rect x="-56" y="-12" width="6" height="28" fill="#94a3b8"/>
      <rect x="50" y="-12" width="6" height="28" fill="#94a3b8"/>
      <path d="M-24 -8 L118 -6 L140 6 L118 18 L-24 22 Z" fill="#e11d48"/>
      <ellipse cx="144" cy="6" rx="4" ry="26" fill="#fbbf24" opacity="0.75"/>
    </g>
    <!-- Red poppies memorial silhouette -->
    <g transform="translate(590 355)">
      <line x1="0" y1="0" x2="0" y2="55" stroke="#4ade80" stroke-width="4"/>
      <circle cx="0" cy="-4" r="16" fill="#e11d48"/>
      <circle cx="0" cy="-4" r="5" fill="#0f172a"/>
      <line x1="48" y1="12" x2="48" y2="55" stroke="#4ade80" stroke-width="4"/>
      <circle cx="48" cy="8" r="13" fill="#f43f5e"/>
      <circle cx="48" cy="8" r="4" fill="#0f172a"/>
    </g>
    `
  ),

  'zwischenkriegszeit': wrapSvg(
    `
    <linearGradient id="zk-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#18181b"/>
      <stop offset="55%" stop-color="#451a03"/>
      <stop offset="100%" stop-color="#92400e"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#zk-bg)"/>
    <!-- Art Deco / Bauhaus geometric fan & shapes -->
    <g transform="translate(400 265)" opacity="0.24" stroke="#fde047" stroke-width="3" fill="none">
      <circle r="190"/>
      <circle r="140"/>
      <circle r="90"/>
      <line x1="-220" y1="0" x2="220" y2="0"/>
      <line x1="0" y1="-220" x2="0" y2="120"/>
    </g>
    <!-- Bauhaus primary shapes -->
    <circle cx="215" cy="185" r="68" fill="#ef4444" opacity="0.88"/>
    <rect x="255" y="135" width="118" height="118" fill="#eab308" opacity="0.92"/>
    <polygon points="345,253 418,125 491,253" fill="#2563eb" opacity="0.9"/>
    <!-- 1929 Stock crash zigzag line -->
    <polyline points="480,150 540,120 585,175 630,155 695,285 755,260" fill="none" stroke="#f8fafc" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="695" cy="285" r="10" fill="#ef4444"/>
    <!-- Skyline base -->
    <path d="M0 355 L110 355 L110 305 L180 305 L180 355 L290 355 L290 320 L380 320 L380 355 L800 355 L800 450 L0 450 Z" fill="#09090b"/>
    `
  ),

  'zweiter-weltkrieg': wrapSvg(
    `
    <linearGradient id="zwk-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#090d16"/>
      <stop offset="55%" stop-color="#1e1b2e"/>
      <stop offset="100%" stop-color="#881337"/>
    </linearGradient>
    <linearGradient id="zwk-beam" x1="0" y1="1" x2="0.4" y2="0">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#zwk-bg)"/>
    <polygon points="100,450 280,0 365,0 160,450" fill="url(#zwk-beam)"/>
    <polygon points="645,450 455,0 530,0 715,450" fill="url(#zwk-beam)"/>
    <!-- Radar & Enigma rotor rings -->
    <g transform="translate(220 185)" stroke="#38bdf8" fill="none" opacity="0.55">
      <circle r="78" stroke-width="3"/>
      <circle r="52" stroke-width="2" stroke-dasharray="7 5"/>
      <circle r="24" stroke-width="2"/>
      <line x1="0" y1="0" x2="58" y2="-48" stroke="#fde047" stroke-width="3"/>
    </g>
    <!-- Stylized naval horizon & peace globe silhouette -->
    <g transform="translate(560 185)" stroke="#f8fafc" stroke-width="2.5" fill="none" opacity="0.72">
      <circle r="76"/>
      <ellipse rx="38" ry="76"/>
      <line x1="-76" y1="0" x2="76" y2="0"/>
      <line x1="-66" y1="-38" x2="66" y2="-38"/>
      <line x1="-66" y1="38" x2="66" y2="38"/>
    </g>
    <!-- Ocean & coastal silhouette -->
    <path d="M0 335 Q160 315 320 335 T640 335 T800 335 L800 450 L0 450 Z" fill="#1e293b"/>
    <path d="M0 380 L800 380 L800 450 L0 450 Z" fill="#0f172a"/>
    `
  ),

  'film-tv-popkultur': wrapSvg(
    `
    <linearGradient id="ft-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3b0764"/>
      <stop offset="55%" stop-color="#831843"/>
      <stop offset="100%" stop-color="#ec4899"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#ft-bg)"/>
    <!-- Cinema spotlight beams -->
    <polygon points="400,450 180,0 320,0" fill="#fde047" opacity="0.14"/>
    <polygon points="400,450 480,0 620,0" fill="#fde047" opacity="0.14"/>
    <!-- Clapperboard -->
    <g transform="translate(270 245) rotate(-6)">
      <rect x="-110" y="-65" width="220" height="145" rx="14" fill="#0f172a" stroke="#f8fafc" stroke-width="4"/>
      <rect x="-110" y="-95" width="220" height="34" rx="6" fill="#f8fafc"/>
      <polygon points="-85,-95 -55,-95 -75,-61 -105,-61" fill="#0f172a"/>
      <polygon points="-25,-95 5,-95 -15,-61 -45,-61" fill="#0f172a"/>
      <polygon points="35,-95 65,-95 45,-61 15,-61" fill="#0f172a"/>
      <polygon points="-22,-15 36,16 -22,47" fill="#f43f5e"/>
    </g>
    <!-- Golden Award Star -->
    <g transform="translate(560 225)">
      <circle r="86" fill="#fde047" opacity="0.18"/>
      <polygon points="0,-68 19,-22 68,-18 30,14 42,64 0,37 -42,64 -30,14 -68,-18 -19,-22" fill="#facc15"/>
    </g>
    `
  ),

  'pop-rock-musik': wrapSvg(
    `
    <linearGradient id="pm-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e1b4b"/>
      <stop offset="55%" stop-color="#9d174d"/>
      <stop offset="100%" stop-color="#db2777"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#pm-bg)"/>
    <!-- Vinyl Record -->
    <g transform="translate(285 225)">
      <circle r="138" fill="#09090b"/>
      <circle r="112" fill="none" stroke="#27272a" stroke-width="3"/>
      <circle r="88" fill="none" stroke="#27272a" stroke-width="3"/>
      <circle r="52" fill="#f43f5e"/>
      <circle r="14" fill="#f8fafc"/>
    </g>
    <!-- Sound Equalizer Bars -->
    <g transform="translate(475 130)" fill="#fde047">
      <rect x="0" y="95" width="24" height="115" rx="8"/>
      <rect x="38" y="45" width="24" height="165" rx="8" fill="#38bdf8"/>
      <rect x="76" y="15" width="24" height="195" rx="8" fill="#f472b6"/>
      <rect x="114" y="65" width="24" height="145" rx="8" fill="#4ade80"/>
      <rect x="152" y="30" width="24" height="180" rx="8" fill="#fde047"/>
      <rect x="190" y="105" width="24" height="105" rx="8" fill="#38bdf8"/>
    </g>
    `
  ),

  'kulinarik-spiele': wrapSvg(
    `
    <linearGradient id="ks-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#431407"/>
      <stop offset="55%" stop-color="#9a3412"/>
      <stop offset="100%" stop-color="#ea580c"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#ks-bg)"/>
    <!-- Trivial Pursuit 6-wedge pie token! -->
    <g transform="translate(255 225)">
      <circle r="112" fill="#0f172a"/>
      <path d="M0 0 L0 -96 A96 96 0 0 1 83 -48 Z" fill="#38bdf8"/>
      <path d="M0 0 L83 -48 A96 96 0 0 1 83 48 Z" fill="#ec4899"/>
      <path d="M0 0 L83 48 A96 96 0 0 1 0 96 Z" fill="#facc15"/>
      <path d="M0 0 L0 96 A96 96 0 0 1 -83 48 Z" fill="#a16207"/>
      <path d="M0 0 L-83 48 A96 96 0 0 1 -83 -48 Z" fill="#22c55e"/>
      <path d="M0 0 L-83 -48 A96 96 0 0 1 0 -96 Z" fill="#f97316"/>
      <circle r="24" fill="#0f172a"/>
    </g>
    <!-- Chess Knight & Coffee/Spice Cup -->
    <g transform="translate(555 245)" fill="#fef3c7">
      <rect x="-56" y="74" width="112" height="22" rx="8"/>
      <path d="M-38 74 L-26 -24 C-26 -58 0 -84 32 -84 L48 -62 L24 -42 L48 -20 L26 -6 L38 74 Z"/>
      <circle cx="16" cy="-58" r="6" fill="#431407"/>
    </g>
    `
  ),

  'mythologie-weltwunder': wrapSvg(
    `
    <linearGradient id="mw-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1c1917"/>
      <stop offset="55%" stop-color="#713f12"/>
      <stop offset="100%" stop-color="#ca8a04"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#mw-bg)"/>
    <circle cx="400" cy="145" r="95" fill="#fde047" opacity="0.32"/>
    <!-- Great Pyramids of Giza -->
    <polygon points="80,375 265,145 450,375" fill="#eab308"/>
    <polygon points="265,145 335,375 450,375" fill="#a16207"/>
    <polygon points="355,375 520,195 685,375" fill="#facc15"/>
    <polygon points="520,195 575,375 685,375" fill="#b45309"/>
    <!-- Lightning bolt (Zeus / Thor) -->
    <polygon points="615,58 565,138 602,138 575,212 645,118 606,118" fill="#fef08a"/>
    <rect x="0" y="370" width="800" height="80" fill="#292524"/>
    `
  ),
};

await fs.mkdir(OUT_DIR, { recursive: true });
for (const [slug, svg] of Object.entries(EXTRA_SVGS)) {
  await fs.writeFile(path.join(OUT_DIR, `${slug}.svg`), svg, 'utf8');
}
// Remove unused old weltkriege.svg
try {
  await fs.unlink(path.join(OUT_DIR, 'weltkriege.svg'));
} catch {
  // ignore
}
console.log(`${Object.keys(EXTRA_SVGS).length} neue Themen-SVGs erstellt.`);
