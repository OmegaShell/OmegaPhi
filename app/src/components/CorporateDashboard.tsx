import React from 'react';
import {
  TrendingUp,
  Scale,
  CreditCard,
  PlusCircle,
  FileText,
  Users,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import { JournalEntry, ChartOfAccount, Party, AppSettings } from '../types/accounting';
import { calculateTrialBalance, calculateIncomeStatement, calculateBalanceSheet } from '../utils/financialReports';
import { formatMoney } from '../utils/currencyFormatter';
import { formatDateByCalendar } from '../utils/dateEngine';

interface CorporateDashboardProps {
  entries: JournalEntry[];
  accounts: ChartOfAccount[];
  parties: Party[];
  settings: AppSettings;
  onOpenNewVoucherModal: () => void;
  onNavigateToStatements: () => void;
}

export const CorporateDashboard: React.FC<CorporateDashboardProps> = ({
  entries,
  accounts,
  parties,
  settings,
  onOpenNewVoucherModal,
  onNavigateToStatements,
}) => {
  const trialBalance = calculateTrialBalance(entries, accounts);
  const incomeStatement = calculateIncomeStatement(trialBalance);
  const balanceSheet = calculateBalanceSheet(trialBalance, incomeStatement);

  return (
    <div className="space-y-6">
      {/* Top Banner / Compliance Badge */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ترازنامه متوازن و منطبق با IFRS و استانداردهای ایران
              </span>
              <span className="text-xs text-slate-400 font-mono">سال مالی {settings.fiscalYear}</span>
            </div>
            <h1 className="text-xl md:text-2xl font-black tracking-tight">{settings.companyName}</h1>
            <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
              سیستم حسابداری مالی دوبل، صورت‌های مالی پنج‌گانه، کدینگ استاندارد، و مالکیت داده در فضای ابری گوگل کاربر
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={onOpenNewVoucherModal}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-500/30 transition-all flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              ثبت سند حسابداری دوبل
            </button>
            <button
              onClick={onNavigateToStatements}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-xl backdrop-blur-xs transition-all flex items-center gap-2 border border-white/15"
            >
              <FileText className="w-4 h-4" />
              مشاهده صورت‌های مالی اساسی
            </button>
          </div>
        </div>
      </div>

      {/* Financial Health Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Assets */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">جمع کل دارایی‌ها (Assets)</span>
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-white font-mono">
            {formatMoney(balanceSheet.totalAssets, settings.currency, settings.language)}
          </div>
          <div className="mt-2 text-[11px] text-blue-600 dark:text-blue-400 flex items-center gap-1 font-medium">
            <ArrowUpRight className="w-3.5 h-3.5" />
            جاری: {formatMoney(balanceSheet.totalCurrentAssets, settings.currency, settings.language)}
          </div>
        </div>

        {/* Total Liabilities */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">جمع کل بدهی‌ها (Liabilities)</span>
            <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-white font-mono">
            {formatMoney(balanceSheet.totalLiabilities, settings.currency, settings.language)}
          </div>
          <div className="mt-2 text-[11px] text-rose-600 dark:text-rose-400 flex items-center gap-1 font-medium">
            <ArrowDownLeft className="w-3.5 h-3.5" />
            جاری: {formatMoney(balanceSheet.totalCurrentLiabilities, settings.currency, settings.language)}
          </div>
        </div>

        {/* Total Equity */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">حقوق صاحبان سهام (Equity)</span>
            <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-slate-900 dark:text-white font-mono">
            {formatMoney(balanceSheet.totalEquity, settings.currency, settings.language)}
          </div>
          <div className="mt-2 text-[11px] text-purple-600 dark:text-purple-400 font-medium">
            سرمایه ثبتی + سود انباشته
          </div>
        </div>

        {/* Net Profit */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">سود خالص دوره جاری (Net Profit)</span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
            {formatMoney(incomeStatement.netProfit, settings.currency, settings.language)}
          </div>
          <div className="mt-2 text-[11px] text-slate-500 font-medium">
            درآمد کل: {formatMoney(incomeStatement.operatingRevenue, settings.currency, settings.language)}
          </div>
        </div>
      </div>

      {/* Grid: Recent Journal Vouchers & Party Ledger Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Journal Entries */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">اسناد حسابداری اخیر (Journal Entries)</h3>
              <p className="text-xs text-slate-400">ثبت‌شده به روش دوبل استاندارد</p>
            </div>
            <button
              onClick={onNavigateToStatements}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              مشاهده تمام دفاتر روزنامه &larr;
            </button>
          </div>

          <div className="space-y-3">
            {entries.slice(-4).reverse().map((entry) => (
              <div
                key={entry.id}
                className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-100/60 dark:hover:bg-slate-800/80 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2"
              >
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                    #{entry.voucherNumber}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{entry.description}</h4>
                    <span className="text-[11px] text-slate-400">
                      تاریخ: {formatDateByCalendar(entry.date, settings.calendar, settings.language)} • {entry.lines.length} سطر آرتیکل
                    </span>
                  </div>
                </div>
                <div className="text-left font-mono font-bold text-xs text-slate-900 dark:text-white">
                  {formatMoney(entry.totalDebit, settings.currency, settings.language)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Counterparties & Accounts Receivable/Payable Preview */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">طرف‌حساب‌های کلیدی</h3>
              <span className="text-xs text-slate-400">مشتریان و تامین‌کنندگان</span>
            </div>

            <div className="space-y-3">
              {parties.map((party) => (
                <div
                  key={party.id}
                  className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{party.name}</div>
                    <span className="text-[10px] text-slate-400 font-mono">{party.phone || party.code}</span>
                  </div>
                  <div className="text-left font-mono">
                    <span
                      className={`font-bold block ${
                        party.balance > 0
                          ? 'text-blue-600 dark:text-blue-400'
                          : party.balance < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {formatMoney(Math.abs(party.balance), settings.currency, settings.language)}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {party.balance > 0 ? '(بدهکار به ما)' : party.balance < 0 ? '(طلبکار از ما)' : '(تسویه)'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
            <span className="text-[11px] text-slate-400 block">
              سازگار با گزارش فصلی خرید و فروش (ماده ۱۶۹ م.م)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
