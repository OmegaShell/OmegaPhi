import React, { useState } from 'react';
import { Landmark, Users } from 'lucide-react';
import { ChartOfAccount, Party, AppSettings, JournalEntry } from '../../types/accounting';
import { calculateTrialBalance } from '../../utils/financialReports';
import { formatMoney } from '../../utils/currencyFormatter';
import { toPersianDigits } from '../../utils/dateEngine';

interface AssetsViewProps {
  accounts: ChartOfAccount[];
  parties: Party[];
  entries: JournalEntry[];
  settings: AppSettings;
}

export const AssetsView: React.FC<AssetsViewProps> = ({ accounts, parties, entries, settings }) => {
  const [filterType, setFilterType] = useState<'bank' | 'debtors' | 'creditors'>('bank');

  const trialBalance = calculateTrialBalance(entries, accounts);

  // Filter cash and bank accounts (101)
  const bankAccounts = trialBalance.filter((a) => a.code.startsWith('101') && a.level === 'detail');

  // Debtors (Party balance >= 0)
  const debtors = parties.filter((p) => p.balance >= 0);

  // Creditors (Party balance < 0)
  const creditors = parties.filter((p) => p.balance < 0);

  const num = (val: string | number) => {
    return settings.language === 'fa' ? toPersianDigits(val) : String(val);
  };

  return (
    <div className="space-y-3.5 safe-pb w-full max-w-full overflow-hidden">
      {/* Category Pills */}
      <div className="flex bg-white p-1 rounded-2xl border border-[#e7e7e7] shadow-xs">
        <button
          onClick={() => setFilterType('bank')}
          className={`flex-1 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium rounded-xl transition-all ${
            filterType === 'bank'
              ? 'bg-[#1155cc] text-white shadow-xs'
              : 'text-[#757575] hover:text-[#161616] font-light'
          }`}
        >
          بانک و صندوق
        </button>
        <button
          onClick={() => setFilterType('debtors')}
          className={`flex-1 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium rounded-xl transition-all ${
            filterType === 'debtors'
              ? 'bg-[#1155cc] text-white shadow-xs'
              : 'text-[#757575] hover:text-[#161616] font-light'
          }`}
        >
          مشتریان و مطالبات
        </button>
        <button
          onClick={() => setFilterType('creditors')}
          className={`flex-1 py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium rounded-xl transition-all ${
            filterType === 'creditors'
              ? 'bg-[#1155cc] text-white shadow-xs'
              : 'text-[#757575] hover:text-[#161616] font-light'
          }`}
        >
          بستانکاران و بدهی‌ها
        </button>
      </div>

      {/* 1. Bank & Cash */}
      {filterType === 'bank' && (
        <div className="space-y-2.5">
          {bankAccounts.map((b) => (
            <div key={b.code} className="card-metabank p-3.5 sm:p-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#eef3fd] text-[#1155cc] flex items-center justify-center shrink-0">
                  <Landmark className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-medium text-xs text-[#161616] truncate">{b.name}</h4>
                  <span className="text-[10px] text-[#757575] font-light block">کد: {num(b.code)}</span>
                </div>
              </div>

              <div className="text-left shrink-0">
                <span className="text-[9px] text-[#757575] font-light block">موجودی</span>
                <span className="font-light text-xs sm:text-sm text-[#161616]">
                  {formatMoney(b.balanceDebit - b.balanceCredit, settings.currency, settings.language)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. Debtors (مشتریان تجاری) */}
      {filterType === 'debtors' && (
        <div className="space-y-2.5">
          {debtors.map((d) => (
            <div key={d.id} className="card-metabank p-3.5 sm:p-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#eef3fd] text-[#1155cc] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-medium text-xs text-[#161616] truncate">{d.name}</h4>
                  <span className="text-[10px] text-[#757575] font-light block">{num(d.phone || d.code)}</span>
                </div>
              </div>

              <div className="text-left shrink-0 font-light">
                <span className="text-xs sm:text-sm text-blue-600 block">
                  {formatMoney(d.balance, settings.currency, settings.language)}
                </span>
                <span className="text-[9px] text-[#757575] font-light">(بدهکار به ما)</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. Creditors (تامین‌کنندگان) */}
      {filterType === 'creditors' && (
        <div className="space-y-2.5">
          {creditors.map((c) => (
            <div key={c.id} className="card-metabank p-3.5 sm:p-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#fff0f0] text-[#cc0000] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-medium text-xs text-[#161616] truncate">{c.name}</h4>
                  <span className="text-[10px] text-[#757575] font-light block">{num(c.phone || c.code)}</span>
                </div>
              </div>

              <div className="text-left shrink-0 font-light">
                <span className="text-xs sm:text-sm text-rose-600 block">
                  {formatMoney(Math.abs(c.balance), settings.currency, settings.language)}
                </span>
                <span className="text-[9px] text-[#757575] font-light">(طلبکار از ما)</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
