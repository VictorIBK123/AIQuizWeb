import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Smartphone } from 'lucide-react';
import { themeContext } from '../Context/context';
import { androidPlayStoreUrl, fonts, iosAppStoreUrl } from '../constants';
import appIcon from '../assets/app-icon-real.png';

const APP_SCHEME_URL = 'myaiquiz-app://';
const ANDROID_INTENT_URL = `intent://#Intent;scheme=myaiquiz-app;package=com.victoribk.AIQuizApp;S.browser_fallback_url=${encodeURIComponent(androidPlayStoreUrl)};end`;

type MobilePlatform = 'android' | 'ios' | 'desktop';

function detectPlatform(): MobilePlatform {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  if (/iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'ios';
  }
  return 'desktop';
}

interface OpenAppPageProps {
  storeOnly?: boolean;
}

export const OpenAppPage: React.FC<OpenAppPageProps> = ({ storeOnly = false }) => {
  const { colors } = useContext(themeContext);
  const [platform] = useState<MobilePlatform>(detectPlatform);
  const [status, setStatus] = useState<'opening' | 'ready'>(platform === 'desktop' ? 'ready' : 'opening');

  const launchApp = (targetPlatform: MobilePlatform) => {
    window.location.href = targetPlatform === 'android' ? ANDROID_INTENT_URL : APP_SCHEME_URL;
  };

  useEffect(() => {
    if (platform === 'desktop') return;

    if (storeOnly) {
      window.location.replace(platform === 'android' ? androidPlayStoreUrl : iosAppStoreUrl);
      return;
    }

    let fallbackTimer: number | undefined;
    let cancelled = false;

    const cancelFallback = () => {
      cancelled = true;
      if (fallbackTimer !== undefined) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = undefined;
      }
      setStatus('ready');
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        cancelFallback();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', cancelFallback);

    const launchTimer = window.setTimeout(() => {
      if (cancelled) return;
      launchApp(platform);

      fallbackTimer = window.setTimeout(() => {
        if (cancelled || document.visibilityState === 'hidden') return;
        setStatus('ready');
        if (platform === 'ios') {
          window.location.href = iosAppStoreUrl;
        }
      }, 1500);
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(launchTimer);
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', cancelFallback);
    };
  }, [platform, storeOnly]);

  return (
    <div
      style={{ backgroundColor: colors.background }}
      className="min-h-screen w-full flex flex-col justify-between text-white transition-colors duration-300"
    >
      <header className="w-full max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 no-underline">
          <img src={appIcon} alt="Skolarix Logo" className="h-9 w-9 rounded-xl shadow-md" />
          <span className="font-bold text-xl tracking-tight" style={{ color: colors.text }}>
            Skolarix
          </span>
        </Link>
        <Link
          to="/"
          className="text-sm font-medium hover:opacity-80 transition-opacity"
          style={{ color: colors.primary }}
        >
          Visit Website &rarr;
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div
          className="w-full max-w-md rounded-3xl p-8 md:p-10 border shadow-2xl relative overflow-hidden backdrop-blur-md text-center"
          style={{
            backgroundColor: colors.backgroundRaised,
            borderColor: colors.border,
          }}
        >
          <div
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
            style={{ backgroundColor: colors.primary }}
          />

          <img
            src={appIcon}
            alt="Skolarix"
            className="h-16 w-16 rounded-2xl mx-auto mb-5 shadow-lg relative"
          />

          <h1
            className="text-2xl font-extrabold tracking-tight"
            style={{ color: colors.text }}
          >
            {storeOnly
              ? status === 'opening'
                ? 'Redirecting to the store…'
                : 'Get Skolarix'
              : status === 'opening'
                ? 'Opening Skolarix…'
                : 'Open Skolarix on Your Phone'}
          </h1>
          <p
            className="text-sm mt-2.5 max-w-xs mx-auto"
            style={{ color: colors.textSoft, fontFamily: fonts.body }}
          >
            {storeOnly
              ? status === 'opening'
                ? 'Taking you to download or update Skolarix.'
                : 'Download or update the Skolarix mobile app below.'
              : status === 'opening'
                ? 'If the app is installed it will open automatically. Otherwise we will send you to the store.'
                : 'Launch the Skolarix mobile app or download it below to continue.'}
          </p>

          {!storeOnly && (
            <>
              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => launchApp(platform)}
                  className="w-full py-3.5 px-6 rounded-xl font-bold flex items-center justify-center gap-2 text-white shadow-lg transition-transform duration-200 hover:scale-[1.02] active:scale-98 cursor-pointer"
                  style={{
                    backgroundColor: colors.primary,
                    boxShadow: `0 8px 24px ${colors.primary}40`,
                  }}
                >
                  <Smartphone size={18} />
                  <span>Open in Skolarix App</span>
                  <ArrowRight size={16} />
                </button>
              </div>

              <div className="relative my-6 flex items-center justify-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t" style={{ borderColor: colors.border }} />
                </div>
                <span
                  className="relative px-3 text-xs uppercase tracking-wider font-semibold"
                  style={{ backgroundColor: colors.backgroundRaised, color: colors.textSoft }}
                >
                  Don't have the app?
                </span>
              </div>
            </>
          )}

          <div className={`flex flex-col sm:flex-row gap-3 ${storeOnly ? 'mt-7' : ''}`}>
            <a
              href={androidPlayStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 px-4 rounded-xl border text-center font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-transform duration-200 hover:scale-[1.02] no-underline"
              style={{
                backgroundColor: colors.backgroundSunken,
                borderColor: colors.border,
                color: colors.text,
              }}
            >
              <ExternalLink size={15} />
              <span>Google Play</span>
            </a>

            <a
              href={iosAppStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 px-4 rounded-xl border text-center font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-transform duration-200 hover:scale-[1.02] no-underline"
              style={{
                backgroundColor: colors.backgroundSunken,
                borderColor: colors.border,
                color: colors.text,
              }}
            >
              <ExternalLink size={15} />
              <span>App Store</span>
            </a>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-5xl mx-auto px-6 py-6 text-center text-xs" style={{ color: colors.textSoft }}>
        &copy; {new Date().getFullYear()} Skolarix. All rights reserved.
      </footer>
    </div>
  );
};

export default OpenAppPage;
