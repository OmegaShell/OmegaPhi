import React, { useState } from 'react';
import {
  Calendar,
  Coins,
  Globe,
  Landmark,
  Cloud,
  Download,
  Upload,
  RefreshCw,
  ListTree,
  Building2,
  UserCheck,
  CheckCircle2,
  HardDrive,
  Database,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { AppSettings, CalendarType, LanguageType, JurisdictionType, CurrencyCode } from '../../types/accounting';
import { exportFullBackupJSON } from '../../utils/exportImport';
import { BackupPanel } from '../BackupPanel';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onOpenCOA: () => void;
  data: any;
  onRestoreData: (data: any) => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onOpenCOA,
  data,
  onRestoreData,
}) => {
  const handleDownloadBackup = () => {
    exportFullBackupJSON({ ...data, settings });
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        await onRestoreData(parsed);
        alert('اطلاعات با موفقیت بازیابی شد.');
      } catch (err) {
        alert('خطا در خواندن فایل پشتیبان.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4 safe-pb w-full max-w-full overflow-hidden">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#161616]">تنظیمات امگافی (OmegaPhi · ΩΦ)</h2>
          <p className="text-[10px] sm:text-[11px] text-[#757575] font-light">
            ذخیره خودکار، پشتیبان و استانداردهای مالی
          </p>
        </div>

      </div>

      <BackupPanel />

      {/* 2. Core Financial Engines */}
      <div className="card-metabank p-4 space-y-2.5">
        <span className="text-xs font-semibold text-[#161616] block">موتورهای محاسباتی سیستم</span>

        {/* Calendar */}
        <div className="flex items-center justify-between py-1.5 border-b border-[#f0f0f0] text-xs">
          <div className="flex items-center gap-1.5 font-light">
            <Calendar className="w-3.5 h-3.5 text-blue-600" />
            <span>موتور تقویم</span>
          </div>
          <select
            value={settings.calendar}
            onChange={(e) => onUpdateSettings({ calendar: e.target.value as CalendarType })}
            className="bg-[#f7f7f8] border border-[#e7e7e7] px-2 py-1 rounded-lg text-xs font-light focus:outline-hidden"
          >
            <option value="jalali">هجری شمسی (جلالی)</option>
            <option value="gregorian">میلادی (Gregorian)</option>
            <option value="hijri">هجری قمری</option>
          </select>
        </div>

        {/* Currency */}
        <div className="flex items-center justify-between py-1.5 border-b border-[#f0f0f0] text-xs">
          <div className="flex items-center gap-1.5 font-light">
            <Coins className="w-3.5 h-3.5 text-amber-500" />
            <span>واحد ارزش‌گذاری اصلی</span>
          </div>
          <select
            value={settings.currency}
            onChange={(e) => onUpdateSettings({ currency: e.target.value as CurrencyCode })}
            className="bg-[#f7f7f8] border border-[#e7e7e7] px-2 py-1 rounded-lg text-xs font-en font-light focus:outline-hidden"
          >
            <option value="TOMAN">تومان (Toman)</option>
            <option value="IRR">ریال (IRR)</option>
            <option value="USD">دلار (USD $)</option>
            <option value="EUR">یورو (EUR €)</option>
            <option value="USDT">تتر (USDT)</option>
          </select>
        </div>

        {/* Standards */}
        <div className="flex items-center justify-between py-1.5 text-xs">
          <div className="flex items-center gap-1.5 font-light">
            <Landmark className="w-3.5 h-3.5 text-emerald-600" />
            <span>چارچوب و استانداردهای حسابداری</span>
          </div>
          <select
            value={settings.jurisdiction}
            onChange={(e) => onUpdateSettings({ jurisdiction: e.target.value as JurisdictionType })}
            className="bg-[#f7f7f8] border border-[#e7e7e7] px-2 py-1 rounded-lg text-xs font-light focus:outline-hidden"
          >
            <option value="ir">قوانین مالیاتی ایران (م.م و ارزش افزوده)</option>
            <option value="ifrs">استانداردهای بین‌المللی IFRS</option>
          </select>
        </div>
      </div>

      {/* 3. Direct Backup & Chart of Accounts Actions */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={handleDownloadBackup}
          className="p-3 rounded-xl border border-[#e7e7e7] bg-white text-xs font-medium text-[#111111] flex items-center justify-center gap-1.5 hover:bg-[#f7f7f8] shadow-2xs"
        >
          <Download className="w-3.5 h-3.5 text-blue-600" />
          <span>دانلود JSON بدون رمز</span>
        </button>

        <button
          onClick={onOpenCOA}
          className="p-3 rounded-xl border border-[#f5e7b8] bg-[#fff9e8] text-xs font-medium text-[#856000] flex items-center justify-center gap-1.5 hover:bg-[#fff4cf] shadow-2xs"
        >
          <ListTree className="w-3.5 h-3.5 text-[#866200]" />
          <span>کدینگ حساب‌ها (COA)</span>
        </button>
      </div>
    </div>
  );
};
