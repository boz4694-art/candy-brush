import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { COPY } from '../game/i18n';
import { Language } from '../game/types';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'solid' | 'subtle';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang, variant = 'subtle' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const t = COPY[lang];

  if (isInstalled) return null;

  const baseClass =
    variant === 'solid'
      ? 'inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#ff6ba2] to-[#ef2e72] px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:brightness-105 transition whitespace-nowrap shrink-0'
      : 'btn-candy-frost inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-extrabold text-[#355475] whitespace-nowrap shrink-0';

  if (isInstallable) {
    return (
      <button onClick={install} className={baseClass}>
        <Download className="h-4 w-4 shrink-0" />
        <span>{t.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button onClick={() => setShowIOSGuide(true)} className={baseClass}>
          <Download className="h-4 w-4 shrink-0" />
          <span>{t.installIOS}</span>
        </button>
        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl bg-stone-50 p-6 text-stone-900 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">{t.iosGuideTitle}</h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-200"
                  aria-label={t.close}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-stone-700">{t.iosGuideBody}</p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-stone-900 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
              >
                {t.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ lang: Language }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-3 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-xl bg-stone-900/90 px-3.5 py-2 text-xs font-medium text-stone-100 shadow-lg backdrop-blur-sm">
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-400" />
      <span className="whitespace-nowrap">{COPY[lang].offlineNotice}</span>
    </div>
  );
};
