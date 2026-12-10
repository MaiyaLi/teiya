import React from 'react';
import { Bell, Inbox, Settings, Smartphone, Monitor, WifiOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TeiyaLogo } from '../common/TeiyaLogo';

export const TopHeader: React.FC = () => {
  const {
    profile,
    inbox,
    reminders,
    isOffline,
    setIsLifeInboxOpen,
    setIsRemindersOpen,
    setIsSettingsOpen,
    mobileViewMode,
    setMobileViewMode,
    setIsAboutOpen,
  } = useApp();

  const unprocessedInboxCount = inbox.filter((i) => !i.processed && !i.archived).length;
  const pendingRemindersCount = reminders.filter((r) => !r.completed).length;

  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#151C2B]/90 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/80 transition-colors w-full">
      <div className="max-w-3xl mx-auto px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
        {/* Left: Teiya Brand Mark */}
        <div className="flex items-center gap-2 min-w-0">
          <TeiyaLogo
            size={28}
            showText
            onClick={() => setIsAboutOpen(true)}
            className="hover:opacity-90 transition-opacity cursor-pointer"
          />
          {isOffline && (
            <span
              title="Working offline — changes are saved locally"
              className="flex items-center gap-1 text-[10px] sm:text-[11px] text-[#7C8497] dark:text-[#AAB4C8] bg-slate-100 dark:bg-slate-800 px-1.5 sm:px-2 py-0.5 rounded-full shrink-0"
            >
              <WifiOff className="w-3 h-3 text-amber-500 shrink-0" />
              <span className="hidden sm:inline">Offline</span>
            </span>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          {/* Desktop/Mobile preview toggle for testing */}
          <button
            onClick={() => setMobileViewMode((prev) => !prev)}
            title={mobileViewMode ? 'Switch to fluid responsive view' : 'Switch to phone frame simulator'}
            className="hidden md:flex items-center justify-center min-w-[40px] min-h-[40px] rounded-xl text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A] dark:hover:text-[#F4F6FC] hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors text-xs gap-1 px-2"
          >
            {mobileViewMode ? (
              <>
                <Monitor className="w-4 h-4" />
                <span className="text-[11px] font-medium">Desktop</span>
              </>
            ) : (
              <>
                <Smartphone className="w-4 h-4" />
                <span className="text-[11px] font-medium">Phone</span>
              </>
            )}
          </button>

          {/* Life Inbox Shortcut */}
          <button
            onClick={() => setIsLifeInboxOpen(true)}
            title="Life Inbox — Quick Capture"
            className="relative flex items-center justify-center min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] rounded-full text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A] dark:hover:text-[#F4F6FC] hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
            aria-label="Open Life Inbox"
          >
            <Inbox className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
            {unprocessedInboxCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#8297D8] text-white text-[10px] font-bold flex items-center justify-center leading-none">
                {unprocessedInboxCount > 9 ? '9+' : unprocessedInboxCount}
              </span>
            )}
          </button>

          {/* Reminders list Shortcut */}
          <button
            onClick={() => setIsRemindersOpen(true)}
            title="Reminders"
            className="relative flex items-center justify-center min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] rounded-full text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A] dark:hover:text-[#F4F6FC] hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
            aria-label="View Reminders"
          >
            <Bell className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
            {pendingRemindersCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-400" />
            )}
          </button>

          {/* Profile & Settings Trigger */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            title="Profile & Settings"
            className="flex items-center gap-1.5 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors min-h-[40px] min-w-[40px] justify-center"
            aria-label="Open Settings"
          >
            <div className="w-7 h-7 sm:w-7.5 sm:h-7.5 rounded-full overflow-hidden border border-[#8297D8]/30 shrink-0 bg-[#E9EAF8] dark:bg-slate-700 flex items-center justify-center">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <span className="text-xs font-semibold text-[#8297D8]">
                  {profile.name.charAt(0)}
                </span>
              )}
            </div>
            <Settings className="w-4 h-4 text-[#7C8497] dark:text-[#AAB4C8] hidden sm:block" />
          </button>
        </div>
      </div>
    </header>
  );
};
