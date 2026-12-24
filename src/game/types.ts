export type CandyColor = 0 | 1 | 2 | 3 | 4 | 5;

export type SpecialType = 'none' | 'striped-h' | 'striped-v' | 'wrapped' | 'color-bomb';

export type ThemeId = 'holiday' | 'original';

export type MonthNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type ThemePreference = 'auto' | 'holiday' | 'original' | `m${MonthNumber}`;

export type ColorMode = 'auto' | 'light' | 'dark';

export type Language =
  | 'tr'
  | 'en'
  | 'es'
  | 'pt'
  | 'fr'
  | 'de'
  | 'it'
  | 'ru'
  | 'ar'
  | 'ja'
  | 'ko'
  | 'zh';

export type GameScreen = 'TITLE' | 'MAP' | 'PLAYING';

export type PlayPhase = 'IDLE' | 'BUSY' | 'VICTORY' | 'DEFEAT';

export type BoosterType = 'hammer' | 'rowBrush' | 'shuffle' | 'rainbow' | 'extraMoves';

export interface CandyPiece {
  id: number;
  color: CandyColor;
  special: SpecialType;
  /** Offset in rows for entrance/drop animation (visual only) */
  dropOffset?: number;
  isNew?: boolean;
}

export interface BoardCell {
  active: boolean; // false = hole/cutout
  ice: 0 | 1 | 2; // jelly/frost layer underneath candy
  locked: boolean; // ribbon lock holding candy in place
  candy: CandyPiece | null;
}

export type Board = BoardCell[][];

export type GoalType = 'score' | 'ice' | 'collect' | 'specials';

export interface LevelGoal {
  type: GoalType;
  color?: CandyColor;
  target: number;
}

export interface LevelConfig {
  id: number; // 1..5000
  world: number; // 1..50
  worldStage: number; // 1..100
  rows: number;
  cols: number;
  moves: number;
  numColors: number; // 4..6
  starThresholds: [number, number, number];
  goals: LevelGoal[];
  difficulty: 'easy' | 'medium' | 'hard' | 'super';
  isMilestone: boolean;
  mask: boolean[][];
  iceMap: (0 | 1 | 2)[][];
  lockMap: boolean[][];
}

export interface GridCoord {
  r: number;
  c: number;
}

export interface SwapHint {
  from: GridCoord;
  to: GridCoord;
}

export interface FloatingText {
  id: number;
  r: number;
  c: number;
  text: string;
  accent?: boolean;
}

export interface BurstParticle {
  id: number;
  r: number;
  c: number;
  color: string;
  angle: number;
  distance: number;
}

export interface SweepBeam {
  id: number;
  kind: 'row' | 'col' | 'bomb' | 'rainbow';
  r: number;
  c: number;
  color: string;
}

export interface ShopProduct {
  id: string;
  sku: string;
  priceTRY: string;
  priceUSD: string;
  coins?: number;
  boosters?: Partial<Record<BoosterType, number>>;
  noAds?: boolean;
  unlimitedLivesHours?: number;
  highlight?: boolean;
  category: 'coins' | 'bundle' | 'pass';
}

export interface PlayerSave {
  version: number;
  highestUnlocked: number; // 1..5000
  currentLevel: number;
  starsByLevel: Record<number, number>; // sparse map: levelId -> 1|2|3
  bestScoreByLevel: Record<number, number>;
  coins: number;
  lives: number;
  maxLives: number;
  lastLifeRegenAt: number;
  unlimitedLivesUntil: number;
  noAds: boolean;
  boosters: Record<BoosterType, number>;
  themePreference: ThemePreference;
  colorMode: ColorMode;
  language: Language;
  soundEnabled: boolean;
  batterySaver: boolean;
  dailyClaimedDate: string;
  totalLevelsCleared: number;
  totalCandiesCleared: number;
  purchaseReceipts: Array<{
    sku: string;
    orderId: string;
    at: number;
  }>;
}
