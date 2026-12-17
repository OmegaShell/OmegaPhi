import React, { useState } from 'react';
import {
  X,
  Cloud,
  CheckCircle2,
  Download,
  Upload,
  ShieldCheck,
  HardDrive,
  FileSpreadsheet,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { AppSettings, JournalEntry, ChartOfAccount, Party, PersonalTransaction, PersonalWallet } from '../types/accounting';
import { BackupPanel } from './BackupPanel';
import { exportFullBackupJSON } from '../utils/exportImport';

interface BackupAndSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  data: {
    journalEntries: JournalEntry[];
    parties: Party[];
    chartOfAccounts: ChartOfAccount[];
    personalTransactions: PersonalTransaction[];
    personalWallets: PersonalWallet[];
  };
  onRestoreData: (restoredData: any) => Promise<void>;
}

export const BackupAndSyncModal: React.FC<BackupAndSyncModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  data,
  onRestoreData,
}) => {
  const [importStatus, setImportStatus] = useState<string>('');

  if (!isOpen) return null;

  const handleDownloadJSON = () => {
    exportFullBackupJSON({
      ...data,
      settings,
    });
  };

  const handleFileRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.journalEntries || parsed.chartOfAccounts || parsed.personalWallets) {
          await onRestoreData(parsed);
          setImportStatus('اطلاعات با موفقیت بازیابی و با سیستم یکپارچه شد.');
        } else {
          setImportStatus('خطا: ساختار فایل پشتیبان نامعتبر است.');
        }
      } catch (err) {
        setImportStatus('خطا در خواندن فایل JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handleBankStatementImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportStatus('تطبیق خودکار صورتحساب هنوز پیاده‌سازی نشده است؛ داده‌ای وارد نشد.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 flex items-center justify-center">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                مالکیت داده و پشتیبان‌گیری
              </h3>
              <p className="text-xs text-slate-500">
                Data Sovereignty: داده‌های شما منحصراً در اختیار خود شماست
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          <BackupPanel />

          {/* Section 2: Local Direct Backup (Zero-Vendor Lock-in) */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-blue-600" />
              پشتیبان‌گیری لوکال و دانلود دیتابیس (Zero Vendor Lock-in)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Download JSON */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                  دانلود کامل دیتابیس (JSON)
                </span>
                <p className="text-[11px] text-slate-500">
                  شامل تمام اسناد حسابداری دوبل، سرفصل‌ها، طرف‌حساب‌ها و تنظیمات
                </p>
                <button
                  onClick={handleDownloadJSON}
                  className="w-full mt-2 px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 hover:bg-slate-100 font-semibold rounded-lg text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5 text-blue-600" />
                  دانلود فایل پشتیبان
                </button>
              </div>

              {/* Restore JSON */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                  بازیابی دیتابیس از فایل
                </span>
                <p className="text-[11px] text-slate-500">
                  بارگذاری فایل پشتیبان JSON قبلی و جایگزینی آن
                </p>
                <label className="w-full mt-2 px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 hover:bg-slate-100 font-semibold rounded-lg text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-purple-600" />
                  انتخاب فایل پشتیبان
                  <input type="file" accept=".json" onChange={handleFileRestore} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          {/* Section 3: Bank Statement Import (Reconciliation) */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span className="font-bold text-slate-900 dark:text-white">
                ورود صورتحساب بانکی (Bank Statement Import)
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              بارگذاری فایل خروجی اکسل یا CSV شتاب از هر بانک جهت تطبیق حساب خودکار و انطباق اسناد بدهکار و بستانکار
            </p>
            <div className="pt-1">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs">
                <Upload className="w-3.5 h-3.5" />
                بارگذاری اکسل صورتحساب بانکی (.xlsx / .csv)
                <input type="file" accept=".csv, .xlsx, .xls" onChange={handleBankStatementImport} className="hidden" />
              </label>
            </div>
          </div>

          {/* Feedback message */}
          {importStatus && (
            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{importStatus}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 font-bold text-xs bg-slate-900 dark:bg-slate-700 text-white hover:bg-slate-800 rounded-xl"
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
};
