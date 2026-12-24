import { CandyColor, LevelConfig, LevelGoal } from './types';

export const TOTAL_LEVELS = 5000;
export const LEVELS_PER_WORLD = 100;
export const TOTAL_WORLDS = TOTAL_LEVELS / LEVELS_PER_WORLD;

/** Fast deterministic PRNG (mulberry32) */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildMask(patternIdx: number, rows: number, cols: number): boolean[][] {
  const mask: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(true));
  switch (patternIdx) {
    case 0: // Full 8x8
      break;
    case 1: // Rounded corners
      mask[0][0] = false;
      mask[0][cols - 1] = false;
      mask[rows - 1][0] = false;
      mask[rows - 1][cols - 1] = false;
      break;
    case 2: // Soft diamond
      for (const [r, c] of [
        [0, 0], [0, 1], [1, 0],
        [0, cols - 1], [0, cols - 2], [1, cols - 1],
        [rows - 1, 0], [rows - 1, 1], [rows - 2, 0],
        [rows - 1, cols - 1], [rows - 1, cols - 2], [rows - 2, cols - 1],
      ]) {
        mask[r][c] = false;
      }
      break;
    case 3: // Twin notches (classic bridge)
      mask[3][0] = false;
      mask[4][0] = false;
      mask[3][cols - 1] = false;
      mask[4][cols - 1] = false;
      break;
    case 4: // Gentle center frame (2 cutouts)
      mask[3][3] = false;
      mask[4][4] = false;
      break;
    case 5: // Crown top cutouts
      mask[0][0] = false;
      mask[0][cols - 1] = false;
      mask[0][3] = false;
      mask[0][4] = false;
      break;
    default:
      break;
  }
  return mask;
}

/**
 * Generates any of the 5,000 Candy Brush levels lazily in <0.1ms.
 * Smooth difficulty curve from welcoming easy levels to rewarding master boards.
 */
export function getLevelConfig(rawId: number): LevelConfig {
  const id = Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(rawId)));
  const world = Math.floor((id - 1) / LEVELS_PER_WORLD) + 1;
  const worldStage = ((id - 1) % LEVELS_PER_WORLD) + 1;
  const rng = createRng(id * 2654435761 ^ 0x5f3759df);

  const rows = 8;
  const cols = 8;

  // Progression factors
  const progress = (id - 1) / (TOTAL_LEVELS - 1); // 0..1
  const isMilestone = id % 10 === 0;
  const isSuper = id % 25 === 0 || (worldStage >= 95 && id > 50);

  let difficulty: LevelConfig['difficulty'] = 'easy';
  if (isSuper) difficulty = 'super';
  else if (isMilestone || (id > 30 && rng() < 0.24 + progress * 0.25)) difficulty = 'hard';
  else if (id > 8 && rng() < 0.45 + progress * 0.2) difficulty = 'medium';

  // Color count ramps smoothly so early levels create satisfying combos
  const numColors = id <= 6 ? 4 : id <= 45 ? 5 : difficulty === 'super' ? 6 : rng() < 0.35 + progress * 0.3 ? 6 : 5;

  // Board cutout shapes unlocked progressively
  const maskPattern = id <= 5 ? 0 : id <= 14 ? (id % 2 === 0 ? 1 : 0) : Math.floor(rng() * 6);
  const mask = buildMask(maskPattern, rows, cols);

  const iceMap: (0 | 1 | 2)[][] = Array.from({ length: rows }, () => Array(cols).fill(0));
  const lockMap: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));

  // Choose goals
  const goals: LevelGoal[] = [];

  if (id === 1) {
    goals.push({ type: 'score', target: 1200 });
  } else if (id === 2) {
    goals.push({ type: 'collect', color: 0, target: 12 });
    goals.push({ type: 'collect', color: 1, target: 12 });
  } else if (id === 3) {
    // Introduce ice
    for (let r = 3; r <= 4; r++) {
      for (let c = 2; c <= 5; c++) iceMap[r][c] = 1;
    }
    goals.push({ type: 'ice', target: 8 });
  } else if (id === 4) {
    goals.push({ type: 'specials', target: 2 });
    goals.push({ type: 'collect', color: 2, target: 16 });
  } else {
    const modeRoll = rng();
    const wantsIce = modeRoll < 0.46 || (isMilestone && id % 20 === 0);
    const wantsSpecials = !wantsIce && modeRoll > 0.8;

    if (wantsIce) {
      const targetCells = Math.min(
        34,
        Math.floor(8 + Math.min(id, 400) * 0.03 + progress * 10 + (difficulty === 'hard' ? 4 : difficulty === 'super' ? 7 : 0))
      );
      const activeCoords: Array<[number, number]> = [];
      for (let r = 1; r < rows - 1; r++) {
        for (let c = 1; c < cols - 1; c++) {
          if (mask[r][c]) activeCoords.push([r, c]);
        }
      }
      // Symmetric placement feels handcrafted like Candy Crush
      let placed = 0;
      const doubleLayerChance = id < 15 ? 0 : Math.min(0.65, 0.1 + progress * 0.5 + (difficulty === 'super' ? 0.2 : 0));
      let guard = 0;
      while (placed < targetCells && activeCoords.length > 0 && guard < 120) {
        guard++;
        const idx = Math.floor(rng() * activeCoords.length);
        const [r, c] = activeCoords[idx];
        const mc = cols - 1 - c;
        const layer: 1 | 2 = rng() < doubleLayerChance ? 2 : 1;
        if (mask[r][c] && iceMap[r][c] === 0) {
          iceMap[r][c] = layer;
          placed += layer;
        }
        if (mc !== c && mask[r][mc] && iceMap[r][mc] === 0 && placed < targetCells) {
          iceMap[r][mc] = layer;
          placed += layer;
        }
      }
      const totalIce = iceMap.flat().reduce<number>((acc, v) => acc + v, 0);
      if (totalIce > 0) {
        goals.push({ type: 'ice', target: totalIce });
      }
    }

    if (wantsSpecials || (goals.length === 0 && rng() < 0.35)) {
      const specialTarget = Math.min(8, 2 + Math.floor(progress * 4) + (difficulty === 'super' ? 2 : difficulty === 'hard' ? 1 : 0));
      goals.push({ type: 'specials', target: specialTarget });
    }

    // Add color collection goals
    const neededCollect = goals.length === 0 ? (id > 30 ? 2 : 1) : rng() < 0.45 && goals.length < 2 ? 1 : 0;
    const usedColors = new Set<CandyColor>();
    for (let i = 0; i < neededCollect; i++) {
      let color = Math.floor(rng() * numColors) as CandyColor;
      while (usedColors.has(color)) color = ((color + 1) % numColors) as CandyColor;
      usedColors.add(color);
      const base = Math.floor(14 + Math.min(id, 300) * 0.03 + progress * 16 + (difficulty === 'hard' ? 5 : difficulty === 'super' ? 8 : 0));
      goals.push({ type: 'collect', color, target: base });
    }

    // Always ensure at least 1 goal
    if (goals.length === 0) {
      goals.push({ type: 'score', target: Math.round((2400 + id * 14) / 100) * 100 });
    }

    // Optional ribbon locks on mid/high levels
    if (id >= 12 && rng() < 0.32 + progress * 0.25) {
      const lockPairs = Math.min(5, 1 + Math.floor(rng() * (difficulty === 'super' ? 4 : 2)));
      for (let i = 0; i < lockPairs; i++) {
        const r = 2 + Math.floor(rng() * 4);
        const c = 1 + Math.floor(rng() * 3);
        const mc = cols - 1 - c;
        if (mask[r][c]) lockMap[r][c] = true;
        if (mask[r][mc]) lockMap[r][mc] = true;
      }
    }
  }

  // Moves budget calibrated so early levels feel generous and high levels feel fair & strategic
  const baseMoves =
    id <= 3 ? 22 :
    id <= 15 ? 24 :
    difficulty === 'easy' ? 25 :
    difficulty === 'medium' ? 22 :
    difficulty === 'hard' ? 20 : 18;
  const extraForIce = goals.some((g) => g.type === 'ice') ? Math.min(8, Math.floor((goals.find((g) => g.type === 'ice')?.target || 0) / 5)) : 0;
  const moves = Math.max(15, Math.min(34, baseMoves + extraForIce + Math.floor(rng() * 3) - 1));

  const star1 = Math.max(1000, Math.round((1200 + id * 6 + goals.length * 450) / 100) * 100);
  const star2 = Math.round((star1 * 1.65) / 100) * 100;
  const star3 = Math.round((star1 * 2.45) / 100) * 100;

  return {
    id,
    world,
    worldStage,
    rows,
    cols,
    moves,
    numColors,
    starThresholds: [star1, star2, star3],
    goals,
    difficulty,
    isMilestone,
    mask,
    iceMap,
    lockMap,
  };
}
