import React, { useState } from 'react';
import { X, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { ChartOfAccount, JournalEntry, JournalLine, Party, AppSettings } from '../types/accounting';
import { getCurrentJalaliDate, formatDateByCalendar } from '../utils/dateEngine';
import { formatMoney } from '../utils/currencyFormatter';

interface JournalEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: JournalEntry) => void;
  accounts: ChartOfAccount[];
  parties: Party[];
  settings: AppSettings;
  initialVoucherNumber: number;
}

export const JournalEntryModal: React.FC<JournalEntryModalProps> = ({
  isOpen,
  onClose,
  onSave,
  accounts,
  parties,
  settings,
  initialVoucherNumber,
}) => {
  const [description, setDescription] = useState('');
  const [dateStr, setDateStr] = useState(new Date().toISOString().slice(0, 10));
  const [lines, setLines] = useState<JournalLine[]>([
    {
      id: '1',
      accountCode: '10102',
      accountName: 'بانک سامان - ریالی',
      debit: 0,
      credit: 0,
      description: '',
    },
    {
      id: '2',
      accountCode: '401',
      accountName: 'فروش کالا و محصولات',
      debit: 0,
      credit: 0,
      description: '',
    },
  ]);

  if (!isOpen) return null;

  const totalDebit = lines.reduce((sum, l) => sum + (Number(l.debit) || 0), 0);
  const totalCredit = lines.reduce((sum, l) => sum + (Number(l.credit) || 0), 0);
  const diff = Math.abs(totalDebit - totalCredit);
  const isBalanced = diff === 0 && totalDebit > 0;

  const handleAddLine = () => {
    setLines([
      ...lines,
      {
        id: String(Date.now() + Math.random()),
        accountCode: accounts[0]?.code || '10101',
        accountName: accounts[0]?.name || '',
        debit: 0,
        credit: 0,
        description: description,
      },
    ]);
  };

  const handleRemoveLine = (index: number) => {
    if (lines.length <= 2) return;
    setLines(lines.filter((_, i) => i !== index));
  };

  const handleUpdateLine = (index: number, field: keyof JournalLine, value: any) => {
    const updated = [...lines];
    if (field === 'accountCode') {
      const acc = accounts.find((a) => a.code === value);
      updated[index] = {
        ...updated[index],
        accountCode: value,
        accountName: acc ? acc.name : '',
      };
    } else if (field === 'debit') {
      const numVal = Math.max(0, Number(value) || 0);
      updated[index] = {
        ...updated[index],
        debit: numVal,
        credit: numVal > 0 ? 0 : updated[index].credit,
      };
    } else if (field === 'credit') {
      const numVal = Math.max(0, Number(value) || 0);
      updated[index] = {
        ...updated[index],
        credit: numVal,
        debit: numVal > 0 ? 0 : updated[index].debit,
      };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    setLines(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBalanced) return;

    const newEntry: JournalEntry = {
      id: `j-${Date.now()}`,
      voucherNumber: initialVoucherNumber,
      date: new Date(dateStr).toISOString(),
      jalaliDate: formatDateByCalendar(dateStr, 'jalali', 'fa'),
      gregorianDate: dateStr,
      description: description || 'سند حسابداری دستی',
      lines: lines.map((l) => ({
        ...l,
        debit: Number(l.debit) || 0,
        credit: Number(l.credit) || 0,
      })),
      status: 'posted',
      totalDebit,
      totalCredit,
      fiscalYear: settings.fiscalYear,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    onSave(newEntry);
    onClose();
  };

  // Filter only subsidiary and detail accounts for journal entries (حساب‌های معین و تفصیلی)
  const selectableAccounts = accounts.filter(
    (a) => a.level === 'subsidiary' || a.level === 'detail'
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              ثبت سند حسابداری دوطرفه (Double-Entry Voucher)
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 font-mono">
                شماره سند: #{initialVoucherNumber}
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              منطبق با استاندارد بدهکار/بستانکار IFRS و سازمان حسابرسی ایران
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                تاریخ سند
              </label>
              <input
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">
                معادل شمسی: {formatDateByCalendar(dateStr, 'jalali', 'fa')}
              </span>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                شرح کلی سند
              </label>
              <input
                type="text"
                placeholder="مثال: واریز نقدی بابت فاکتور فروش شماره ۱۰۴"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Lines Table */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="py-2.5 px-3">ردیف</th>
                    <th className="py-2.5 px-3">کد و عنوان حساب</th>
                    <th className="py-2.5 px-3">شرح آرتیکل</th>
                    <th className="py-2.5 px-3 text-left">بدهکار ({settings.currency})</th>
                    <th className="py-2.5 px-3 text-left">بستانکار ({settings.currency})</th>
                    <th className="py-2.5 px-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {lines.map((line, index) => (
                    <tr key={line.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-mono text-slate-400">{index + 1}</td>
                      <td className="py-2 px-3 min-w-[220px]">
                        <select
                          value={line.accountCode}
                          onChange={(e) => handleUpdateLine(index, 'accountCode', e.target.value)}
                          className="w-full px-2 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                        >
                          {selectableAccounts.map((acc) => (
                            <option key={acc.code} value={acc.code}>
                              {acc.code} - {acc.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2 px-3 min-w-[200px]">
                        <input
                          type="text"
                          placeholder="شرح جزئیات..."
                          value={line.description}
                          onChange={(e) => handleUpdateLine(index, 'description', e.target.value)}
                          className="w-full px-2 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                        />
                      </td>
                      <td className="py-2 px-3 min-w-[130px]">
                        <input
                          type="number"
                          min="0"
                          value={line.debit === 0 ? '' : line.debit}
                          onChange={(e) => handleUpdateLine(index, 'debit', e.target.value)}
                          placeholder="۰"
                          className="w-full px-2 py-1.5 text-xs text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                        />
                      </td>
                      <td className="py-2 px-3 min-w-[130px]">
                        <input
                          type="number"
                          min="0"
                          value={line.credit === 0 ? '' : line.credit}
                          onChange={(e) => handleUpdateLine(index, 'credit', e.target.value)}
                          placeholder="۰"
                          className="w-full px-2 py-1.5 text-xs text-left font-mono bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                        />
                      </td>
                      <td className="py-2 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveLine(index)}
                          disabled={lines.length <= 2}
                          className="text-rose-500 hover:text-rose-700 disabled:opacity-30 disabled:cursor-not-allowed p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={handleAddLine}
                className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700"
              >
                <Plus className="w-4 h-4" />
                افزودن سطر آرتیکل جدید
              </button>
            </div>
          </div>

          {/* Validation & Live Balancing Bar */}
          <div
            className={`p-4 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 ${
              isBalanced
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {isBalanced ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
              )}
              <div>
                <span className="font-bold text-xs block">
                  {isBalanced
                    ? 'سند کاملاً متوازن است (مجموع بدهکار = مجموع بستانکار)'
                    : `سند ناهمتراز است! اختلاف تراز: ${formatMoney(diff, settings.currency, settings.language)}`}
                </span>
                <span className="text-[11px] opacity-80 block">
                  جمع بدهکار: {formatMoney(totalDebit, settings.currency, settings.language)} | جمع بستانکار:{' '}
                  {formatMoney(totalCredit, settings.currency, settings.language)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                انصراف
              </button>
              <button
                type="submit"
                disabled={!isBalanced}
                className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl shadow-md transition-all flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                ثبت قطعی سند حسابداری
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
