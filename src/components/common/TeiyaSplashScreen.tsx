import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { TeiyaLogo } from './TeiyaLogo';

export const TeiyaSplashScreen: React.FC = () => {
  const { showSplashScreen, setShowSplashScreen } = useApp();
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    if (!showSplashScreen) return;

    setIsFadingOut(false);
    // Auto-dismiss after 2 seconds with smooth fade
    const timer = setTimeout(() => {
      setIsFadingOut(true);
      setTimeout(() => {
        setShowSplashScreen(false);
        setIsFadingOut(false);
      }, 350);
    }, 2000);

    return () => clearTimeout(timer);
  }, [showSplashScreen, setShowSplashScreen]);

  if (!showSplashScreen) return null;

  const handleDismiss = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      setShowSplashScreen(false);
      setIsFadingOut(false);
    }, 200);
  };

  return (
    <div
      onClick={handleDismiss}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-[#F7F8FC] dark:bg-[#151C2B] transition-opacity duration-300 cursor-pointer select-none ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Soft Ambient Radial Glow */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
        <div className="w-96 h-96 rounded-full bg-[#E9EAF8] dark:bg-[#202A3D]/80 blur-3xl opacity-70 animate-pulse duration-1000" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-500 max-w-xs sm:max-w-sm">
        {/* Official Reference Logo Lockup */}
        <TeiyaLogo
          size={260}
          useOfficialHeroLockup
        />

        {/* Gentle skip tap cue */}
        <span className="mt-8 text-[11px] text-[#7C8497]/75 dark:text-[#AAB4C8]/65 font-medium tracking-wide">
          Tap anywhere to continue
        </span>
      </div>
    </div>
  );
};
