import React from 'react';
import { X, Sparkles, Heart, Compass, ShieldCheck, Play } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TeiyaLogo } from '../common/TeiyaLogo';

export const AboutModal: React.FC = () => {
  const { isAboutOpen, setIsAboutOpen, setShowSplashScreen } = useApp();

  if (!isAboutOpen) return null;

  const handleOpenSplash = () => {
    setIsAboutOpen(false);
    setShowSplashScreen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#151C2B] rounded-3xl w-full max-w-lg max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between shrink-0">
          <div className="min-w-0 pr-2">
            <h2 className="text-sm sm:text-base font-bold text-[#20283A] dark:text-[#F4F6FC] truncate">
              About Teiya
            </h2>
            <p className="text-[11px] text-[#7C8497] dark:text-[#AAB4C8] truncate">
              Official Brand Identity & Companion Philosophy
            </p>
          </div>
          <button
            onClick={() => setIsAboutOpen(false)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7C8497] hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 transition-colors"
            aria-label="Close About"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Hero Branding Section: Exact Official Lockup */}
          <div className="p-6 rounded-3xl bg-gradient-to-b from-[#F7F8FC] to-[#E9EAF8]/40 dark:from-[#202A3D]/40 dark:to-[#151C2B] border border-slate-200/70 dark:border-slate-800 flex flex-col items-center text-center">
            <div className="relative mb-2">
              <TeiyaLogo
                size={220}
                useOfficialHeroLockup
              />
            </div>

            <p className="text-xs sm:text-sm text-[#7C8497] dark:text-[#AAB4C8] max-w-sm leading-relaxed">
              Teiya is a thoughtful personal life companion designed to bring quiet organization, gentle rhythm, and peace of mind to everyday life.
            </p>

            <button
              onClick={handleOpenSplash}
              className="mt-4 px-4 py-2 rounded-full bg-white dark:bg-[#202A3D] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#8297D8] hover:border-[#8297D8] flex items-center gap-1.5 shadow-2xs transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Preview Splash Screen</span>
            </button>
          </div>

          {/* The Official Symbol Design Geometry */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#8297D8] shrink-0" />
              <h3 className="text-xs sm:text-sm font-bold text-[#20283A] dark:text-[#F4F6FC]">
                Official Symbol Concept: Growth, Care & Balance
              </h3>
            </div>

            <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] leading-relaxed">
              The official Teiya mark combines soft organic curves with a serene human-plant motif:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
                <div className="text-xs font-bold text-[#8297D8] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#8297D8]" />
                  <span>Growth</span>
                </div>
                <p className="text-[11px] text-[#7C8497] dark:text-[#AAB4C8] leading-normal">
                  The uplifting curved petal symbolizes steady personal progress and self-nourishment.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
                <div className="text-xs font-bold text-[#8297D8] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#B8C6ED]" />
                  <span>Care</span>
                </div>
                <p className="text-[11px] text-[#7C8497] dark:text-[#AAB4C8] leading-normal">
                  The soft embracing right leaf cradles your responsibilities with gentle support.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
                <div className="text-xs font-bold text-[#8297D8] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#E9EAF8] dark:bg-[#BAC8F0]" />
                  <span>Balance</span>
                </div>
                <p className="text-[11px] text-[#7C8497] dark:text-[#AAB4C8] leading-normal">
                  The serene sphere anchors inner peace, presence, and mindfulness throughout the day.
                </p>
              </div>
            </div>
          </section>

          {/* Official App Icon Sheet Presentation */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold text-[#20283A] dark:text-[#F4F6FC]">
              Official Android & Multi-Context App Icons
            </h3>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="flex flex-col items-center">
                <img
                  src="/assets/images/teiya_app_icon_light.png"
                  alt="Light App Icon"
                  className="w-14 h-14 rounded-2xl object-contain shadow-xs"
                />
                <span className="text-[10px] font-medium text-[#7C8497] dark:text-[#AAB4C8] mt-1.5">Light Mode</span>
              </div>

              <div className="flex flex-col items-center">
                <img
                  src="/assets/images/teiya_app_icon_dark.png"
                  alt="Dark Navy App Icon"
                  className="w-14 h-14 rounded-2xl object-contain shadow-xs"
                />
                <span className="text-[10px] font-medium text-[#7C8497] dark:text-[#AAB4C8] mt-1.5">Dark Navy</span>
              </div>

              <div className="flex flex-col items-center">
                <img
                  src="/assets/images/teiya_app_icon_lavender.png"
                  alt="Lavender App Icon"
                  className="w-14 h-14 rounded-2xl object-contain shadow-xs"
                />
                <span className="text-[10px] font-medium text-[#7C8497] dark:text-[#AAB4C8] mt-1.5">Soft Lavender</span>
              </div>

              <div className="flex flex-col items-center">
                <img
                  src="/assets/images/teiya_app_icon_midnight.png"
                  alt="Midnight Vibrant App Icon"
                  className="w-14 h-14 rounded-2xl object-contain shadow-xs"
                />
                <span className="text-[10px] font-medium text-[#7C8497] dark:text-[#AAB4C8] mt-1.5">Midnight Gradient</span>
              </div>
            </div>
          </section>

          {/* Privacy & Principles */}
          <section className="p-4 rounded-2xl bg-[#E9EAF8]/50 dark:bg-[#262E44]/40 border border-slate-200/60 dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#8297D8]">
              <ShieldCheck className="w-4 h-4 text-[#8297D8] shrink-0" />
              <span>Core Philosophy</span>
            </div>
            <p className="text-xs text-[#7C8497] dark:text-[#AAB4C8] leading-relaxed">
              "Make everyday life a little easier, one small step at a time."
              <br />
              All data is stored directly in your browser. Teiya functions completely offline, with zero pressure, zero judgment, and genuine care.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-[#7C8497]">
          <span>Teiya Companion v1.0</span>
          <span>© Teiya Life</span>
        </div>
      </div>
    </div>
  );
};
