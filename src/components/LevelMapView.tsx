import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Lock, Search, Star } from 'lucide-react';
import { COPY, getWorldName } from '../game/i18n';
import { getLevelConfig, LEVELS_PER_WORLD, TOTAL_LEVELS, TOTAL_WORLDS } from '../game/levels';
import { Language, PlayerSave, ThemeId } from '../game/types';

interface LevelMapViewProps {
  save: PlayerSave;
  theme: ThemeId;
  lang: Language;
  onBack: () => void;
  onSelectLevel: (levelId: number) => void;
}

export const LevelMapView: React.FC<LevelMapViewProps> = ({
  save,
  theme,
  lang,
  onBack,
  onSelectLevel,
}) => {
  const t = COPY[lang];
  const isHoliday = theme === 'holiday';
  const initialWorld = Math.floor((save.currentLevel - 1) / LEVELS_PER_WORLD) + 1;
  const [world, setWorld] = useState(initialWorld);
  const [jumpInput, setJumpInput] = useState('');

  const startLevel = (world - 1) * LEVELS_PER_WORLD + 1;

  const levelCards = useMemo(() => {
    const items = [];
    for (let i = 0; i < LEVELS_PER_WORLD; i++) {
      const id = startLevel + i;
      const cfg = getLevelConfig(id);
      items.push({
        id,
        difficulty: cfg.difficulty,
        isMilestone: cfg.isMilestone,
      });
    }
    return items;
  }, [startLevel]);

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpInput, 10);
    if (!Number.isFinite(num)) return;
    const clamped = Math.max(1, Math.min(TOTAL_LEVELS, num));
    setWorld(Math.floor((clamped - 1) / LEVELS_PER_WORLD) + 1);
    setJumpInput('');
    if (clamped <= save.highestUnlocked) {
      onSelectLevel(clamped);
    }
  };

  return (
    <div className="relative z-10 mx-auto flex h-full w-full max-w-5xl flex-col px-4 py-4 sm:px-6">
      {/* Header */}
      <header
        className={`mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 backdrop-blur-md shadow-md ${
          isHoliday
            ? 'bg-white/86 dark:bg-slate-900/86 text-[#2c435c] dark:text-slate-100 ring-2 ring-white dark:ring-slate-700'
            : 'bg-[#fff7ec]/86 dark:bg-slate-900/86 text-[#3f241b] dark:text-slate-100 ring-1 ring-amber-900/12 dark:ring-slate-700'
        }`}
      >
        <button
          onClick={onBack}
          className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors ${
            isHoliday
              ? 'bg-sky-100/80 dark:bg-slate-800 text-[#2c435c] dark:text-slate-100 hover:bg-sky-200/80 dark:hover:bg-slate-700'
              : 'bg-amber-500/15 dark:bg-slate-800 text-[#4a2b20] dark:text-slate-100 hover:bg-amber-500/25 dark:hover:bg-slate-700'
          }`}
        >
          <ArrowLeft className="h-4 w-4 text-[#ef2e72]" />
          <span>{t.back}</span>
        </button>

        <div className="text-center">
          <h2 className="font-display text-lg sm:text-xl font-extrabold">
            {t.worldLabel(world)} · {getWorldName(world, lang)}
          </h2>
          <p className="text-xs tabular-nums opacity-75">
            {startLevel}–{startLevel + LEVELS_PER_WORLD - 1} / {TOTAL_LEVELS}
          </p>
        </div>

        <form onSubmit={handleJump} className="flex items-center gap-1.5">
          <div className="relative">
            <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="number"
              min={1}
              max={TOTAL_LEVELS}
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              placeholder={t.jumpPlaceholder}
              className="w-28 sm:w-32 rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-2 ps-8 pe-2 text-xs text-[#2c435c] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ef2e72] tabular-nums"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-b from-[#ff6ba2] to-[#ef2e72] px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:brightness-105"
          >
            {t.go}
          </button>
        </form>
      </header>

      {/* World Pager */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          onClick={() => setWorld((w) => Math.max(1, w - 1))}
          disabled={world <= 1}
          className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition-colors disabled:opacity-40 backdrop-blur-sm ${
            isHoliday
              ? 'bg-white/90 dark:bg-slate-900/90 text-[#2c435c] dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 shadow-xs'
              : 'bg-[#fff7ec]/90 dark:bg-slate-900/90 text-[#4a2b20] dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 shadow-xs'
          }`}
        >
          <ChevronLeft className="h-4 w-4 text-[#ef2e72]" />
          <span>{t.prevWorld}</span>
        </button>

        <select
          value={world}
          onChange={(e) => setWorld(Number(e.target.value))}
          className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#ef2e72] backdrop-blur-sm ${
            isHoliday
              ? 'bg-white/92 dark:bg-slate-900/92 text-[#2c435c] dark:text-slate-100 border border-sky-200 dark:border-slate-700'
              : 'bg-[#fff8ee]/92 dark:bg-slate-900/92 text-[#3f241b] dark:text-slate-100 border border-amber-800/20 dark:border-slate-700'
          }`}
          aria-label="World select"
        >
          {Array.from({ length: TOTAL_WORLDS }, (_, idx) => {
            const w = idx + 1;
            const s = idx * LEVELS_PER_WORLD + 1;
            return (
              <option key={w} value={w} className="bg-white dark:bg-slate-900 text-[#2c435c] dark:text-slate-100">
                {t.worldLabel(w)}: {getWorldName(w, lang)} ({s}–{s + 99})
              </option>
            );
          })}
        </select>

        <button
          onClick={() => setWorld((w) => Math.min(TOTAL_WORLDS, w + 1))}
          disabled={world >= TOTAL_WORLDS}
          className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition-colors disabled:opacity-40 backdrop-blur-sm ${
            isHoliday
              ? 'bg-white/90 dark:bg-slate-900/90 text-[#2c435c] dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 shadow-xs'
              : 'bg-[#fff7ec]/90 dark:bg-slate-900/90 text-[#4a2b20] dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 shadow-xs'
          }`}
        >
          <span>{t.nextWorld}</span>
          <ChevronRight className="h-4 w-4 text-[#ef2e72]" />
        </button>
      </div>

      {/* Scrollable 100-level Grid for Selected World */}
      <div
        className={`flex-1 overflow-y-auto rounded-3xl p-3 sm:p-4 backdrop-blur-md shadow-xl ${
          isHoliday
            ? 'bg-white/78 dark:bg-slate-900/80 ring-2 ring-white dark:ring-slate-700'
            : 'bg-[#fff7ec]/80 dark:bg-slate-900/80 ring-1 ring-amber-900/10 dark:ring-slate-700'
        }`}
      >
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10 sm:gap-2.5">
          {levelCards.map((lvl) => {
            const unlocked = lvl.id <= save.highestUnlocked;
            const stars = save.starsByLevel[lvl.id] || 0;
            const isCurrent = lvl.id === save.currentLevel;

            return (
              <button
                key={lvl.id}
                onClick={() => unlocked && onSelectLevel(lvl.id)}
                disabled={!unlocked}
                className={`relative flex min-h-[60px] flex-col items-center justify-center rounded-2xl p-1.5 transition-transform tabular-nums ${
                  unlocked
                    ? isCurrent
                      ? 'bg-gradient-to-b from-[#ff6ba2] to-[#ef2e72] text-white shadow-md scale-[1.04] ring-2 ring-white'
                      : lvl.difficulty === 'super'
                      ? 'bg-amber-200/90 dark:bg-amber-500/25 text-[#5c3010] dark:text-amber-200 hover:bg-amber-300/90 dark:hover:bg-amber-500/35 ring-1 ring-amber-300 dark:ring-amber-400/40'
                      : isHoliday
                      ? 'bg-white dark:bg-slate-800 text-[#2c435c] dark:text-slate-100 shadow-xs hover:bg-sky-50 dark:hover:bg-slate-700 ring-1 ring-sky-100 dark:ring-slate-700'
                      : 'bg-[#fffdf8] dark:bg-slate-800 text-[#3f241b] dark:text-slate-100 shadow-xs hover:bg-amber-50 dark:hover:bg-slate-700'
                    : isHoliday
                    ? 'bg-slate-200/65 dark:bg-slate-800/45 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                    : 'bg-amber-900/12 dark:bg-slate-800/45 text-amber-900/40 dark:text-slate-500 cursor-not-allowed'
                }`}
              >
                <span className="font-display text-sm sm:text-base font-extrabold leading-none">
                  {lvl.id}
                </span>
                {unlocked ? (
                  <div className="mt-1.5 flex items-center gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-2.5 w-2.5 ${
                          stars >= s
                            ? 'fill-amber-400 text-amber-500'
                            : isCurrent
                            ? 'text-white/45'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                ) : (
                  <Lock className="mt-1.5 h-3 w-3 opacity-60" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
