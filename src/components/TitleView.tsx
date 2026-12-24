import React, { useState } from 'react';
import { Coins, Gift, Globe, Heart, Info, Map, Moon, Play, Settings, ShoppingBag, Sun, SunMoon } from 'lucide-react';
import { COPY, SUPPORTED_LANGUAGES } from '../game/i18n';
import { getTodayKey, hasUnlimitedLives } from '../game/storage';
import { getNextMonthlySwitchLabel, SeasonalThemeConfig } from '../game/theme';
import { Language, PlayerSave, ThemeId } from '../game/types';
import { CandyBrushLogo, FairyLightsString } from './CandyBrushLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleViewProps {
  save: PlayerSave;
  theme: ThemeId;
  seasonalTheme: SeasonalThemeConfig;
  isNight: boolean;
  lang: Language;
  nextLifeCountdown: string | null;
  onPlay: () => void;
  onOpenMap: () => void;
  onOpenShop: () => void;
  onOpenSettings: () => void;
  onOpenAbout: () => void;
  onClaimDaily: () => void;
  onToggleThemeQuick: () => void;
  onChangeLanguage: (lang: Language) => void;
}

/**
 * Clean, iconic Match-3 home screen — zero clutter, sculpted Candy Brush logo,
 * glowing fairy lights, snowy white backdrop, juicy glossy PLAY button, and instant language picker.
 */
export const TitleView: React.FC<TitleViewProps> = ({
  save,
  theme,
  seasonalTheme,
  isNight,
  lang,
  onPlay,
  onOpenMap,
  onOpenShop,
  onOpenSettings,
  onOpenAbout,
  onClaimDaily,
  onToggleThemeQuick,
  onChangeLanguage,
}) => {
  const t = COPY[lang];
  const colorModeLabel =
    save.colorMode === 'dark'
      ? t.colorModeDark
      : save.colorMode === 'light'
      ? t.colorModeLight
      : t.colorModeAuto;
  const dailyAvailable = save.dailyClaimedDate !== getTodayKey();
  const unlimited = hasUnlimitedLives(save);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const currentLangMeta = SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];
  const seasonLabel = lang === 'tr' ? seasonalTheme.nameTr : seasonalTheme.nameEn;

  return (
    <div className="relative flex min-h-full w-full flex-col justify-between overflow-hidden px-4 pt-4 pb-6 sm:px-6">
      {/* Festive Twinkling String Lights (Dec, Jul, Oct) */}
      {seasonalTheme.showFairyLights && <FairyLightsString reducedMotion={save.batterySaver} />}

      {/* Minimal Floating Top Controls */}
      <header className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between gap-2 pt-3 sm:pt-4">
        {/* Left: Compact Glossy Lives & Coins Counters */}
        <div className="flex items-center gap-2 tabular-nums">
          <div className="btn-candy-frost inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs sm:text-sm font-extrabold text-[#36506e] dark:text-slate-100">
            <Heart className="h-4 w-4 text-[#eb3167] fill-[#eb3167]" />
            <span>{unlimited ? t.unlimited : save.lives}</span>
          </div>
          <button
            type="button"
            onClick={onOpenShop}
            className="btn-candy-frost inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs sm:text-sm font-extrabold text-[#36506e] dark:text-slate-100 hover:brightness-105"
            aria-label={`${t.coins}: ${save.coins.toLocaleString()} — ${t.shop}`}
            title={t.coinShopTitle}
          >
            <Coins className="h-4 w-4 text-amber-500 fill-amber-300" />
            <span>{save.coins.toLocaleString()}</span>
          </button>
        </div>

        {/* Right: Color Mode (Auto/Dark/Light), Language Picker, Install, Settings */}
        <div className="relative flex items-center gap-1.5 sm:gap-2">
          <PWAInstallButton lang={lang} />

          <button
            onClick={onToggleThemeQuick}
            className="btn-candy-frost inline-flex h-10 w-10 items-center justify-center rounded-full text-[#355475] dark:text-slate-100"
            aria-label={`${t.colorModeLabel}: ${colorModeLabel}`}
            title={`${t.colorModeLabel}: ${colorModeLabel}`}
          >
            {save.colorMode === 'auto' ? (
              <SunMoon className={`h-4 w-4 ${isNight ? 'text-indigo-300' : 'text-amber-500'}`} />
            ) : save.colorMode === 'dark' ? (
              <Moon className="h-4 w-4 text-sky-300" />
            ) : (
              <Sun className="h-4 w-4 text-amber-500" />
            )}
          </button>

          {/* Direct Language Selector */}
          <div className="relative">
            <button
              onClick={() => setLangMenuOpen((v) => !v)}
              className="btn-candy-frost inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-extrabold text-[#355475] dark:text-slate-100"
              aria-label={t.languageLabel}
            >
              <Globe className="h-4 w-4 text-[#ef2e72]" />
              <span className="hidden sm:inline">{currentLangMeta.code.toUpperCase()}</span>
            </button>

            {langMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setLangMenuOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute end-0 top-12 z-40 grid w-56 grid-cols-2 gap-1 rounded-2xl border-2 border-white dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 p-2 shadow-2xl backdrop-blur-md">
                  {SUPPORTED_LANGUAGES.map((item) => {
                    const active = item.code === lang;
                    return (
                      <button
                        key={item.code}
                        onClick={() => {
                          onChangeLanguage(item.code);
                          setLangMenuOpen(false);
                        }}
                        className={`rounded-xl px-2.5 py-2 text-start text-xs font-bold transition-colors ${
                          active
                            ? 'bg-gradient-to-r from-[#ff6ba2] to-[#ef2e72] text-white'
                            : 'text-[#314a66] dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {item.nativeName}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          <button
            onClick={onOpenSettings}
            className="btn-candy-frost inline-flex h-10 w-10 items-center justify-center rounded-full text-[#355475] dark:text-slate-100"
            aria-label={t.settings}
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Iconic Centerpiece: Giant Animated 3D Paintbrush Candy Brush Logo + PLAY Button + 3 Icon Actions */}
      <main className="relative z-10 mx-auto my-auto flex w-full max-w-3xl flex-col items-center justify-center text-center">
        <CandyBrushLogo
          theme={theme}
          seasonalTheme={seasonalTheme}
          reducedMotion={save.batterySaver}
        />

        {/* Big Glossy Jelly PLAY Button */}
        <button
          onClick={onPlay}
          className="btn-candy-play mt-2 sm:mt-3 flex w-64 sm:w-72 items-center justify-center gap-3 rounded-full py-4 sm:py-4.5 font-display text-2xl sm:text-[1.75rem] font-extrabold tracking-wide text-white"
        >
          <Play className="h-7 w-7 fill-white text-white drop-shadow-sm" />
          <span className="drop-shadow-[0_2px_2px_rgba(120,10,50,0.45)]">
            {t.continueLevel(save.currentLevel)}
          </span>
        </button>

        {/* Clean Compact Icon Dock (Zero Clutter) */}
        <div className="mt-8 flex items-center justify-center gap-4 sm:gap-5">
          <button
            onClick={onOpenMap}
            className="btn-candy-frost flex h-16 w-20 flex-col items-center justify-center gap-1 rounded-2xl text-[#314a66] dark:text-slate-100"
          >
            <Map className="h-6 w-6 text-sky-500 dark:text-sky-400" />
            <span className="text-[11px] font-extrabold leading-none">{t.levelsMap}</span>
          </button>

          <button
            onClick={onOpenShop}
            className="btn-candy-frost flex h-16 w-20 flex-col items-center justify-center gap-1 rounded-2xl text-[#314a66] dark:text-slate-100"
          >
            <ShoppingBag className="h-6 w-6 text-[#ef2e72] dark:text-pink-400" />
            <span className="text-[11px] font-extrabold leading-none">{t.shop}</span>
          </button>

          <button
            onClick={onClaimDaily}
            disabled={!dailyAvailable}
            className={`btn-candy-frost relative flex h-16 w-20 flex-col items-center justify-center gap-1 rounded-2xl ${
              dailyAvailable
                ? 'text-[#314a66] dark:text-slate-100'
                : 'opacity-65 cursor-default text-[#5f768e] dark:text-slate-400'
            }`}
          >
            <Gift className={`h-6 w-6 ${dailyAvailable ? 'text-amber-500 dark:text-amber-400' : 'text-slate-400'}`} />
            <span className="text-[11px] font-extrabold leading-none">
              {dailyAvailable ? t.dailyReward : t.dailyClaimed}
            </span>
          </button>
        </div>
      </main>

      {/* Subtle active monthly season line + About button */}
      <div className="relative z-10 mx-auto flex items-center justify-center gap-2">
        <button
          onClick={onOpenSettings}
          className="rounded-full px-3.5 py-1 text-[11px] font-bold tracking-tight transition-opacity hover:opacity-100"
          style={{
            backgroundColor: seasonalTheme.hudBg,
            color: seasonalTheme.hudText,
            opacity: 0.9,
          }}
        >
          <span>{seasonalTheme.shortIcon} {seasonLabel}</span>
          {save.themePreference === 'auto' && (
            <span className="opacity-70"> · {getNextMonthlySwitchLabel(lang)}</span>
          )}
        </button>

        <button
          onClick={onOpenAbout}
          className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold tracking-tight transition-opacity hover:opacity-100"
          style={{
            backgroundColor: seasonalTheme.hudBg,
            color: seasonalTheme.hudText,
            opacity: 0.9,
          }}
          aria-label={t.about}
        >
          <Info className="h-3.5 w-3.5 text-[#ef2e72]" />
          <span>{t.about}</span>
        </button>
      </div>
    </div>
  );
};
