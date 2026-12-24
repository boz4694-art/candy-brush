import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameBoardView } from './components/GameBoardView';
import { LevelMapView } from './components/LevelMapView';
import { AboutModal, AdBreakModal, OutOfLivesModal, SettingsModal, ShopModal } from './components/Modals';
import { OfflineIndicator } from './components/PWAInstallButton';
import { TitleView } from './components/TitleView';
import { soundEngine } from './game/audio';
import { COPY, getLanguageDir } from './game/i18n';
import { TOTAL_LEVELS } from './game/levels';
import {
  createDefaultSave,
  getNextLifeCountdown,
  getTodayKey,
  hasUnlimitedLives,
  loadSave,
  persistSave,
  regenerateLives,
} from './game/storage';
import { resolveIsNight, resolveSeasonalTheme } from './game/theme';
import { BoosterType, ColorMode, GameScreen, PlayerSave, ShopProduct } from './game/types';
import {
  applyCoinBoosterOffer,
  applyProductEntitlement,
  CoinBoosterOffer,
  purchaseProduct,
} from './services/monetization';

const SNOWFLAKES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${(i * 6.5 + 2) % 98}%`,
  size: 4 + (i % 3) * 2,
  duration: `${10 + (i % 5) * 3}s`,
  delay: `${-(i * 1.4)}s`,
  drift: `${(i % 2 === 0 ? 1 : -1) * (12 + (i % 4) * 6)}px`,
}));

export default function App() {
  const [save, setSave] = useState<PlayerSave>(() => loadSave());
  const [screen, setScreen] = useState<GameScreen>('TITLE');
  const [activeLevel, setActiveLevel] = useState<number>(() => loadSave().currentLevel);
  const [shopOpen, setShopOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [outOfLivesOpen, setOutOfLivesOpen] = useState(false);
  const [busySku, setBusySku] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(Date.now());
  const [adState, setAdState] = useState<{
    mode: 'interstitial' | 'rewarded-moves' | 'rewarded-coins' | 'rewarded-life';
    onDone: () => void;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Recompute seasonal theme automatically on every minute boundary (dusk/dawn + 7th of month)
  const minuteBucket = Math.floor(nowTick / 60000);
  const nowDate = useMemo(() => new Date(minuteBucket * 60000), [minuteBucket]);
  const isNight = useMemo(() => resolveIsNight(save.colorMode, nowDate), [save.colorMode, nowDate]);
  const seasonalTheme = useMemo(
    () => resolveSeasonalTheme(save.themePreference, nowDate, save.colorMode),
    [save.themePreference, nowDate, save.colorMode]
  );
  const activeTheme = seasonalTheme.baseTheme;
  const lang = save.language;
  const t = COPY[lang];

  // Sync audio enabled flag & persist save
  useEffect(() => {
    soundEngine.setEnabled(save.soundEnabled);
    persistSave(save);
  }, [save]);

  // Clean up toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Keep <html lang>, dir (RTL for Arabic), .dark class, and theme-color aligned
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = getLanguageDir(lang);
    document.documentElement.classList.toggle('dark', isNight);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', seasonalTheme.metaColor);
    }
  }, [seasonalTheme.metaColor, lang, isNight]);

  // Life regeneration ticker every 15s (or 1s when regenerating)
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = Date.now();
      setNowTick(now);
      setSave((prev) => {
        const next = regenerateLives(prev, now);
        return next.lives !== prev.lives ? next : prev;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const updateSave = useCallback((patch: Partial<PlayerSave>) => {
    setSave((prev) => ({ ...prev, ...patch }));
  }, []);

  const startLevel = useCallback(
    (levelId: number) => {
      const unlimited = hasUnlimitedLives(save);
      if (!unlimited && save.lives <= 0) {
        setOutOfLivesOpen(true);
        return;
      }
      soundEngine.click();
      setActiveLevel(levelId);
      setSave((prev) => ({ ...prev, currentLevel: levelId }));
      setScreen('PLAYING');
    },
    [save]
  );

  const handleLevelComplete = useCallback(
    (levelId: number, score: number, stars: number, candiesCleared: number) => {
      setSave((prev) => {
        const prevStars = prev.starsByLevel[levelId] || 0;
        const prevBest = prev.bestScoreByLevel[levelId] || 0;
        const isFirstClear = prevStars === 0;
        const nextLevel = Math.min(TOTAL_LEVELS, levelId + 1);
        return {
          ...prev,
          highestUnlocked: Math.max(prev.highestUnlocked, nextLevel),
          currentLevel: nextLevel,
          coins: prev.coins + stars * 15,
          starsByLevel: { ...prev.starsByLevel, [levelId]: Math.max(prevStars, stars) },
          bestScoreByLevel: { ...prev.bestScoreByLevel, [levelId]: Math.max(prevBest, score) },
          totalLevelsCleared: prev.totalLevelsCleared + (isFirstClear ? 1 : 0),
          totalCandiesCleared: prev.totalCandiesCleared + candiesCleared,
        };
      });
    },
    []
  );

  const handleLevelFail = useCallback(() => {
    setSave((prev) => {
      if (hasUnlimitedLives(prev)) return prev;
      return {
        ...prev,
        lives: Math.max(0, prev.lives - 1),
        lastLifeRegenAt: prev.lives >= prev.maxLives ? Date.now() : prev.lastLifeRegenAt,
      };
    });
  }, []);

  const handleNextLevelWithOptionalAd = useCallback(
    (nextId: number) => {
      const goNext = () => {
        setAdState(null);
        startLevel(nextId);
      };
      // Show brief post-level interstitial unless player owns Remove Ads
      if (!save.noAds && nextId > 2) {
        setAdState({ mode: 'interstitial', onDone: goNext });
      } else {
        goNext();
      }
    },
    [save.noAds, startLevel]
  );

  const handleConsumeBooster = useCallback(
    (booster: BoosterType): boolean => {
      if ((save.boosters[booster] || 0) <= 0) return false;
      setSave((prev) => ({
        ...prev,
        boosters: { ...prev.boosters, [booster]: Math.max(0, (prev.boosters[booster] || 0) - 1) },
      }));
      return true;
    },
    [save.boosters]
  );

  const handleSpendCoinsForMoves = useCallback(
    (cost: number): boolean => {
      if (save.coins < cost) return false;
      setSave((prev) => ({ ...prev, coins: Math.max(0, prev.coins - cost) }));
      return true;
    },
    [save.coins]
  );

  const handlePurchase = useCallback(
    async (product: ShopProduct) => {
      setBusySku(product.sku);
      const res = await purchaseProduct(product);
      setBusySku(null);
      if (res.success) {
        soundEngine.victory();
        setSave((prev) => applyProductEntitlement(prev, product, res.orderId));
        showToast(t.purchaseSuccess(t.products[product.id].name));
      }
    },
    [showToast, t]
  );

  const handleBuyCoinOffer = useCallback(
    (offer: CoinBoosterOffer) => {
      if (save.coins < offer.cost) {
        showToast(t.notEnoughCoins);
        return;
      }
      soundEngine.special();
      setSave((prev) => applyCoinBoosterOffer(prev, offer) ?? prev);
      const label = offer.isBundle ? t.boosterBundleName : t.boosters[offer.primaryBooster].name;
      showToast(t.purchaseSuccess(label));
    },
    [save.coins, showToast, t]
  );

  const handleClaimDaily = useCallback(() => {
    const today = getTodayKey();
    if (save.dailyClaimedDate === today) return;
    soundEngine.victory();
    setSave((prev) => ({
      ...prev,
      dailyClaimedDate: today,
      coins: prev.coins + 50,
    }));
    showToast(`+50 ${t.coins}`);
  }, [save.dailyClaimedDate, showToast, t.coins]);

  const handleToggleThemeQuick = useCallback(() => {
    soundEngine.click();
    setSave((prev) => {
      const order: ColorMode[] = ['auto', 'dark', 'light'];
      const next = order[(order.indexOf(prev.colorMode) + 1) % order.length];
      return { ...prev, colorMode: next };
    });
  }, []);

  const nextLifeCountdown = useMemo(() => getNextLifeCountdown(save, nowTick), [save, nowTick]);

  return (
    <div
      className="relative flex min-h-dvh h-dvh w-full flex-col overflow-hidden transition-colors duration-500"
      style={{ backgroundColor: seasonalTheme.baseBg }}
    >
      {/* Full-bleed crisp seasonal landscape unique to the active month (auto-switches on the 7th) */}
      <img
        key={seasonalTheme.backdropUrl}
        src={seasonalTheme.backdropUrl}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        style={{ filter: seasonalTheme.backdropFilter }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-all duration-500"
      />

      {/* Dynamic monthly seasonal color overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-500"
        style={{ background: seasonalTheme.overlayGradient }}
      />

      {/* Gentle seasonal floating particles (snow, hearts, sakura petals, maple leaves, sparks) */}
      {!save.batterySaver && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {SNOWFLAKES.map((flake) => {
            const pColor = seasonalTheme.particleColors[flake.id % seasonalTheme.particleColors.length];
            const isSpark = seasonalTheme.particleShape === 'spark';
            const isHeart = seasonalTheme.particleShape === 'heart';

            if (isHeart) {
              return (
                <svg
                  key={`${seasonalTheme.month}-${isNight ? 'n' : 'd'}-${flake.id}`}
                  viewBox="0 0 24 24"
                  className="anim-snow absolute top-0"
                  style={{
                    left: flake.left,
                    width: flake.size + 8,
                    height: flake.size + 8,
                    fill: pColor,
                    animationDuration: flake.duration,
                    animationDelay: flake.delay,
                    '--drift': flake.drift,
                  } as React.CSSProperties}
                >
                  <path d="M12 21s-7.2-4.6-9.6-9C.6 8.6 2.8 4.5 6.8 4.5c2.2 0 3.9 1.2 5.2 2.8 1.3-1.6 3-2.8 5.2-2.8 4 0 6.2 4.1 4.4 7.5-2.4 4.4-9.6 9-9.6 9z" />
                </svg>
              );
            }

            return (
              <span
                key={`${seasonalTheme.month}-${isNight ? 'n' : 'd'}-${flake.id}`}
                className={`anim-snow absolute top-0 ${
                  seasonalTheme.particleShape === 'leaf' || seasonalTheme.particleShape === 'petal'
                    ? 'rounded-tl-full rounded-br-full'
                    : isSpark
                    ? 'rotate-45 rounded-[2px]'
                    : 'rounded-full'
                }`}
                style={{
                  left: flake.left,
                  width: flake.size + 3,
                  height:
                    seasonalTheme.particleShape === 'petal' || seasonalTheme.particleShape === 'leaf'
                      ? flake.size + 6
                      : flake.size + 3,
                  backgroundColor: pColor,
                  animationDuration: flake.duration,
                  animationDelay: flake.delay,
                  '--drift': flake.drift,
                } as React.CSSProperties}
              />
            );
          })}
        </div>
      )}

      {/* Main Screens */}
      {screen === 'TITLE' && (
        <TitleView
          save={save}
          theme={activeTheme}
          seasonalTheme={seasonalTheme}
          isNight={isNight}
          lang={lang}
          nextLifeCountdown={nextLifeCountdown}
          onPlay={() => startLevel(save.currentLevel)}
          onOpenMap={() => {
            soundEngine.click();
            setScreen('MAP');
          }}
          onOpenShop={() => {
            soundEngine.click();
            setShopOpen(true);
          }}
          onOpenSettings={() => {
            soundEngine.click();
            setSettingsOpen(true);
          }}
          onOpenAbout={() => {
            soundEngine.click();
            setAboutOpen(true);
          }}
          onClaimDaily={handleClaimDaily}
          onToggleThemeQuick={handleToggleThemeQuick}
          onChangeLanguage={(newLang) => {
            soundEngine.click();
            updateSave({ language: newLang });
          }}
        />
      )}

      {screen === 'MAP' && (
        <LevelMapView
          save={save}
          theme={activeTheme}
          lang={lang}
          onBack={() => {
            soundEngine.click();
            setScreen('TITLE');
          }}
          onSelectLevel={startLevel}
        />
      )}

      {screen === 'PLAYING' && (
        <GameBoardView
          levelId={activeLevel}
          save={save}
          theme={activeTheme}
          seasonalTheme={seasonalTheme}
          isNight={isNight}
          lang={lang}
          onExit={() => {
            soundEngine.click();
            setScreen('TITLE');
          }}
          onLevelComplete={handleLevelComplete}
          onLevelFail={handleLevelFail}
          onConsumeBooster={handleConsumeBooster}
          onSpendCoinsForMoves={handleSpendCoinsForMoves}
          onRequestAdMoves={(grantMoves) =>
            setAdState({
              mode: 'rewarded-moves',
              onDone: () => {
                setAdState(null);
                grantMoves();
              },
            })
          }
          onNextLevel={handleNextLevelWithOptionalAd}
          onOpenShop={() => setShopOpen(true)}
          onToggleSound={() => updateSave({ soundEnabled: !save.soundEnabled })}
        />
      )}

      {/* Modals */}
      {shopOpen && (
        <ShopModal
          save={save}
          theme={activeTheme}
          lang={lang}
          busySku={busySku}
          onClose={() => setShopOpen(false)}
          onPurchase={handlePurchase}
          onBuyCoinOffer={handleBuyCoinOffer}
          onWatchAdCoins={() => {
            setShopOpen(false);
            setAdState({
              mode: 'rewarded-coins',
              onDone: () => {
                setAdState(null);
                setSave((prev) => ({ ...prev, coins: prev.coins + 50 }));
                showToast(`+50 ${t.coins}`);
              },
            });
          }}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          save={save}
          theme={activeTheme}
          lang={lang}
          onClose={() => setSettingsOpen(false)}
          onUpdate={updateSave}
          onOpenAbout={() => setAboutOpen(true)}
          onResetAll={() => {
            const fresh = createDefaultSave();
            setSave(fresh);
            setActiveLevel(1);
            setScreen('TITLE');
          }}
        />
      )}

      {aboutOpen && (
        <AboutModal
          theme={activeTheme}
          lang={lang}
          onClose={() => setAboutOpen(false)}
        />
      )}

      {outOfLivesOpen && (
        <OutOfLivesModal
          save={save}
          theme={activeTheme}
          lang={lang}
          countdown={nextLifeCountdown}
          onClose={() => setOutOfLivesOpen(false)}
          onWatchAdLife={() => {
            setOutOfLivesOpen(false);
            setAdState({
              mode: 'rewarded-life',
              onDone: () => {
                setAdState(null);
                setSave((prev) => ({ ...prev, lives: Math.min(prev.maxLives, prev.lives + 1) }));
                showToast(`+1 ${t.lives}`);
              },
            });
          }}
          onRefillCoins={() => {
            if (save.coins >= 80) {
              setSave((prev) => ({ ...prev, coins: prev.coins - 80, lives: prev.maxLives }));
              setOutOfLivesOpen(false);
            }
          }}
          onOpenShop={() => {
            setOutOfLivesOpen(false);
            setShopOpen(true);
          }}
        />
      )}

      {adState && (
        <AdBreakModal
          mode={adState.mode}
          theme={activeTheme}
          lang={lang}
          onComplete={adState.onDone}
          onOpenShop={() => {
            setAdState(null);
            setShopOpen(true);
          }}
        />
      )}

      {/* Subtle Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 z-[70] -translate-x-1/2 rounded-xl bg-stone-900/92 dark:bg-sky-100/95 px-4 py-2 text-xs sm:text-sm font-semibold text-white dark:text-slate-900 shadow-xl">
          {toast}
        </div>
      )}

      <OfflineIndicator lang={lang} />
    </div>
  );
}
