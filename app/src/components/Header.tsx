import React from 'react';
import {
  Calendar,
  Globe,
  Landmark,
  Coins,
  Cloud,
  Download,
  Building2,
  UserCheck,
  CheckCircle2,
  Moon,
  Sun,
} from 'lucide-react';
import { AppSettings, CalendarType, LanguageType, JurisdictionType, CurrencyCode, AppMode } from '../types/accounting';

interface HeaderProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onOpenBackupModal: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  onUpdateSettings,
  onOpenBackupModal,
  darkMode,
  onToggleDarkMode,
}) => {
  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 transition-colors shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & App Title */}
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-slate-900 dark:text-white tracking-tight">
                  حسابدار پرو
                </span>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                  IFRS & استانداردهای ایران
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[200px] sm:max-w-xs">
                {settings.companyName}
              </p>
            </div>
          </div>

          {/* Mode Switcher: Corporate vs Personal */}
          <div className="hidden md:flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => onUpdateSettings({ mode: 'corporate' })}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                settings.mode === 'corporate'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-emerald-600" />
              حسابداری شرکتی (سند دوبل)
            </button>
            <button
              onClick={() => onUpdateSettings({ mode: 'personal' })}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                settings.mode === 'personal'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 text-teal-600" />
              حسابداری شخصی و بودجه
            </button>
          </div>

          {/* Multi-Dimensional Selectors (Decoupled Dimensions) */}
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            {/* 1. Calendar Engine */}
            <div className="relative group">
              <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <Calendar className="w-3.5 h-3.5 text-blue-500" />
                <select
                  value={settings.calendar}
                  onChange={(e) => onUpdateSettings({ calendar: e.target.value as CalendarType })}
                  className="bg-transparent text-xs font-medium focus:outline-hidden cursor-pointer"
                  title="موتور تقویم"
                >
                  <option value="jalali">تقویم شمسی</option>
                  <option value="gregorian">تقویم میلادی</option>
                  <option value="hijri">تقویم قمری</option>
                </select>
              </div>
            </div>

            {/* 2. UI Language */}
            <div className="relative group">
              <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <Globe className="w-3.5 h-3.5 text-purple-500" />
                <select
                  value={settings.language}
                  onChange={(e) => onUpdateSettings({ language: e.target.value as LanguageType })}
                  className="bg-transparent text-xs font-medium focus:outline-hidden cursor-pointer"
                  title="زبان سیستم"
                >
                  <option value="fa">فارسی</option>
                  <option value="en">English</option>
                  <option value="ar">العربية</option>
                </select>
              </div>
            </div>

            {/* 3. Accounting Standards / Jurisdiction */}
            <div className="relative group hidden lg:block">
              <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <select
                  value={settings.jurisdiction}
                  onChange={(e) => onUpdateSettings({ jurisdiction: e.target.value as JurisdictionType })}
                  className="bg-transparent text-xs font-medium focus:outline-hidden cursor-pointer"
                  title="حوزه قوانین حسابداری و مالیاتی"
                >
                  <option value="ir">قوانین مالیاتی ایران (م.م و ارزش‌افزوده)</option>
                  <option value="ifrs">استانداردهای بین‌المللی IFRS</option>
                </select>
              </div>
            </div>

            {/* 4. Base Currency */}
            <div className="relative group">
              <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <Coins className="w-3.5 h-3.5 text-amber-500" />
                <select
                  value={settings.currency}
                  onChange={(e) => onUpdateSettings({ currency: e.target.value as CurrencyCode })}
                  className="bg-transparent text-xs font-medium focus:outline-hidden cursor-pointer"
                  title="واحد پول اصلی"
                >
                  <option value="TOMAN">تومان</option>
                  <option value="IRR">ریال</option>
                  <option value="USD">دلار ($)</option>
                  <option value="EUR">یورو (€)</option>
                  <option value="USDT">تتر (USDT)</option>
                </select>
              </div>
            </div>

            {/* Google Drive Sovereignty & Backup Button */}
            <button
              onClick={onOpenBackupModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors border border-emerald-200 dark:border-emerald-800/60"
              title="پشتیبان‌گیری"
            >
              <Cloud className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <span className="hidden sm:inline">گوگل درایو & بکاپ</span>
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={onToggleDarkMode}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={darkMode ? 'حالت روشن' : 'حالت تیره'}
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
