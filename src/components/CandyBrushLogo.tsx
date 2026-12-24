import React, { useId } from 'react';
import { SeasonalThemeConfig } from '../game/theme';
import { ThemeId } from '../game/types';

interface CandyBrushLogoProps {
  theme: ThemeId;
  seasonalTheme: SeasonalThemeConfig;
  reducedMotion?: boolean;
}

const SPARKLES = [
  { x: 108, y: 74, s: 1.08, delay: '0s', fill: '#fffdf2' },
  { x: 548, y: 52, s: 0.92, delay: '0.8s', fill: '#ffe57f' },
  { x: 152, y: 238, s: 0.78, delay: '1.5s', fill: '#ffffff' },
  { x: 704, y: 214, s: 1.0, delay: '2.1s', fill: '#8cf4f2' },
  { x: 438, y: 314, s: 0.72, delay: '1.1s', fill: '#ffd1e3' },
];

const STAR_PATH = 'M0 -14 Q2.2 -2.2 14 0 Q2.2 2.2 0 14 Q-2.2 2.2 -14 0 Q-2.2 -2.2 0 -14 Z';

/**
 * Larger, studio-grade animated 3D Candy Brush SVG logo featuring plump glossy
 * enamel lettering ("Candy" in coral-rose-magenta, "Brush" in luminous honey-gold),
 * a sweeping rainbow paint ribbon, and an animated sculpted 3D paintbrush with a
 * falling glossy paint droplet. Uses GPU-only transforms and opacity.
 */
export const CandyBrushLogo: React.FC<CandyBrushLogoProps> = ({ seasonalTheme, reducedMotion }) => {
  const uid = useId().replace(/:/g, '');
  const isNight = Boolean(seasonalTheme.isNight);
  const accent = seasonalTheme.accentColor;
  const accentDark = seasonalTheme.accentDark;

  const ids = {
    candyFill: `${uid}-candy-fill`,
    candyRim: `${uid}-candy-rim`,
    brushFill: `${uid}-brush-fill`,
    brushStroke: `${uid}-brush-stroke`,
    sheen: `${uid}-sheen`,
    candyClip: `${uid}-candy-clip`,
    brushClip: `${uid}-brush-clip`,
    handle: `${uid}-handle`,
    ferrule: `${uid}-ferrule`,
    bristles: `${uid}-bristles`,
    aura: `${uid}-aura`,
    shadowFilter: `${uid}-shadow`,
  };

  return (
    <div
      className={`relative mx-auto w-[min(97vw,650px)] select-none pointer-events-none ${
        reducedMotion ? '' : 'anim-logo-float'
      }`}
    >
      <svg
        viewBox="0 0 800 356"
        className="mx-auto block h-auto w-full overflow-visible"
        role="img"
        aria-label="Candy Brush"
      >
        <defs>
          {/* Soft ambient backdrop aura that adapts to light & dark monthly themes */}
          <radialGradient id={ids.aura} cx="50%" cy="52%" r="50%">
            <stop offset="0%" stopColor={isNight ? accent : '#ffffff'} stopOpacity={isNight ? 0.34 : 0.42} />
            <stop offset="60%" stopColor={accent} stopOpacity={isNight ? 0.14 : 0.1} />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>

          {/* Crisp glossy solid coral-rose-magenta enamel for "Candy" */}
          <linearGradient id={ids.candyFill} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ff9ec8" />
            <stop offset="28%" stopColor="#ff4788" />
            <stop offset="72%" stopColor="#e81762" />
            <stop offset="100%" stopColor="#b00a48" />
          </linearGradient>

          {/* Subtle champagne-white upper bevel highlight */}
          <linearGradient id={ids.candyRim} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="42%" stopColor="#ffffff" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          {/* Crisp glossy luminous honey-gold enamel for "Brush" */}
          <linearGradient id={ids.brushFill} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff3a1" />
            <stop offset="30%" stopColor="#ffc928" />
            <stop offset="72%" stopColor="#f58a07" />
            <stop offset="100%" stopColor="#cc5400" />
          </linearGradient>

          {/* Dynamic sweeping rainbow paint ribbon */}
          <linearGradient id={ids.brushStroke} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#12d6d0" />
            <stop offset="28%" stopColor="#2eb8ff" />
            <stop offset="56%" stopColor="#ffd026" />
            <stop offset="82%" stopColor="#ff3b82" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>

          {/* Diagonal moving enamel light sheen */}
          <linearGradient id={ids.sheen} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          {/* Sculpted 3D Paintbrush handle gradient */}
          <linearGradient id={ids.handle} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff88be" />
            <stop offset="24%" stopColor="#ff3b82" />
            <stop offset="68%" stopColor="#d11258" />
            <stop offset="100%" stopColor="#7a0734" />
          </linearGradient>

          {/* Polished metallic silver-gold ferrule */}
          <linearGradient id={ids.ferrule} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="26%" stopColor="#ffffff" />
            <stop offset="56%" stopColor="#cbd5e1" />
            <stop offset="82%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>

          {/* Cream bristles dipped in vivid coral-turquoise paint */}
          <linearGradient id={ids.bristles} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f5e6d3" />
            <stop offset="28%" stopColor="#ffd7a8" />
            <stop offset="56%" stopColor="#ff4788" />
            <stop offset="82%" stopColor="#e81762" />
            <stop offset="100%" stopColor="#12d6d0" />
          </linearGradient>

          <filter id={ids.shadowFilter} x="-15%" y="-15%" width="130%" height="145%">
            <feDropShadow
              dx="0"
              dy="12"
              stdDeviation="10"
              floodColor={isNight ? '#050816' : accentDark}
              floodOpacity={isNight ? 0.65 : 0.34}
            />
          </filter>

          {/* Clip paths so sweeping light glints stay strictly inside lettering */}
          <clipPath id={ids.candyClip}>
            <text
              x="362"
              y="148"
              textAnchor="middle"
              fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
              fontWeight="800"
              fontSize="144"
              letterSpacing="-3"
            >
              Candy
            </text>
          </clipPath>

          <clipPath id={ids.brushClip}>
            <text
              x="408"
              y="264"
              textAnchor="middle"
              fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
              fontWeight="800"
              fontSize="130"
              letterSpacing="-2.5"
            >
              Brush
            </text>
          </clipPath>
        </defs>

        {/* Soft glowing seasonal halo */}
        <ellipse cx="400" cy="186" rx="340" ry="145" fill={`url(#${ids.aura})`} />

        {/* Main shadow group */}
        <g filter={`url(#${ids.shadowFilter})`}>
          {/* 1. Dynamic Flowing Rainbow Brush Stroke Ribbon */}
          <g className={reducedMotion ? '' : 'anim-logo-ribbon'}>
            {/* Outer crisp white enamel border beneath ribbon */}
            <path
              d="M78 294 C180 330, 395 272, 628 294 C644 295, 650 307, 634 313 C412 308, 198 352, 86 314 C64 307, 64 289, 78 294 Z"
              fill="#ffffff"
              opacity="0.96"
            />
            {/* Vivid multi-color ribbon fill */}
            <path
              d="M84 297 C184 328, 396 276, 624 297 C636 298, 638 306, 628 309 C410 302, 200 344, 92 310 C75 304, 75 294, 84 297 Z"
              fill={`url(#${ids.brushStroke})`}
            />
            {/* Glossy top white reflection arc on ribbon */}
            <path
              d="M116 299 C220 322, 412 284, 594 297"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.58"
            />
            {/* Playful crisp paint droplets along the ribbon */}
            <circle cx="62" cy="286" r="8" fill="#12d6d0" stroke="#ffffff" strokeWidth="2.5" />
            <circle cx="52" cy="306" r="4.5" fill="#2eb8ff" stroke="#ffffff" strokeWidth="1.8" />
            <circle cx="648" cy="316" r="6.5" fill="#ff3b82" stroke="#ffffff" strokeWidth="2" />
            <circle cx="668" cy="296" r="4.5" fill="#ffd026" stroke="#ffffff" strokeWidth="1.8" />
          </g>

          {/* 2. "Candy" Sculpted 3D Wordmark */}
          <g className={reducedMotion ? '' : 'anim-logo-word-a'}>
            <g transform="rotate(-2.6 362 120)">
              {/* Deep velvet-plum 3D extrusion base */}
              <text
                x="362"
                y="163"
                textAnchor="middle"
                fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
                fontWeight="800"
                fontSize="144"
                letterSpacing="-3"
                fill="#420726"
                stroke="#420726"
                strokeWidth="22"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                Candy
              </text>
              {/* Mid plum-berry bevel */}
              <text
                x="362"
                y="156"
                textAnchor="middle"
                fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
                fontWeight="800"
                fontSize="144"
                letterSpacing="-3"
                fill="#7c0e45"
                stroke="#7c0e45"
                strokeWidth="21"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                Candy
              </text>
              {/* Crisp pure white outer enamel rim */}
              <text
                x="362"
                y="148"
                textAnchor="middle"
                fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
                fontWeight="800"
                fontSize="144"
                letterSpacing="-3"
                fill="#ffffff"
                stroke="#ffffff"
                strokeWidth="20"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                Candy
              </text>
              {/* Rich glossy coral-rose-magenta face */}
              <text
                x="362"
                y="148"
                textAnchor="middle"
                fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
                fontWeight="800"
                fontSize="144"
                letterSpacing="-3"
                fill={`url(#${ids.candyFill})`}
                stroke="#9e0840"
                strokeWidth="2.5"
                strokeLinejoin="round"
              >
                Candy
              </text>
              {/* Subtle specular top rim highlight */}
              <text
                x="362"
                y="145"
                textAnchor="middle"
                fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
                fontWeight="800"
                fontSize="144"
                letterSpacing="-3"
                fill={`url(#${ids.candyRim})`}
                opacity="0.46"
              >
                Candy
              </text>
              {/* Animated enamel sheen glint clipped strictly to letters */}
              {!reducedMotion && (
                <g clipPath={`url(#${ids.candyClip})`}>
                  <rect
                    x="0"
                    y="10"
                    width="135"
                    height="170"
                    fill={`url(#${ids.sheen})`}
                    className="anim-logo-sheen"
                  />
                </g>
              )}
            </g>
          </g>

          {/* 3. "Brush" Sculpted 3D Wordmark */}
          <g className={reducedMotion ? '' : 'anim-logo-word-b'}>
            <g transform="rotate(1.6 408 232)">
            {/* Deep mahogany-caramel 3D extrusion base */}
            <text
              x="408"
              y="278"
              textAnchor="middle"
              fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
              fontWeight="800"
              fontSize="130"
              letterSpacing="-2.5"
              fill="#4a1a00"
              stroke="#4a1a00"
              strokeWidth="21"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              Brush
            </text>
            {/* Mid warm-amber bevel */}
            <text
              x="408"
              y="271"
              textAnchor="middle"
              fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
              fontWeight="800"
              fontSize="130"
              letterSpacing="-2.5"
              fill="#8f3800"
              stroke="#8f3800"
              strokeWidth="20"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              Brush
            </text>
            {/* Crisp pure white outer enamel rim */}
            <text
              x="408"
              y="264"
              textAnchor="middle"
              fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
              fontWeight="800"
              fontSize="130"
              letterSpacing="-2.5"
              fill="#ffffff"
              stroke="#ffffff"
              strokeWidth="19"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              Brush
            </text>
            {/* Rich honey-gold enamel face */}
            <text
              x="408"
              y="264"
              textAnchor="middle"
              fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
              fontWeight="800"
              fontSize="130"
              letterSpacing="-2.5"
              fill={`url(#${ids.brushFill})`}
              stroke="#a84400"
              strokeWidth="2.4"
              strokeLinejoin="round"
            >
              Brush
            </text>
            {/* Subtle specular top rim highlight */}
            <text
              x="408"
              y="261"
              textAnchor="middle"
              fontFamily="'Bricolage Grotesque', system-ui, sans-serif"
              fontWeight="800"
              fontSize="130"
              letterSpacing="-2.5"
              fill={`url(#${ids.candyRim})`}
              opacity="0.44"
            >
              Brush
            </text>
            {/* Animated enamel sheen glint clipped strictly to letters */}
            {!reducedMotion && (
              <g clipPath={`url(#${ids.brushClip})`}>
                <rect
                  x="0"
                  y="140"
                  width="130"
                  height="160"
                  fill={`url(#${ids.sheen})`}
                  className="anim-logo-sheen"
                  style={{ animationDelay: '0.35s' }}
                />
              </g>
            )}
            </g>
          </g>

          {/* 4. Sculpted Animated 3D Paintbrush (sweeping into the rainbow ribbon!) */}
          <g transform="translate(658, 174) rotate(32)">
            <g className={reducedMotion ? '' : 'anim-logo-brush'}>
              {/* Glossy white halo outline around the entire brush for toy-like readability */}
              <path
                d="M-10 -122 C-10 -144, 10 -144, 10 -122 C13 -92, 16 -50, 14 -24 L18 -24 L18 14 L24 22 C33 44, 29 74, 8 92 C2 98 -2 103 -8 106 C-12 94 -26 78 -28 54 C-30 34 -22 18 -18 14 L-18 -24 L-14 -24 C-16 -50 -13 -92 -10 -122 Z"
                fill="#ffffff"
                stroke="#ffffff"
                strokeWidth="12"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {/* Sculpted Lacquered Candy Handle */}
              <path
                d="M-9 -122 C-9 -142, 9 -142, 9 -122 C12 -92, 16 -52, 14 -24 L-14 -24 C-16 -52 -12 -92 -9 -122 Z"
                fill={`url(#${ids.handle})`}
                stroke="#5f0528"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />

              {/* Handle hanging hole with golden grommet */}
              <circle cx="0" cy="-120" r="4.5" fill="#fff7ed" stroke="#f59e0b" strokeWidth="2" />

              {/* Decorative gold & turquoise candy rings on handle */}
              <rect x="-13.5" y="-56" width="27" height="7" rx="3.5" fill="#ffd026" stroke="#9e4800" strokeWidth="1.4" />
              <rect x="-14" y="-45" width="28" height="6.5" rx="3.2" fill="#12d6d0" stroke="#0b6e75" strokeWidth="1.4" />

              {/* Glossy vertical specular highlight along handle */}
              <path
                d="M-4.5 -108 C-6.5 -84, -7.5 -68, -6.5 -32"
                fill="none"
                stroke="#ffffff"
                strokeWidth="4.2"
                strokeLinecap="round"
                opacity="0.62"
              />

              {/* Metallic Brushed Ferrule */}
              <rect
                x="-17"
                y="-26"
                width="34"
                height="40"
                rx="5"
                fill={`url(#${ids.ferrule})`}
                stroke="#334155"
                strokeWidth="2.5"
              />
              {/* Ferrule crimp ridges */}
              <line x1="-16" y1="-13" x2="16" y2="-13" stroke="#64748b" strokeWidth="2.2" />
              <line x1="-16" y1="-10.5" x2="16" y2="-10.5" stroke="#ffffff" strokeWidth="1.4" opacity="0.85" />
              <line x1="-16" y1="2" x2="16" y2="2" stroke="#64748b" strokeWidth="2.2" />
              <line x1="-16" y1="4.5" x2="16" y2="4.5" stroke="#ffffff" strokeWidth="1.4" opacity="0.85" />
              {/* Vertical metallic gleam */}
              <rect x="-10" y="-23" width="6" height="34" rx="2" fill="#ffffff" opacity="0.68" />

              {/* Full Sculpted Bristles dipped in vibrant glossy paint */}
              <path
                d="M-16 14 L16 14 C28 36, 26 68, 7 89 C1 95 -3 101 -8 104 C-13 92 -27 74 -27 50 C-27 32 -21 21 -16 14 Z"
                fill={`url(#${ids.bristles})`}
                stroke="#6b0d3c"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />

              {/* Individual subtle bristle texture lines */}
              <path
                d="M-8 17 C-11 36, -12 56, -9 76 M0 17 C0 38, 1 59, -3 84 M8 17 C12 36, 12 56, 4 78"
                fill="none"
                stroke="#5c0b34"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.28"
              />

              {/* Wet glossy paint shine crescent on brush tip */}
              <path
                d="M-12 46 C-15 62, -11 76, -5 86"
                fill="none"
                stroke="#ffffff"
                strokeWidth="4.2"
                strokeLinecap="round"
                opacity="0.72"
              />

              {/* Animated falling glossy paint droplet at the brush tip */}
              <g transform="translate(-8, 102)">
                <path
                  d="M0 -7 C4 -2, 6 2, 6 6 A6 6 0 1 1 -6 6 C-6 2, -4 -2, 0 -7 Z"
                  fill="#12d6d0"
                  stroke="#ffffff"
                  strokeWidth="2"
                  className={reducedMotion ? '' : 'anim-logo-drop'}
                />
              </g>
            </g>
          </g>
        </g>

        {/* Crisp balanced twinkling sugar sparkles */}
        {SPARKLES.map((sp, i) => (
          <g key={i} transform={`translate(${sp.x}, ${sp.y}) scale(${sp.s})`}>
            <path
              d={STAR_PATH}
              fill={sp.fill}
              stroke={i === 1 ? '#f59e0b' : accent}
              strokeWidth="1.6"
              strokeLinejoin="round"
              className={reducedMotion ? '' : 'anim-logo-sparkle'}
              style={reducedMotion ? undefined : { animationDelay: sp.delay }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
};

/** Delicate string of warm golden Christmas lights along top edge */
export const FairyLightsString: React.FC<{ reducedMotion?: boolean }> = ({ reducedMotion }) => {
  const bulbs = [
    { x: 48, y: 24, color: '#ffe599' },
    { x: 112, y: 34, color: '#ffbfd0' },
    { x: 184, y: 32, color: '#fff2b8' },
    { x: 256, y: 22, color: '#cdeeff' },
    { x: 328, y: 33, color: '#ffe599' },
    { x: 400, y: 36, color: '#ffbfd0' },
    { x: 472, y: 26, color: '#fff2b8' },
    { x: 544, y: 34, color: '#cdeeff' },
    { x: 616, y: 36, color: '#ffe599' },
    { x: 688, y: 24, color: '#ffbfd0' },
    { x: 760, y: 32, color: '#fff2b8' },
    { x: 832, y: 35, color: '#ffe599' },
    { x: 904, y: 26, color: '#cdeeff' },
    { x: 976, y: 33, color: '#ffe599' },
  ];

  return (
    <svg
      viewBox="0 0 1024 58"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-12 sm:h-14 w-full"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="fl-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffce8" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#ffd77a" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffd77a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M-10 10 Q120 48 256 20 Q400 50 544 26 Q688 46 832 22 Q940 44 1034 12"
        fill="none"
        stroke="rgba(165,186,205,0.65)"
        strokeWidth="2.5"
      />
      {bulbs.map((b, i) => (
        <g key={i} className={reducedMotion ? '' : i % 2 === 0 ? 'anim-twinkle' : 'anim-twinkle-alt'}>
          <circle cx={b.x} cy={b.y + 4} r="18" fill="url(#fl-glow)" />
          <circle cx={b.x} cy={b.y + 4} r="5.5" fill={b.color} stroke="#ffffff" strokeWidth="1.2" />
        </g>
      ))}
    </svg>
  );
};
