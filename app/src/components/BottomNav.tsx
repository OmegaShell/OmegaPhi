import React from 'react';
import { Home, WalletCards, BookOpen, BarChart3, Settings } from 'lucide-react';

export type NavTab = 'home' | 'assets' | 'ledger' | 'reports' | 'settings';

interface BottomNavProps {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChangeTab }) => {
  const tabs: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'خانه', icon: <Home className="w-5 h-5 shrink-0" /> },
    { id: 'assets', label: 'دارایی‌ها', icon: <WalletCards className="w-5 h-5 shrink-0" /> },
    { id: 'ledger', label: 'اسناد', icon: <BookOpen className="w-5 h-5 shrink-0" /> },
    { id: 'reports', label: 'گزارشات', icon: <BarChart3 className="w-5 h-5 shrink-0" /> },
    { id: 'settings', label: 'تنظیمات', icon: <Settings className="w-5 h-5 shrink-0" /> },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#e7e7e7] px-2 pt-2 safe-nav-pb shadow-lg sm:max-w-md sm:mx-auto sm:bottom-4 sm:rounded-2xl sm:border sm:border-[#e7e7e7] sm:pb-2">
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 min-w-[54px] rounded-xl transition-all duration-150 relative ${
                isActive
                  ? 'text-[#1155cc] font-semibold scale-105'
                  : 'text-[#757575] hover:text-[#161616] font-light'
              }`}
            >
              <div className="relative">
                {tab.icon}
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#1155cc] rounded-full" />
                )}
              </div>
              <span className="text-[10px] sm:text-[11px] mt-1 tracking-tight truncate">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
