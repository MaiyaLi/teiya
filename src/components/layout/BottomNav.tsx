import React from 'react';
import { SunMedium, Calendar, CheckCircle2, Wallet, Archive, BarChart3 } from 'lucide-react';
import { NavigationTab } from '../../types';
import { useApp } from '../../context/AppContext';

interface NavItem {
  id: NavigationTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'today', label: 'Today', icon: SunMedium },
  { id: 'planner', label: 'Planner', icon: Calendar },
  { id: 'habits', label: 'Habits', icon: CheckCircle2 },
  { id: 'money', label: 'Money', icon: Wallet },
  { id: 'vault', label: 'Vault', icon: Archive },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
];

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, mobileViewMode } = useApp();

  return (
    <nav
      aria-label="Bottom Navigation"
      className={`${
        mobileViewMode
          ? 'sticky bottom-0 w-full'
          : 'fixed bottom-0 left-0 right-0'
      } z-40 bg-white/95 dark:bg-[#151C2B]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 transition-colors shadow-[0_-2px_10px_rgba(0,0,0,0.02)]`}
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="max-w-md mx-auto grid grid-cols-6 h-14 sm:h-15 items-center px-1">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          const IconComponent = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center min-h-[48px] w-full py-1 px-0.5 rounded-xl transition-all duration-200 select-none ${
                isActive
                  ? 'text-[#8297D8] font-semibold'
                  : 'text-[#7C8497] dark:text-[#AAB4C8] hover:text-[#20283A] dark:hover:text-[#F4F6FC]'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <IconComponent
                  className={`w-5 h-5 transition-transform duration-200 ${
                    isActive ? 'scale-110 stroke-[2.3]' : 'stroke-[1.75]'
                  }`}
                />
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#8297D8]"
                  />
                )}
              </div>
              <span className={`text-[10px] sm:text-[11px] tracking-tight mt-1 transition-all leading-none truncate max-w-full ${
                isActive ? 'opacity-100 font-semibold' : 'opacity-80'
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
