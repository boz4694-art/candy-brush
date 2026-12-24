import { detectDeviceLanguage } from './i18n';
import { ColorMode, PlayerSave, ThemePreference } from './types';

const STORAGE_KEY = 'candy_brush_save_v1';
export const LIFE_REGEN_MS = 20 * 60 * 1000; // 20 minutes per life

export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createDefaultSave(): PlayerSave {
  return {
    version: 1,
    highestUnlocked: 1,
    currentLevel: 1,
    starsByLevel: {},
    bestScoreByLevel: {},
    coins: 250,
    lives: 5,
    maxLives: 5,
    lastLifeRegenAt: Date.now(),
    unlimitedLivesUntil: 0,
    noAds: false,
    boosters: {
      hammer: 3,
      rowBrush: 2,
      shuffle: 3,
      rainbow: 1,
      extraMoves: 2,
    },
    themePreference: 'auto', // Auto-switches monthly theme on the 7th of every month
    colorMode: 'auto', // Auto-switches to monthly evening/night artwork at dusk
    language: detectDeviceLanguage(),
    soundEnabled: true,
    batterySaver: false,
    dailyClaimedDate: '',
    totalLevelsCleared: 0,
    totalCandiesCleared: 0,
    purchaseReceipts: [],
  };
}

export function regenerateLives(save: PlayerSave, nowMs = Date.now()): PlayerSave {
  if (save.lives >= save.maxLives) {
    return { ...save, lastLifeRegenAt: nowMs };
  }
  const elapsed = nowMs - save.lastLifeRegenAt;
  if (elapsed < LIFE_REGEN_MS) return save;
  const gained = Math.floor(elapsed / LIFE_REGEN_MS);
  const lives = Math.min(save.maxLives, save.lives + gained);
  const remaining = elapsed % LIFE_REGEN_MS;
  return {
    ...save,
    lives,
    lastLifeRegenAt: lives >= save.maxLives ? nowMs : nowMs - remaining,
  };
}

export function loadSave(): PlayerSave {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<PlayerSave>;
    const base = createDefaultSave();
    const validModes: ColorMode[] = ['auto', 'light', 'dark'];
    const safeColorMode: ColorMode =
      parsed.colorMode && validModes.includes(parsed.colorMode) ? parsed.colorMode : 'auto';
    const rawPref = parsed.themePreference;
    const isValidMonthPref =
      typeof rawPref === 'string' && /^m([1-9]|1[0-2])$/.test(rawPref);
    const safeThemePref: ThemePreference =
      rawPref === 'auto' || rawPref === 'holiday' || rawPref === 'original' || isValidMonthPref
        ? rawPref
        : 'auto';

    const merged: PlayerSave = {
      ...base,
      ...parsed,
      themePreference: safeThemePref,
      colorMode: safeColorMode,
      boosters: { ...base.boosters, ...(parsed.boosters || {}) },
      starsByLevel: parsed.starsByLevel || {},
      bestScoreByLevel: parsed.bestScoreByLevel || {},
      purchaseReceipts: Array.isArray(parsed.purchaseReceipts) ? parsed.purchaseReceipts : [],
    };
    return regenerateLives(merged);
  } catch {
    return createDefaultSave();
  }
}

export function persistSave(save: PlayerSave): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Storage quota or private browsing ignore
  }
}

export function hasUnlimitedLives(save: PlayerSave, nowMs = Date.now()): boolean {
  return save.unlimitedLivesUntil > nowMs;
}

export function getNextLifeCountdown(save: PlayerSave, nowMs = Date.now()): string | null {
  if (hasUnlimitedLives(save, nowMs) || save.lives >= save.maxLives) return null;
  const remain = Math.max(0, LIFE_REGEN_MS - (nowMs - save.lastLifeRegenAt));
  const mins = Math.floor(remain / 60000);
  const secs = Math.floor((remain % 60000) / 1000);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
