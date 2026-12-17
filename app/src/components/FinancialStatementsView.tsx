import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Printer,
  Scale,
  TrendingUp,
  Receipt,
  BookOpen,
  DollarSign,
  Download,
  CheckCircle,
} from 'lucide-react';
import { ChartOfAccount, JournalEntry, AppSettings } from '../types/accounting';
import {
  calculateTrialBalance,
  calculateIncomeStatement,
  calculateBalanceSheet,
} from '../utils/financialReports';
import { formatMoney } from '../utils/currencyFormatter';
import { exportToCSV, printFinancialStatement } from '../utils/exportImport';
import { formatDateByCalendar } from '../utils/dateEngine';

interface FinancialStatementsViewProps {
  entries: JournalEntry[];
  accounts: ChartOfAccount[];
  settings: AppSettings;
}

export const FinancialStatementsView: React.FC<FinancialStatementsViewProps> = ({
  entries,
  accounts,
  settings,
}) => {
  const [activeTab, setActiveTab] = useState<'balanceSheet' | 'incomeStatement' | 'trialBalance' | 'journal'>(
    'balanceSheet'
  );
  const [selectedLedgerAccount, setSelectedLedgerAccount] = useState<string>('10102');

  const trialBalance = calculateTrialBalance(entries, accounts);
  const incomeStatement = calculateIncomeStatement(trialBalance);
  const balanceSheet = calculateBalanceSheet(trialBalance, incomeStatement);

  // Export handlers
  const handleExportBalanceSheetCSV = () => {
    const rows = [
      ['صورت وضعیت مالی (ترازنامه)', settings.companyName, `سال مالی ${settings.fiscalYear}`],
      [''],
      ['دارایی‌ها', 'مبلغ'],
      ...balanceSheet.currentAssets.map((a) => [a.name, a.amount]),
      ['جمع دارایی‌های جاری', balanceSheet.totalCurrentAssets],
      ...balanceSheet.nonCurrentAssets.map((a) => [a.name, a.amount]),
      ['جمع دارایی‌های غیرجاری', balanceSheet.totalNonCurrentAssets],
      ['جمع کل دارایی‌ها', balanceSheet.totalAssets],
      [''],
      ['بدهی‌ها و حقوق مالکانه', 'مبلغ'],
      ...balanceSheet.currentLiabilities.map((l) => [l.name, l.amount]),
      ['جمع بدهی‌های جاری', balanceSheet.totalCurrentLiabilities],
      ...balanceSheet.nonCurrentLiabilities.map((l) => [l.name, l.amount]),
      ['جمع بدهی‌های بلندمدت', balanceSheet.totalNonCurrentLiabilities],
      ['جمع کل بدهی‌ها', balanceSheet.totalLiabilities],
      ...balanceSheet.equityItems.map((e) => [e.name, e.amount]),
      ['سود خالص دوره جاری', balanceSheet.currentPeriodProfit],
      ['جمع کل حقوق مالکانه', balanceSheet.totalEquity],
      ['جمع کل بدهی‌ها و حقوق مالکانه', balanceSheet.totalLiabilitiesAndEquity],
    ];
    exportToCSV(`Balance_Sheet_${settings.fiscalYear}`, rows);
  };

  const handlePrintBalanceSheet = () => {
    const html = `
      <div style="display: flex; justify-content: space-between; gap: 20px;">
        <div style="flex: 1;">
          <h3 style="border-bottom: 2px solid #0284c7; padding-bottom: 5px;">دارایی‌ها (Assets)</h3>
          <table>
            <thead><tr><th>سرفصل</th><th class="num">مبلغ (${settings.currency})</th></tr></thead>
            <tbody>
              ${balanceSheet.currentAssets.map((a) => `<tr><td>${a.name}</td><td class="num">${a.amount.toLocaleString()}</td></tr>`).join('')}
              <tr class="total-row"><td>جمع دارایی‌های جاری</td><td class="num">${balanceSheet.totalCurrentAssets.toLocaleString()}</td></tr>
              ${balanceSheet.nonCurrentAssets.map((a) => `<tr><td>${a.name}</td><td class="num">${a.amount.toLocaleString()}</td></tr>`).join('')}
              <tr class="total-row"><td>جمع دارایی‌های غیرجاری</td><td class="num">${balanceSheet.totalNonCurrentAssets.toLocaleString()}</td></tr>
              <tr class="total-row" style="background:#e0f2fe;"><td>جمع کل دارایی‌ها</td><td class="num">${balanceSheet.totalAssets.toLocaleString()}</td></tr>
            </tbody>
          </table>
        </div>
        <div style="flex: 1;">
          <h3 style="border-bottom: 2px solid #059669; padding-bottom: 5px;">بدهی‌ها و حقوق مالکانه</h3>
          <table>
            <thead><tr><th>سرفصل</th><th class="num">مبلغ (${settings.currency})</th></tr></thead>
            <tbody>
              ${balanceSheet.currentLiabilities.map((l) => `<tr><td>${l.name}</td><td class="num">${l.amount.toLocaleString()}</td></tr>`).join('')}
              <tr class="total-row"><td>جمع بدهی‌های جاری</td><td class="num">${balanceSheet.totalCurrentLiabilities.toLocaleString()}</td></tr>
              ${balanceSheet.nonCurrentLiabilities.map((l) => `<tr><td>${l.name}</td><td class="num">${l.amount.toLocaleString()}</td></tr>`).join('')}
              <tr class="total-row"><td>جمع بدهی‌های غیرجاری</td><td class="num">${balanceSheet.totalNonCurrentLiabilities.toLocaleString()}</td></tr>
              <tr class="total-row" style="background:#fee2e2;"><td>جمع کل بدهی‌ها</td><td class="num">${balanceSheet.totalLiabilities.toLocaleString()}</td></tr>
              ${balanceSheet.equityItems.map((e) => `<tr><td>${e.name}</td><td class="num">${e.amount.toLocaleString()}</td></tr>`).join('')}
              <tr><td>سود (زیان) خالص دوره</td><td class="num">${balanceSheet.currentPeriodProfit.toLocaleString()}</td></tr>
              <tr class="total-row" style="background:#d1fae5;"><td>جمع حقوق صاحبان سرمایه</td><td class="num">${balanceSheet.totalEquity.toLocaleString()}</td></tr>
              <tr class="total-row" style="background:#fef08a;"><td>جمع کل بدهی‌ها و حقوق مالکانه</td><td class="num">${balanceSheet.totalLiabilitiesAndEquity.toLocaleString()}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
    printFinancialStatement('صورت وضعیت مالی (ترازنامه استاندارد)', html);
  };

  const handleExportIncomeStatementCSV = () => {
    const rows = [
      ['صورت سود و زیان جامع', settings.companyName, `سال مالی ${settings.fiscalYear}`],
      [''],
      ['عنوان سرفصل', 'مبلغ'],
      ['درآمدهای عملیاتی و فروش', incomeStatement.operatingRevenue],
      ['بهای تمام شده کالای فروش رفته', -incomeStatement.cogs],
      ['سود ناخالص عملیاتی (Gross Profit)', incomeStatement.grossProfit],
      ['هزینه‌های اداری، عمومی و فروش', -incomeStatement.operatingExpenses],
      ['سود عملیاتی (Operating Profit)', incomeStatement.operatingProfit],
      ['سایر درآمدها و هزینه‌ها', incomeStatement.otherIncome],
      ['سود خالص قبل از کسر مالیات', incomeStatement.netProfit],
    ];
    exportToCSV(`Income_Statement_${settings.fiscalYear}`, rows);
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation Bar for Financial Statements */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('balanceSheet')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'balanceSheet'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Scale className="w-4 h-4" />
            ترازنامه (صورت وضعیت مالی)
          </button>
          <button
            onClick={() => setActiveTab('incomeStatement')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'incomeStatement'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            صورت سود و زیان (P&L)
          </button>
          <button
            onClick={() => setActiveTab('trialBalance')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'trialBalance'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Receipt className="w-4 h-4" />
            تراز آزمایشی ۴ ستونی
          </button>
          <button
            onClick={() => setActiveTab('journal')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'journal'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            دفتر روزنامه قانونی
          </button>
        </div>

        {/* Global Export Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={activeTab === 'balanceSheet' ? handlePrintBalanceSheet : () => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            چاپ رسمی / PDF
          </button>
          <button
            onClick={activeTab === 'balanceSheet' ? handleExportBalanceSheetCSV : handleExportIncomeStatementCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 rounded-lg transition-colors border border-emerald-200 dark:border-emerald-800/50"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            خروجی Excel (.csv)
          </button>
        </div>
      </div>

      {/* 1. BALANCE SHEET */}
      {activeTab === 'balanceSheet' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
          <div className="text-center border-b border-slate-200 dark:border-slate-800 pb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              صورت وضعیت مالی (ترازنامه طبق IFRS و استانداردهای ایران)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              منتهی به سال مالی {settings.fiscalYear} • مقادیر به {settings.currency}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* ASSETS COLUMN */}
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-950/30 p-3 rounded-xl border border-blue-200 dark:border-blue-800">
                <h3 className="font-bold text-sm text-blue-900 dark:text-blue-200">
                  دارایی‌ها (Assets)
                </h3>
              </div>

              {/* Current Assets */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 font-semibold text-xs text-slate-700 dark:text-slate-300">
                  دارایی‌های جاری
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {balanceSheet.currentAssets.map((item) => (
                    <div key={item.code} className="px-4 py-2 flex justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-400">{item.name}</span>
                      <span className="font-mono font-medium">
                        {formatMoney(item.amount, settings.currency, settings.language)}
                      </span>
                    </div>
                  ))}
                  <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 flex justify-between text-xs font-bold text-blue-700 dark:text-blue-300">
                    <span>جمع دارایی‌های جاری:</span>
                    <span className="font-mono">
                      {formatMoney(balanceSheet.totalCurrentAssets, settings.currency, settings.language)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Non-Current Assets */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 font-semibold text-xs text-slate-700 dark:text-slate-300">
                  دارایی‌های غیرجاری
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {balanceSheet.nonCurrentAssets.map((item) => (
                    <div key={item.code} className="px-4 py-2 flex justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-400">{item.name}</span>
                      <span className="font-mono font-medium">
                        {formatMoney(item.amount, settings.currency, settings.language)}
                      </span>
                    </div>
                  ))}
                  <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 flex justify-between text-xs font-bold text-blue-700 dark:text-blue-300">
                    <span>جمع دارایی‌های غیرجاری:</span>
                    <span className="font-mono">
                      {formatMoney(balanceSheet.totalNonCurrentAssets, settings.currency, settings.language)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Total Assets */}
              <div className="p-4 bg-blue-600 text-white rounded-xl flex justify-between items-center shadow-md">
                <span className="font-bold text-sm">جمع کل دارایی‌ها (Total Assets):</span>
                <span className="font-mono font-bold text-base">
                  {formatMoney(balanceSheet.totalAssets, settings.currency, settings.language)}
                </span>
              </div>
            </div>

            {/* LIABILITIES & EQUITY COLUMN */}
            <div className="space-y-4">
              <div className="bg-emerald-50 dark:bg-emerald-950/30 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800">
                <h3 className="font-bold text-sm text-emerald-900 dark:text-emerald-200">
                  بدهی‌ها و حقوق مالکانه (Liabilities & Equity)
                </h3>
              </div>

              {/* Current Liabilities */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 font-semibold text-xs text-slate-700 dark:text-slate-300">
                  بدهی‌های جاری
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {balanceSheet.currentLiabilities.map((item) => (
                    <div key={item.code} className="px-4 py-2 flex justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-400">{item.name}</span>
                      <span className="font-mono font-medium">
                        {formatMoney(item.amount, settings.currency, settings.language)}
                      </span>
                    </div>
                  ))}
                  <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 flex justify-between text-xs font-bold text-rose-700 dark:text-rose-300">
                    <span>جمع بدهی‌های جاری:</span>
                    <span className="font-mono">
                      {formatMoney(balanceSheet.totalCurrentLiabilities, settings.currency, settings.language)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Equity */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 font-semibold text-xs text-slate-700 dark:text-slate-300">
                  حقوق صاحبان سهام و سرمایه
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {balanceSheet.equityItems.map((item) => (
                    <div key={item.code} className="px-4 py-2 flex justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-400">{item.name}</span>
                      <span className="font-mono font-medium">
                        {formatMoney(item.amount, settings.currency, settings.language)}
                      </span>
                    </div>
                  ))}
                  <div className="px-4 py-2 flex justify-between text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>سود خالص عملکرد دوره جاری:</span>
                    <span className="font-mono">
                      {formatMoney(balanceSheet.currentPeriodProfit, settings.currency, settings.language)}
                    </span>
                  </div>
                  <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 flex justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <span>جمع کل حقوق صاحبان سرمایه:</span>
                    <span className="font-mono">
                      {formatMoney(balanceSheet.totalEquity, settings.currency, settings.language)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Total Liabilities & Equity */}
              <div className="p-4 bg-slate-900 dark:bg-slate-800 text-white rounded-xl flex justify-between items-center shadow-md">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                  <span className="font-bold text-sm">جمع کل بدهی‌ها و سرمایه:</span>
                </div>
                <span className="font-mono font-bold text-base">
                  {formatMoney(balanceSheet.totalLiabilitiesAndEquity, settings.currency, settings.language)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. INCOME STATEMENT (P&L) */}
      {activeTab === 'incomeStatement' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
          <div className="text-center border-b border-slate-200 dark:border-slate-800 pb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              صورت سود و زیان جامع (Income Statement)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              سال مالی {settings.fiscalYear} • مقادیر به {settings.currency}
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              <div className="px-5 py-3.5 flex justify-between items-center font-bold bg-slate-50 dark:bg-slate-800/50">
                <span className="text-slate-800 dark:text-slate-200">درآمدهای عملیاتی و فروش</span>
                <span className="font-mono text-emerald-600 text-sm">
                  {formatMoney(incomeStatement.operatingRevenue, settings.currency, settings.language)}
                </span>
              </div>

              <div className="px-5 py-3.5 flex justify-between items-center text-slate-600 dark:text-slate-400">
                <span>کسر می‌شود: بهای تمام‌شده کالای فروش‌رفته / خدمات</span>
                <span className="font-mono text-rose-600">
                  ({formatMoney(incomeStatement.cogs, settings.currency, settings.language)})
                </span>
              </div>

              <div className="px-5 py-3.5 flex justify-between items-center font-bold bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300">
                <span>سود ناخالص عملیاتی (Gross Profit)</span>
                <span className="font-mono text-sm">
                  {formatMoney(incomeStatement.grossProfit, settings.currency, settings.language)}
                </span>
              </div>

              <div className="px-5 py-3.5 flex justify-between items-center text-slate-600 dark:text-slate-400">
                <span>کسر می‌شود: هزینه‌های عمومی، اداری، اجاره و حقوق</span>
                <span className="font-mono text-rose-600">
                  ({formatMoney(incomeStatement.operatingExpenses, settings.currency, settings.language)})
                </span>
              </div>

              <div className="px-5 py-3.5 flex justify-between items-center font-bold bg-blue-50/50 dark:bg-blue-950/20 text-blue-800 dark:text-blue-300">
                <span>سود عملیاتی قبل از سایر درآمدها</span>
                <span className="font-mono text-sm">
                  {formatMoney(incomeStatement.operatingProfit, settings.currency, settings.language)}
                </span>
              </div>

              <div className="px-5 py-3.5 flex justify-between items-center text-slate-600 dark:text-slate-400">
                <span>سایر درآمدهای غیرعملیاتی و بانکی</span>
                <span className="font-mono">
                  {formatMoney(incomeStatement.otherIncome, settings.currency, settings.language)}
                </span>
              </div>

              <div className="px-5 py-4 flex justify-between items-center font-black bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-b-xl text-sm">
                <span>سود (زیان) خالص نهایی دوره (Net Profit)</span>
                <span className="font-mono text-base">
                  {formatMoney(incomeStatement.netProfit, settings.currency, settings.language)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. TRIAL BALANCE (4-Column) */}
      {activeTab === 'trialBalance' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                تراز آزمایشی ۴ ستونی (Trial Balance)
              </h2>
              <p className="text-xs text-slate-500">کنترل دفاتر کل و معین</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                <tr>
                  <th className="py-2.5 px-3">کد حساب</th>
                  <th className="py-2.5 px-3">عنوان حساب</th>
                  <th className="py-2.5 px-3 text-left">گردش بدهکار</th>
                  <th className="py-2.5 px-3 text-left">گردش بستانکار</th>
                  <th className="py-2.5 px-3 text-left">مانده بدهکار</th>
                  <th className="py-2.5 px-3 text-left">مانده بستانکار</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {trialBalance.map((row) => (
                  <tr
                    key={row.code}
                    className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                      row.level === 'group'
                        ? 'font-bold bg-slate-50/80 dark:bg-slate-800/60 text-slate-900 dark:text-white'
                        : row.level === 'control'
                        ? 'font-semibold text-slate-800 dark:text-slate-200'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <td className="py-2 px-3 font-mono">{row.code}</td>
                    <td className="py-2 px-3">
                      <span style={{ paddingRight: row.level === 'subsidiary' ? '15px' : row.level === 'detail' ? '25px' : '0' }}>
                        {row.name}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-left font-mono">
                      {row.turnoverDebit > 0 ? row.turnoverDebit.toLocaleString() : '-'}
                    </td>
                    <td className="py-2 px-3 text-left font-mono">
                      {row.turnoverCredit > 0 ? row.turnoverCredit.toLocaleString() : '-'}
                    </td>
                    <td className="py-2 px-3 text-left font-mono text-blue-600 dark:text-blue-400">
                      {row.balanceDebit > 0 ? row.balanceDebit.toLocaleString() : '-'}
                    </td>
                    <td className="py-2 px-3 text-left font-mono text-emerald-600 dark:text-emerald-400">
                      {row.balanceCredit > 0 ? row.balanceCredit.toLocaleString() : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. GENERAL JOURNAL */}
      {activeTab === 'journal' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              دفتر روزنامه قانونی اسناد حسابداری
            </h2>
            <p className="text-xs text-slate-500">ترتیب زمانی کلیه رویدادهای مالی ثبت‌شده</p>
          </div>

          <div className="space-y-4">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs"
              >
                <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2.5 flex flex-wrap justify-between items-center gap-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-900 dark:text-white">
                      سند شماره: #{entry.voucherNumber}
                    </span>
                    <span className="text-slate-500">
                      تاریخ: {formatDateByCalendar(entry.date, settings.calendar, settings.language)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                      ثبت قطعی
                    </span>
                  </div>
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {entry.description}
                  </span>
                </div>

                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/40 text-slate-500">
                    <tr>
                      <th className="py-2 px-3">کد حساب</th>
                      <th className="py-2 px-3">عنوان حساب</th>
                      <th className="py-2 px-3">شرح آرتیکل</th>
                      <th className="py-2 px-3 text-left">بدهکار</th>
                      <th className="py-2 px-3 text-left">بستانکار</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {entry.lines.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2 px-3 font-mono text-slate-400">{l.accountCode}</td>
                        <td className="py-2 px-3 font-medium text-slate-800 dark:text-slate-200">
                          {l.accountName}
                        </td>
                        <td className="py-2 px-3 text-slate-500">{l.description || '-'}</td>
                        <td className="py-2 px-3 text-left font-mono font-medium text-blue-600">
                          {l.debit > 0 ? l.debit.toLocaleString() : '-'}
                        </td>
                        <td className="py-2 px-3 text-left font-mono font-medium text-emerald-600">
                          {l.credit > 0 ? l.credit.toLocaleString() : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50 dark:bg-slate-800/30 font-bold border-t border-slate-200 dark:border-slate-800">
                    <tr>
                      <td colSpan={3} className="py-2 px-3 text-left">
                        جمع سند:
                      </td>
                      <td className="py-2 px-3 text-left font-mono text-blue-700">
                        {entry.totalDebit.toLocaleString()}
                      </td>
                      <td className="py-2 px-3 text-left font-mono text-emerald-700">
                        {entry.totalCredit.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
