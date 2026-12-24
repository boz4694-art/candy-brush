import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  Lock,
  PlayCircle,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import {
  cloneBoard,
  countRemainingIce,
  createCandy,
  createInitialBoard,
  expandExplosionChain,
  findMatchGroups,
  findValidMoves,
  resolveSpecialSwapTargets,
  shuffleBoard,
  applyGravityAndRefill,
} from '../game/engine';
import { COPY, getWorldName } from '../game/i18n';
import { createRng, getLevelConfig, TOTAL_LEVELS } from '../game/levels';
import { BOOSTER_SPRITE_URLS, CANDY_PALETTES, getLevelBoardTheme, SeasonalThemeConfig } from '../game/theme';
import {
  Board,
  BoosterType,
  BurstParticle,
  CandyColor,
  FloatingText,
  GridCoord,
  Language,
  LevelConfig,
  PlayPhase,
  PlayerSave,
  SwapHint,
  SweepBeam,
  ThemeId,
} from '../game/types';
import { CandySprite } from './CandySprite';

interface GameBoardViewProps {
  levelId: number;
  save: PlayerSave;
  theme: ThemeId;
  seasonalTheme: SeasonalThemeConfig;
  isNight: boolean;
  lang: Language;
  onExit: () => void;
  onLevelComplete: (levelId: number, score: number, stars: number, candiesCleared: number) => void;
  onLevelFail: () => void;
  onConsumeBooster: (booster: BoosterType) => boolean;
  onSpendCoinsForMoves: (cost: number) => boolean;
  onRequestAdMoves: (grantMoves: () => void) => void;
  onNextLevel: (nextId: number) => void;
  onOpenShop: () => void;
  onToggleSound: () => void;
}

const wait = (ms: number) => new Promise((res) => setTimeout(res, ms));

let fxIdCounter = 1;

export const GameBoardView: React.FC<GameBoardViewProps> = ({
  levelId,
  save,
  theme,
  seasonalTheme,
  isNight,
  lang,
  onExit,
  onLevelComplete,
  onLevelFail,
  onConsumeBooster,
  onSpendCoinsForMoves,
  onRequestAdMoves,
  onNextLevel,
  onOpenShop,
  onToggleSound,
}) => {
  const t = COPY[lang];
  const level: LevelConfig = useMemo(() => getLevelConfig(levelId), [levelId]);
  const boardTheme = useMemo(() => getLevelBoardTheme(level.id, isNight), [level.id, isNight]);
  const rngRef = useRef<() => number>(createRng(levelId * 9187 + Date.now()));
  const aliveRef = useRef(true);
  const fxTimerIds = useRef<number[]>([]);

  const [board, setBoard] = useState<Board>(() => createInitialBoard(level, rngRef.current));
  const [movesLeft, setMovesLeft] = useState(level.moves);
  const [score, setScore] = useState(0);
  const [collected, setCollected] = useState<Record<number, number>>({});
  const [specialsUsed, setSpecialsUsed] = useState(0);
  const [iceLeft, setIceLeft] = useState(() => level.iceMap.flat().reduce<number>((a, b) => a + b, 0));
  const [phase, setPhase] = useState<PlayPhase>('IDLE');
  const [selected, setSelected] = useState<GridCoord | null>(null);
  const [hint, setHint] = useState<SwapHint | null>(null);
  const [activeBooster, setActiveBooster] = useState<'hammer' | 'rowBrush' | 'rainbow' | 'brushStrike' | null>(null);
  const [brushEnergy, setBrushEnergy] = useState(0); // 0..100 signature mechanic
  const [shuffleToast, setShuffleToast] = useState(false);
  const [earnedStars, setEarnedStars] = useState(0);
  const [totalClearedThisRun, setTotalClearedThisRun] = useState(0);

  // Lightweight compositor FX
  const [floats, setFloats] = useState<FloatingText[]>([]);
  const [particles, setParticles] = useState<BurstParticle[]>([]);
  const [beams, setBeams] = useState<SweepBeam[]>([]);
  const [comboBanner, setComboBanner] = useState<{ id: number; text: string } | null>(null);
  const [activeStreak, setActiveStreak] = useState(0);
  const [clearingKeys, setClearingKeys] = useState<Set<string>>(() => new Set());
  const [forgedKeys, setForgedKeys] = useState<Set<string>>(() => new Set());
  const [swapAnim, setSwapAnim] = useState<{ a: GridCoord; b: GridCoord; dx: number; dy: number } | null>(null);

  const dragStartRef = useRef<{ r: number; c: number; x: number; y: number } | null>(null);
  const boardRef = useRef(board);
  boardRef.current = board;
  const movesRef = useRef(movesLeft);
  movesRef.current = movesLeft;
  const scoreRef = useRef(score);
  scoreRef.current = score;
  const collectedRef = useRef(collected);
  collectedRef.current = collected;
  const specialsRef = useRef(specialsUsed);
  specialsRef.current = specialsUsed;
  const clearedRunRef = useRef(totalClearedThisRun);
  clearedRunRef.current = totalClearedThisRun;

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      fxTimerIds.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Reset cleanly whenever levelId changes or Retry is pressed
  const resetLevel = useCallback(() => {
    fxTimerIds.current.forEach((id) => window.clearTimeout(id));
    fxTimerIds.current = [];
    rngRef.current = createRng(level.id * 7919 + Math.floor(Math.random() * 100000));
    const fresh = createInitialBoard(level, rngRef.current);
    boardRef.current = fresh;
    movesRef.current = level.moves;
    scoreRef.current = 0;
    collectedRef.current = {};
    specialsRef.current = 0;
    clearedRunRef.current = 0;
    setBoard(fresh);
    setMovesLeft(level.moves);
    setScore(0);
    setCollected({});
    setSpecialsUsed(0);
    setIceLeft(countRemainingIce(fresh));
    setPhase('IDLE');
    setSelected(null);
    setHint(null);
    setActiveBooster(null);
    setBrushEnergy(0);
    setEarnedStars(0);
    setTotalClearedThisRun(0);
    setShuffleToast(false);
    setFloats([]);
    setParticles([]);
    setBeams([]);
    setComboBanner(null);
    setActiveStreak(0);
    setClearingKeys(new Set());
    setForgedKeys(new Set());
    setSwapAnim(null);
  }, [level]);

  useEffect(() => {
    resetLevel();
  }, [level.id, resetLevel]);

  // Idle hint after 4.5s of inactivity
  useEffect(() => {
    if (phase !== 'IDLE') {
      setHint(null);
      return;
    }
    const timer = window.setTimeout(() => {
      const moves = findValidMoves(boardRef.current);
      if (moves.length > 0) setHint(moves[0]);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [phase, board, selected]);

  const spawnFloat = useCallback((r: number, c: number, text: string, accent = false) => {
    const id = fxIdCounter++;
    setFloats((prev) => [...prev.slice(-8), { id, r, c, text, accent }]);
    const tid = window.setTimeout(() => {
      setFloats((prev) => prev.filter((f) => f.id !== id));
    }, 1080);
    fxTimerIds.current.push(tid);
  }, []);

  const spawnBurst = useCallback(
    (coords: GridCoord[], boardSnap: Board) => {
      if (save.batterySaver) return;
      const palette = CANDY_PALETTES[theme];
      const maxCoords = coords.slice(0, 7);
      const next: BurstParticle[] = [];
      for (const pt of maxCoords) {
        const piece = boardSnap[pt.r]?.[pt.c]?.candy;
        const color = piece ? palette[piece.color]?.particle || '#ffd147' : '#ffd147';
        for (let i = 0; i < 3; i++) {
          next.push({
            id: fxIdCounter++,
            r: pt.r,
            c: pt.c,
            color: i === 2 ? '#ffffff' : color,
            angle: (Math.PI * 2 * i) / 3 + Math.random() * 0.5,
            distance: 26 + Math.random() * 34,
          });
        }
      }
      if (next.length === 0) return;
      const ids = new Set(next.map((p) => p.id));
      setParticles((prev) => [...prev.slice(-22), ...next]);
      const tid = window.setTimeout(() => {
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 680);
      fxTimerIds.current.push(tid);
    },
    [save.batterySaver, theme]
  );

  const showComboCallout = useCallback(
    (comboNum: number, customLabel?: string) => {
      const words =
        lang === 'tr'
          ? ['NEFİS!', 'ŞAHANE!', 'HARİKA!', 'EFSANE!', 'CANDY BRUSH!']
          : ['SWEET!', 'TASTY!', 'DELICIOUS!', 'DIVINE!', 'CANDY BRUSH!'];
      const text = customLabel || words[Math.min(Math.max(0, comboNum - 2), words.length - 1)];
      const id = fxIdCounter++;
      setComboBanner({ id, text });
      const tid = window.setTimeout(() => {
        setComboBanner((prev) => (prev?.id === id ? null : prev));
      }, 1320);
      fxTimerIds.current.push(tid);
    },
    [lang]
  );

  const spawnBeams = useCallback(
    (effects: Array<{ kind: 'row' | 'col' | 'bomb' | 'rainbow'; r: number; c: number; color: CandyColor }>) => {
      const palette = CANDY_PALETTES[theme];
      const next: SweepBeam[] = effects.slice(0, 5).map((ef) => ({
        id: fxIdCounter++,
        kind: ef.kind,
        r: ef.r,
        c: ef.c,
        color: palette[ef.color]?.particle || palette[ef.color]?.highlight || '#f3d48c',
      }));
      if (next.length === 0) return;
      const ids = new Set(next.map((b) => b.id));
      setBeams((prev) => [...prev.slice(-6), ...next]);
      const tid = window.setTimeout(() => {
        setBeams((prev) => prev.filter((b) => !ids.has(b.id)));
      }, 720);
      fxTimerIds.current.push(tid);
    },
    [theme]
  );

  const computeStars = useCallback(
    (s: number) => {
      if (s >= level.starThresholds[2]) return 3;
      if (s >= level.starThresholds[1]) return 2;
      return 1;
    },
    [level.starThresholds]
  );

  const checkAllGoalsMet = useCallback(
    (curScore: number, curIce: number, curCollected: Record<number, number>, curSpecials: number) => {
      return level.goals.every((g) => {
        if (g.type === 'score') return curScore >= g.target;
        if (g.type === 'ice') return curIce <= 0;
        if (g.type === 'collect' && g.color !== undefined) return (curCollected[g.color] || 0) >= g.target;
        if (g.type === 'specials') return curSpecials >= g.target;
        return true;
      });
    },
    [level.goals]
  );

  /** Clear targeted cells, damage ice/locks, update score & goals, spawn specials, cascade */
  const resolveBoardCascades = useCallback(
    async (
      workingBoard: Board,
      forcedTargets: GridCoord[] | null,
      forcedEffects: Array<{ kind: 'row' | 'col' | 'bomb' | 'rainbow'; r: number; c: number; color: CandyColor }>,
      preferredAnchors: GridCoord[],
      label?: string
    ) => {
      let cur = cloneBoard(workingBoard);
      let combo = 0;

      while (aliveRef.current) {
        combo++;
        let targets: GridCoord[] = [];
        let spawnSpecs: Array<{ pos: GridCoord; color: CandyColor; special: 'striped-h' | 'striped-v' | 'wrapped' | 'color-bomb' }> = [];
        let effects = combo === 1 ? forcedEffects : [];

        if (combo === 1 && forcedTargets && forcedTargets.length > 0) {
          const expanded = expandExplosionChain(cur, forcedTargets);
          targets = expanded.cleared;
          effects = [...effects, ...expanded.effects];
          if (expanded.specialsTriggered > 0) {
            specialsRef.current += expanded.specialsTriggered;
            setSpecialsUsed(specialsRef.current);
          }
        } else {
          const groups = findMatchGroups(cur, combo === 1 ? preferredAnchors : []);
          if (groups.length === 0) break;

          const baseTargets: GridCoord[] = [];
          for (const g of groups) {
            baseTargets.push(...g.coords);
            if (g.spawnSpecial !== 'none') {
              spawnSpecs.push({ pos: g.anchor, color: g.color, special: g.spawnSpecial });
            }
          }
          const expanded = expandExplosionChain(cur, baseTargets);
          targets = expanded.cleared;
          effects = [...effects, ...expanded.effects];
          if (expanded.specialsTriggered > 0 || spawnSpecs.length > 0) {
            specialsRef.current += expanded.specialsTriggered + (spawnSpecs.length > 0 ? 1 : 0);
            setSpecialsUsed(specialsRef.current);
          }
        }

        if (targets.length === 0) break;

        // Sound & Silky Smooth Explosive VFX (Zero Screen Shake)
        setActiveStreak(combo);
        if (effects.length > 0) {
          soundEngine.brushSweep();
          spawnBeams(effects);
          showComboCallout(Math.max(2, combo), label);
        } else if (spawnSpecs.length > 0) {
          soundEngine.special();
          if (combo >= 2) {
            showComboCallout(combo);
          }
        } else {
          soundEngine.match(combo);
          if (combo >= 2) {
            showComboCallout(combo);
          }
        }
        spawnBurst(targets, cur);

        // Lush, cohesive pop-clear phase overlapping smoothly into gravity
        const popSet = new Set(targets.map((pt) => `${pt.r},${pt.c}`));
        setClearingKeys(popSet);
        await wait(save.batterySaver ? 140 : effects.length > 0 ? 420 : 315);
        if (!aliveRef.current) return;
        setClearingKeys(new Set());

        const spawnMap = new Map(spawnSpecs.map((s) => [`${s.pos.r},${s.pos.c}`, s]));
        let gainedPoints = 0;
        let brokeIce = false;
        let clearedCount = 0;
        const nextCollected = { ...collectedRef.current };

        for (const pt of targets) {
          const cell = cur[pt.r]?.[pt.c];
          if (!cell || !cell.active) continue;

          if (cell.locked) {
            cell.locked = false;
            gainedPoints += 80;
            continue;
          }

          if (cell.ice > 0) {
            cell.ice = (cell.ice - 1) as 0 | 1 | 2;
            brokeIce = true;
            gainedPoints += 120;
          }

          const spec = spawnMap.get(`${pt.r},${pt.c}`);
          if (cell.candy) {
            nextCollected[cell.candy.color] = (nextCollected[cell.candy.color] || 0) + 1;
            clearedCount++;
            gainedPoints += 50 * combo;
          }

          if (spec) {
            cell.candy = createCandy(spec.color, spec.special, false);
            gainedPoints += 200;
          } else {
            cell.candy = null;
          }
        }

        if (brokeIce) soundEngine.iceBreak();

        if (spawnSpecs.length > 0) {
          const newForged = new Set(spawnSpecs.map((s) => `${s.pos.r},${s.pos.c}`));
          setForgedKeys(newForged);
          spawnBeams(
            spawnSpecs.map((s) => ({
              kind: 'bomb' as const,
              r: s.pos.r,
              c: s.pos.c,
              color: s.color,
            }))
          );
          const clearForgeId = window.setTimeout(() => {
            setForgedKeys(new Set());
          }, 500);
          fxTimerIds.current.push(clearForgeId);
        }

        scoreRef.current += gainedPoints;
        collectedRef.current = nextCollected;
        clearedRunRef.current += clearedCount;
        const remainingIce = countRemainingIce(cur);

        setScore(scoreRef.current);
        setCollected(nextCollected);
        setTotalClearedThisRun(clearedRunRef.current);
        setIceLeft(remainingIce);
        setBrushEnergy((prev) => Math.min(100, prev + Math.min(28, clearedCount * 3 + combo * 4 + (effects.length > 0 ? 12 : 0))));

        const anchor = targets[Math.floor(targets.length / 2)];
        if (combo === 1 && label) {
          spawnFloat(anchor.r, anchor.c, label, true);
        } else if (combo >= 2) {
          spawnFloat(anchor.r, anchor.c, `x${combo} +${gainedPoints}`, true);
        } else if (gainedPoints >= 200) {
          spawnFloat(anchor.r, anchor.c, `+${gainedPoints}`, false);
        }

        // Apply gravity & refill immediately so candies glide softly through fading blast light
        cur = applyGravityAndRefill(cur, level.numColors, rngRef.current);
        setBoard(cur);
        await wait(save.batterySaver ? 160 : 365);
        if (!aliveRef.current) return;
      }

      // Check win / lose / deadlock
      const remIce = countRemainingIce(cur);
      if (checkAllGoalsMet(scoreRef.current, remIce, collectedRef.current, specialsRef.current)) {
        // Bonus points for remaining moves!
        const bonus = movesRef.current * 150;
        const finalScore = scoreRef.current + bonus;
        scoreRef.current = finalScore;
        setScore(finalScore);
        const stars = computeStars(finalScore);
        setEarnedStars(stars);
        soundEngine.victory();
        setPhase('VICTORY');
        onLevelComplete(level.id, finalScore, stars, clearedRunRef.current);
        return;
      }

      if (movesRef.current <= 0) {
        soundEngine.defeat();
        setPhase('DEFEAT');
        onLevelFail();
        return;
      }

      // Ensure valid moves exist (auto shuffle if stuck)
      if (findValidMoves(cur).length === 0) {
        setShuffleToast(true);
        await wait(450);
        cur = shuffleBoard(cur, level.numColors, rngRef.current);
        setBoard(cur);
        await wait(350);
        setShuffleToast(false);
      }

      setActiveStreak(0);
      setPhase('IDLE');
    },
    [
      checkAllGoalsMet,
      computeStars,
      level.id,
      level.numColors,
      onLevelComplete,
      onLevelFail,
      save.batterySaver,
      showComboCallout,
      spawnBeams,
      spawnBurst,
      spawnFloat,
    ]
  );

  const attemptSwap = useCallback(
    async (a: GridCoord, b: GridCoord) => {
      if (phase !== 'IDLE') return;
      const dist = Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
      if (dist !== 1) return;

      const cellA = boardRef.current[a.r]?.[a.c];
      const cellB = boardRef.current[b.r]?.[b.c];
      if (!cellA?.active || !cellB?.active || !cellA.candy || !cellB.candy) return;
      if (cellA.locked || cellB.locked) {
        soundEngine.invalid();
        return;
      }

      setSelected(null);
      setHint(null);
      setPhase('BUSY');
      soundEngine.swap();

      // Check Special + Special combo BEFORE normal match
      const originalBoard = cloneBoard(boardRef.current);
      const specialSwap = resolveSpecialSwapTargets(originalBoard, a, b);
      const next = cloneBoard(originalBoard);
      const tmp = next[a.r][a.c].candy;
      next[a.r][a.c].candy = next[b.r][b.c].candy;
      next[b.r][b.c].candy = tmp;

      // Smooth visible slide between a and b
      const dx = (b.c - a.c) * 100;
      const dy = (b.r - a.r) * 100;
      setSwapAnim({ a, b, dx, dy });
      await wait(save.batterySaver ? 95 : 155);
      if (!aliveRef.current) return;

      if (specialSwap) {
        if (specialSwap.convertColor) {
          for (let r = 0; r < next.length; r++) {
            for (let c = 0; c < next[0].length; c++) {
              const cd = next[r][c].candy;
              if (cd && cd.color === specialSwap.convertColor.color) {
                cd.special = specialSwap.convertColor.to;
              }
            }
          }
        }
        movesRef.current = Math.max(0, movesRef.current - 1);
        setMovesLeft(movesRef.current);
        setSwapAnim(null);
        setBoard(next);
        await wait(60);
        await resolveBoardCascades(next, specialSwap.targets, specialSwap.effects, [b, a], specialSwap.label);
        return;
      }

      // Check regular matches
      const matches = findMatchGroups(next, [b, a]);
      if (matches.length === 0) {
        // Smooth bounce back cleanly
        setSwapAnim(null);
        soundEngine.invalid();
        await wait(save.batterySaver ? 85 : 140);
        if (aliveRef.current) {
          setBoard(originalBoard);
          setPhase('IDLE');
        }
        return;
      }

      movesRef.current = Math.max(0, movesRef.current - 1);
      setMovesLeft(movesRef.current);
      setSwapAnim(null);
      setBoard(next);
      await wait(35);
      await resolveBoardCascades(next, null, [], [b, a]);
    },
    [phase, resolveBoardCascades, save.batterySaver]
  );

  const handleCellAction = useCallback(
    async (r: number, c: number) => {
      if (phase !== 'IDLE') return;
      const cell = boardRef.current[r]?.[c];
      if (!cell || !cell.active) return;

      // Active booster placement!
      if (activeBooster) {
        if (activeBooster === 'hammer') {
          if (!onConsumeBooster('hammer')) {
            onOpenShop();
            setActiveBooster(null);
            return;
          }
          setActiveBooster(null);
          setPhase('BUSY');
          await resolveBoardCascades(boardRef.current, [{ r, c }], [], [], 'CRUSH!');
          return;
        }
        if (activeBooster === 'rowBrush') {
          if (!onConsumeBooster('rowBrush')) {
            onOpenShop();
            setActiveBooster(null);
            return;
          }
          setActiveBooster(null);
          setPhase('BUSY');
          const rowTargets: GridCoord[] = [];
          for (let cc = 0; cc < level.cols; cc++) rowTargets.push({ r, c: cc });
          await resolveBoardCascades(
            boardRef.current,
            rowTargets,
            [{ kind: 'row', r, c, color: cell.candy?.color || 0 }],
            [],
            'SWEEP!'
          );
          return;
        }
        if (activeBooster === 'rainbow') {
          if (!onConsumeBooster('rainbow')) {
            onOpenShop();
            setActiveBooster(null);
            return;
          }
          setActiveBooster(null);
          soundEngine.special();
          const next = cloneBoard(boardRef.current);
          next[r][c].candy = createCandy(cell.candy?.color || 0, 'color-bomb', false);
          setBoard(next);
          spawnFloat(r, c, 'BRUSH!', true);
          return;
        }
        if (activeBooster === 'brushStrike' && brushEnergy >= 100) {
          setActiveBooster(null);
          setBrushEnergy(0);
          setPhase('BUSY');
          // Signature Candy Brush Strike: clears cross centered on target cell!
          const targets: GridCoord[] = [];
          for (let cc = 0; cc < level.cols; cc++) targets.push({ r, c: cc });
          for (let rr = 0; rr < level.rows; rr++) targets.push({ r: rr, c });
          await resolveBoardCascades(
            boardRef.current,
            targets,
            [
              { kind: 'row', r, c, color: cell.candy?.color || 1 },
              { kind: 'col', r, c, color: cell.candy?.color || 0 },
            ],
            [],
            'CANDY BRUSH!'
          );
          return;
        }
      }

      // Standard click-to-select / swap
      if (!selected) {
        if (!cell.locked) {
          soundEngine.click();
          setSelected({ r, c });
        }
        return;
      }
      if (selected.r === r && selected.c === c) {
        setSelected(null);
        return;
      }
      const dist = Math.abs(selected.r - r) + Math.abs(selected.c - c);
      if (dist === 1) {
        await attemptSwap(selected, { r, c });
      } else if (!cell.locked) {
        soundEngine.click();
        setSelected({ r, c });
      }
    },
    [
      activeBooster,
      attemptSwap,
      brushEnergy,
      level.cols,
      level.rows,
      onConsumeBooster,
      onOpenShop,
      phase,
      resolveBoardCascades,
      selected,
      spawnFloat,
    ]
  );

  const handlePointerDown = (r: number, c: number, e: React.PointerEvent) => {
    dragStartRef.current = { r, c, x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = async (r: number, c: number, e: React.PointerEvent) => {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    if (!start || phase !== 'IDLE') return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (Math.max(absX, absY) >= 24 && !activeBooster) {
      let tr = start.r;
      let tc = start.c;
      if (absX > absY) tc += dx > 0 ? 1 : -1;
      else tr += dy > 0 ? 1 : -1;
      if (tr >= 0 && tr < level.rows && tc >= 0 && tc < level.cols) {
        await attemptSwap({ r: start.r, c: start.c }, { r: tr, c: tc });
      }
      return;
    }

    await handleCellAction(r, c);
  };

  const handleShuffleBooster = () => {
    if (phase !== 'IDLE') return;
    if (!onConsumeBooster('shuffle')) {
      onOpenShop();
      return;
    }
    soundEngine.brushSweep();
    setBoard(shuffleBoard(boardRef.current, level.numColors, rngRef.current));
  };

  const handleGrantFiveMoves = () => {
    movesRef.current += 5;
    setMovesLeft(movesRef.current);
    setPhase('IDLE');
    soundEngine.special();
  };

  const starPct = Math.min(100, (score / level.starThresholds[2]) * 100);
  const star1Pos = (level.starThresholds[0] / level.starThresholds[2]) * 100;
  const star2Pos = (level.starThresholds[1] / level.starThresholds[2]) * 100;

  return (
    <div className="relative z-10 mx-auto flex h-full w-full max-w-2xl flex-col justify-between px-3 py-2.5 sm:px-5 sm:py-3.5">
      {/* TOP HUD (no expensive backdrop blur -> smooth 60fps, monthly color identity) */}
      <header
        className="flex flex-col gap-2 rounded-3xl px-3.5 py-2.5 shadow-lg ring-2 ring-white dark:ring-white/20"
        style={{ backgroundColor: seasonalTheme.hudBg, color: seasonalTheme.hudText }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={onExit}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/5 hover:bg-black/10 transition-colors"
              aria-label={t.back}
            >
              <ArrowLeft className="h-4 w-4" style={{ color: seasonalTheme.accentColor }} />
            </button>
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-extrabold leading-tight truncate">
                {t.levelLabel(level.id)}
              </p>
              <p className="text-[11px] opacity-75 truncate">
                {seasonalTheme.shortIcon} {getWorldName(level.world, lang)} · {t.difficulty[level.difficulty]}
              </p>
            </div>
          </div>

          {/* Moves Counter */}
          <div className="flex items-center gap-3 shrink-0 tabular-nums">
            <div className="text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wide opacity-65">{t.moves}</p>
              <p
                className={`font-display text-2xl font-extrabold leading-none ${movesLeft <= 5 ? 'text-rose-600' : ''}`}
                style={movesLeft <= 5 ? undefined : { color: seasonalTheme.accentColor }}
              >
                {movesLeft}
              </p>
            </div>

            <div className="h-7 w-px bg-current/15" />

            <div className="text-end">
              <p className="text-[10px] font-semibold uppercase tracking-wide opacity-65">{t.score}</p>
              <p className="font-display text-base sm:text-lg font-bold leading-none">
                {score.toLocaleString()}
              </p>
            </div>

            <button
              onClick={onToggleSound}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-black/5 hover:bg-black/10 transition-colors"
              aria-label={t.sound}
            >
              {save.soundEnabled ? (
                <Volume2 className="h-4 w-4" style={{ color: seasonalTheme.accentColor }} />
              ) : (
                <VolumeX className="h-4 w-4 opacity-60" />
              )}
            </button>
          </div>
        </div>

        {/* Goals Row + Star Progress Bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold tabular-nums">
            {level.goals.map((g, idx) => {
              let done = false;
              let labelText = '';
              let swatch: React.ReactNode = null;

              if (g.type === 'score') {
                done = score >= g.target;
                labelText = `${t.goalsScore}: ${Math.min(score, g.target)}/${g.target}`;
              } else if (g.type === 'ice') {
                done = iceLeft <= 0;
                labelText = `${t.goalsIce}: ${iceLeft}`;
                swatch = <span className="inline-block h-3.5 w-3.5 rounded-sm bg-sky-200/90 ring-1 ring-sky-400" />;
              } else if (g.type === 'specials') {
                const rem = Math.max(0, g.target - specialsUsed);
                done = rem === 0;
                labelText = `${t.goalsSpecials}: ${rem}`;
                swatch = <Sparkles className="h-3.5 w-3.5 text-amber-400" />;
              } else if (g.type === 'collect' && g.color !== undefined) {
                const cur = collected[g.color] || 0;
                const rem = Math.max(0, g.target - cur);
                done = rem === 0;
                labelText = `${rem}`;
                swatch = (
                  <span className="inline-flex h-5 w-5 items-center justify-center">
                    <CandySprite color={g.color} special="none" theme={theme} reducedMotion />
                  </span>
                );
              }

              return (
                <span
                  key={idx}
                  className={`inline-flex items-center gap-1 ${done ? 'opacity-45 line-through' : ''}`}
                >
                  {swatch}
                  <span>{labelText}</span>
                </span>
              );
            })}
          </div>

          {/* 3-Star Bar (locked LTR so fill & star markers stay aligned in Arabic RTL) */}
          <div dir="ltr" className="relative h-2 w-28 sm:w-36 shrink-0 rounded-full bg-current/12">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-300"
              style={{ width: `${starPct}%` }}
            />
            {[
              { pos: star1Pos, reached: score >= level.starThresholds[0] },
              { pos: star2Pos, reached: score >= level.starThresholds[1] },
              { pos: 100, reached: score >= level.starThresholds[2] },
            ].map((st, idx) => (
              <Star
                key={idx}
                style={{ left: `${st.pos}%` }}
                className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 ${
                  st.reached ? 'fill-amber-400 text-amber-500' : 'fill-stone-400/35 text-stone-400/60'
                }`}
              />
            ))}
          </div>
        </div>
      </header>

      {/* ACTIVE BOARD AREA */}
      <div className="relative my-auto flex flex-1 items-center justify-center py-2">
        <div
          className="touch-board transform-gpu relative grid aspect-square w-full max-w-[min(92vw,520px,calc(100dvh-250px))] rounded-3xl p-2 border-4 transition-colors duration-300"
          style={{
            contain: 'layout style paint',
            background: boardTheme.frameBg,
            borderColor: boardTheme.frameBorder,
            boxShadow: boardTheme.frameShadow,
            gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${level.rows}, minmax(0, 1fr))`,
          }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => {
              if (!cell.active) {
                return <div key={`${r}-${c}`} className="pointer-events-none" />;
              }
              const isSelected = selected?.r === r && selected?.c === c;
              const isClearing = clearingKeys.has(`${r},${c}`);
              const isForged = forgedKeys.has(`${r},${c}`);
              const isSwapA = swapAnim?.a.r === r && swapAnim?.a.c === c;
              const isSwapB = swapAnim?.b.r === r && swapAnim?.b.c === c;
              const isHint =
                !selected &&
                hint &&
                ((hint.from.r === r && hint.from.c === c) || (hint.to.r === r && hint.to.c === c));
              const isEven = (r + c) % 2 === 0;
              const dropDist = Math.abs(cell.candy?.dropOffset || 0);
              const dropDuration = Math.min(410, 260 + dropDist * 32);

              const swapTransform = isSwapA
                ? `translate3d(${swapAnim!.dx}%, ${swapAnim!.dy}%, 0)`
                : isSwapB
                ? `translate3d(${-swapAnim!.dx}%, ${-swapAnim!.dy}%, 0)`
                : undefined;

              return (
                <div
                  key={`${r}-${c}`}
                  onPointerDown={(e) => handlePointerDown(r, c, e)}
                  onPointerUp={(e) => handlePointerUp(r, c, e)}
                  style={
                    cell.ice === 0
                      ? {
                          backgroundColor: isSelected
                            ? 'rgba(255, 224, 240, 0.92)'
                            : isEven
                            ? boardTheme.tileEven
                            : boardTheme.tileOdd,
                          boxShadow: boardTheme.tileInnerShadow,
                        }
                      : undefined
                  }
                  className={`relative flex items-center justify-center rounded-xl m-[1px] sm:m-[1.5px] ${
                    activeBooster ? 'cursor-crosshair' : 'cursor-pointer'
                  } ${
                    cell.ice === 2
                      ? 'bg-sky-200/95 ring-2 ring-inset ring-sky-400'
                      : cell.ice === 1
                      ? 'bg-sky-100/90 ring-1 ring-inset ring-sky-300'
                      : ''
                  } ${isSelected ? 'ring-3 ring-[#ef2e72] z-10' : ''}`}
                >
                  {isClearing && !save.batterySaver && cell.candy && (
                    <span
                      aria-hidden="true"
                      className="anim-candy-pop-halo pointer-events-none absolute inset-[2%] z-20 rounded-full border-[3px]"
                      style={{
                        borderColor: CANDY_PALETTES[theme][cell.candy.color]?.particle || '#ffd147',
                      }}
                    />
                  )}
                  {cell.candy && (
                    <div
                      key={cell.candy.id}
                      style={{
                        '--drop-y': `${-((cell.candy.dropOffset || 0) * 100)}%`,
                        '--drop-dur': `${dropDuration}ms`,
                        transform: swapTransform,
                        transition: swapTransform
                          ? `transform ${save.batterySaver ? 90 : 150}ms cubic-bezier(0.22, 1, 0.36, 1)`
                          : undefined,
                        zIndex: isSwapA || isSwapB ? 20 : undefined,
                      } as React.CSSProperties}
                      className={`flex h-full w-full items-center justify-center ${
                        !save.batterySaver && cell.candy.dropOffset && !swapTransform ? 'anim-candy-drop' : ''
                      } ${isClearing ? 'anim-candy-pop' : ''} ${
                        isForged && !save.batterySaver ? 'anim-special-forge z-20' : ''
                      } ${
                        isSelected && !save.batterySaver && !isClearing ? 'anim-candy-selected' : ''
                      } ${isHint && !save.batterySaver && !isClearing ? 'anim-candy-hint' : ''}`}
                    >
                      <CandySprite
                        color={cell.candy.color}
                        special={cell.candy.special}
                        theme={theme}
                        reducedMotion={save.batterySaver}
                      />
                    </div>
                  )}

                  {cell.locked && (
                    <div className="pointer-events-none absolute inset-0.5 flex items-center justify-center rounded-lg border-2 border-dashed border-amber-300/90 bg-amber-900/18">
                      <Lock className="h-3.5 w-3.5 text-amber-200 drop-shadow" />
                    </div>
                  )}
                </div>
              );
            })
          )}

          {/* Zero-lag GPU-native Sweep Beams, Directional Comets & Soft Bridging Blasts */}
          {beams.map((b) =>
            b.kind === 'row' ? (
              <React.Fragment key={b.id}>
                <div
                  className="anim-beam-row pointer-events-none absolute inset-x-1 z-20 h-[10%] rounded-full"
                  style={{
                    top: `${((b.r + 0.5) / level.rows) * 100 - 5}%`,
                    background: `linear-gradient(90deg, transparent, ${b.color}, #ffffff, ${b.color}, transparent)`,
                  }}
                />
                <span
                  className="anim-comet-right pointer-events-none absolute z-20 h-3.5 w-16 rounded-full bg-white/90"
                  style={{
                    top: `${((b.r + 0.5) / level.rows) * 100}%`,
                    left: `${((b.c + 0.5) / level.cols) * 100}%`,
                  }}
                />
                <span
                  className="anim-comet-left pointer-events-none absolute z-20 h-3.5 w-16 rounded-full bg-white/90"
                  style={{
                    top: `${((b.r + 0.5) / level.rows) * 100}%`,
                    left: `${((b.c + 0.5) / level.cols) * 100}%`,
                  }}
                />
              </React.Fragment>
            ) : b.kind === 'col' ? (
              <React.Fragment key={b.id}>
                <div
                  className="anim-beam-col pointer-events-none absolute inset-y-1 z-20 w-[10%] rounded-full"
                  style={{
                    left: `${((b.c + 0.5) / level.cols) * 100 - 5}%`,
                    background: `linear-gradient(180deg, transparent, ${b.color}, #ffffff, ${b.color}, transparent)`,
                  }}
                />
                <span
                  className="anim-comet-down pointer-events-none absolute z-20 h-16 w-3.5 rounded-full bg-white/90"
                  style={{
                    top: `${((b.r + 0.5) / level.rows) * 100}%`,
                    left: `${((b.c + 0.5) / level.cols) * 100}%`,
                  }}
                />
                <span
                  className="anim-comet-up pointer-events-none absolute z-20 h-16 w-3.5 rounded-full bg-white/90"
                  style={{
                    top: `${((b.r + 0.5) / level.rows) * 100}%`,
                    left: `${((b.c + 0.5) / level.cols) * 100}%`,
                  }}
                />
              </React.Fragment>
            ) : b.kind === 'rainbow' ? (
              <React.Fragment key={b.id}>
                <div
                  className="anim-rainbow-blast pointer-events-none absolute z-20 h-24 w-24 rounded-full border-[6px] border-t-pink-400 border-r-amber-300 border-b-emerald-400 border-l-sky-400"
                  style={{
                    top: `${((b.r + 0.5) / level.rows) * 100}%`,
                    left: `${((b.c + 0.5) / level.cols) * 100}%`,
                  }}
                />
                <div
                  className="anim-soft-blast-veil pointer-events-none absolute z-20 h-20 w-20 rounded-full bg-white/75"
                  style={{
                    top: `${((b.r + 0.5) / level.rows) * 100}%`,
                    left: `${((b.c + 0.5) / level.cols) * 100}%`,
                  }}
                />
              </React.Fragment>
            ) : (
              <React.Fragment key={b.id}>
                <div
                  className="anim-shockwave pointer-events-none absolute z-20 h-20 w-20 rounded-full border-[4px]"
                  style={{
                    top: `${((b.r + 0.5) / level.rows) * 100}%`,
                    left: `${((b.c + 0.5) / level.cols) * 100}%`,
                    borderColor: b.color,
                  }}
                />
                <div
                  className="anim-soft-blast-veil pointer-events-none absolute z-20 h-16 w-16 rounded-full"
                  style={{
                    top: `${((b.r + 0.5) / level.rows) * 100}%`,
                    left: `${((b.c + 0.5) / level.cols) * 100}%`,
                    backgroundColor: b.color,
                  }}
                />
                <div
                  className="anim-burst-ring pointer-events-none absolute z-20 h-14 w-14 rounded-full border-[3px] border-white/90"
                  style={{
                    top: `${((b.r + 0.5) / level.rows) * 100}%`,
                    left: `${((b.c + 0.5) / level.cols) * 100}%`,
                  }}
                />
              </React.Fragment>
            )
          )}

          {/* Lean 60fps Confetti Sparks (zero box-shadow raster cost) */}
          {particles.map((pt, idx) => (
            <span
              key={pt.id}
              className={`anim-spark-confetti pointer-events-none absolute ${
                idx % 2 === 0 ? 'h-2.5 w-2.5 rounded-full' : 'h-2 w-2 rotate-45 rounded-[2px]'
              }`}
              style={{
                top: `${((pt.r + 0.5) / level.rows) * 100}%`,
                left: `${((pt.c + 0.5) / level.cols) * 100}%`,
                backgroundColor: pt.color,
                '--dx': `${Math.cos(pt.angle) * pt.distance}px`,
                '--dy': `${Math.sin(pt.angle) * pt.distance}px`,
              } as React.CSSProperties}
            />
          ))}

          {/* Floating Score/Combo Labels */}
          {floats.map((fl) => (
            <span
              key={fl.id}
              className={`anim-float-up pointer-events-none absolute z-20 whitespace-nowrap font-display text-sm sm:text-base font-extrabold drop-shadow-[0_2px_4px_rgba(65,15,40,0.65)] ${
                fl.accent ? 'text-amber-300' : 'text-white'
              }`}
              style={{
                top: `${((fl.r + 0.5) / level.rows) * 100}%`,
                left: `${((fl.c + 0.5) / level.cols) * 100}%`,
              }}
            >
              {fl.text}
            </span>
          ))}

          {/* Ultra-Readable Sculpted Combo Callout Banner */}
          {comboBanner && (
            <div
              key={comboBanner.id}
              className="anim-combo-banner pointer-events-none absolute left-1/2 top-1/2 z-30 flex flex-col items-center justify-center"
            >
              {/* Soft dark radial halo so lettering pops 100% clearly over explosions & snow */}
              <div
                aria-hidden="true"
                className="absolute -inset-x-10 -inset-y-5 rounded-full"
                style={{
                  background: 'radial-gradient(ellipse at center, rgba(64,10,36,0.68) 0%, rgba(64,10,36,0.22) 56%, transparent 76%)',
                }}
              />
              <svg
                viewBox="0 0 420 88"
                className="relative h-16 sm:h-20 w-[min(86vw,380px)] overflow-visible drop-shadow-[0_6px_10px_rgba(45,6,26,0.65)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="combo-fill" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#fffdf2" />
                    <stop offset="52%" stopColor="#ffe878" />
                    <stop offset="100%" stopColor="#ffb329" />
                  </linearGradient>
                </defs>
                <text
                  x="210"
                  y="60"
                  textAnchor="middle"
                  fontFamily="var(--font-display)"
                  fontWeight="800"
                  fontSize="54"
                  letterSpacing="1"
                  fill="url(#combo-fill)"
                  stroke="#7a0a36"
                  strokeWidth="12"
                  strokeLinejoin="round"
                  style={{ paintOrder: 'stroke fill' }}
                >
                  {comboBanner.text}
                </text>
              </svg>
              {activeStreak >= 2 && (
                <div className="relative -mt-2 rounded-full border-2 border-white bg-gradient-to-b from-[#ff5995] to-[#c40f4f] px-3.5 py-0.5 font-display text-sm sm:text-base font-extrabold text-white shadow-lg">
                  ×{activeStreak}
                </div>
              )}
            </div>
          )}

          {shuffleToast && (
            <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-[#1e334a]/45">
              <span className="rounded-full border-2 border-white bg-white px-5 py-2 text-xs sm:text-sm font-extrabold text-[#ef2e72] shadow-lg">
                {t.noMovesShuffle}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM 3D BEVELED BOOSTER & BRUSH METER DOCK */}
      <footer
        className="flex flex-col gap-2 rounded-3xl px-2.5 py-2.5 shadow-xl ring-2 ring-white dark:ring-white/20"
        style={{ backgroundColor: seasonalTheme.hudBg, color: seasonalTheme.hudText }}
      >
        {activeBooster && (
          <div className="flex items-center justify-between px-1 text-xs font-extrabold text-[#ef2e72]">
            <span>
              {activeBooster === 'brushStrike' ? t.brushReady : `${t.boosters[activeBooster].name}: ${t.boosters[activeBooster].desc}`}
            </span>
            <button onClick={() => setActiveBooster(null)} className="underline">
              {t.cancelBrush}
            </button>
          </div>
        )}

        <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
          {/* Signature Brush Energy Strike */}
          {(() => {
            const ready = brushEnergy >= 100;
            const active = activeBooster === 'brushStrike';
            return (
              <button
                onClick={() => {
                  if (ready) {
                    setActiveBooster(active ? null : 'brushStrike');
                  }
                }}
                disabled={!ready}
                className={`btn-booster-3d relative flex flex-col items-center justify-center rounded-2xl pb-1.5 pt-1 px-1 ${
                  ready
                    ? active
                      ? 'bg-gradient-to-b from-[#ff5995] to-[#d41158] text-white'
                      : 'anim-booster-ready bg-gradient-to-b from-[#fff3b0] via-[#ffd040] to-[#ff9814] text-[#5e2300]'
                    : 'bg-gradient-to-b from-[#f0f7ff] to-[#d9e9f9] text-[#335275] cursor-default'
                }`}
              >
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden rounded-b-[14px]"
                  style={{ height: `${brushEnergy}%` }}
                >
                  {!ready && (
                    <div
                      className="h-full w-full transition-all duration-500"
                      style={{
                        background:
                          'linear-gradient(0deg, rgba(255,64,129,0.52) 0%, rgba(255,193,7,0.48) 50%, rgba(0,229,180,0.48) 100%)',
                      }}
                    />
                  )}
                </div>
                <img
                  src={BOOSTER_SPRITE_URLS.brushStrike}
                  alt=""
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className={`relative h-11 w-11 sm:h-12 sm:w-12 object-contain ${
                    ready ? '' : 'opacity-90'
                  }`}
                />
                <span className="relative mt-0.5 text-[10px] sm:text-[11px] font-extrabold leading-none truncate max-w-full">
                  {ready ? (lang === 'tr' ? 'DOLU!' : 'FULL!') : `${brushEnergy}%`}
                </span>
              </button>
            );
          })()}

          {/* Helper booster items with fresh 3D icons & enticing count / + badges */}
          {(
            [
              {
                key: 'hammer' as const,
                count: save.boosters.hammer,
                label: lang === 'tr' ? 'Tokmak' : 'Mallet',
                img: BOOSTER_SPRITE_URLS.hammer,
                bg: 'from-[#d8f3ff] via-[#9be0ff] to-[#4cc0ff]',
                onClick: () => {
                  if (save.boosters.hammer > 0) setActiveBooster(activeBooster === 'hammer' ? null : 'hammer');
                  else onOpenShop();
                },
              },
              {
                key: 'rowBrush' as const,
                count: save.boosters.rowBrush,
                label: lang === 'tr' ? 'Rulo' : 'Roller',
                img: BOOSTER_SPRITE_URLS.rowBrush,
                bg: 'from-[#ffe3f2] via-[#ffb5dc] to-[#ff72be]',
                onClick: () => {
                  if (save.boosters.rowBrush > 0) setActiveBooster(activeBooster === 'rowBrush' ? null : 'rowBrush');
                  else onOpenShop();
                },
              },
              {
                key: 'shuffle' as const,
                count: save.boosters.shuffle,
                label: lang === 'tr' ? 'Girdap' : 'Vortex',
                img: BOOSTER_SPRITE_URLS.shuffle,
                bg: 'from-[#dcfdf4] via-[#96f0dc] to-[#3ad4be]',
                onClick: handleShuffleBooster,
              },
              {
                key: 'rainbow' as const,
                count: save.boosters.rainbow,
                label: lang === 'tr' ? 'İksir' : 'Potion',
                img: BOOSTER_SPRITE_URLS.rainbow,
                bg: 'from-[#f4e4ff] via-[#dfb8ff] to-[#ffdf75]',
                onClick: () => {
                  if (save.boosters.rainbow > 0) setActiveBooster(activeBooster === 'rainbow' ? null : 'rainbow');
                  else onOpenShop();
                },
              },
            ]
          ).map((item) => {
            const isActive = activeBooster === item.key;
            const hasStock = item.count > 0;
            return (
              <button
                key={item.key}
                onClick={item.onClick}
                className={`btn-booster-3d relative flex flex-col items-center justify-center rounded-2xl pb-1.5 pt-1 px-1 bg-gradient-to-b ${
                  isActive ? 'from-[#ff5e9a] to-[#c91053] text-white ring-2 ring-amber-300' : `${item.bg} text-[#332233]`
                }`}
              >
                <span
                  className={`absolute -right-1.5 -top-1.5 z-10 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white px-1 text-[10px] font-extrabold text-white shadow-md tabular-nums ${
                    hasStock
                      ? 'bg-gradient-to-b from-[#34d36e] to-[#138f40]'
                      : 'bg-gradient-to-b from-[#ff5c8a] to-[#cc1449]'
                  }`}
                >
                  {hasStock ? item.count : <Plus className="h-3 w-3 stroke-[3]" />}
                </span>
                <img
                  src={item.img}
                  alt=""
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="relative h-11 w-11 sm:h-12 sm:w-12 object-contain"
                />
                <span className="relative mt-0.5 text-[10px] sm:text-[11px] font-extrabold leading-none truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </footer>

      {/* VICTORY MODAL */}
      {phase === 'VICTORY' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl border-4 border-white dark:border-slate-700 bg-gradient-to-b from-white to-[#eef6fd] dark:from-slate-900 dark:to-slate-950 p-6 text-center text-[#2c435c] dark:text-slate-100 shadow-2xl">
            <div className="mb-3 flex items-center justify-center gap-2">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`h-10 w-10 ${
                    earnedStars >= s
                      ? 'fill-amber-400 text-amber-500 drop-shadow-sm'
                      : 'fill-slate-200 dark:fill-slate-700 text-slate-300 dark:text-slate-600'
                  }`}
                />
              ))}
            </div>
            <h3 className="font-display text-3xl font-extrabold text-[#ef2e72]">{t.victory}</h3>
            <p className="mt-1 text-xs opacity-75">{t.victorySub}</p>

            <div className="my-4 flex items-center justify-center gap-5 text-sm font-extrabold tabular-nums">
              <span>{t.score}: {score.toLocaleString()}</span>
              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                <Coins className="h-4 w-4" />
                +{earnedStars * 15}
              </span>
            </div>

            <div className="space-y-2.5">
              {level.id < TOTAL_LEVELS && (
                <button
                  onClick={() => onNextLevel(level.id + 1)}
                  className="btn-candy-play w-full rounded-full py-3.5 font-display text-lg font-extrabold text-white"
                >
                  {t.nextLevel} ({level.id + 1})
                </button>
              )}
              <button
                onClick={resetLevel}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-sky-100 dark:bg-slate-800 py-2.5 text-sm font-bold text-[#2c435c] dark:text-slate-100 hover:bg-sky-200 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.retry}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DEFEAT MODAL */}
      {phase === 'DEFEAT' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl border-4 border-white dark:border-slate-700 bg-gradient-to-b from-white to-[#eef6fd] dark:from-slate-900 dark:to-slate-950 p-6 text-center text-[#2c435c] dark:text-slate-100 shadow-2xl">
            <h3 className="font-display text-2xl font-extrabold text-[#ef2e72]">{t.defeat}</h3>
            <p className="mt-1.5 text-xs leading-relaxed opacity-75">{t.defeatSub}</p>

            <p className="my-3 text-sm font-extrabold tabular-nums">
              {t.score}: {score.toLocaleString()}
            </p>

            <div className="space-y-2.5">
              <button
                onClick={() => onRequestAdMoves(handleGrantFiveMoves)}
                className="btn-candy-play flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-extrabold text-white"
              >
                <PlayCircle className="h-4 w-4" />
                <span>{t.extraMovesAd}</span>
              </button>

              <button
                onClick={() => {
                  if (onSpendCoinsForMoves(60)) handleGrantFiveMoves();
                  else onOpenShop();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500/20 py-2.5 text-sm font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/30"
              >
                <Coins className="h-4 w-4" />
                <span>{t.extraMovesCoins}</span>
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={resetLevel}
                  className="rounded-xl bg-current/10 py-2.5 text-xs font-semibold hover:bg-current/18"
                >
                  {t.retry}
                </button>
                <button
                  onClick={onOpenShop}
                  className="flex items-center justify-center gap-1 rounded-xl bg-current/10 py-2.5 text-xs font-semibold hover:bg-current/18"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>{t.shop}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
