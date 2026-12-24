import {
  Board,
  CandyColor,
  CandyPiece,
  GridCoord,
  LevelConfig,
  SpecialType,
  SwapHint,
} from './types';

let nextPieceId = 1;
export function allocPieceId(): number {
  return nextPieceId++;
}

export function createCandy(color: CandyColor, special: SpecialType = 'none', isNew = false): CandyPiece {
  return {
    id: allocPieceId(),
    color,
    special,
    isNew,
    dropOffset: 0,
  };
}

export interface MatchGroup {
  coords: GridCoord[];
  color: CandyColor;
  spawnSpecial: SpecialType;
  anchor: GridCoord;
}

function keyOf(r: number, c: number): string {
  return `${r},${c}`;
}

export function cloneBoard(board: Board): Board {
  return board.map((row) =>
    row.map((cell) => ({
      ...cell,
      candy: cell.candy ? { ...cell.candy } : null,
    }))
  );
}

/**
 * Finds all horizontal/vertical 3+ matches and merges overlapping runs
 * to detect L / T shapes (wrapped bombs) and 4/5-in-a-row specials.
 */
export function findMatchGroups(board: Board, preferredAnchors: GridCoord[] = []): MatchGroup[] {
  const rows = board.length;
  const cols = board[0].length;

  interface Run {
    dir: 'h' | 'v';
    color: CandyColor;
    coords: GridCoord[];
  }

  const runs: Run[] = [];

  // Horizontal runs
  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      const cell = board[r][c];
      if (!cell.active || !cell.candy || cell.candy.special === 'color-bomb') {
        c++;
        continue;
      }
      const color = cell.candy.color;
      let end = c + 1;
      while (
        end < cols &&
        board[r][end].active &&
        board[r][end].candy &&
        board[r][end].candy!.special !== 'color-bomb' &&
        board[r][end].candy!.color === color
      ) {
        end++;
      }
      if (end - c >= 3) {
        const coords: GridCoord[] = [];
        for (let k = c; k < end; k++) coords.push({ r, c: k });
        runs.push({ dir: 'h', color, coords });
      }
      c = end;
    }
  }

  // Vertical runs
  for (let c = 0; c < cols; c++) {
    let r = 0;
    while (r < rows) {
      const cell = board[r][c];
      if (!cell.active || !cell.candy || cell.candy.special === 'color-bomb') {
        r++;
        continue;
      }
      const color = cell.candy.color;
      let end = r + 1;
      while (
        end < rows &&
        board[end][c].active &&
        board[end][c].candy &&
        board[end][c].candy!.special !== 'color-bomb' &&
        board[end][c].candy!.color === color
      ) {
        end++;
      }
      if (end - r >= 3) {
        const coords: GridCoord[] = [];
        for (let k = r; k < end; k++) coords.push({ r: k, c });
        runs.push({ dir: 'v', color, coords });
      }
      r = end;
    }
  }

  if (runs.length === 0) return [];

  // Merge intersecting runs of the same color via BFS
  const visited = new Array(runs.length).fill(false);
  const groups: MatchGroup[] = [];

  const runsShareCell = (a: Run, b: Run): boolean => {
    if (a.color !== b.color) return false;
    for (const ac of a.coords) {
      for (const bc of b.coords) {
        if (ac.r === bc.r && ac.c === bc.c) return true;
      }
    }
    return false;
  };

  for (let i = 0; i < runs.length; i++) {
    if (visited[i]) continue;
    visited[i] = true;
    const queue = [runs[i]];
    const cluster: Run[] = [];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      cluster.push(cur);
      for (let j = 0; j < runs.length; j++) {
        if (!visited[j] && runsShareCell(cur, runs[j])) {
          visited[j] = true;
          queue.push(runs[j]);
        }
      }
    }

    const coordMap = new Map<string, GridCoord>();
    let maxH = 0;
    let maxV = 0;
    let hasH = false;
    let hasV = false;
    for (const run of cluster) {
      if (run.dir === 'h') {
        hasH = true;
        maxH = Math.max(maxH, run.coords.length);
      } else {
        hasV = true;
        maxV = Math.max(maxV, run.coords.length);
      }
      for (const pt of run.coords) coordMap.set(keyOf(pt.r, pt.c), pt);
    }

    const uniqueCoords = Array.from(coordMap.values());
    let spawnSpecial: SpecialType = 'none';
    if (maxH >= 5 || maxV >= 5) {
      spawnSpecial = 'color-bomb';
    } else if (hasH && hasV && uniqueCoords.length >= 5) {
      spawnSpecial = 'wrapped';
    } else if (maxH === 4) {
      spawnSpecial = 'striped-v';
    } else if (maxV === 4) {
      spawnSpecial = 'striped-h';
    }

    // Choose anchor: prefer swapped tile inside group, else middle cell
    let anchor = uniqueCoords[Math.floor(uniqueCoords.length / 2)];
    for (const pref of preferredAnchors) {
      if (coordMap.has(keyOf(pref.r, pref.c))) {
        anchor = pref;
        break;
      }
    }

    groups.push({
      coords: uniqueCoords,
      color: cluster[0].color,
      spawnSpecial,
      anchor,
    });
  }

  return groups;
}

export interface ExplosionEffect {
  kind: 'row' | 'col' | 'bomb' | 'rainbow';
  r: number;
  c: number;
  color: CandyColor;
}

/**
 * Given a set of target coords to clear, expands any triggered special candies
 * recursively (striped, wrapped, color-bomb) without infinite loops.
 */
export function expandExplosionChain(
  board: Board,
  initialTargets: GridCoord[]
): { cleared: GridCoord[]; effects: ExplosionEffect[]; specialsTriggered: number } {
  const rows = board.length;
  const cols = board[0].length;
  const marked = new Set<string>();
  const triggeredSpecial = new Set<string>();
  const queue: GridCoord[] = [];
  const effects: ExplosionEffect[] = [];
  let specialsTriggered = 0;

  const enqueue = (r: number, c: number) => {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return;
    if (!board[r][c].active) return;
    const k = keyOf(r, c);
    if (!marked.has(k)) {
      marked.add(k);
      queue.push({ r, c });
    }
  };

  for (const t of initialTargets) enqueue(t.r, t.c);

  while (queue.length > 0) {
    const { r, c } = queue.shift()!;
    const cell = board[r][c];
    if (!cell.candy || cell.locked) continue;
    const k = keyOf(r, c);
    if (cell.candy.special === 'none' || triggeredSpecial.has(k)) continue;

    triggeredSpecial.add(k);
    specialsTriggered++;

    if (cell.candy.special === 'striped-h') {
      effects.push({ kind: 'row', r, c, color: cell.candy.color });
      for (let cc = 0; cc < cols; cc++) enqueue(r, cc);
    } else if (cell.candy.special === 'striped-v') {
      effects.push({ kind: 'col', r, c, color: cell.candy.color });
      for (let rr = 0; rr < rows; rr++) enqueue(rr, c);
    } else if (cell.candy.special === 'wrapped') {
      effects.push({ kind: 'bomb', r, c, color: cell.candy.color });
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) enqueue(r + dr, c + dc);
      }
    } else if (cell.candy.special === 'color-bomb') {
      effects.push({ kind: 'rainbow', r, c, color: cell.candy.color });
      // Clear most common color on board when passively detonated
      const counts = new Array(6).fill(0);
      for (let rr = 0; rr < rows; rr++) {
        for (let cc = 0; cc < cols; cc++) {
          const cd = board[rr][cc].candy;
          if (cd && cd.special !== 'color-bomb') counts[cd.color]++;
        }
      }
      let bestColor: CandyColor = 0;
      for (let i = 1; i < 6; i++) {
        if (counts[i] > counts[bestColor]) bestColor = i as CandyColor;
      }
      for (let rr = 0; rr < rows; rr++) {
        for (let cc = 0; cc < cols; cc++) {
          if (board[rr][cc].candy?.color === bestColor) enqueue(rr, cc);
        }
      }
    }
  }

  const cleared = Array.from(marked).map((k) => {
    const [r, c] = k.split(',').map(Number);
    return { r, c };
  });
  return { cleared, effects, specialsTriggered };
}

/**
 * Handles Candy Crush style Special + Special swaps (including Color Bomb + any candy).
 * Returns null if this swap is a standard match check.
 */
export function resolveSpecialSwapTargets(
  board: Board,
  a: GridCoord,
  b: GridCoord
): { targets: GridCoord[]; effects: ExplosionEffect[]; convertColor?: { color: CandyColor; to: SpecialType }; label?: string } | null {
  const ca = board[a.r][a.c].candy;
  const cb = board[b.r][b.c].candy;
  if (!ca || !cb) return null;

  const rows = board.length;
  const cols = board[0].length;
  const targets: GridCoord[] = [a, b];
  const effects: ExplosionEffect[] = [];

  const isBombA = ca.special === 'color-bomb';
  const isBombB = cb.special === 'color-bomb';
  const isSpecialA = ca.special !== 'none';
  const isSpecialB = cb.special !== 'none';

  // Color Bomb + Color Bomb -> Whole Board Brush Sweep!
  if (isBombA && isBombB) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (board[r][c].active) targets.push({ r, c });
      }
    }
    effects.push({ kind: 'rainbow', r: b.r, c: b.c, color: 0 });
    return { targets, effects, label: 'BRUSH NOVA!' };
  }

  // Color Bomb + Normal or Special
  if (isBombA || isBombB) {
    const other = isBombA ? cb : ca;
    const otherPos = isBombA ? b : a;
    effects.push({ kind: 'rainbow', r: otherPos.r, c: otherPos.c, color: other.color });
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (board[r][c].active && board[r][c].candy?.color === other.color) {
          targets.push({ r, c });
        }
      }
    }
    if (other.special === 'striped-h' || other.special === 'striped-v') {
      return {
        targets,
        effects,
        convertColor: { color: other.color, to: 'striped-h' },
        label: 'RAINBOW SWEEP!',
      };
    }
    if (other.special === 'wrapped') {
      return {
        targets,
        effects,
        convertColor: { color: other.color, to: 'wrapped' },
        label: 'MEGA BURST!',
      };
    }
    return { targets, effects, label: 'COLOR BRUSH!' };
  }

  if (!isSpecialA || !isSpecialB) return null;

  // Wrapped + Wrapped -> 5x5 blast
  if (ca.special === 'wrapped' && cb.special === 'wrapped') {
    effects.push({ kind: 'bomb', r: b.r, c: b.c, color: cb.color });
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const rr = b.r + dr;
        const cc = b.c + dc;
        if (rr >= 0 && rr < rows && cc >= 0 && cc < cols && board[rr][cc].active) {
          targets.push({ r: rr, c: cc });
        }
      }
    }
    return { targets, effects, label: 'SUPER BLAST!' };
  }

  // Striped + Wrapped -> 3 rows + 3 columns massive cross
  if (ca.special === 'wrapped' || cb.special === 'wrapped') {
    for (let d = -1; d <= 1; d++) {
      if (b.r + d >= 0 && b.r + d < rows) {
        effects.push({ kind: 'row', r: b.r + d, c: b.c, color: cb.color });
        for (let cc = 0; cc < cols; cc++) targets.push({ r: b.r + d, c: cc });
      }
      if (b.c + d >= 0 && b.c + d < cols) {
        effects.push({ kind: 'col', r: b.r, c: b.c + d, color: ca.color });
        for (let rr = 0; rr < rows; rr++) targets.push({ r: rr, c: b.c + d });
      }
    }
    return { targets, effects, label: 'TRIPLE BRUSH!' };
  }

  // Striped + Striped -> Giant Cross (+)
  effects.push({ kind: 'row', r: b.r, c: b.c, color: cb.color });
  effects.push({ kind: 'col', r: b.r, c: b.c, color: ca.color });
  for (let cc = 0; cc < cols; cc++) targets.push({ r: b.r, c: cc });
  for (let rr = 0; rr < rows; rr++) targets.push({ r: rr, c: b.c });
  return { targets, effects, label: 'CROSS SWEEP!' };
}

export function applyGravityAndRefill(
  board: Board,
  numColors: number,
  rng: () => number
): Board {
  const rows = board.length;
  const cols = board[0].length;
  const next = cloneBoard(board);

  for (let c = 0; c < cols; c++) {
    // Collect active non-locked candy pieces bottom-to-top
    let writeR = rows - 1;
    for (let r = rows - 1; r >= 0; r--) {
      if (!next[r][c].active) continue;
      if (next[r][c].locked && next[r][c].candy) {
        continue;
      }
      // Find nearest active unlocked cell with candy above
      if (!next[r][c].candy) {
        let src = r - 1;
        while (src >= 0) {
          if (next[src][c].active && !next[src][c].locked && next[src][c].candy) {
            break;
          }
          src--;
        }
        if (src >= 0) {
          const piece = next[src][c].candy!;
          piece.dropOffset = r - src;
          piece.isNew = false;
          next[r][c].candy = piece;
          next[src][c].candy = null;
        }
      }
      writeR = Math.min(writeR, r);
    }

    // Spawn new candies for remaining empty active cells
    let spawnCount = 0;
    for (let r = rows - 1; r >= 0; r--) {
      if (next[r][c].active && !next[r][c].candy) {
        spawnCount++;
        const color = Math.floor(rng() * numColors) as CandyColor;
        const piece = createCandy(color, 'none', true);
        piece.dropOffset = spawnCount + 1;
        next[r][c].candy = piece;
      }
    }
  }

  return next;
}

export function findValidMoves(board: Board): SwapHint[] {
  const rows = board.length;
  const cols = board[0].length;
  const hints: SwapHint[] = [];

  const testSwap = (r1: number, c1: number, r2: number, c2: number) => {
    const a = board[r1][c1];
    const b = board[r2][c2];
    if (!a.active || !b.active || !a.candy || !b.candy) return;
    if (a.locked || b.locked) return;

    // Special + Color Bomb or Special + Special always valid
    if (a.candy.special === 'color-bomb' || b.candy.special === 'color-bomb') {
      hints.push({ from: { r: r1, c: c1 }, to: { r: r2, c: c2 } });
      return;
    }
    if (a.candy.special !== 'none' && b.candy.special !== 'none') {
      hints.push({ from: { r: r1, c: c1 }, to: { r: r2, c: c2 } });
      return;
    }
    if (a.candy.color === b.candy.color) return;

    // Temporarily swap
    const tmp = a.candy;
    a.candy = b.candy;
    b.candy = tmp;
    const found = hasMatchAt(board, r1, c1) || hasMatchAt(board, r2, c2);
    // Restore
    b.candy = a.candy;
    a.candy = tmp;

    if (found) {
      hints.push({ from: { r: r1, c: c1 }, to: { r: r2, c: c2 } });
    }
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c + 1 < cols) testSwap(r, c, r, c + 1);
      if (r + 1 < rows) testSwap(r, c, r + 1, c);
    }
  }
  return hints;
}

function hasMatchAt(board: Board, r: number, c: number): boolean {
  const candy = board[r][c].candy;
  if (!candy || candy.special === 'color-bomb') return false;
  const rows = board.length;
  const cols = board[0].length;
  const color = candy.color;

  let h = 1;
  for (let cc = c - 1; cc >= 0 && board[r][cc].active && board[r][cc].candy?.special !== 'color-bomb' && board[r][cc].candy?.color === color; cc--) h++;
  for (let cc = c + 1; cc < cols && board[r][cc].active && board[r][cc].candy?.special !== 'color-bomb' && board[r][cc].candy?.color === color; cc++) h++;
  if (h >= 3) return true;

  let v = 1;
  for (let rr = r - 1; rr >= 0 && board[rr][c].active && board[rr][c].candy?.special !== 'color-bomb' && board[rr][c].candy?.color === color; rr--) v++;
  for (let rr = r + 1; rr < rows && board[rr][c].active && board[rr][c].candy?.special !== 'color-bomb' && board[rr][c].candy?.color === color; rr++) v++;
  return v >= 3;
}

export function shuffleBoard(board: Board, numColors: number, rng: () => number): Board {
  const next = cloneBoard(board);
  const movable: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < next.length; r++) {
    for (let c = 0; c < next[0].length; c++) {
      const cell = next[r][c];
      if (cell.active && !cell.locked && cell.candy && cell.candy.special === 'none') {
        movable.push({ r, c });
      }
    }
  }

  let fallbackWithMoves: Board | null = null;
  for (let attempt = 0; attempt < 40; attempt++) {
    const colors = movable.map((p) => next[p.r][p.c].candy!.color);
    for (let i = colors.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [colors[i], colors[j]] = [colors[j], colors[i]];
    }
    movable.forEach((p, idx) => {
      next[p.r][p.c].candy!.color = colors[idx];
      next[p.r][p.c].candy!.isNew = true;
    });
    const hasMove = findValidMoves(next).length > 0;
    if (findMatchGroups(next).length === 0 && hasMove) {
      return next;
    }
    if (!fallbackWithMoves && hasMove) {
      fallbackWithMoves = cloneBoard(next);
    }
  }

  if (fallbackWithMoves) return fallbackWithMoves;

  // Final guaranteed re-roll that tries to preserve playability
  for (let tries = 0; tries < 20; tries++) {
    movable.forEach((p) => {
      next[p.r][p.c].candy!.color = Math.floor(rng() * numColors) as CandyColor;
    });
    if (findValidMoves(next).length > 0) return next;
  }
  return next;
}

export function createInitialBoard(level: LevelConfig, rng: () => number): Board {
  for (let attempt = 0; attempt < 20; attempt++) {
    const board: Board = [];
    for (let r = 0; r < level.rows; r++) {
      const row = [];
      for (let c = 0; c < level.cols; c++) {
        const active = level.mask[r][c];
        const ice = active ? level.iceMap[r][c] : 0;
        const locked = active ? level.lockMap[r][c] : false;
        let candy: CandyPiece | null = null;
        if (active) {
          let color = Math.floor(rng() * level.numColors) as CandyColor;
          let tries = 0;
          while (tries < 15) {
            const left1 = c >= 1 ? row[c - 1].candy?.color : -1;
            const left2 = c >= 2 ? row[c - 2].candy?.color : -2;
            const up1 = r >= 1 ? board[r - 1][c].candy?.color : -1;
            const up2 = r >= 2 ? board[r - 2][c].candy?.color : -2;
            if ((color === left1 && color === left2) || (color === up1 && color === up2)) {
              color = ((color + 1) % level.numColors) as CandyColor;
              tries++;
            } else {
              break;
            }
          }
          candy = createCandy(color, 'none', false);
        }
        row.push({ active, ice, locked, candy });
      }
      board.push(row);
    }

    if (findValidMoves(board).length >= 2) {
      return board;
    }
  }

  // Final deterministic guarantee
  const fallback: Board = [];
  for (let r = 0; r < level.rows; r++) {
    const row = [];
    for (let c = 0; c < level.cols; c++) {
      const active = level.mask[r][c];
      row.push({
        active,
        ice: active ? level.iceMap[r][c] : 0,
        locked: active ? level.lockMap[r][c] : false,
        candy: active ? createCandy(((r * 2 + c) % level.numColors) as CandyColor) : null,
      });
    }
    fallback.push(row);
  }
  return shuffleBoard(fallback, level.numColors, rng);
}

export function countRemainingIce(board: Board): number {
  let count = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell.active) count += cell.ice;
    }
  }
  return count;
}
