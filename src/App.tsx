/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { NavigationTab } from './types';
import { TopHeader } from './components/layout/TopHeader';
import { BottomNav } from './components/layout/BottomNav';
import { TodayView } from './components/today/TodayView';
import { PlannerView } from './components/planner/PlannerView';
import { HabitTrackerView } from './components/habits/HabitTrackerView';
import { MoneyView } from './components/money/MoneyView';
import { QuickVaultView } from './components/vault/QuickVaultView';
import { InsightsView } from './components/insights/InsightsView';
import { LifeInboxModal } from './components/inbox/LifeInboxModal';
import { DailyReviewModal } from './components/review/DailyReviewModal';
import { SettingsView } from './components/settings/SettingsView';
import { ReminderDrawer } from './components/modals/ReminderDrawer';
import { TaskModal } from './components/modals/TaskModal';
import { HabitModal } from './components/modals/HabitModal';
import { NoteModal } from './components/modals/NoteModal';
import { ChecklistModal } from './components/modals/ChecklistModal';
import { AboutModal } from './components/modals/AboutModal';
import { TeiyaSplashScreen } from './components/common/TeiyaSplashScreen';

const MAIN_SECTIONS: NavigationTab[] = ['today', 'planner', 'habits', 'money', 'vault', 'insights'];

const AppContent: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    mobileViewMode,
    isLifeInboxOpen,
    isDailyReviewOpen,
    isSettingsOpen,
    isRemindersOpen,
    isAboutOpen,
    activeModal,
  } = useApp();

  const isAnyModalOpen =
    isLifeInboxOpen ||
    isDailyReviewOpen ||
    isSettingsOpen ||
    isRemindersOpen ||
    isAboutOpen ||
    activeModal !== 'none';

  // Track slide transition direction
  const prevTabRef = useRef<NavigationTab>(activeTab);
  const [slideDirection, setSlideDirection] = useState<'left' | 'right' | null>(null);

  useEffect(() => {
    if (prevTabRef.current !== activeTab) {
      const oldIdx = MAIN_SECTIONS.indexOf(prevTabRef.current);
      const newIdx = MAIN_SECTIONS.indexOf(activeTab);
      prevTabRef.current = activeTab;

      if (newIdx > oldIdx) {
        setSlideDirection('left');
      } else if (newIdx < oldIdx) {
        setSlideDirection('right');
      }

      const timer = setTimeout(() => {
        setSlideDirection(null);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [activeTab]);

  // Touch gesture state for main horizontal swipe
  const touchStartRef = useRef<{
    x: number;
    y: number;
    time: number;
    canceled: boolean;
  } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isAnyModalOpen || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const target = e.target as HTMLElement | null;

    // Ignore touch starting on form inputs, sliders, native pickers, calendar swipe cards, or horizontal scroll lists
    const shouldIgnore = Boolean(
      target?.closest(
        'input, textarea, select, [contenteditable="true"], [role="slider"], [data-calendar-swipe="true"], [data-no-page-swipe="true"], .overflow-x-auto'
      )
    );

    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
      canceled: shouldIgnore,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current || touchStartRef.current.canceled) return;
    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;

    // If movement is predominantly vertical (scrolling page), cancel horizontal section swipe
    if (Math.abs(deltaY) > 15 && Math.abs(deltaY) > Math.abs(deltaX)) {
      touchStartRef.current.canceled = true;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || touchStartRef.current.canceled) {
      touchStartRef.current = null;
      return;
    }

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    const deltaTime = Date.now() - touchStartRef.current.time;
    touchStartRef.current = null;

    const minSwipeDistance = 50;
    const maxSwipeTime = 600;
    const minSwipeTime = 60;

    if (
      deltaTime >= minSwipeTime &&
      deltaTime <= maxSwipeTime &&
      Math.abs(deltaX) >= minSwipeDistance &&
      Math.abs(deltaX) > Math.abs(deltaY) * 1.6
    ) {
      const currentIdx = MAIN_SECTIONS.indexOf(activeTab);
      if (deltaX < 0) {
        // Swiped left -> Next section
        if (currentIdx < MAIN_SECTIONS.length - 1) {
          setActiveTab(MAIN_SECTIONS[currentIdx + 1]);
        }
      } else {
        // Swiped right -> Previous section
        if (currentIdx > 0) {
          setActiveTab(MAIN_SECTIONS[currentIdx - 1]);
        }
      }
    }
  };

  const handleTouchCancel = () => {
    touchStartRef.current = null;
  };

  const animationClass =
    slideDirection === 'left'
      ? 'animate-slide-left'
      : slideDirection === 'right'
      ? 'animate-slide-right'
      : '';

  const renderSections = () => {
    return (
      <div className="w-full relative min-h-full">
        {MAIN_SECTIONS.map((tab) => {
          const isActive = activeTab === tab;
          let Component: React.FC;
          switch (tab) {
            case 'today':
              Component = TodayView;
              break;
            case 'planner':
              Component = PlannerView;
              break;
            case 'habits':
              Component = HabitTrackerView;
              break;
            case 'money':
              Component = MoneyView;
              break;
            case 'vault':
              Component = QuickVaultView;
              break;
            case 'insights':
              Component = InsightsView;
              break;
          }

          return (
            <div
              key={tab}
              className={isActive ? `w-full ${animationClass}` : 'hidden'}
              aria-hidden={!isActive}
            >
              <Component />
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] dark:bg-[#151C2B] text-[#20283A] dark:text-[#F4F6FC] transition-colors selection:bg-[#B8C6ED]/30">
      {/* If mobile simulator mode is toggled, wrap in an elegant phone container */}
      {mobileViewMode ? (
        <div className="min-h-screen py-4 sm:py-8 px-2 flex flex-col items-center justify-center bg-slate-200/70 dark:bg-slate-950/90">
          <div className="w-full max-w-[420px] h-[860px] max-h-[94vh] bg-[#F7F8FC] dark:bg-[#151C2B] rounded-[44px] shadow-2xl border-[9px] border-slate-900/95 dark:border-slate-800 flex flex-col overflow-hidden relative">
            {/* Phone notch bar */}
            <div className="w-full h-5 bg-transparent flex items-center justify-center relative shrink-0 pt-1.5 z-40">
              <div className="w-24 h-3.5 bg-slate-900 dark:bg-slate-800 rounded-full" />
            </div>

            <TopHeader />

            <main
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchCancel}
              className="flex-1 overflow-y-auto px-3.5 sm:px-4 py-2 scroll-smooth"
            >
              {renderSections()}
            </main>

            <BottomNav />
          </div>
        </div>
      ) : (
        /* Fluid Responsive Layout (Mobile-first, expands gracefully to tablets and desktops) */
        <div className="min-h-screen flex flex-col">
          <TopHeader />

          <main
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchCancel}
            className="flex-1 max-w-3xl w-full mx-auto px-3.5 sm:px-6 pt-3"
            style={{
              paddingBottom: 'calc(4.5rem + env(safe-area-inset-bottom, 0px))',
            }}
          >
            {renderSections()}
          </main>

          <BottomNav />
        </div>
      )}

      {/* Persistent Global Modals and Drawers */}
      <LifeInboxModal />
      <DailyReviewModal />
      <SettingsView />
      <ReminderDrawer />
      <TaskModal />
      <HabitModal />
      <NoteModal />
      <ChecklistModal />
      <AboutModal />
      <TeiyaSplashScreen />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
