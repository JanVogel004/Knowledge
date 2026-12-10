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

const SVGS = {
  'weltkriege': wrapSvg(
    `
    <linearGradient id="wk-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="55%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#7c2d12"/>
    </linearGradient>
    <linearGradient id="wk-beam" x1="0" y1="1" x2="0.4" y2="0">
      <stop offset="0%" stop-color="#fde68a" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#fde68a" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="wk-sun" cx="50%" cy="68%" r="45%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
    </radialGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#wk-sky)"/>
    <circle cx="400" cy="310" r="240" fill="url(#wk-sun)"/>
    <polygon points="110,450 280,0 370,0 160,450" fill="url(#wk-beam)"/>
    <polygon points="640,450 450,0 530,0 710,450" fill="url(#wk-beam)"/>
    <circle cx="140" cy="85" r="2" fill="#fff" opacity="0.6"/>
    <circle cx="620" cy="60" r="2.5" fill="#fff" opacity="0.7"/>
    <circle cx="710" cy="120" r="1.5" fill="#fff" opacity="0.5"/>
    <!-- Distant ridges & watchtower -->
    <path d="M0 330 L140 275 L290 315 L470 265 L660 305 L800 280 L800 450 L0 450 Z" fill="#1e293b"/>
    <path d="M0 375 L200 345 L410 380 L610 340 L800 365 L800 450 L0 450 Z" fill="#0f172a"/>
    <!-- Compass rose watermark -->
    <g transform="translate(595 160)" opacity="0.22" stroke="#fcd34d" stroke-width="2" fill="none">
      <circle r="76"/>
      <circle r="54" stroke-dasharray="6 6"/>
      <polygon points="0,-72 12,-12 72,0 12,12 0,72 -12,12 -72,0 -12,-12" fill="#fcd34d" opacity="0.35"/>
    </g>
    <!-- Stylized biplane silhouette -->
    <g transform="translate(370 155) rotate(-8)">
      <rect x="-120" y="-26" width="240" height="16" rx="6" fill="#f8fafc"/>
      <rect x="-95" y="14" width="190" height="13" rx="5" fill="#cbd5e1"/>
      <rect x="-58" y="-12" width="6" height="30" fill="#94a3b8"/>
      <rect x="52" y="-12" width="6" height="30" fill="#94a3b8"/>
      <path d="M-24 -8 L120 -6 L142 6 L120 18 L-24 22 Z" fill="#e11d48"/>
      <circle cx="-85" cy="-18" r="12" fill="none" stroke="#1e293b" stroke-width="4"/>
      <circle cx="85" cy="-18" r="12" fill="none" stroke="#1e293b" stroke-width="4"/>
      <ellipse cx="145" cy="6" rx="4" ry="26" fill="#fbbf24" opacity="0.7"/>
    </g>
    <!-- Monument / memorial arch -->
    <g transform="translate(175 268)" fill="#334155">
      <rect x="-42" y="15" width="84" height="105" rx="4"/>
      <path d="M-20 120 V68 A20 20 0 0 1 20 68 V120 Z" fill="#f59e0b" opacity="0.65"/>
      <rect x="-50" y="6" width="100" height="14" rx="3" fill="#475569"/>
    </g>
    `
  ),

  'mittelalter-renaissance': wrapSvg(
    `
    <linearGradient id="mr-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e1b4b"/>
      <stop offset="55%" stop-color="#4c1d95"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>
    <radialGradient id="mr-glow" cx="62%" cy="42%" r="40%">
      <stop offset="0%" stop-color="#fde047" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#fde047" stop-opacity="0"/>
    </radialGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#mr-bg)"/>
    <circle cx="500" cy="190" r="220" fill="url(#mr-glow)"/>
    <!-- Golden sea waves -->
    <path d="M0 335 Q120 310 240 335 T480 335 T720 335 T800 335 L800 450 L0 450 Z" fill="#312e81"/>
    <path d="M0 370 Q110 348 220 370 T440 370 T660 370 T800 370 L800 450 L0 450 Z" fill="#1e1b4b"/>
    <!-- Medieval castle silhouette -->
    <g transform="translate(155 155)" fill="#1e1b4b">
      <rect x="-95" y="65" width="190" height="130"/>
      <rect x="-105" y="35" width="46" height="160"/>
      <polygon points="-110,35 -82,-12 -54,35" fill="#db2777"/>
      <rect x="59" y="35" width="46" height="160"/>
      <polygon points="54,35 82,-12 110,35" fill="#db2777"/>
      <rect x="-25" y="15" width="50" height="180" fill="#312e81"/>
      <polygon points="-32,15 0,-38 32,15" fill="#f59e0b"/>
      <rect x="-10" y="75" width="20" height="32" rx="10" fill="#fde047"/>
    </g>
    <!-- Renaissance Caravel Ship -->
    <g transform="translate(525 255)">
      <path d="M-90 42 L95 42 L68 82 L-62 82 Z" fill="#92400e"/>
      <rect x="-4" y="-92" width="8" height="136" fill="#fef3c7"/>
      <rect x="44" y="-62" width="6" height="106" fill="#fef3c7"/>
      <path d="M0 -84 Q56 -48 48 16 Q0 8 0 16 Z" fill="#fef3c7"/>
      <path d="M-4 -66 Q-50 -36 -44 14 Q-4 8 -4 14 Z" fill="#fde68a"/>
      <path d="M47 -52 Q86 -26 80 18 Q47 12 47 18 Z" fill="#fed7aa"/>
      <circle cx="12" cy="-34" r="14" fill="#dc2626" opacity="0.8"/>
    </g>
    <!-- Astrolabe / Vitruvian circle -->
    <g transform="translate(650 115)" stroke="#fde68a" stroke-width="2.5" fill="none" opacity="0.65">
      <circle r="54"/>
      <circle r="38"/>
      <line x1="-64" y1="0" x2="64" y2="0"/>
      <line x1="0" y1="-64" x2="0" y2="64"/>
    </g>
    `
  ),

  'kalter-krieg': wrapSvg(
    `
    <linearGradient id="kk-sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#020617"/>
      <stop offset="50%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#164e63"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#kk-sky)"/>
    <!-- Radar / Sputnik rings -->
    <g transform="translate(560 140)" stroke="#22d3ee" fill="none" opacity="0.28">
      <circle r="48" stroke-width="2"/>
      <circle r="86" stroke-width="1.5" stroke-dasharray="6 6"/>
      <circle r="126" stroke-width="1.5"/>
      <circle r="168" stroke-width="1" stroke-dasharray="4 8"/>
    </g>
    <!-- Crescent Moon -->
    <circle cx="675" cy="90" r="34" fill="#fef08a"/>
    <circle cx="690" cy="82" r="30" fill="#0b1528"/>
    <!-- Rocket launching -->
    <g transform="translate(560 155) rotate(22)">
      <path d="M0 -72 C20 -36 22 18 16 54 L-16 54 C-22 18 -20 -36 0 -72 Z" fill="#f8fafc"/>
      <path d="M-16 26 L-34 62 L-14 54 Z" fill="#f43f5e"/>
      <path d="M16 26 L34 62 L14 54 Z" fill="#f43f5e"/>
      <circle cx="0" cy="-12" r="10" fill="#06b6d4"/>
      <polygon points="-10,54 10,54 0,115" fill="#fb923c"/>
    </g>
    <!-- City skyline & Brandenburg Gate inspired arch -->
    <g fill="#1e293b">
      <rect x="40" y="210" width="46" height="170"/>
      <rect x="96" y="170" width="54" height="210"/>
      <rect x="164" y="235" width="42" height="145"/>
      <rect x="220" y="190" width="60" height="190"/>
      <rect x="295" y="245" width="50" height="135"/>
    </g>
    <!-- Split Wall foreground -->
    <path d="M0 335 L335 335 L318 380 L355 450 L0 450 Z" fill="#334155"/>
    <path d="M395 335 L800 335 L800 450 L375 450 L412 380 Z" fill="#475569"/>
    <rect x="0" y="325" width="338" height="16" rx="8" fill="#f43f5e"/>
    <rect x="392" y="325" width="408" height="16" rx="8" fill="#22d3ee"/>
    `
  ),

  'motorsport-tennis': wrapSvg(
    `
    <linearGradient id="mt-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#18181b"/>
      <stop offset="60%" stop-color="#3f0d12"/>
      <stop offset="100%" stop-color="#991b1b"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#mt-bg)"/>
    <!-- Sweeping circuit ribbon -->
    <path d="M-40 390 C180 260 440 410 840 245 L840 330 C460 465 200 330 -40 450 Z" fill="#27272a"/>
    <path d="M-40 415 C180 295 440 435 840 285" fill="none" stroke="#f8fafc" stroke-width="4" stroke-dasharray="18 14" opacity="0.65"/>
    <!-- Speed lines -->
    <rect x="60" y="120" width="180" height="6" rx="3" fill="#ef4444" opacity="0.6"/>
    <rect x="110" y="142" width="120" height="5" rx="2.5" fill="#fca5a5" opacity="0.45"/>
    <!-- Stylized Formula 1 silhouette -->
    <g transform="translate(300 285) rotate(-6)">
      <path d="M-160 12 L-105 -12 L10 -16 L90 -4 L155 14 L155 28 L-160 28 Z" fill="#ef4444"/>
      <rect x="-152" y="-26" width="34" height="12" rx="3" fill="#f8fafc"/>
      <rect x="-140" y="-14" width="12" height="28" fill="#18181b"/>
      <path d="M-18 -16 L24 -32 L54 -12 Z" fill="#18181b"/>
      <circle cx="-95" cy="26" r="28" fill="#09090b"/>
      <circle cx="-95" cy="26" r="14" fill="#d4d4d8"/>
      <circle cx="105" cy="26" r="26" fill="#09090b"/>
      <circle cx="105" cy="26" r="13" fill="#d4d4d8"/>
    </g>
    <!-- Giant glowing tennis ball -->
    <g transform="translate(635 128)">
      <circle r="58" fill="#bef264"/>
      <path d="M-42 -40 C-10 -10 -10 10 -42 40" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
      <path d="M42 -40 C10 -10 10 10 42 40" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
    </g>
    `
  ),

  'astronomie': wrapSvg(
    `
    <linearGradient id="as-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#090d1f"/>
      <stop offset="55%" stop-color="#1e1b4b"/>
      <stop offset="100%" stop-color="#3b0764"/>
    </linearGradient>
    <radialGradient id="as-neb" cx="35%" cy="45%" r="48%">
      <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.55"/>
      <stop offset="60%" stop-color="#ec4899" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#090d1f" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="as-planet" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fde047"/>
      <stop offset="50%" stop-color="#f97316"/>
      <stop offset="100%" stop-color="#be123c"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#as-bg)"/>
    <circle cx="290" cy="210" r="280" fill="url(#as-neb)"/>
    <!-- Starfield -->
    <g fill="#ffffff">
      <circle cx="90" cy="70" r="2.2" opacity="0.9"/>
      <circle cx="170" cy="140" r="1.5" opacity="0.7"/>
      <circle cx="240" cy="60" r="2" opacity="0.8"/>
      <circle cx="490" cy="75" r="2.5" opacity="0.9"/>
      <circle cx="670" cy="65" r="2" opacity="0.8"/>
      <circle cx="720" cy="180" r="1.8" opacity="0.75"/>
      <circle cx="620" cy="340" r="2.2" opacity="0.8"/>
      <circle cx="120" cy="360" r="2" opacity="0.7"/>
    </g>
    <!-- Back ring -->
    <g transform="translate(420 225) rotate(-18)">
      <ellipse cx="0" cy="0" rx="210" ry="52" fill="none" stroke="#a5b4fc" stroke-width="18" opacity="0.45"/>
      <ellipse cx="0" cy="0" rx="175" ry="42" fill="none" stroke="#fde68a" stroke-width="6" opacity="0.65"/>
    </g>
    <!-- Planet sphere -->
    <circle cx="420" cy="225" r="96" fill="url(#as-planet)"/>
    <!-- Front ring arc -->
    <g transform="translate(420 225) rotate(-18)">
      <path d="M-210 0 A210 52 0 0 0 210 0" fill="none" stroke="#c7d2fe" stroke-width="18" stroke-linecap="round"/>
      <path d="M-175 0 A175 42 0 0 0 175 0" fill="none" stroke="#fef08a" stroke-width="6" stroke-linecap="round"/>
    </g>
    <!-- Small moon & telescope silhouette -->
    <circle cx="165" cy="275" r="28" fill="#38bdf8"/>
    <circle cx="155" cy="268" r="7" fill="#0284c7" opacity="0.6"/>
    <circle cx="660" cy="285" r="18" fill="#e2e8f0"/>
    `
  ),

  'koerper-biologie': wrapSvg(
    `
    <linearGradient id="kb-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#042f2e"/>
      <stop offset="55%" stop-color="#0f766e"/>
      <stop offset="100%" stop-color="#134e4a"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#kb-bg)"/>
    <circle cx="560" cy="225" r="185" fill="#2dd4bf" opacity="0.14"/>
    <!-- Stylized Brain silhouette -->
    <g transform="translate(260 225)" fill="#fda4af">
      <path d="M-95 10 C-110 -55 -45 -105 15 -92 C60 -110 120 -65 110 -5 C128 35 90 88 35 80 C10 105 -55 95 -78 58 C-102 45 -105 25 -95 10 Z"/>
      <path d="M-45 -38 C-10 -52 25 -32 18 -4 M-28 22 C8 12 45 30 62 8 M-58 8 C-30 -8 -5 15 12 45" fill="none" stroke="#be123c" stroke-width="6" stroke-linecap="round" opacity="0.55"/>
    </g>
    <!-- DNA double helix -->
    <g transform="translate(555 55)" stroke-width="10" stroke-linecap="round" fill="none">
      <line x1="25" y1="55" x2="115" y2="55" stroke="#fef08a" stroke-width="6"/>
      <line x1="25" y1="125" x2="115" y2="125" stroke="#fde047" stroke-width="6"/>
      <line x1="25" y1="195" x2="115" y2="195" stroke="#fef08a" stroke-width="6"/>
      <line x1="25" y1="265" x2="115" y2="265" stroke="#fde047" stroke-width="6"/>
      <path d="M20 10 C130 65 130 115 20 170 C-40 205 130 250 20 335" stroke="#5eead4"/>
      <path d="M120 10 C10 65 10 115 120 170 C180 205 10 250 120 335" stroke="#38bdf8"/>
    </g>
    <!-- Floating cells -->
    <circle cx="115" cy="100" r="24" fill="#99f6e4" opacity="0.25"/>
    <circle cx="115" cy="100" r="9" fill="#5eead4" opacity="0.7"/>
    <circle cx="715" cy="365" r="32" fill="#fda4af" opacity="0.22"/>
    <circle cx="715" cy="365" r="12" fill="#fb7185" opacity="0.7"/>
    `
  ),

  'ki-digital': wrapSvg(
    `
    <linearGradient id="ki-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#082f49"/>
      <stop offset="55%" stop-color="#0c4a6e"/>
      <stop offset="100%" stop-color="#1e1b4b"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#ki-bg)"/>
    <!-- Neural network connections -->
    <g stroke="#38bdf8" stroke-width="2.5" opacity="0.45">
      <line x1="160" y1="115" x2="335" y2="165"/>
      <line x1="160" y1="225" x2="335" y2="165"/>
      <line x1="160" y1="225" x2="335" y2="285"/>
      <line x1="160" y1="335" x2="335" y2="285"/>
      <line x1="335" y1="165" x2="520" y2="225"/>
      <line x1="335" y1="285" x2="520" y2="225"/>
      <line x1="520" y1="225" x2="660" y2="145"/>
      <line x1="520" y1="225" x2="660" y2="305"/>
    </g>
    <!-- Glowing AI Core Chip -->
    <g transform="translate(520 225)">
      <rect x="-76" y="-76" width="152" height="152" rx="28" fill="#0ea5e9" opacity="0.22"/>
      <rect x="-56" y="-56" width="112" height="112" rx="20" fill="#0f172a" stroke="#38bdf8" stroke-width="4"/>
      <polygon points="0,-32 10,-10 32,0 10,10 0,32 -10,10 -32,0 -10,-10" fill="#fde047"/>
    </g>
    <!-- Nodes -->
    <g fill="#7dd3fc">
      <circle cx="160" cy="115" r="18"/>
      <circle cx="160" cy="225" r="22" fill="#38bdf8"/>
      <circle cx="160" cy="335" r="18"/>
      <circle cx="335" cy="165" r="20" fill="#a5b4fc"/>
      <circle cx="335" cy="285" r="20" fill="#a5b4fc"/>
      <circle cx="660" cy="145" r="18" fill="#fde047"/>
      <circle cx="660" cy="305" r="18" fill="#34d399"/>
    </g>
    `
  ),

  'geografie-welt': wrapSvg(
    `
    <linearGradient id="gw-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#064e3b"/>
      <stop offset="55%" stop-color="#065f46"/>
      <stop offset="100%" stop-color="#0c4a6e"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#gw-bg)"/>
    <!-- Latitude/longitude grid circle -->
    <g transform="translate(400 225)">
      <circle r="158" fill="#0284c7"/>
      <ellipse cx="0" cy="0" rx="80" ry="158" fill="none" stroke="#bae6fd" stroke-width="2" opacity="0.35"/>
      <line x1="-158" y1="0" x2="158" y2="0" stroke="#bae6fd" stroke-width="2" opacity="0.35"/>
      <line x1="-136" y1="-78" x2="136" y2="-78" stroke="#bae6fd" stroke-width="2" opacity="0.3"/>
      <line x1="-136" y1="78" x2="136" y2="78" stroke="#bae6fd" stroke-width="2" opacity="0.3"/>
      <!-- Stylized continents -->
      <path d="M-112 -52 C-85 -98 -32 -102 -12 -62 C5 -32 -32 -12 -18 28 C-2 72 -48 110 -78 88 C-112 62 -126 -10 -112 -52 Z" fill="#34d399"/>
      <path d="M24 -92 C78 -102 128 -55 118 4 C108 55 64 98 35 76 C8 55 24 12 10 -22 C-5 -56 2 -86 24 -92 Z" fill="#10b981"/>
      <circle cx="88" cy="86" r="24" fill="#6ee7b7"/>
    </g>
    <!-- Location pins -->
    <g transform="translate(330 155)">
      <path d="M0 -34 C16 -34 26 -22 26 -8 C26 12 0 32 0 32 C0 32 -26 12 -26 -8 C-26 -22 -16 -34 0 -34 Z" fill="#f43f5e"/>
      <circle cx="0" cy="-9" r="9" fill="#ffffff"/>
    </g>
    <g transform="translate(485 205)">
      <path d="M0 -28 C13 -28 22 -18 22 -6 C22 10 0 26 0 26 C0 26 -22 10 -22 -6 C-22 -18 -13 -28 0 -28 Z" fill="#facc15"/>
      <circle cx="0" cy="-7" r="7" fill="#0f172a"/>
    </g>
    `
  ),

  'klima-naturwunder': wrapSvg(
    `
    <linearGradient id="kn-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0c4a6e"/>
      <stop offset="55%" stop-color="#0369a1"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="kn-aur" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#34d399" stop-opacity="0"/>
      <stop offset="50%" stop-color="#34d399" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#kn-bg)"/>
    <!-- Aurora ribbon -->
    <path d="M40 130 Q230 40 420 115 T760 85 L760 155 Q560 190 400 165 T40 190 Z" fill="url(#kn-aur)"/>
    <!-- Sun -->
    <circle cx="620" cy="125" r="46" fill="#fde047"/>
    <!-- Volcano & snow mountain -->
    <polygon points="120,350 285,135 450,350" fill="#1e293b"/>
    <polygon points="240,193 285,135 330,193 302,182 285,200 265,182" fill="#f97316"/>
    <path d="M270 135 Q285 92 315 72 Q355 95 322 135 Z" fill="#fb923c" opacity="0.75"/>
    <polygon points="360,350 535,165 710,350" fill="#334155"/>
    <polygon points="485,218 535,165 585,218 552,206 535,224 514,206" fill="#f8fafc"/>
    <!-- Ocean wave -->
    <path d="M0 335 Q160 300 320 335 T640 335 T800 335 L800 450 L0 450 Z" fill="#0284c7"/>
    <path d="M0 375 Q140 350 280 375 T560 375 T800 375 L800 450 L0 450 Z" fill="#0369a1"/>
    `
  ),

  'kunst-literatur': wrapSvg(
    `
    <linearGradient id="kl-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4a044e"/>
      <stop offset="55%" stop-color="#831843"/>
      <stop offset="100%" stop-color="#be185d"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#kl-bg)"/>
    <!-- Framed abstract canvas -->
    <g transform="translate(265 215)">
      <rect x="-110" y="-128" width="220" height="256" rx="14" fill="#fef3c7"/>
      <rect x="-90" y="-108" width="180" height="216" rx="6" fill="#0f172a"/>
      <circle cx="0" cy="-24" r="52" fill="#f59e0b"/>
      <path d="M-90 70 Q-20 10 40 55 T90 35 L90 108 L-90 108 Z" fill="#38bdf8"/>
      <circle cx="-42" cy="-58" r="14" fill="#f43f5e"/>
    </g>
    <!-- Open book -->
    <g transform="translate(555 265)">
      <path d="M-135 -42 Q-65 -68 0 -36 Q65 -68 135 -42 L135 76 Q65 50 0 78 Q-65 50 -135 76 Z" fill="#ffffff"/>
      <line x1="0" y1="-36" x2="0" y2="78" stroke="#cbd5e1" stroke-width="4"/>
      <line x1="-108" y1="-15" x2="-24" y2="-15" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
      <line x1="-108" y1="10" x2="-34" y2="10" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
      <line x1="24" y1="-15" x2="108" y2="-15" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
      <line x1="24" y1="10" x2="96" y2="10" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
    </g>
    <!-- Music note -->
    <g transform="translate(595 115)" fill="#fde047">
      <circle cx="-18" cy="36" r="16"/>
      <circle cx="32" cy="24" r="16"/>
      <rect x="-8" y="-32" width="10" height="68"/>
      <rect x="42" y="-44" width="10" height="68"/>
      <polygon points="-8,-34 52,-48 52,-32 -8,-18"/>
    </g>
    `
  ),

  'philosophie-psychologie': wrapSvg(
    `
    <linearGradient id="pp-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2e1065"/>
      <stop offset="55%" stop-color="#581c87"/>
      <stop offset="100%" stop-color="#7e22ce"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#pp-bg)"/>
    <!-- Radiating aura -->
    <circle cx="400" cy="225" r="175" fill="#c084fc" opacity="0.16"/>
    <circle cx="400" cy="225" r="115" fill="#e9d5ff" opacity="0.14"/>
    <!-- Classical bust profile + glowing idea bulb/prism -->
    <g transform="translate(275 245)" fill="#f3e8ff">
      <circle cx="0" cy="-65" r="56"/>
      <path d="M-48 115 C-48 35 -28 0 0 0 C28 0 48 35 48 115 Z"/>
      <circle cx="14" cy="-72" r="22" fill="#a855f7" opacity="0.55"/>
    </g>
    <!-- Maze / Logic cube & lightbulb -->
    <g transform="translate(520 205)">
      <polygon points="0,-82 72,-41 72,41 0,82 -72,41 -72,-41" fill="#fde047" opacity="0.2" stroke="#fde047" stroke-width="4"/>
      <circle cx="0" cy="-12" r="36" fill="#fde047"/>
      <rect x="-15" y="28" width="30" height="16" rx="6" fill="#fef08a"/>
      <line x1="0" y1="-68" x2="0" y2="-56" stroke="#fde047" stroke-width="5" stroke-linecap="round"/>
      <line x1="56" y1="-44" x2="46" y2="-36" stroke="#fde047" stroke-width="5" stroke-linecap="round"/>
      <line x1="-56" y1="-44" x2="-46" y2="-36" stroke="#fde047" stroke-width="5" stroke-linecap="round"/>
    </g>
    `
  ),

  'wirtschaft-finanzen': wrapSvg(
    `
    <linearGradient id="wf-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#052e16"/>
      <stop offset="55%" stop-color="#14532d"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#wf-bg)"/>
    <!-- Rising bar chart -->
    <g fill="#4ade80" opacity="0.85">
      <rect x="135" y="290" width="54" height="100" rx="8"/>
      <rect x="215" y="245" width="54" height="145" rx="8"/>
      <rect x="295" y="205" width="54" height="185" rx="8"/>
      <rect x="375" y="155" width="54" height="235" rx="8" fill="#a3e635"/>
      <rect x="455" y="110" width="54" height="280" rx="8" fill="#bef264"/>
    </g>
    <!-- Trend arrow -->
    <polyline points="120,275 235,215 320,235 490,95" fill="none" stroke="#fde047" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <polygon points="505,82 465,86 496,120" fill="#fde047"/>
    <!-- Gold coins stack -->
    <g transform="translate(625 280)">
      <ellipse cx="0" cy="70" rx="58" ry="18" fill="#ca8a04"/>
      <rect x="-58" y="45" width="116" height="25" fill="#eab308"/>
      <ellipse cx="0" cy="45" rx="58" ry="18" fill="#facc15"/>
      <rect x="-58" y="15" width="116" height="25" fill="#eab308"/>
      <ellipse cx="0" cy="15" rx="58" ry="18" fill="#fde047"/>
      <rect x="-58" y="-15" width="116" height="25" fill="#eab308"/>
      <ellipse cx="0" cy="-15" rx="58" ry="18" fill="#fef08a"/>
    </g>
    `
  ),

  'weltpolitik-demokratie': wrapSvg(
    `
    <linearGradient id="wp-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="55%" stop-color="#1e3a8a"/>
      <stop offset="100%" stop-color="#334155"/>
    </linearGradient>
    `,
    `
    <rect width="800" height="450" fill="url(#wp-bg)"/>
    <!-- EU / UN style circle of stars -->
    <g transform="translate(400 220)" fill="#fde047" opacity="0.32">
      <circle cx="0" cy="-140" r="8"/>
      <circle cx="99" cy="-99" r="8"/>
      <circle cx="140" cy="0" r="8"/>
      <circle cx="99" cy="99" r="8"/>
      <circle cx="0" cy="140" r="8"/>
      <circle cx="-99" cy="99" r="8"/>
      <circle cx="-140" cy="0" r="8"/>
      <circle cx="-99" cy="-99" r="8"/>
    </g>
    <!-- Parliament dome & columns -->
    <g transform="translate(260 280)" fill="#e2e8f0">
      <path d="M-85 -35 A85 85 0 0 1 85 -35 Z" fill="#38bdf8"/>
      <polygon points="-110,-35 0,-85 110,-35" fill="#f8fafc"/>
      <rect x="-92" y="-35" width="22" height="115"/>
      <rect x="-46" y="-35" width="22" height="115"/>
      <rect x="24" y="-35" width="22" height="115"/>
      <rect x="70" y="-35" width="22" height="115"/>
      <rect x="-118" y="80" width="236" height="22" rx="4" fill="#94a3b8"/>
    </g>
    <!-- Justice scales -->
    <g transform="translate(575 215)" stroke="#fde047" stroke-width="6" fill="none">
      <line x1="0" y1="-85" x2="0" y2="95"/>
      <line x1="-45" y1="95" x2="45" y2="95"/>
      <line x1="-80" y1="-55" x2="80" y2="-55"/>
      <path d="M-80 -55 L-105 15 L-55 15 Z" stroke-width="3"/>
      <path d="M80 -55 L55 15 L105 15 Z" stroke-width="3"/>
      <path d="M-112 15 A34 22 0 0 0 -48 15 Z" fill="#facc15" stroke="none"/>
      <path d="M48 15 A34 22 0 0 0 112 15 Z" fill="#facc15" stroke="none"/>
    </g>
    `
  ),
};

await fs.mkdir(OUT_DIR, { recursive: true });
for (const [slug, svg] of Object.entries(SVGS)) {
  await fs.writeFile(path.join(OUT_DIR, `${slug}.svg`), svg, 'utf8');
}
console.log(`${Object.keys(SVGS).length} Themen-SVGs erstellt.`);
