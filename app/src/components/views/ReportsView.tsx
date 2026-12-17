import React, { useState } from 'react';
import { Printer, FileSpreadsheet } from 'lucide-react';
import { ChartOfAccount, JournalEntry, AppSettings } from '../../types/accounting';
import {
  calculateTrialBalance,
  calculateIncomeStatement,
  calculateBalanceSheet,
} from '../../utils/financialReports';
import { formatMoney, formatNumber } from '../../utils/currencyFormatter';
import { exportToCSV } from '../../utils/exportImport';
import { toPersianDigits } from '../../utils/dateEngine';

interface ReportsViewProps {
  entries: JournalEntry[];
  accounts: ChartOfAccount[];
  settings: AppSettings;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ entries, accounts, settings }) => {
  const [reportTab, setReportTab] = useState<'balanceSheet' | 'incomeStatement' | 'trialBalance'>(
    'balanceSheet'
  );

  const trialBalance = calculateTrialBalance(entries, accounts);
  const incomeStatement = calculateIncomeStatement(trialBalance);
  const balanceSheet = calculateBalanceSheet(trialBalance, incomeStatement);

  const handlePrint = () => {
    window.print();
  };

  const fmt = (val: number) => {
    const formatted = Math.abs(Math.round(val)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return settings.language === 'fa' ? toPersianDigits(formatted) : formatted;
  };

  const handleExportCSV = () => {
    if (reportTab === 'balanceSheet') {
      const rows = [
        ['صورت وضعیت مالی (ترازنامه)', settings.companyName, `سال مالی ${settings.fiscalYear}`],
        [''],
        ['سرفصل', 'مبلغ'],
        ...balanceSheet.currentAssets.map((a) => [a.name, a.amount]),
        ['جمع دارایی‌های جاری', balanceSheet.totalCurrentAssets],
        ...balanceSheet.nonCurrentAssets.map((a) => [a.name, a.amount]),
        ['جمع کل دارایی‌ها', balanceSheet.totalAssets],
        [''],
        ...balanceSheet.currentLiabilities.map((l) => [l.name, l.amount]),
        ['جمع کل بدهی‌ها', balanceSheet.totalLiabilities],
        ['سود خالص دوره جاری', balanceSheet.currentPeriodProfit],
        ['جمع کل حقوق مالکانه', balanceSheet.totalEquity],
      ];
      exportToCSV(`Balance_Sheet_${settings.fiscalYear}`, rows);
    } else {
      const rows = [
        ['صورت سود و زیان جامع', settings.companyName, `سال مالی ${settings.fiscalYear}`],
        [''],
        ['سرفصل', 'مبلغ'],
        ['درآمدهای عملیاتی', incomeStatement.operatingRevenue],
        ['بهای تمام شده', -incomeStatement.cogs],
        ['سود ناخالص', incomeStatement.grossProfit],
        ['هزینه‌های اداری و عمومی', -incomeStatement.operatingExpenses],
        ['سود خالص دوره', incomeStatement.netProfit],
      ];
      exportToCSV(`Income_Statement_${settings.fiscalYear}`, rows);
    }
  };

  return (
    <div className="space-y-3.5 safe-pb w-full max-w-full overflow-hidden">
      {/* Top Segmented Controls */}
      <div className="flex bg-white p-1 rounded-2xl border border-[#e7e7e7] shadow-xs">
        <button
          onClick={() => setReportTab('balanceSheet')}
          className={`flex-1 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium rounded-xl transition-all ${
            reportTab === 'balanceSheet'
              ? 'bg-[#1155cc] text-white shadow-xs'
              : 'text-[#757575] hover:text-[#161616] font-light'
          }`}
        >
          ترازنامه
        </button>
        <button
          onClick={() => setReportTab('incomeStatement')}
          className={`flex-1 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium rounded-xl transition-all ${
            reportTab === 'incomeStatement'
              ? 'bg-[#1155cc] text-white shadow-xs'
              : 'text-[#757575] hover:text-[#161616] font-light'
          }`}
        >
          سود و زیان (P&L)
        </button>
        <button
          onClick={() => setReportTab('trialBalance')}
          className={`flex-1 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium rounded-xl transition-all ${
            reportTab === 'trialBalance'
              ? 'bg-[#1155cc] text-white shadow-xs'
              : 'text-[#757575] hover:text-[#161616] font-light'
          }`}
        >
          تراز آزمایشی
        </button>
      </div>

      {/* Export Bar */}
      <div className="flex justify-between items-center px-1">
        <span className="text-[10px] sm:text-[11px] font-light text-[#757575]">
          منطبق با استاندارد IFRS و مصوب سازمان حسابرسی
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#e7e7e7] text-xs font-medium text-[#161616] hover:bg-[#f2f4f8]"
          >
            <Printer className="w-3.5 h-3.5" />
            چاپ
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#eef3fd] text-[#1155cc] text-xs font-medium hover:bg-[#dbe7fb]"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            اکسل
          </button>
        </div>
      </div>

      {/* 1. BALANCE SHEET */}
      {reportTab === 'balanceSheet' && (
        <div className="space-y-2.5">
          {/* Assets Section */}
          <div className="card-metabank p-4 sm:p-5 space-y-2.5">
            <div className="flex justify-between items-center pb-2 border-b border-[#e7e7e7]">
              <h3 className="font-semibold text-xs text-[#161616]">دارایی‌های جاری و غیرجاری</h3>
              <span className="text-xs font-light text-[#1155cc]">
                {formatMoney(balanceSheet.totalAssets, settings.currency, settings.language)}
              </span>
            </div>

            <div className="divide-y divide-[#f0f0f0] text-xs">
              {balanceSheet.currentAssets.map((a) => (
                <div key={a.code} className="py-1.5 flex justify-between font-light">
                  <span className="text-[#757575]">{a.name}</span>
                  <span className="font-light">{fmt(a.amount)}</span>
                </div>
              ))}
              {balanceSheet.nonCurrentAssets.map((a) => (
                <div key={a.code} className="py-1.5 flex justify-between font-light">
                  <span className="text-[#757575]">{a.name}</span>
                  <span className="font-light">{fmt(a.amount)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Liabilities & Equity Section */}
          <div className="card-metabank p-4 sm:p-5 space-y-2.5">
            <div className="flex justify-between items-center pb-2 border-b border-[#e7e7e7]">
              <h3 className="font-semibold text-xs text-[#161616]">بدهی‌ها و حقوق صاحبان سهام</h3>
              <span className="text-xs font-light text-emerald-600">
                {formatMoney(balanceSheet.totalLiabilitiesAndEquity, settings.currency, settings.language)}
              </span>
            </div>

            <div className="divide-y divide-[#f0f0f0] text-xs">
              {balanceSheet.currentLiabilities.map((l) => (
                <div key={l.code} className="py-1.5 flex justify-between font-light">
                  <span className="text-[#757575]">{l.name}</span>
                  <span className="font-light text-rose-600">{fmt(l.amount)}</span>
                </div>
              ))}
              {balanceSheet.equityItems.map((e) => (
                <div key={e.code} className="py-1.5 flex justify-between font-light">
                  <span className="text-[#757575]">{e.name}</span>
                  <span className="font-light">{fmt(e.amount)}</span>
                </div>
              ))}
              <div className="py-2 flex justify-between font-medium text-emerald-600">
                <span>سود خالص دوره جاری:</span>
                <span className="font-light">{fmt(balanceSheet.currentPeriodProfit)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. INCOME STATEMENT */}
      {reportTab === 'incomeStatement' && (
        <div className="card-metabank p-4 sm:p-5 space-y-2.5">
          <div className="flex justify-between items-center pb-2 border-b border-[#e7e7e7]">
            <h3 className="font-semibold text-xs text-[#161616]">صورت سود و زیان دوره جاری</h3>
            <span className="text-xs font-light text-emerald-600">
              سود: {formatMoney(incomeStatement.netProfit, settings.currency, settings.language)}
            </span>
          </div>

          <div className="divide-y divide-[#f0f0f0] text-xs">
            <div className="py-2 flex justify-between font-medium">
              <span>درآمدهای عملیاتی و فروش</span>
              <span className="font-light text-emerald-600">
                {fmt(incomeStatement.operatingRevenue)}
              </span>
            </div>
            <div className="py-2 flex justify-between text-[#757575] font-light">
              <span>کسر می‌شود: بهای تمام شده کالای فروش رفته</span>
              <span className="font-light text-rose-600">({fmt(incomeStatement.cogs)})</span>
            </div>
            <div className="py-2 flex justify-between font-medium bg-[#f7f7f8] px-2 rounded-lg">
              <span>سود ناخالص عملیاتی (Gross Profit)</span>
              <span className="font-light">{fmt(incomeStatement.grossProfit)}</span>
            </div>
            <div className="py-2 flex justify-between text-[#757575] font-light">
              <span>کسر می‌شود: هزینه‌های عمومی و حقوق</span>
              <span className="font-light text-rose-600">({fmt(incomeStatement.operatingExpenses)})</span>
            </div>
            <div className="py-2.5 flex justify-between font-semibold text-xs sm:text-sm bg-[#eef3fd] text-[#1155cc] px-3 rounded-xl mt-2">
              <span>سود خالص نهایی دوره (Net Profit)</span>
              <span className="font-light">{fmt(incomeStatement.netProfit)}</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. TRIAL BALANCE */}
      {reportTab === 'trialBalance' && (
        <div className="card-metabank p-3 sm:p-4 overflow-x-auto">
          <table className="w-full text-right text-[10px] sm:text-[11px] min-w-[300px]">
            <thead>
              <tr className="text-[#757575] border-b border-[#e7e7e7] font-light">
                <th className="pb-1.5 font-light">کد</th>
                <th className="pb-1.5 font-light">عنوان حساب</th>
                <th className="pb-1.5 text-left font-light">مانده بدهکار</th>
                <th className="pb-1.5 text-left font-light">مانده بستانکار</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f0f0]">
              {trialBalance
                .filter((r) => r.level === 'control' || r.level === 'subsidiary')
                .map((row) => (
                  <tr key={row.code}>
                    <td className="py-1.5 font-light text-[#757575]">
                      {settings.language === 'fa' ? toPersianDigits(row.code) : row.code}
                    </td>
                    <td className="py-1.5 font-light text-[#161616]">{row.name}</td>
                    <td className="py-1.5 text-left font-light text-blue-600">
                      {row.balanceDebit > 0 ? fmt(row.balanceDebit) : '-'}
                    </td>
                    <td className="py-1.5 text-left font-light text-emerald-600">
                      {row.balanceCredit > 0 ? fmt(row.balanceCredit) : '-'}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
