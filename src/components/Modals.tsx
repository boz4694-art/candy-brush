import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Coins,
  Globe,
  Heart,
  Info,
  Moon,
  PlayCircle,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Sun,
  SunMoon,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { COPY, SUPPORTED_LANGUAGES } from '../game/i18n';
import { hasUnlimitedLives } from '../game/storage';
import { ASSET_PATHS, BOOSTER_SPRITE_URLS, COLOR_BOMB_SPRITE_URL, getActiveSeasonalMonth, SEASONAL_THEMES } from '../game/theme';
import { ColorMode, Language, MonthNumber, PlayerSave, ShopProduct, ThemeId, ThemePreference } from '../game/types';
import { CoinBoosterOffer, COIN_BOOSTER_OFFERS, PLAY_STORE_PRODUCTS } from '../services/monetization';

interface ShopModalProps {
  save: PlayerSave;
  theme: ThemeId;
  lang: Language;
  busySku: string | null;
  onClose: () => void;
  onPurchase: (product: ShopProduct) => void;
  onBuyCoinOffer: (offer: CoinBoosterOffer) => void;
  onWatchAdCoins: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  save,
  theme,
  lang,
  busySku,
  onClose,
  onPurchase,
  onBuyCoinOffer,
  onWatchAdCoins,
}) => {
  const t = COPY[lang];
  const isHoliday = theme === 'holiday';
  const individualCoinOffers = COIN_BOOSTER_OFFERS.filter((o) => !o.isBundle);
  const bundleCoinOffer = COIN_BOOSTER_OFFERS.find((o) => o.isBundle);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/55 p-4 backdrop-blur-xs">
      <div
        className={`flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border-4 border-white dark:border-slate-700 shadow-2xl ${
          isHoliday
            ? 'bg-gradient-to-b from-white to-[#eef6fd] dark:from-slate-900 dark:to-slate-950 text-[#2c435c] dark:text-slate-100'
            : 'bg-[#fff8ee] dark:bg-slate-900 text-[#3f241b] dark:text-slate-100'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-700/80 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#ef2e72]" />
            <div>
              <h3 className="font-display text-lg font-extrabold leading-tight">{t.shopTitle}</h3>
              <p className="text-xs opacity-70">{t.shopSub}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 hover:bg-sky-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Player Balance + Rewarded Ad Coins */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white dark:bg-slate-800/90 p-3.5 shadow-xs ring-1 ring-sky-100 dark:ring-slate-700">
            <div className="flex items-center gap-4 text-sm font-extrabold tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Coins className="h-4 w-4 text-amber-500 fill-amber-300" />
                {save.coins.toLocaleString()}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Heart className="h-4 w-4 text-[#ef2e72] fill-[#ef2e72]" />
                {hasUnlimitedLives(save) ? t.unlimited : `${save.lives}/${save.maxLives}`}
              </span>
            </div>
            <button
              onClick={onWatchAdCoins}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 dark:bg-amber-500/20 px-3.5 py-2 text-xs font-extrabold text-amber-900 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-500/30 transition-colors"
            >
              <PlayCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span>{t.rewardCoinsAd}</span>
            </button>
          </div>

          {/* Section 1: Spend Earned In-Game Coins on Boosters */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 px-0.5">
              <Coins className="h-4 w-4 text-amber-500 fill-amber-300" />
              <h4 className="font-display text-sm font-extrabold tracking-tight">
                {t.coinShopTitle}
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {individualCoinOffers.map((offer) => {
                const boosterKey = offer.primaryBooster;
                const info = t.boosters[boosterKey];
                const owned = save.boosters[boosterKey] || 0;
                const canAfford = save.coins >= offer.cost;
                return (
                  <div
                    key={offer.id}
                    className="relative flex flex-col items-center gap-2 rounded-2xl bg-white dark:bg-slate-800/90 p-3 shadow-xs ring-1 ring-amber-200/80 dark:ring-slate-700"
                  >
                    <span className="absolute end-2 top-2 rounded-full bg-sky-100 dark:bg-slate-700 px-2 py-0.5 text-[10px] font-extrabold text-[#2c435c] dark:text-slate-200 tabular-nums">
                      ×{owned}
                    </span>

                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-b from-amber-50 to-sky-50 dark:from-slate-700 dark:to-slate-800 ring-1 ring-amber-100 dark:ring-slate-600 shadow-inner">
                      <img
                        src={BOOSTER_SPRITE_URLS[boosterKey]}
                        alt=""
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-12 w-12 object-contain drop-shadow-[0_2px_4px_rgba(32,16,42,0.3)]"
                      />
                    </div>

                    <div className="text-center">
                      <p className="font-display text-sm font-extrabold leading-tight">{info.name}</p>
                      <p className="mt-0.5 text-[11px] opacity-65 leading-tight">{info.desc}</p>
                    </div>

                    <button
                      disabled={!canAfford}
                      onClick={() => onBuyCoinOffer(offer)}
                      title={!canAfford ? t.notEnoughCoins : undefined}
                      className={`inline-flex w-full items-center justify-center gap-1 rounded-full py-2 text-xs font-extrabold transition-all tabular-nums ${
                        canAfford
                          ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-amber-950 shadow-sm hover:brightness-105 active:translate-y-0.5'
                          : 'bg-slate-200/80 dark:bg-slate-700/70 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Coins className="h-3.5 w-3.5" />
                      <span>{offer.cost}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            {bundleCoinOffer && (() => {
              const canAfford = save.coins >= bundleCoinOffer.cost;
              return (
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-amber-50 via-white to-pink-50 dark:from-amber-950/45 dark:via-slate-800 dark:to-pink-950/40 p-3.5 ring-2 ring-amber-300 dark:ring-amber-500/50 shadow-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="grid h-12 w-12 shrink-0 grid-cols-2 gap-0.5 rounded-2xl bg-white/90 dark:bg-slate-700/80 p-1 ring-1 ring-amber-200 dark:ring-slate-600 shadow-inner">
                      <img src={BOOSTER_SPRITE_URLS.hammer} alt="" draggable={false} referrerPolicy="no-referrer" className="h-full w-full object-contain" />
                      <img src={BOOSTER_SPRITE_URLS.rowBrush} alt="" draggable={false} referrerPolicy="no-referrer" className="h-full w-full object-contain" />
                      <img src={BOOSTER_SPRITE_URLS.shuffle} alt="" draggable={false} referrerPolicy="no-referrer" className="h-full w-full object-contain" />
                      <img src={BOOSTER_SPRITE_URLS.rainbow} alt="" draggable={false} referrerPolicy="no-referrer" className="h-full w-full object-contain" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display text-sm font-extrabold truncate">
                          {t.boosterBundleName}
                        </span>
                        {bundleCoinOffer.savePct && (
                          <span className="shrink-0 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                            {t.savePct(bundleCoinOffer.savePct)}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] opacity-75 leading-snug">
                        {t.boosterBundleDesc}
                      </p>
                    </div>
                  </div>

                  <button
                    disabled={!canAfford}
                    onClick={() => onBuyCoinOffer(bundleCoinOffer)}
                    title={!canAfford ? t.notEnoughCoins : undefined}
                    className={`shrink-0 inline-flex items-center gap-1 rounded-full px-4 py-2.5 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap tabular-nums ${
                      canAfford
                        ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-amber-950 shadow-sm hover:brightness-105 active:translate-y-0.5'
                        : 'bg-slate-200/80 dark:bg-slate-700/70 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Coins className="h-4 w-4" />
                    <span>{bundleCoinOffer.cost}</span>
                  </button>
                </div>
              );
            })()}
          </section>

          {/* Section 2: Store Bundles (Coins / No Ads / Unlimited Lives) */}
          <section className="space-y-2.5 pt-1">
            <div className="flex items-center gap-2 px-0.5">
              <Sparkles className="h-4 w-4 text-[#ef2e72]" />
              <h4 className="font-display text-sm font-extrabold tracking-tight">
                {t.storePacksTitle}
              </h4>
            </div>

            {PLAY_STORE_PRODUCTS.map((product) => {
              const meta = t.products[product.id];
              const alreadyOwned = !!product.noAds && save.noAds;
              const priceLabel = lang === 'tr' ? product.priceTRY : product.priceUSD;
              const isBusy = busySku === product.sku;

              const thumbSrc = product.boosters?.rainbow
                ? BOOSTER_SPRITE_URLS.rainbow
                : product.boosters?.hammer
                ? BOOSTER_SPRITE_URLS.hammer
                : product.boosters?.rowBrush
                ? BOOSTER_SPRITE_URLS.rowBrush
                : product.boosters?.shuffle
                ? BOOSTER_SPRITE_URLS.shuffle
                : product.noAds
                ? COLOR_BOMB_SPRITE_URL
                : BOOSTER_SPRITE_URLS.rainbow;

              return (
                <div
                  key={product.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl p-3.5 transition-colors ${
                    product.highlight
                      ? 'bg-gradient-to-r from-pink-50 via-white to-amber-50 dark:from-pink-950/50 dark:via-slate-800 dark:to-amber-950/40 ring-2 ring-pink-300 dark:ring-pink-500/50 shadow-sm'
                      : 'bg-white dark:bg-slate-800/90 shadow-xs ring-1 ring-sky-100 dark:ring-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-sky-50 to-pink-50 dark:from-slate-700 dark:to-slate-800 ring-1 ring-sky-100/80 dark:ring-slate-600 shadow-inner">
                      <img
                        src={thumbSrc}
                        alt=""
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 object-contain drop-shadow-[0_2px_4px_rgba(32,16,42,0.3)]"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm sm:text-base font-extrabold truncate">
                          {meta.name}
                        </span>
                        {product.highlight && <Sparkles className="h-4 w-4 shrink-0 text-amber-500" />}
                      </div>
                      <p className="mt-0.5 text-xs opacity-75 leading-snug">{meta.desc}</p>
                    </div>
                  </div>

                  <button
                    disabled={alreadyOwned || isBusy}
                    onClick={() => onPurchase(product)}
                    className={`shrink-0 rounded-full px-4 py-2.5 text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap tabular-nums ${
                      alreadyOwned
                        ? 'bg-emerald-100 text-emerald-700 cursor-default'
                        : 'bg-gradient-to-b from-[#ff6ba2] to-[#ef2e72] text-white shadow-sm hover:brightness-105 disabled:opacity-60'
                    }`}
                  >
                    {alreadyOwned ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="h-4 w-4" />
                        {t.owned}
                      </span>
                    ) : isBusy ? (
                      '...'
                    ) : (
                      priceLabel
                    )}
                  </button>
                </div>
              );
            })}
          </section>

          <div className="flex items-start gap-2 pt-2 text-[11px] leading-relaxed opacity-65">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t.shopPreviewNote}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SettingsModalProps {
  save: PlayerSave;
  theme: ThemeId;
  lang: Language;
  onClose: () => void;
  onUpdate: (patch: Partial<PlayerSave>) => void;
  onResetAll: () => void;
  onOpenAbout: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  save,
  theme,
  lang,
  onClose,
  onUpdate,
  onResetAll,
  onOpenAbout,
}) => {
  const t = COPY[lang];
  const isHoliday = theme === 'holiday';
  const [confirmReset, setConfirmReset] = useState(false);
  const resetTimerRef = useRef<number | null>(null);
  const activeMonth = getActiveSeasonalMonth();
  const activeSeason = SEASONAL_THEMES[activeMonth];
  const activeSeasonName = lang === 'tr' ? activeSeason.nameTr : activeSeason.nameEn;

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  const colorModes: Array<{ value: ColorMode; label: string; icon: React.ReactNode }> = [
    { value: 'auto', label: t.colorModeAuto, icon: <SunMoon className="h-3.5 w-3.5 shrink-0" /> },
    { value: 'light', label: t.colorModeLight, icon: <Sun className="h-3.5 w-3.5 shrink-0" /> },
    { value: 'dark', label: t.colorModeDark, icon: <Moon className="h-3.5 w-3.5 shrink-0" /> },
  ];

  const themeOptions: Array<{ value: ThemePreference; label: string; icon: React.ReactNode }> = [
    { value: 'auto', label: `${t.autoTheme} · ${activeSeasonName}`, icon: <Sparkles className="h-3.5 w-3.5 text-amber-500 shrink-0" /> },
    { value: 'holiday', label: t.holidayTheme, icon: <Snowflake className="h-3.5 w-3.5 text-sky-500 shrink-0" /> },
    { value: 'original', label: t.originalTheme, icon: <Sun className="h-3.5 w-3.5 text-orange-500 shrink-0" /> },
  ];

  const months: MonthNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/55 p-4 backdrop-blur-xs">
      <div
        className={`flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl border-4 border-white dark:border-slate-700 shadow-2xl ${
          isHoliday
            ? 'bg-gradient-to-b from-white to-[#eef6fd] dark:from-slate-900 dark:to-slate-950 text-[#2c435c] dark:text-slate-100'
            : 'bg-[#fff8ee] dark:bg-slate-900 text-[#3f241b] dark:text-slate-100'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-700/80 px-6 py-4">
          <h3 className="font-display text-lg font-extrabold">{t.settings}</h3>
          <button onClick={onClose} className="rounded-xl p-2 hover:bg-sky-100 dark:hover:bg-slate-800" aria-label={t.close}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Appearance / Dark Mode (Auto switches to each month's evening scene at dusk) */}
          <div>
            <p className="text-xs font-extrabold opacity-75">{t.colorModeLabel}</p>
            <p className="mt-0.5 text-[11px] opacity-60">{t.nightAutoHint}</p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {colorModes.map((m) => {
                const active = save.colorMode === m.value;
                return (
                  <button
                    key={m.value}
                    onClick={() => onUpdate({ colorMode: m.value })}
                    className={`flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[11px] font-bold transition-colors ${
                      active
                        ? 'bg-gradient-to-b from-indigo-500 to-indigo-700 text-white shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-[#2c435c] dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-700 ring-1 ring-sky-100 dark:ring-slate-700'
                    }`}
                  >
                    {m.icon}
                    <span className="truncate max-w-full">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 12 Global Languages */}
          <div>
            <p className="text-xs font-extrabold opacity-75 inline-flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-[#ef2e72]" />
              {t.languageLabel}
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {SUPPORTED_LANGUAGES.map((item) => {
                const active = save.language === item.code;
                return (
                  <button
                    key={item.code}
                    onClick={() => onUpdate({ language: item.code })}
                    className={`rounded-xl px-2 py-2 text-xs font-bold transition-colors truncate ${
                      active
                        ? 'bg-gradient-to-b from-[#ff6ba2] to-[#ef2e72] text-white shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-[#2c435c] dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-700 ring-1 ring-sky-100 dark:ring-slate-700'
                    }`}
                  >
                    {item.nativeName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme (auto-switches on the 7th of every month) */}
          <div>
            <p className="text-xs font-extrabold opacity-75">{t.themeLabel}</p>
            <p className="mt-0.5 text-[11px] opacity-60">
              {lang === 'tr'
                ? 'Otomatik modda her ayın 7’sinde mevsim teması kendiliğinden değişir.'
                : 'Auto mode switches automatically on the 7th of every month.'}
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2">
              {themeOptions.map((opt) => {
                const active = save.themePreference === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => onUpdate({ themePreference: opt.value })}
                    className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                      active
                        ? 'bg-sky-600 text-white shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-[#2c435c] dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-700 ring-1 ring-sky-100 dark:ring-slate-700'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      {opt.icon}
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {active && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Monthly Theme Preview Grid */}
            <div className="mt-3">
              <p className="text-[11px] font-bold opacity-65 mb-1.5">
                {lang === 'tr' ? 'Aylık Temalar (Önizleme)' : 'Monthly Themes (Preview)'}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {months.map((m) => {
                  const cfg = SEASONAL_THEMES[m];
                  const pref = `m${m}` as ThemePreference;
                  const active = save.themePreference === pref;
                  const label = lang === 'tr' ? cfg.nameTr : cfg.nameEn;
                  return (
                    <button
                      key={m}
                      onClick={() => onUpdate({ themePreference: pref })}
                      className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-bold transition-colors text-start ${
                        active
                          ? 'text-white shadow-xs'
                          : 'bg-white dark:bg-slate-800 text-[#2c435c] dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-700 ring-1 ring-sky-100 dark:ring-slate-700'
                      }`}
                      style={active ? { backgroundColor: cfg.accentColor } : undefined}
                    >
                      <span className="shrink-0 text-sm leading-none" aria-hidden="true">
                        {cfg.shortIcon}
                      </span>
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-2">
            <button
              onClick={() => onUpdate({ soundEnabled: !save.soundEnabled })}
              className="flex w-full items-center justify-between rounded-xl bg-white dark:bg-slate-800 px-4 py-3 text-sm font-bold ring-1 ring-sky-100 dark:ring-slate-700"
            >
              <span className="inline-flex items-center gap-2.5">
                {save.soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-[#ef2e72]" />
                ) : (
                  <VolumeX className="h-4 w-4 opacity-50" />
                )}
                {t.sound}
              </span>
              <span className={`text-xs font-extrabold ${save.soundEnabled ? 'text-emerald-600 dark:text-emerald-400' : 'opacity-45'}`}>
                {save.soundEnabled ? t.toggleOn : t.toggleOff}
              </span>
            </button>

            <button
              onClick={() => onUpdate({ batterySaver: !save.batterySaver })}
              className="flex w-full items-center justify-between rounded-xl bg-white dark:bg-slate-800 px-4 py-3 text-sm font-bold ring-1 ring-sky-100 dark:ring-slate-700"
            >
              <span className="inline-flex items-center gap-2.5">
                <Zap className="h-4 w-4 text-amber-500" />
                {t.batterySaver}
              </span>
              <span className={`text-xs font-extrabold ${save.batterySaver ? 'text-emerald-600 dark:text-emerald-400' : 'opacity-45'}`}>
                {save.batterySaver ? t.toggleOn : t.toggleOff}
              </span>
            </button>
          </div>

          {/* About / Credits */}
          <button
            onClick={() => {
              onClose();
              onOpenAbout();
            }}
            className="flex w-full items-center justify-between rounded-xl bg-white dark:bg-slate-800 px-4 py-3 text-sm font-bold ring-1 ring-sky-100 dark:ring-slate-700 hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5">
              <Info className="h-4 w-4 text-sky-500 dark:text-sky-400" />
              {t.about}
            </span>
            <span className="text-[11px] font-bold opacity-55">Culab</span>
          </button>

          {/* Reset progress */}
          <button
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
                resetTimerRef.current = window.setTimeout(() => setConfirmReset(false), 3500);
              } else {
                if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
                onResetAll();
                setConfirmReset(false);
                onClose();
              }
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300 dark:border-rose-500/40 py-2.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{confirmReset ? t.resetConfirm : t.resetProgress}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface AdBreakModalProps {
  mode: 'interstitial' | 'rewarded-moves' | 'rewarded-coins' | 'rewarded-life';
  theme: ThemeId;
  lang: Language;
  onComplete: () => void;
  onOpenShop: () => void;
}

export const AdBreakModal: React.FC<AdBreakModalProps> = ({
  mode,
  lang,
  onComplete,
  onOpenShop,
}) => {
  const t = COPY[lang];
  const [secondsLeft, setSecondsLeft] = useState(mode === 'interstitial' ? 4 : 5);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0f172a]/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-3xl border-4 border-white dark:border-slate-700 bg-gradient-to-b from-white to-[#eef6fd] dark:from-slate-900 dark:to-slate-950 p-6 text-center text-[#2c435c] dark:text-slate-100 shadow-2xl">
        <p className="text-[11px] font-bold uppercase tracking-wider opacity-60">
          {mode === 'interstitial' ? t.adTitle : t.rewardedBreakLabel}
        </p>

        <div className="my-4 flex aspect-video w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 via-white to-pink-100 dark:from-slate-800 dark:via-slate-900 dark:to-pink-950/60 p-4 ring-1 ring-sky-200 dark:ring-slate-700">
          <PlayCircle className="h-10 w-10 text-[#ef2e72]" />
          <p className="mt-2 font-display text-lg font-extrabold text-[#2c435c] dark:text-slate-100">{t.brand}</p>
          <p className="mt-1 text-xs opacity-75">{t.adSubtitle}</p>
        </div>

        <button
          disabled={secondsLeft > 0}
          onClick={onComplete}
          className={`w-full rounded-full py-3 text-sm font-extrabold text-white transition-colors tabular-nums ${
            secondsLeft > 0
              ? 'bg-slate-400 cursor-wait'
              : 'btn-candy-play'
          }`}
        >
          {secondsLeft > 0
            ? t.adSkipIn(secondsLeft)
            : mode === 'interstitial'
            ? t.adCloseNow
            : t.adClaimReward}
        </button>

        {mode === 'interstitial' && (
          <button
            onClick={onOpenShop}
            className="mt-3 text-xs font-semibold underline underline-offset-4 opacity-70 hover:opacity-100"
          >
            {t.adRemoveHint}
          </button>
        )}
      </div>
    </div>
  );
};

interface OutOfLivesModalProps {
  save: PlayerSave;
  theme: ThemeId;
  lang: Language;
  countdown: string | null;
  onClose: () => void;
  onWatchAdLife: () => void;
  onRefillCoins: () => void;
  onOpenShop: () => void;
}

export const OutOfLivesModal: React.FC<OutOfLivesModalProps> = ({
  save,
  lang,
  countdown,
  onClose,
  onWatchAdLife,
  onRefillCoins,
  onOpenShop,
}) => {
  const t = COPY[lang];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/55 p-4 backdrop-blur-xs">
      <div className="w-full max-w-sm rounded-3xl border-4 border-white dark:border-slate-700 bg-gradient-to-b from-white to-[#eef6fd] dark:from-slate-900 dark:to-slate-950 p-6 text-center text-[#2c435c] dark:text-slate-100 shadow-2xl">
        <Heart className="mx-auto h-11 w-11 text-[#ef2e72] fill-[#ef2e72]" />
        <h3 className="mt-3 font-display text-2xl font-extrabold">{t.noLivesTitle}</h3>
        <p className="mt-1.5 text-xs leading-relaxed opacity-75">{t.noLivesSub}</p>
        {countdown && (
          <p className="mt-2 text-xs font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
            {t.nextLifeIn(countdown)}
          </p>
        )}

        <div className="mt-5 space-y-2.5">
          <button
            onClick={onWatchAdLife}
            className="btn-candy-play flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-extrabold text-white"
          >
            <PlayCircle className="h-4 w-4" />
            <span>{t.rewardLifeAd}</span>
          </button>

          <button
            disabled={save.coins < 80}
            onClick={onRefillCoins}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-amber-100 dark:bg-amber-500/20 py-2.5 text-sm font-extrabold text-amber-900 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-500/30 disabled:opacity-45"
          >
            <Coins className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span>{t.refillLivesCoins}</span>
          </button>

          <button
            onClick={onOpenShop}
            className="w-full rounded-full bg-sky-100 dark:bg-slate-800 py-2.5 text-xs font-bold hover:bg-sky-200 dark:hover:bg-slate-700"
          >
            {t.shop}
          </button>

          <button onClick={onClose} className="w-full pt-1 text-xs font-semibold opacity-65 hover:opacity-100">
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

interface AboutModalProps {
  theme: ThemeId;
  lang: Language;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ theme, lang, onClose }) => {
  const t = COPY[lang];
  const isHoliday = theme === 'holiday';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/55 p-4 backdrop-blur-xs">
      <div
        className={`w-full max-w-sm rounded-3xl border-4 border-white dark:border-slate-700 p-6 text-center shadow-2xl ${
          isHoliday
            ? 'bg-gradient-to-b from-white to-[#eef6fd] dark:from-slate-900 dark:to-slate-950 text-[#2c435c] dark:text-slate-100'
            : 'bg-[#fff8ee] dark:bg-slate-900 text-[#3f241b] dark:text-slate-100'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider opacity-65">
            <Info className="h-4 w-4 text-[#ef2e72]" />
            {t.aboutTitle}
          </span>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 hover:bg-sky-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <img
          src={ASSET_PATHS.icon}
          alt={t.brand}
          draggable={false}
          referrerPolicy="no-referrer"
          className="mx-auto mt-3 h-20 w-20 rounded-2xl border-2 border-white dark:border-slate-700 shadow-lg"
        />

        <h3 className="mt-3 font-display text-2xl font-extrabold text-[#ef2e72]">{t.brand}</h3>
        <p className="mt-0.5 text-xs font-bold opacity-65">{t.aboutVersion}</p>

        <div className="mt-4 rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-xs ring-1 ring-sky-100 dark:ring-slate-700">
          <p className="text-sm font-bold leading-relaxed text-[#243b53] dark:text-slate-100">{t.aboutCredit}</p>
        </div>

        <p className="mt-3 text-[11px] font-semibold opacity-55">{t.aboutRights}</p>
        <a
          href="/privacy.html"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-block text-[11px] font-bold text-[#ef2e72] underline underline-offset-2 hover:opacity-80"
        >
          {t.privacyPolicy}
        </a>

        <button
          onClick={onClose}
          className="btn-candy-play mt-4 w-full rounded-full py-2.5 text-sm font-extrabold text-white"
        >
          {t.close}
        </button>
      </div>
    </div>
  );
};
