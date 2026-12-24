import { ColorMode, Language, MonthNumber, ThemeId, ThemePreference } from './types';

/** Holiday theme automatically runs through 07.01.2027 (inclusive as Dec seasonal cycle). */
export const HOLIDAY_END_ISO = '2027-01-07T00:00:00';
export const HOLIDAY_END_MS = new Date(HOLIDAY_END_ISO).getTime();

export const ASSET_PATHS = {
  icon: '/pwa-192x192.png',
  iconLarge: '/pwa-512x512.png',
  holidayBackdrop: '/src/assets/images/char_winter_tree_bg_1798028314874.jpg',
  month01IcePalace: '/src/assets/images/month_01_ice_palace_1798028664768.jpg',
  month02Valentine: '/src/assets/images/month_02_valentine_paris_1798028664240.jpg',
  springSakuraBackdrop: '/src/assets/images/char_spring_sakura_bg_1798028314652.jpg',
  month04Tulip: '/src/assets/images/month_04_tulip_meadow_1798028666560.jpg',
  summerBeachBackdrop: '/src/assets/images/char_summer_lagoon_bg_1798028314770.jpg',
  month07SunsetPier: '/src/assets/images/month_07_sunset_pier_1798028665096.jpg',
  autumnMapleBackdrop: '/src/assets/images/char_autumn_maple_bg_1798028315010.jpg',
  month10Lantern: '/src/assets/images/month_10_lantern_twilight_1798028667013.jpg',
  originalBackdrop: '/src/assets/images/char_spring_sakura_bg_1798028314652.jpg',
  banner: '/src/assets/images/candy_brush_warm_banner_1798025391949.jpg',
  // Evening / Night backdrops (auto-activated at dusk every day)
  night01WinterAurora: '/src/assets/images/night_01_winter_aurora_1798031070437.jpg',
  night02SpringTwilight: '/src/assets/images/night_02_spring_twilight_1798031070734.jpg',
  night03SummerLagoon: '/src/assets/images/night_03_summer_lagoon_1798031071114.jpg',
  night04AutumnMoonlight: '/src/assets/images/night_04_autumn_moonlight_1798031071305.jpg',
} as const;

export const CANDY_SPRITE_URLS: Record<number, string> = {
  0: '/sprites/candy_0.png',
  1: '/sprites/candy_1.png',
  2: '/sprites/candy_2.png',
  3: '/sprites/candy_3.png',
  4: '/sprites/candy_4.png',
  5: '/sprites/candy_5.png',
};

export const COLOR_BOMB_SPRITE_URL = '/sprites/candy_bomb.png';

export const BOOSTER_SPRITE_URLS = {
  hammer: '/sprites/booster_hammer.png',
  rowBrush: '/sprites/booster_brush.png',
  brushStrike: '/sprites/charge_battery.png',
  shuffle: '/sprites/booster_shuffle.png',
  rainbow: '/sprites/booster_rainbow.png',
} as const;

export interface SeasonalThemeConfig {
  month: MonthNumber;
  baseTheme: ThemeId;
  nameTr: string;
  nameEn: string;
  shortIcon: string;
  backdropUrl: string;
  backdropFilter: string;
  baseBg: string;
  overlayGradient: string;
  metaColor: string;
  accentColor: string;
  accentDark: string;
  hudBg: string;
  hudText: string;
  particleColors: string[];
  particleShape: 'snow' | 'petal' | 'heart' | 'leaf' | 'spark';
  showFairyLights: boolean;
  isNight?: boolean;
}

/**
 * Seasonal local sunset/sunrise curve so Auto mode transitions smoothly
 * into each month's evening/night scene every day right after dusk.
 */
export function isEveningOrNight(now: Date = new Date()): boolean {
  const m = now.getMonth() + 1; // 1..12
  const mins = now.getHours() * 60 + now.getMinutes();
  // [sunriseMins, sunsetMins]
  const schedule: Record<number, [number, number]> = {
    1: [7 * 60 + 30, 17 * 60],
    2: [7 * 60, 17 * 60 + 45],
    3: [6 * 60 + 30, 18 * 60 + 30],
    4: [6 * 60, 19 * 60 + 30],
    5: [5 * 60 + 30, 20 * 60 + 15],
    6: [5 * 60 + 15, 20 * 60 + 45],
    7: [5 * 60 + 30, 20 * 60 + 30],
    8: [6 * 60, 19 * 60 + 45],
    9: [6 * 60 + 30, 19 * 60],
    10: [6 * 60 + 45, 18 * 60],
    11: [7 * 60 + 15, 17 * 60 + 15],
    12: [7 * 60 + 30, 17 * 60],
  };
  const [sunrise, sunset] = schedule[m] || [6 * 60 + 30, 18 * 60 + 30];
  return mins >= sunset || mins < sunrise;
}

export function resolveIsNight(colorMode: ColorMode, now: Date = new Date()): boolean {
  if (colorMode === 'dark') return true;
  if (colorMode === 'light') return false;
  return isEveningOrNight(now);
}

/**
 * Every month switches automatically on the 7th day (day >= 7).
 * Jan 1–6 stays on Month 12 (Snowy Colorful-Light Christmas Tree).
 * On Jan 7, Month 1 (Ice Crystal Aurora) activates automatically, and so on all year.
 */
export function getActiveSeasonalMonth(now: Date = new Date()): MonthNumber {
  const day = now.getDate();
  const monthIdx = now.getMonth(); // 0..11
  if (day >= 7) {
    return (monthIdx + 1) as MonthNumber;
  }
  return (monthIdx === 0 ? 12 : monthIdx) as MonthNumber;
}

/**
 * Unmistakably distinct 12-month theme catalog:
 * Unique stylized-realistic landscape art, distinct color grade, particle type, HUD accent, and atmosphere per month.
 */
export const SEASONAL_THEMES: Record<MonthNumber, SeasonalThemeConfig> = {
  1: {
    month: 1,
    baseTheme: 'holiday',
    nameTr: 'Ocak · Kutup Sarayı',
    nameEn: 'Jan · Aurora Palace',
    shortIcon: '❄️',
    backdropUrl: ASSET_PATHS.month01IcePalace,
    backdropFilter: 'none',
    baseBg: '#cfe6f9',
    overlayGradient: 'linear-gradient(180deg, rgba(110,225,215,0.08) 0%, rgba(165,205,255,0.04) 55%, rgba(130,175,245,0.12) 100%)',
    metaColor: '#cfe6f9',
    accentColor: '#1aa6c7',
    accentDark: '#0e6a87',
    hudBg: 'rgba(240, 250, 255, 0.92)',
    hudText: '#193b56',
    particleColors: ['#ffffff', '#8af7e8', '#a6d8ff'],
    particleShape: 'snow',
    showFairyLights: false,
  },
  2: {
    month: 2,
    baseTheme: 'original',
    nameTr: 'Şubat · Gül Bahçesi',
    nameEn: 'Feb · Rose Garden',
    shortIcon: '💗',
    backdropUrl: ASSET_PATHS.month02Valentine,
    backdropFilter: 'none',
    baseBg: '#fde4ec',
    overlayGradient: 'linear-gradient(180deg, rgba(255,130,178,0.10) 0%, rgba(255,220,235,0.04) 55%, rgba(255,120,172,0.14) 100%)',
    metaColor: '#fde4ec',
    accentColor: '#e83e7c',
    accentDark: '#9e1c4d',
    hudBg: 'rgba(255, 244, 248, 0.92)',
    hudText: '#572039',
    particleColors: ['#ff6fa5', '#ffa6c9', '#ffe0ec'],
    particleShape: 'heart',
    showFairyLights: false,
  },
  3: {
    month: 3,
    baseTheme: 'original',
    nameTr: 'Mart · Sakura Vadisi',
    nameEn: 'Mar · Cherry Blossom',
    shortIcon: '🌸',
    backdropUrl: ASSET_PATHS.springSakuraBackdrop,
    backdropFilter: 'saturate(1.06)',
    baseBg: '#dff1fc',
    overlayGradient: 'linear-gradient(180deg, rgba(255,188,216,0.10) 0%, rgba(255,255,255,0.03) 55%, rgba(255,172,206,0.16) 100%)',
    metaColor: '#dff1fc',
    accentColor: '#ea5c98',
    accentDark: '#a63366',
    hudBg: 'rgba(255, 247, 251, 0.92)',
    hudText: '#492a40',
    particleColors: ['#ff9ec6', '#ffd1e5', '#ffffff'],
    particleShape: 'petal',
    showFairyLights: false,
  },
  4: {
    month: 4,
    baseTheme: 'original',
    nameTr: 'Nisan · Lale Çayırı',
    nameEn: 'Apr · Tulip Meadow',
    shortIcon: '🌷',
    backdropUrl: ASSET_PATHS.month04Tulip,
    backdropFilter: 'none',
    baseBg: '#dff7e9',
    overlayGradient: 'linear-gradient(180deg, rgba(110,230,170,0.08) 0%, rgba(242,255,244,0.03) 55%, rgba(100,210,152,0.14) 100%)',
    metaColor: '#dff7e9',
    accentColor: '#1fb56f',
    accentDark: '#127345',
    hudBg: 'rgba(241, 253, 246, 0.92)',
    hudText: '#1b4732',
    particleColors: ['#7ce8ad', '#fff19c', '#ffb8d2'],
    particleShape: 'petal',
    showFairyLights: false,
  },
  5: {
    month: 5,
    baseTheme: 'original',
    nameTr: 'Mayıs · Altın Bahar',
    nameEn: 'May · Daisy Sun',
    shortIcon: '🌼',
    backdropUrl: ASSET_PATHS.springSakuraBackdrop,
    backdropFilter: 'hue-rotate(-24deg) sepia(0.22) saturate(1.28) brightness(1.06)',
    baseBg: '#fdf4cf',
    overlayGradient: 'linear-gradient(180deg, rgba(255,222,92,0.18) 0%, rgba(255,250,224,0.06) 55%, rgba(242,216,96,0.20) 100%)',
    metaColor: '#fdf4cf',
    accentColor: '#e6a117',
    accentDark: '#996400',
    hudBg: 'rgba(255, 252, 238, 0.92)',
    hudText: '#4c3a0f',
    particleColors: ['#ffffff', '#ffe04d', '#a6eb88'],
    particleShape: 'spark',
    showFairyLights: false,
  },
  6: {
    month: 6,
    baseTheme: 'original',
    nameTr: 'Haziran · Turkuaz Sahil',
    nameEn: 'Jun · Lagoon Splash',
    shortIcon: '🏖️',
    backdropUrl: ASSET_PATHS.summerBeachBackdrop,
    backdropFilter: 'saturate(1.10) brightness(1.02)',
    baseBg: '#ccf4fa',
    overlayGradient: 'linear-gradient(180deg, rgba(56,214,235,0.08) 0%, rgba(255,252,226,0.03) 55%, rgba(72,210,228,0.14) 100%)',
    metaColor: '#ccf4fa',
    accentColor: '#0ca9c9',
    accentDark: '#076b82',
    hudBg: 'rgba(238, 252, 255, 0.92)',
    hudText: '#114352',
    particleColors: ['#70eeff', '#ffe86b', '#ffffff'],
    particleShape: 'spark',
    showFairyLights: false,
  },
  7: {
    month: 7,
    baseTheme: 'original',
    nameTr: 'Temmuz · Günbatımı İskelesi',
    nameEn: 'Jul · Sunset Pier',
    shortIcon: '🌅',
    backdropUrl: ASSET_PATHS.month07SunsetPier,
    backdropFilter: 'none',
    baseBg: '#ffe2d1',
    overlayGradient: 'linear-gradient(180deg, rgba(255,112,138,0.10) 0%, rgba(255,186,120,0.06) 55%, rgba(255,118,96,0.14) 100%)',
    metaColor: '#ffe2d1',
    accentColor: '#f05a4d',
    accentDark: '#a32f25',
    hudBg: 'rgba(255, 244, 238, 0.92)',
    hudText: '#57221c',
    particleColors: ['#ff8866', '#ffd052', '#ff70a8'],
    particleShape: 'spark',
    showFairyLights: true,
  },
  8: {
    month: 8,
    baseTheme: 'original',
    nameTr: 'Ağustos · Altın Bal',
    nameEn: 'Aug · Golden Honey',
    shortIcon: '🍯',
    backdropUrl: ASSET_PATHS.summerBeachBackdrop,
    backdropFilter: 'sepia(0.34) saturate(1.42) brightness(1.03)',
    baseBg: '#fbe8ba',
    overlayGradient: 'linear-gradient(180deg, rgba(255,198,64,0.22) 0%, rgba(255,242,194,0.08) 55%, rgba(242,172,56,0.24) 100%)',
    metaColor: '#fbe8ba',
    accentColor: '#db880f',
    accentDark: '#8f5200',
    hudBg: 'rgba(255, 249, 232, 0.92)',
    hudText: '#4f3108',
    particleColors: ['#ffd24c', '#ffa336', '#fff6cf'],
    particleShape: 'spark',
    showFairyLights: false,
  },
  9: {
    month: 9,
    baseTheme: 'original',
    nameTr: 'Eylül · Akçaağaç Vadisi',
    nameEn: 'Sep · Maple Forest',
    shortIcon: '🍁',
    backdropUrl: ASSET_PATHS.autumnMapleBackdrop,
    backdropFilter: 'saturate(1.08)',
    baseBg: '#f8dfd0',
    overlayGradient: 'linear-gradient(180deg, rgba(242,138,72,0.08) 0%, rgba(255,236,214,0.03) 55%, rgba(214,108,52,0.14) 100%)',
    metaColor: '#f8dfd0',
    accentColor: '#d96226',
    accentDark: '#8c350d',
    hudBg: 'rgba(255, 245, 236, 0.92)',
    hudText: '#4d2310',
    particleColors: ['#f07838', '#f5b840', '#cc4832'],
    particleShape: 'leaf',
    showFairyLights: false,
  },
  10: {
    month: 10,
    baseTheme: 'original',
    nameTr: 'Ekim · Fener Gecesi',
    nameEn: 'Oct · Lantern Night',
    shortIcon: '🏮',
    backdropUrl: ASSET_PATHS.month10Lantern,
    backdropFilter: 'none',
    baseBg: '#e8d7f5',
    overlayGradient: 'linear-gradient(180deg, rgba(96,52,148,0.10) 0%, rgba(214,148,240,0.04) 55%, rgba(255,148,66,0.12) 100%)',
    metaColor: '#e8d7f5',
    accentColor: '#9b4ad9',
    accentDark: '#5e2391',
    hudBg: 'rgba(247, 240, 255, 0.92)',
    hudText: '#381a54',
    particleColors: ['#ffb038', '#cf7dff', '#ffe899'],
    particleShape: 'spark',
    showFairyLights: true,
  },
  11: {
    month: 11,
    baseTheme: 'holiday',
    nameTr: 'Kasım · Gümüş İlk Kar',
    nameEn: 'Nov · Silver Frost',
    shortIcon: '🌨️',
    backdropUrl: ASSET_PATHS.month01IcePalace,
    backdropFilter: 'hue-rotate(42deg) saturate(0.55) brightness(1.09)',
    baseBg: '#e8eef5',
    overlayGradient: 'linear-gradient(180deg, rgba(208,218,238,0.22) 0%, rgba(242,240,252,0.12) 55%, rgba(198,210,232,0.26) 100%)',
    metaColor: '#e8eef5',
    accentColor: '#6d7fa3',
    accentDark: '#414f6e',
    hudBg: 'rgba(246, 248, 252, 0.92)',
    hudText: '#2c3954',
    particleColors: ['#ffffff', '#d8e4f5', '#f2e8ff'],
    particleShape: 'snow',
    showFairyLights: false,
  },
  12: {
    month: 12,
    baseTheme: 'holiday',
    nameTr: 'Aralık · Işıklı Yılbaşı',
    nameEn: 'Dec · Holiday Lights',
    shortIcon: '🎄',
    backdropUrl: ASSET_PATHS.holidayBackdrop,
    backdropFilter: 'none',
    baseBg: '#dcecf8',
    overlayGradient: 'linear-gradient(180deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0) 62%, rgba(210,232,250,0.12) 100%)',
    metaColor: '#dcecf8',
    accentColor: '#ef2e72',
    accentDark: '#a81248',
    hudBg: 'rgba(255, 255, 255, 0.92)',
    hudText: '#233b54',
    particleColors: ['#ffffff', '#ff7aa8', '#ffd166', '#67e8a5', '#6bc5ff'],
    particleShape: 'snow',
    showFairyLights: true,
  },
};

export interface LevelBoardTheme {
  id: number;
  frameBg: string;
  frameBorder: string;
  frameShadow: string;
  tileEven: string;
  tileOdd: string;
  tileInnerShadow: string;
  accent: string;
}

/**
 * 10 fresh pastel-luminous board palettes rotating every single level
 * so each stage feels visually distinct and joyful!
 */
export const LEVEL_BOARD_THEMES: LevelBoardTheme[] = [
  // 0: Glacier Frost
  {
    id: 0,
    frameBg: 'linear-gradient(180deg, rgba(226,243,255,0.92) 0%, rgba(196,227,252,0.92) 100%)',
    frameBorder: '#ffffff',
    frameShadow: '0 16px 34px rgba(45, 92, 138, 0.25)',
    tileEven: 'rgba(255, 255, 255, 0.94)',
    tileOdd: 'rgba(220, 239, 255, 0.88)',
    tileInnerShadow: 'inset 0 2px 4px rgba(105, 152, 198, 0.22)',
    accent: '#2c9ce8',
  },
  // 1: Cotton Candy Pink
  {
    id: 1,
    frameBg: 'linear-gradient(180deg, rgba(255,228,240,0.92) 0%, rgba(255,198,224,0.92) 100%)',
    frameBorder: '#ffffff',
    frameShadow: '0 16px 34px rgba(168, 56, 108, 0.22)',
    tileEven: 'rgba(255, 252, 254, 0.95)',
    tileOdd: 'rgba(255, 224, 238, 0.88)',
    tileInnerShadow: 'inset 0 2px 4px rgba(212, 118, 162, 0.2)',
    accent: '#ec4899',
  },
  // 2: Lavender Mist
  {
    id: 2,
    frameBg: 'linear-gradient(180deg, rgba(239,228,255,0.92) 0%, rgba(216,198,252,0.92) 100%)',
    frameBorder: '#ffffff',
    frameShadow: '0 16px 34px rgba(96, 62, 156, 0.22)',
    tileEven: 'rgba(252, 250, 255, 0.95)',
    tileOdd: 'rgba(232, 220, 255, 0.88)',
    tileInnerShadow: 'inset 0 2px 4px rgba(145, 112, 204, 0.2)',
    accent: '#9333ea',
  },
  // 3: Fresh Mint Sorbet
  {
    id: 3,
    frameBg: 'linear-gradient(180deg, rgba(220,252,235,0.92) 0%, rgba(182,240,210,0.92) 100%)',
    frameBorder: '#ffffff',
    frameShadow: '0 16px 34px rgba(32, 116, 78, 0.2)',
    tileEven: 'rgba(248, 255, 251, 0.95)',
    tileOdd: 'rgba(208, 246, 226, 0.88)',
    tileInnerShadow: 'inset 0 2px 4px rgba(72, 172, 126, 0.2)',
    accent: '#16a34a',
  },
  // 4: Peach Sorbet
  {
    id: 4,
    frameBg: 'linear-gradient(180deg, rgba(255,236,216,0.92) 0%, rgba(255,208,176,0.92) 100%)',
    frameBorder: '#ffffff',
    frameShadow: '0 16px 34px rgba(176, 86, 42, 0.2)',
    tileEven: 'rgba(255, 252, 248, 0.95)',
    tileOdd: 'rgba(255, 226, 204, 0.88)',
    tileInnerShadow: 'inset 0 2px 4px rgba(214, 140, 96, 0.2)',
    accent: '#f97316',
  },
  // 5: Lemon Cream
  {
    id: 5,
    frameBg: 'linear-gradient(180deg, rgba(255,249,214,0.92) 0%, rgba(255,234,162,0.92) 100%)',
    frameBorder: '#ffffff',
    frameShadow: '0 16px 34px rgba(158, 116, 24, 0.2)',
    tileEven: 'rgba(255, 254, 244, 0.95)',
    tileOdd: 'rgba(255, 242, 194, 0.88)',
    tileInnerShadow: 'inset 0 2px 4px rgba(206, 168, 62, 0.2)',
    accent: '#eab308',
  },
  // 6: Aqua Lagoon
  {
    id: 6,
    frameBg: 'linear-gradient(180deg, rgba(210,250,252,0.92) 0%, rgba(168,236,242,0.92) 100%)',
    frameBorder: '#ffffff',
    frameShadow: '0 16px 34px rgba(24, 112, 126, 0.22)',
    tileEven: 'rgba(246, 254, 255, 0.95)',
    tileOdd: 'rgba(202, 244, 248, 0.88)',
    tileInnerShadow: 'inset 0 2px 4px rgba(68, 174, 188, 0.2)',
    accent: '#0891b2',
  },
  // 7: Berry Velvet
  {
    id: 7,
    frameBg: 'linear-gradient(180deg, rgba(252,226,248,0.92) 0%, rgba(240,192,234,0.92) 100%)',
    frameBorder: '#ffffff',
    frameShadow: '0 16px 34px rgba(142, 46, 126, 0.22)',
    tileEven: 'rgba(255, 249, 254, 0.95)',
    tileOdd: 'rgba(246, 214, 242, 0.88)',
    tileInnerShadow: 'inset 0 2px 4px rgba(190, 108, 178, 0.2)',
    accent: '#c026d3',
  },
  // 8: Sky Sherbet
  {
    id: 8,
    frameBg: 'linear-gradient(180deg, rgba(220,234,255,0.92) 0%, rgba(188,212,252,0.92) 100%)',
    frameBorder: '#ffffff',
    frameShadow: '0 16px 34px rgba(48, 82, 158, 0.22)',
    tileEven: 'rgba(250, 252, 255, 0.95)',
    tileOdd: 'rgba(214, 228, 254, 0.88)',
    tileInnerShadow: 'inset 0 2px 4px rgba(102, 138, 212, 0.2)',
    accent: '#3b82f6',
  },
  // 9: Honey Rose Gold
  {
    id: 9,
    frameBg: 'linear-gradient(180deg, rgba(255,238,224,0.92) 0%, rgba(246,214,186,0.92) 100%)',
    frameBorder: '#ffffff',
    frameShadow: '0 16px 34px rgba(148, 88, 52, 0.2)',
    tileEven: 'rgba(255, 252, 248, 0.95)',
    tileOdd: 'rgba(250, 228, 206, 0.88)',
    tileInnerShadow: 'inset 0 2px 4px rgba(196, 140, 98, 0.2)',
    accent: '#d97706',
  },
];

/**
 * 12 distinct Evening / Night seasonal themes paired to every month.
 * Automatically activates after dusk every day when ColorMode is 'auto',
 * or anytime the player selects Dark Mode.
 */
export const NIGHT_SEASONAL_THEMES: Record<MonthNumber, SeasonalThemeConfig> = {
  1: {
    month: 1,
    baseTheme: 'holiday',
    nameTr: 'Ocak Gecesi · Aurora',
    nameEn: 'Jan Night · Aurora',
    shortIcon: '🌌',
    backdropUrl: ASSET_PATHS.night01WinterAurora,
    backdropFilter: 'saturate(1.12) brightness(0.95)',
    baseBg: '#081226',
    overlayGradient: 'linear-gradient(180deg, rgba(16,185,129,0.08) 0%, rgba(15,23,42,0.18) 60%, rgba(6,12,28,0.42) 100%)',
    metaColor: '#081226',
    accentColor: '#38bdf8',
    accentDark: '#0369a1',
    hudBg: 'rgba(13, 25, 48, 0.86)',
    hudText: '#eef6ff',
    particleColors: ['#e0f2fe', '#6ee7b7', '#7dd3fc'],
    particleShape: 'snow',
    showFairyLights: false,
    isNight: true,
  },
  2: {
    month: 2,
    baseTheme: 'original',
    nameTr: 'Şubat Gecesi · Gül Alacakaranlığı',
    nameEn: 'Feb Night · Rose Dusk',
    shortIcon: '🌙',
    backdropUrl: ASSET_PATHS.night02SpringTwilight,
    backdropFilter: 'hue-rotate(-14deg) saturate(1.15) brightness(0.92)',
    baseBg: '#1c0f24',
    overlayGradient: 'linear-gradient(180deg, rgba(236,72,153,0.12) 0%, rgba(28,15,36,0.22) 60%, rgba(15,8,24,0.44) 100%)',
    metaColor: '#1c0f24',
    accentColor: '#f472b6',
    accentDark: '#be185d',
    hudBg: 'rgba(34, 18, 44, 0.86)',
    hudText: '#fdf2f8',
    particleColors: ['#f9a8d4', '#fbcfe8', '#fde68a'],
    particleShape: 'heart',
    showFairyLights: true,
    isNight: true,
  },
  3: {
    month: 3,
    baseTheme: 'original',
    nameTr: 'Mart Gecesi · Fenerli Sakura',
    nameEn: 'Mar Night · Sakura Lanterns',
    shortIcon: '🏮',
    backdropUrl: ASSET_PATHS.night02SpringTwilight,
    backdropFilter: 'saturate(1.06)',
    baseBg: '#16152e',
    overlayGradient: 'linear-gradient(180deg, rgba(167,139,250,0.08) 0%, rgba(22,21,46,0.18) 60%, rgba(12,12,30,0.40) 100%)',
    metaColor: '#16152e',
    accentColor: '#fb7185',
    accentDark: '#be123c',
    hudBg: 'rgba(24, 22, 48, 0.86)',
    hudText: '#fff1f2',
    particleColors: ['#fecdd3', '#fde68a', '#ffffff'],
    particleShape: 'petal',
    showFairyLights: false,
    isNight: true,
  },
  4: {
    month: 4,
    baseTheme: 'original',
    nameTr: 'Nisan Gecesi · Zümrüt Akşam',
    nameEn: 'Apr Night · Mint Twilight',
    shortIcon: '✨',
    backdropUrl: ASSET_PATHS.night02SpringTwilight,
    backdropFilter: 'hue-rotate(36deg) saturate(1.05) brightness(0.92)',
    baseBg: '#0c1f21',
    overlayGradient: 'linear-gradient(180deg, rgba(52,211,153,0.10) 0%, rgba(12,31,33,0.22) 60%, rgba(6,18,22,0.42) 100%)',
    metaColor: '#0c1f21',
    accentColor: '#34d399',
    accentDark: '#047857',
    hudBg: 'rgba(14, 34, 36, 0.86)',
    hudText: '#ecfdf5',
    particleColors: ['#a7f3d0', '#fde68a', '#f9a8d4'],
    particleShape: 'spark',
    showFairyLights: false,
    isNight: true,
  },
  5: {
    month: 5,
    baseTheme: 'original',
    nameTr: 'Mayıs Gecesi · Ateşböcekleri',
    nameEn: 'May Night · Fireflies',
    shortIcon: '🌟',
    backdropUrl: ASSET_PATHS.night02SpringTwilight,
    backdropFilter: 'sepia(0.18) saturate(1.18) brightness(0.9)',
    baseBg: '#1d1629',
    overlayGradient: 'linear-gradient(180deg, rgba(251,191,36,0.10) 0%, rgba(29,22,41,0.22) 60%, rgba(16,12,26,0.44) 100%)',
    metaColor: '#1d1629',
    accentColor: '#fbbf24',
    accentDark: '#b45309',
    hudBg: 'rgba(31, 24, 44, 0.86)',
    hudText: '#fef9c3',
    particleColors: ['#fde047', '#fed7aa', '#ffffff'],
    particleShape: 'spark',
    showFairyLights: true,
    isNight: true,
  },
  6: {
    month: 6,
    baseTheme: 'original',
    nameTr: 'Haziran Gecesi · Ay Işığı Sahil',
    nameEn: 'Jun Night · Moonlit Lagoon',
    shortIcon: '🌊',
    backdropUrl: ASSET_PATHS.night03SummerLagoon,
    backdropFilter: 'saturate(1.08)',
    baseBg: '#07182b',
    overlayGradient: 'linear-gradient(180deg, rgba(56,189,248,0.08) 0%, rgba(7,24,43,0.18) 60%, rgba(4,14,28,0.42) 100%)',
    metaColor: '#07182b',
    accentColor: '#22d3ee',
    accentDark: '#0e7490',
    hudBg: 'rgba(10, 28, 48, 0.86)',
    hudText: '#ecfeff',
    particleColors: ['#67e8f9', '#fef08a', '#ffffff'],
    particleShape: 'spark',
    showFairyLights: false,
    isNight: true,
  },
  7: {
    month: 7,
    baseTheme: 'original',
    nameTr: 'Temmuz Gecesi · Işıklı İskele',
    nameEn: 'Jul Night · Starlit Pier',
    shortIcon: '🌠',
    backdropUrl: ASSET_PATHS.night03SummerLagoon,
    backdropFilter: 'hue-rotate(16deg) saturate(1.16) brightness(0.94)',
    baseBg: '#16132b',
    overlayGradient: 'linear-gradient(180deg, rgba(251,113,133,0.10) 0%, rgba(22,19,43,0.20) 60%, rgba(12,10,28,0.42) 100%)',
    metaColor: '#16132b',
    accentColor: '#fb923c',
    accentDark: '#c2410c',
    hudBg: 'rgba(24, 20, 46, 0.86)',
    hudText: '#fff7ed',
    particleColors: ['#fdba74', '#fde047', '#fda4af'],
    particleShape: 'spark',
    showFairyLights: true,
    isNight: true,
  },
  8: {
    month: 8,
    baseTheme: 'original',
    nameTr: 'Ağustos Gecesi · Altın Yakamoz',
    nameEn: 'Aug Night · Golden Tide',
    shortIcon: '✨',
    backdropUrl: ASSET_PATHS.night03SummerLagoon,
    backdropFilter: 'sepia(0.28) saturate(1.22) brightness(0.92)',
    baseBg: '#18141c',
    overlayGradient: 'linear-gradient(180deg, rgba(250,204,21,0.10) 0%, rgba(24,20,28,0.20) 60%, rgba(12,10,16,0.44) 100%)',
    metaColor: '#18141c',
    accentColor: '#f59e0b',
    accentDark: '#92400e',
    hudBg: 'rgba(28, 22, 32, 0.86)',
    hudText: '#fef3c7',
    particleColors: ['#fde047', '#fbbf24', '#fff7ed'],
    particleShape: 'spark',
    showFairyLights: false,
    isNight: true,
  },
  9: {
    month: 9,
    baseTheme: 'original',
    nameTr: 'Eylül Gecesi · Dolunay Vadi',
    nameEn: 'Sep Night · Harvest Moon',
    shortIcon: '🌕',
    backdropUrl: ASSET_PATHS.night04AutumnMoonlight,
    backdropFilter: 'saturate(1.06)',
    baseBg: '#141126',
    overlayGradient: 'linear-gradient(180deg, rgba(249,115,22,0.08) 0%, rgba(20,17,38,0.18) 60%, rgba(10,8,24,0.42) 100%)',
    metaColor: '#141126',
    accentColor: '#fb923c',
    accentDark: '#c2410c',
    hudBg: 'rgba(26, 20, 44, 0.86)',
    hudText: '#fff7ed',
    particleColors: ['#fdba74', '#fde047', '#fca5a5'],
    particleShape: 'leaf',
    showFairyLights: false,
    isNight: true,
  },
  10: {
    month: 10,
    baseTheme: 'original',
    nameTr: 'Ekim Gecesi · Dilek Fenerleri',
    nameEn: 'Oct Night · Sky Lanterns',
    shortIcon: '🏮',
    backdropUrl: ASSET_PATHS.month10Lantern,
    backdropFilter: 'brightness(0.84) saturate(1.16)',
    baseBg: '#1a1026',
    overlayGradient: 'linear-gradient(180deg, rgba(168,85,247,0.12) 0%, rgba(26,16,38,0.22) 60%, rgba(14,8,24,0.44) 100%)',
    metaColor: '#1a1026',
    accentColor: '#c084fc',
    accentDark: '#7e22ce',
    hudBg: 'rgba(30, 18, 44, 0.86)',
    hudText: '#f5f3ff',
    particleColors: ['#fcd34d', '#d8b4fe', '#fdba74'],
    particleShape: 'spark',
    showFairyLights: true,
    isNight: true,
  },
  11: {
    month: 11,
    baseTheme: 'holiday',
    nameTr: 'Kasım Gecesi · Gümüş Ayaz',
    nameEn: 'Nov Night · Silver Frost',
    shortIcon: '🌨️',
    backdropUrl: ASSET_PATHS.night01WinterAurora,
    backdropFilter: 'hue-rotate(48deg) saturate(0.62) brightness(0.9)',
    baseBg: '#0f1626',
    overlayGradient: 'linear-gradient(180deg, rgba(148,163,184,0.10) 0%, rgba(15,22,38,0.24) 60%, rgba(8,12,24,0.44) 100%)',
    metaColor: '#0f1626',
    accentColor: '#94a3b8',
    accentDark: '#475569',
    hudBg: 'rgba(18, 26, 44, 0.86)',
    hudText: '#f1f5f9',
    particleColors: ['#e2e8f0', '#cbd5e1', '#f8fafc'],
    particleShape: 'snow',
    showFairyLights: false,
    isNight: true,
  },
  12: {
    month: 12,
    baseTheme: 'holiday',
    nameTr: 'Aralık Gecesi · Işıklı Çam',
    nameEn: 'Dec Night · Starlit Pine',
    shortIcon: '🎄',
    backdropUrl: ASSET_PATHS.night01WinterAurora,
    backdropFilter: 'saturate(1.08)',
    baseBg: '#091426',
    overlayGradient: 'linear-gradient(180deg, rgba(244,63,94,0.06) 0%, rgba(9,20,38,0.18) 62%, rgba(6,12,26,0.40) 100%)',
    metaColor: '#091426',
    accentColor: '#fb7185',
    accentDark: '#be123c',
    hudBg: 'rgba(14, 24, 44, 0.86)',
    hudText: '#f8fafc',
    particleColors: ['#ffffff', '#fda4af', '#fde047', '#6ee7b7', '#7dd3fc'],
    particleShape: 'snow',
    showFairyLights: true,
    isNight: true,
  },
};

export const DARK_LEVEL_BOARD_THEMES: LevelBoardTheme[] = [
  // 0: Midnight Sapphire
  {
    id: 0,
    frameBg: 'linear-gradient(180deg, rgba(16,32,62,0.92) 0%, rgba(10,20,42,0.94) 100%)',
    frameBorder: 'rgba(125,211,252,0.45)',
    frameShadow: '0 18px 38px rgba(0, 0, 0, 0.52)',
    tileEven: 'rgba(30, 52, 92, 0.88)',
    tileOdd: 'rgba(20, 36, 68, 0.90)',
    tileInnerShadow: 'inset 0 2px 5px rgba(2, 6, 23, 0.45)',
    accent: '#38bdf8',
  },
  // 1: Velvet Rose Night
  {
    id: 1,
    frameBg: 'linear-gradient(180deg, rgba(56,22,48,0.92) 0%, rgba(36,12,34,0.94) 100%)',
    frameBorder: 'rgba(249,168,212,0.4)',
    frameShadow: '0 18px 38px rgba(0, 0, 0, 0.52)',
    tileEven: 'rgba(78, 34, 68, 0.86)',
    tileOdd: 'rgba(54, 22, 48, 0.90)',
    tileInnerShadow: 'inset 0 2px 5px rgba(15, 2, 20, 0.45)',
    accent: '#f472b6',
  },
  // 2: Deep Amethyst
  {
    id: 2,
    frameBg: 'linear-gradient(180deg, rgba(40,22,66,0.92) 0%, rgba(24,14,46,0.94) 100%)',
    frameBorder: 'rgba(196,181,253,0.4)',
    frameShadow: '0 18px 38px rgba(0, 0, 0, 0.52)',
    tileEven: 'rgba(58, 36, 94, 0.86)',
    tileOdd: 'rgba(38, 22, 66, 0.90)',
    tileInnerShadow: 'inset 0 2px 5px rgba(10, 4, 28, 0.45)',
    accent: '#a78bfa',
  },
  // 3: Emerald Dusk
  {
    id: 3,
    frameBg: 'linear-gradient(180deg, rgba(14,48,44,0.92) 0%, rgba(8,32,30,0.94) 100%)',
    frameBorder: 'rgba(110,231,183,0.38)',
    frameShadow: '0 18px 38px rgba(0, 0, 0, 0.52)',
    tileEven: 'rgba(24, 72, 64, 0.86)',
    tileOdd: 'rgba(14, 48, 44, 0.90)',
    tileInnerShadow: 'inset 0 2px 5px rgba(2, 20, 18, 0.45)',
    accent: '#34d399',
  },
  // 4: Amber Cocoa
  {
    id: 4,
    frameBg: 'linear-gradient(180deg, rgba(56,30,22,0.92) 0%, rgba(36,18,14,0.94) 100%)',
    frameBorder: 'rgba(253,186,116,0.38)',
    frameShadow: '0 18px 38px rgba(0, 0, 0, 0.52)',
    tileEven: 'rgba(82, 46, 32, 0.86)',
    tileOdd: 'rgba(54, 30, 22, 0.90)',
    tileInnerShadow: 'inset 0 2px 5px rgba(20, 8, 4, 0.45)',
    accent: '#fb923c',
  },
];

export function getLevelBoardTheme(levelId: number, isNight = false): LevelBoardTheme {
  if (isNight) {
    return DARK_LEVEL_BOARD_THEMES[Math.abs(levelId - 1) % DARK_LEVEL_BOARD_THEMES.length];
  }
  const idx = Math.abs(levelId - 1) % LEVEL_BOARD_THEMES.length;
  return LEVEL_BOARD_THEMES[idx];
}

export function getNextMonthlySwitchDate(now: Date = new Date()): Date {
  const y = now.getFullYear();
  const m = now.getMonth();
  if (now.getDate() < 7) {
    return new Date(y, m, 7);
  }
  return new Date(y, m + 1, 7);
}

export function getNextMonthlySwitchLabel(lang: Language, now: Date = new Date()): string {
  const nextDate = getNextMonthlySwitchDate(now);
  const trMonths = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const enMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  if (lang === 'tr') {
    return `7 ${trMonths[nextDate.getMonth()]}'de değişir`;
  }
  return `Next: ${enMonths[nextDate.getMonth()]} 7`;
}

export function resolveSeasonalTheme(
  pref: ThemePreference,
  now: Date = new Date(),
  colorMode: ColorMode = 'auto'
): SeasonalThemeConfig {
  const night = resolveIsNight(colorMode, now);
  const catalog = night ? NIGHT_SEASONAL_THEMES : SEASONAL_THEMES;
  if (pref === 'holiday') return catalog[12];
  if (pref === 'original') return catalog[5];
  if (pref.startsWith('m')) {
    const m = parseInt(pref.slice(1), 10) as MonthNumber;
    if (catalog[m]) return catalog[m];
  }
  return catalog[getActiveSeasonalMonth(now)];
}

export function resolveActiveTheme(pref: ThemePreference, nowMs = Date.now(), colorMode: ColorMode = 'auto'): ThemeId {
  return resolveSeasonalTheme(pref, new Date(nowMs), colorMode).baseTheme;
}

export function isHolidayPeriodActive(nowMs = Date.now()): boolean {
  return resolveSeasonalTheme('auto', new Date(nowMs)).month === 12;
}

export function getHolidayCountdownDays(nowMs = Date.now()): number {
  const diff = HOLIDAY_END_MS - nowMs;
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export interface CandyPaletteItem {
  fill: string;
  shade: string;
  highlight: string;
  accent: string;
  particle: string;
  labelTr: string;
  labelEn: string;
}

/**
 * Bright vibrant pastel-candy jewel palettes matching our lifted 3D PNG sprites.
 */
const ICONIC_CANDIES: CandyPaletteItem[] = [
  {
    fill: '#ff3b5c',
    shade: '#c91237',
    highlight: '#ffb3c0',
    accent: '#fff0f3',
    particle: '#ff4d6d',
    labelTr: 'Çilek Şeker',
    labelEn: 'Strawberry',
  },
  {
    fill: '#ff9017',
    shade: '#d15a00',
    highlight: '#ffd599',
    accent: '#fff5e6',
    particle: '#ffa733',
    labelTr: 'Portakal Dilimi',
    labelEn: 'Orange Slice',
  },
  {
    fill: '#ffe01b',
    shade: '#d4a300',
    highlight: '#fff7ad',
    accent: '#fffde6',
    particle: '#ffe94d',
    labelTr: 'Limon Dilimi',
    labelEn: 'Lemon Slice',
  },
  {
    fill: '#5ad12a',
    shade: '#2b8a0d',
    highlight: '#c5f5a6',
    accent: '#f0ffea',
    particle: '#79e64c',
    labelTr: 'Kivi Dilimi',
    labelEn: 'Kiwi Slice',
  },
  {
    fill: '#1fa6ff',
    shade: '#0666c4',
    highlight: '#a6dcff',
    accent: '#ebf7ff',
    particle: '#4dc0ff',
    labelTr: 'Yaban Mersini',
    labelEn: 'Blueberry',
  },
  {
    fill: '#bc49f0',
    shade: '#7917b5',
    highlight: '#ebc2ff',
    accent: '#faedff',
    particle: '#cf73f7',
    labelTr: 'Üzüm Şeker',
    labelEn: 'Grape Jelly',
  },
];

export const CANDY_PALETTES: Record<ThemeId, CandyPaletteItem[]> = {
  holiday: ICONIC_CANDIES,
  original: ICONIC_CANDIES,
};
