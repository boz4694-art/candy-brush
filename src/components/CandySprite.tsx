import React, { useState } from 'react';
import { CANDY_PALETTES, CANDY_SPRITE_URLS, COLOR_BOMB_SPRITE_URL } from '../game/theme';
import { CandyColor, SpecialType, ThemeId } from '../game/types';

interface CandySpriteProps {
  color: CandyColor;
  special: SpecialType;
  theme: ThemeId;
  reducedMotion?: boolean;
}

/**
 * Vibrant 3D fruit jelly candies for normal pieces, and razor-sharp,
 * color-matched 3D standalone special power-ups:
 * - striped-h: Horizontal glossy candy blaster capsule tinted to candy color + pure gold caps & arrows
 * - striped-v: Vertical glossy candy blaster capsule tinted to candy color + pure gold caps & arrows
 * - wrapped:   Faceted jewel star-bomb tinted to candy color + pure gold star band & sparkling fuse
 * - color-bomb: Chocolate rainbow sprinkle truffle with spinning prismatic halo
 */
export const CandySprite: React.FC<CandySpriteProps> = React.memo(
  ({ color, special, theme, reducedMotion }) => {
    const [imgFailed, setImgFailed] = useState(false);
    const p = CANDY_PALETTES[theme][color] || CANDY_PALETTES[theme][0];
    const pulseCls = !reducedMotion && special !== 'none' ? 'anim-special-pulse' : '';
    const gid = `${theme}-${color}`;

    if (special === 'color-bomb') {
      return (
        <div
          className={`relative flex h-[98%] w-[98%] items-center justify-center select-none pointer-events-none ${pulseCls}`}
        >
          <svg
            viewBox="0 0 64 64"
            className={`absolute inset-0 h-full w-full ${reducedMotion ? '' : 'anim-spin-slow'}`}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="cb-aura-pro" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff1744" />
                <stop offset="22%" stopColor="#ffea00" />
                <stop offset="48%" stopColor="#00e676" />
                <stop offset="74%" stopColor="#00b0ff" />
                <stop offset="100%" stopColor="#d500f9" />
              </linearGradient>
            </defs>
            <circle
              cx="32"
              cy="32"
              r="28.5"
              fill="none"
              stroke="#4a154b"
              strokeWidth="7.2"
              strokeDasharray="11 4"
            />
            <circle
              cx="32"
              cy="32"
              r="28.5"
              fill="none"
              stroke="url(#cb-aura-pro)"
              strokeWidth="4.6"
              strokeDasharray="11 4"
            />
            <circle cx="32" cy="3.5" r="3.2" fill="#fff6b8" stroke="#c91251" strokeWidth="1" />
            <circle cx="60.5" cy="32" r="3" fill="#a8f5ff" stroke="#0e6a87" strokeWidth="1" />
            <circle cx="32" cy="60.5" r="3.2" fill="#ffc4e6" stroke="#c91251" strokeWidth="1" />
            <circle cx="3.5" cy="32" r="3" fill="#b8ffd6" stroke="#127345" strokeWidth="1" />
          </svg>

          {!imgFailed ? (
            <img
              src={COLOR_BOMB_SPRITE_URL}
              alt=""
              aria-hidden="true"
              draggable={false}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="relative h-[86%] w-[86%] object-contain"
            />
          ) : (
            <div className="h-[82%] w-[82%] rounded-full bg-gradient-to-br from-[#7c4527] via-[#4a2614] to-[#241007] shadow-lg ring-2 ring-amber-300" />
          )}
        </div>
      );
    }

    // Color-matched 3D Horizontal Blaster Capsule
    if (special === 'striped-h') {
      return (
        <div
          className={`relative flex h-[99%] w-[99%] items-center justify-center select-none pointer-events-none ${pulseCls}`}
        >
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id={`sh-body-${gid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={p.highlight} />
                <stop offset="38%" stopColor={p.fill} />
                <stop offset="100%" stopColor={p.shade} />
              </linearGradient>
              <linearGradient id={`sh-gold-${gid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fff3b0" />
                <stop offset="50%" stopColor="#ffc83b" />
                <stop offset="100%" stopColor="#c97a00" />
              </linearGradient>
              <clipPath id={`sh-clip-${gid}`}>
                <rect x="17" y="16" width="30" height="32" rx="7" />
              </clipPath>
            </defs>
            {/* Left & Right crisp arrow heads */}
            <path
              d="M16 25 L10 25 L10 19 L1 32 L10 45 L10 39 L16 39 Z"
              fill={`url(#sh-body-${gid})`}
              stroke={`url(#sh-gold-${gid})`}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M48 25 L54 25 L54 19 L63 32 L54 45 L54 39 L48 39 Z"
              fill={`url(#sh-body-${gid})`}
              stroke={`url(#sh-gold-${gid})`}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Main glossy candy cylinder body */}
            <rect
              x="17"
              y="16"
              width="30"
              height="32"
              rx="7"
              fill={`url(#sh-body-${gid})`}
              stroke={p.shade}
              strokeWidth="1.6"
            />
            {/* Diagonal white peppermint stripes clipped cleanly */}
            <g clipPath={`url(#sh-clip-${gid})`} opacity="0.92">
              <polygon points="11,48 21,16 28,16 18,48" fill="#ffffff" />
              <polygon points="27,48 37,16 44,16 34,48" fill="#ffffff" />
              <polygon points="43,48 53,16 60,16 50,48" fill="#ffffff" />
              <rect x="17" y="16" width="30" height="9" fill="rgba(255,255,255,0.42)" />
            </g>
            {/* Pure shiny gold metallic collar rings */}
            <rect
              x="14"
              y="14"
              width="6.5"
              height="36"
              rx="3.2"
              fill={`url(#sh-gold-${gid})`}
              stroke="#8c4e00"
              strokeWidth="1.3"
            />
            <rect
              x="43.5"
              y="14"
              width="6.5"
              height="36"
              rx="3.2"
              fill={`url(#sh-gold-${gid})`}
              stroke="#8c4e00"
              strokeWidth="1.3"
            />
            {/* Crisp specular sparkle dot */}
            <circle cx="25" cy="22" r="2.2" fill="#ffffff" opacity="0.95" />
          </svg>
        </div>
      );
    }

    // Color-matched 3D Vertical Blaster Capsule
    if (special === 'striped-v') {
      return (
        <div
          className={`relative flex h-[99%] w-[99%] items-center justify-center select-none pointer-events-none ${pulseCls}`}
        >
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id={`sv-body-${gid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={p.highlight} />
                <stop offset="40%" stopColor={p.fill} />
                <stop offset="100%" stopColor={p.shade} />
              </linearGradient>
              <linearGradient id={`sv-gold-${gid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#fff3b0" />
                <stop offset="50%" stopColor="#ffc83b" />
                <stop offset="100%" stopColor="#c97a00" />
              </linearGradient>
              <clipPath id={`sv-clip-${gid}`}>
                <rect x="16" y="17" width="32" height="30" rx="7" />
              </clipPath>
            </defs>
            {/* Top & Bottom crisp arrow heads */}
            <path
              d="M25 16 L25 10 L19 10 L32 1 L45 10 L39 10 L39 16 Z"
              fill={`url(#sv-body-${gid})`}
              stroke={`url(#sv-gold-${gid})`}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M25 48 L25 54 L19 54 L32 63 L45 54 L39 54 L39 48 Z"
              fill={`url(#sv-body-${gid})`}
              stroke={`url(#sv-gold-${gid})`}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Main glossy candy cylinder body */}
            <rect
              x="16"
              y="17"
              width="32"
              height="30"
              rx="7"
              fill={`url(#sv-body-${gid})`}
              stroke={p.shade}
              strokeWidth="1.6"
            />
            {/* Diagonal white peppermint stripes clipped cleanly */}
            <g clipPath={`url(#sv-clip-${gid})`} opacity="0.92">
              <polygon points="16,13 48,23 48,30 16,20" fill="#ffffff" />
              <polygon points="16,29 48,39 48,46 16,36" fill="#ffffff" />
              <rect x="16" y="17" width="9" height="30" fill="rgba(255,255,255,0.4)" />
            </g>
            {/* Pure shiny gold metallic collar rings */}
            <rect
              x="14"
              y="14"
              width="36"
              height="6.5"
              rx="3.2"
              fill={`url(#sv-gold-${gid})`}
              stroke="#8c4e00"
              strokeWidth="1.3"
            />
            <rect
              x="14"
              y="43.5"
              width="36"
              height="6.5"
              rx="3.2"
              fill={`url(#sv-gold-${gid})`}
              stroke="#8c4e00"
              strokeWidth="1.3"
            />
            <circle cx="22" cy="25" r="2.2" fill="#ffffff" opacity="0.95" />
          </svg>
        </div>
      );
    }

    // Color-matched 3D Faceted Star Candy Bomb (Wrapped)
    if (special === 'wrapped') {
      return (
        <div
          className={`relative flex h-[99%] w-[99%] items-center justify-center select-none pointer-events-none ${pulseCls}`}
        >
          <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
            <defs>
              <radialGradient id={`wb-sphere-${gid}`} cx="35%" cy="32%" r="68%">
                <stop offset="0%" stopColor={p.highlight} />
                <stop offset="52%" stopColor={p.fill} />
                <stop offset="100%" stopColor={p.shade} />
              </radialGradient>
              <linearGradient id={`wb-gold-${gid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff8cc" />
                <stop offset="48%" stopColor="#ffd040" />
                <stop offset="100%" stopColor="#c97200" />
              </linearGradient>
            </defs>
            {/* Crisp sparkling fuse crystal on top */}
            <path d="M36 16 Q42 8 46 10" fill="none" stroke="#c97200" strokeWidth="3.2" strokeLinecap="round" />
            <path
              d="M47 3 L48.8 7.6 L53.5 9.2 L48.8 10.8 L47 15.4 L45.2 10.8 L40.5 9.2 L45.2 7.6 Z"
              fill="#fffde8"
              stroke="#ff9e00"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <rect
              x="29"
              y="10"
              width="10"
              height="7"
              rx="2.5"
              fill={`url(#wb-gold-${gid})`}
              stroke="#8c4e00"
              strokeWidth="1.3"
            />
            {/* Main glossy faceted jewel bomb sphere matching candy color */}
            <circle
              cx="32"
              cy="35"
              r="22.5"
              fill={`url(#wb-sphere-${gid})`}
              stroke={p.shade}
              strokeWidth="2"
            />
            {/* Crisp geometric candy facets for jewel sparkle */}
            <polygon points="32,14 19,26 32,33 45,26" fill="rgba(255,255,255,0.28)" />
            <polygon points="12,35 19,26 24,39" fill="rgba(255,255,255,0.16)" />
            <polygon points="52,35 45,26 40,39" fill="rgba(0,0,0,0.1)" />
            {/* Pure shiny gold equatorial star belt */}
            <path
              d="M8 34 Q32 45 56 34 L56 42 Q32 53 8 42 Z"
              fill={`url(#wb-gold-${gid})`}
              stroke="#8c4e00"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Center 3D golden emblem star */}
            <path
              d="M27 33 L29.8 39 L36.4 39.6 L31.3 43.8 L32.9 50.2 L27 46.8 L21.1 50.2 L22.7 43.8 L17.6 39.6 L24.2 39 Z"
              fill="#fff3a8"
              stroke="#9a5200"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Glossy top-left shine dot */}
            <ellipse cx="22" cy="24" rx="4.2" ry="2.4" transform="rotate(-32 22 24)" fill="#ffffff" opacity="0.88" />
          </svg>
        </div>
      );
    }

    const src = CANDY_SPRITE_URLS[color] || CANDY_SPRITE_URLS[0];

    return (
      <div className="relative flex h-[96%] w-[96%] items-center justify-center select-none pointer-events-none">
        {!imgFailed ? (
          <img
            src={src}
            alt=""
            aria-hidden="true"
            draggable={false}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="relative h-[95%] w-[95%] object-contain"
          />
        ) : (
          <div
            className="relative h-[82%] w-[82%] rounded-full shadow-md"
            style={{
              background: `radial-gradient(circle at 32% 28%, ${p.highlight}, ${p.fill} 55%, ${p.shade})`,
            }}
          />
        )}
      </div>
    );
  }
);

CandySprite.displayName = 'CandySprite';
