import React from 'react';
import {
  Plus,
  Printer,
  FileSpreadsheet,
  CheckCircle2,
  ChevronLeft,
  ArrowUpRight,
  Landmark,
  Users,
  CreditCard,
  Building,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import { JournalEntry, ChartOfAccount, AppSettings } from '../../types/accounting';
import { calculateTrialBalance, calculateIncomeStatement, calculateBalanceSheet } from '../../utils/financialReports';
import { formatMoney } from '../../utils/currencyFormatter';
import { formatDateByCalendar, toPersianDigits } from '../../utils/dateEngine';

interface HomeViewProps {
  entries: JournalEntry[];
  accounts: ChartOfAccount[];
  settings: AppSettings;
  onOpenNewVoucher: () => void;
  onNavigateToTab: (tab: any) => void;
  onOpenBankImport: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  entries,
  accounts,
  settings,
  onOpenNewVoucher,
  onNavigateToTab,
  onOpenBankImport,
}) => {
  const trialBalance = calculateTrialBalance(entries, accounts);
  const incomeStatement = calculateIncomeStatement(trialBalance);
  const balanceSheet = calculateBalanceSheet(trialBalance, incomeStatement);

  const accountBalance = (code: string) => { const row = trialBalance.find(r => r.code === code); return row ? row.balanceDebit - row.balanceCredit : 0; };
  const recentEntries = [...entries].reverse().slice(0, 5);

  return (
    <div className="space-y-4 safe-pb w-full max-w-full overflow-hidden">
      {/* 1. Greeting Section */}
      <div className="flex justify-between items-start pt-1">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-[#111111] flex items-center gap-1.5">
            سلام، روزت بخیر
            <Sparkles className="w-4 h-4 text-[#ffb600]" />
          </h1>
          <p className="text-[11px] text-[#757575] font-light mt-0.5">
            حساب‌ها، اسناد و ترازنامه مالی در یک نگاه
          </p>
        </div>

      </div>

      {/* 2. Top Metric Cards (Rich Colorful Pastel Surfaces: 12-15% color occupancy) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {/* Card 1: Bank & Cash (Soft Blue Surface) */}
        <div className="bg-[#eef3fd] border border-[#dbe7fb] card-top-blue p-3.5 rounded-[18px] flex flex-col justify-between min-h-[96px] shadow-xs">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-[#1155cc] font-medium">موجودی نقد و بانک</span>
            <div className="w-7 h-7 rounded-xl bg-white text-[#1155cc] shadow-2xs flex items-center justify-center">
              <Landmark className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xs sm:text-sm font-num font-normal text-[#1155cc] mt-2">
            {formatMoney(accountBalance("101"), settings.currency, settings.language)}
          </div>
        </div>

        {/* Card 2: Debtors / Receivables (Soft Gold Surface) */}
        <div className="bg-[#fff9e8] border border-[#f5e7b8] card-top-gold p-3.5 rounded-[18px] flex flex-col justify-between min-h-[96px] shadow-xs">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-[#856000] font-medium">مطالبات و مشتریان</span>
            <div className="w-7 h-7 rounded-xl bg-white text-[#866200] shadow-2xs flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xs sm:text-sm font-num font-normal text-[#856000] mt-2">
            {formatMoney(accountBalance("102"), settings.currency, settings.language)}
          </div>
        </div>

        {/* Card 3: Payables / Liabilities (Soft Red Surface) */}
        <div className="bg-[#fff0f0] border border-[#ffdada] card-top-red p-3.5 rounded-[18px] flex flex-col justify-between min-h-[96px] shadow-xs">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-[#cc0000] font-medium">بدهی‌ها و تعهدات</span>
            <div className="w-7 h-7 rounded-xl bg-white text-[#cc0000] shadow-2xs flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xs sm:text-sm font-num font-normal text-[#cc0000] mt-2">
            {formatMoney(balanceSheet.totalCurrentLiabilities, settings.currency, settings.language)}
          </div>
        </div>

        {/* Card 4: Equity & Capital (Soft Teal Surface) */}
        <div className="bg-[#e6f4ea] border border-[#ceead6] p-3.5 rounded-[18px] flex flex-col justify-between min-h-[96px] shadow-xs border-t-[3.5px] border-t-[#137333]">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-[#137333] font-medium">حقوق صاحبان سهام</span>
            <div className="w-7 h-7 rounded-xl bg-white text-[#137333] shadow-2xs flex items-center justify-center">
              <Building className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xs sm:text-sm font-num font-normal text-[#137333] mt-2">
            {formatMoney(balanceSheet.totalEquity, settings.currency, settings.language)}
          </div>
        </div>
      </div>

      {/* 3. New Light Luminous Master Card (REPLACED THE BLACK BOX COMPLETELY) */}
      <div className="bg-gradient-to-br from-[#eef3fd] via-white to-[#fff9e8] border border-[#dbe7fb] p-5 sm:p-6 rounded-[24px] shadow-sm relative overflow-hidden">
        {/* Subtle decorative color accents */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#1155cc]/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#ffb600]/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col justify-between min-h-[135px]">
          <div className="flex justify-between items-start gap-2">
            <div>
              <span className="text-[11px] font-medium text-[#1155cc] tracking-wide block">
                مجموع دارایی‌های تحت کنترل (Total Assets)
              </span>
              {/* Vibrant Bold Amount in Deep Blue & Gold highlight */}
              <div className="text-2xl sm:text-3xl font-light font-num text-[#111111] tracking-tight mt-1">
                {formatMoney(balanceSheet.totalAssets, settings.currency, settings.language)}
              </div>
            </div>

            <button
              onClick={() => onNavigateToTab('assets')}
              className="px-3.5 py-1.5 rounded-full bg-white text-[#1155cc] text-xs font-medium border border-[#dbe7fb] shadow-xs hover:bg-[#eef3fd] transition-colors"
            >
              گردش دارایی‌ها
            </button>
          </div>

          <div className="flex flex-wrap justify-between items-center pt-3.5 border-t border-[#e7e7e7]/70 mt-3.5 text-[11px]">
            <div className="flex items-center gap-1.5 text-emerald-700 font-medium bg-[#e6f4ea] px-2.5 py-1 rounded-full border border-[#ceead6]">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>سود دوره: {formatMoney(incomeStatement.netProfit, settings.currency, settings.language)}</span>
            </div>
            
            <div className="flex items-center gap-1 text-[#1155cc] font-medium bg-[#eef3fd] px-2.5 py-1 rounded-full border border-[#dbe7fb] mt-1 sm:mt-0">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{balanceSheet.isBalanced ? 'ترازنامه متعادل' : 'ترازنامه نامتعادل'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Quick Action Buttons */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={onOpenNewVoucher}
          className="py-2.5 px-3 rounded-xl bg-[#1155cc] text-white text-xs font-medium hover:bg-[#0e48af] active:scale-95 transition-all text-center flex items-center justify-center gap-1.5 shadow-xs"
        >
          <Plus className="w-3.5 h-3.5 text-white" />
          <span>ثبت سند جدید</span>
        </button>

        <button
          onClick={() => onNavigateToTab('reports')}
          className="py-2.5 px-3 rounded-xl bg-[#fff9e8] border border-[#f5e7b8] text-xs font-medium text-[#856000] hover:bg-[#fff4cf] active:scale-95 transition-all text-center flex items-center justify-center gap-1.5 shadow-2xs"
        >
          <Printer className="w-3.5 h-3.5 text-[#ffb600]" />
          <span>صورت‌های مالی</span>
        </button>

        <button
          onClick={onOpenBankImport}
          className="py-2.5 px-3 rounded-xl bg-[#e6f4ea] border border-[#ceead6] text-xs font-medium text-[#137333] hover:bg-[#d8eedf] active:scale-95 transition-all text-center flex items-center justify-center gap-1.5 shadow-2xs"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-[#137333]" />
          <span>تطبیق بانکی</span>
        </button>
      </div>

      {/* 5. Recent Activities */}
      <div className="card-metabank p-4 sm:p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold text-xs sm:text-sm text-[#161616]">فعالیت‌های اخیر</h3>
          <button
            onClick={() => onNavigateToTab('ledger')}
            className="text-[11px] font-medium text-[#1155cc] flex items-center gap-0.5 hover:underline"
          >
            مشاهده همه
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2">
          {recentEntries.map((entry) => {
            const isRevenue = entry.lines.some((l) => l.accountCode.startsWith('4') && l.credit > 0);
            return (
              <div
                key={entry.id}
                onClick={() => onNavigateToTab('ledger')}
                className="p-2.5 sm:p-3 rounded-xl bg-[#f7f7f8] hover:bg-[#eef3fd] transition-colors flex items-center justify-between cursor-pointer gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    isRevenue ? 'bg-[#e6f4ea] text-[#137333]' : 'bg-[#fff0f0] text-[#cc0000]'
                  }`}>
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[11px] sm:text-xs font-medium text-[#161616] truncate">
                      {entry.description}
                    </h4>
                    <span className="text-[9px] sm:text-[10px] text-[#757575] font-light block truncate">
                      {formatDateByCalendar(entry.date, settings.calendar, settings.language)} • سند #{settings.language === 'fa' ? toPersianDigits(entry.voucherNumber) : entry.voucherNumber}
                    </span>
                  </div>
                </div>

                <div
                  className={`text-left font-num font-light text-xs sm:text-sm shrink-0 ${
                    isRevenue ? 'text-[#137333]' : 'text-[#cc0000]'
                  }`}
                >
                  {isRevenue ? '+' : '-'}
                  {formatMoney(entry.totalDebit, settings.currency, settings.language)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
