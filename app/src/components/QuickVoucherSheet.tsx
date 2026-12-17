import React, { useState } from 'react';
import { X, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { ChartOfAccount, JournalEntry, JournalLine, AppSettings, Party } from '../types/accounting';
import { formatDateByCalendar } from '../utils/dateEngine';

interface QuickVoucherSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: JournalEntry) => void;
  accounts: ChartOfAccount[];
  parties: Party[];
  settings: AppSettings;
  voucherNumber: number;
}

export const QuickVoucherSheet: React.FC<QuickVoucherSheetProps> = ({
  isOpen,
  onClose,
  onSave,
  accounts,
  parties,
  settings,
  voucherNumber,
}) => {
  const [description, setDescription] = useState('');
  const [dateStr, setDateStr] = useState(new Date().toISOString().slice(0, 10));
  const [isAdvanced, setIsAdvanced] = useState(false);

  // Simple mode: Debtor and Creditor
  const [debitAccountCode, setDebitAccountCode] = useState('10102'); // Bank Saman
  const [creditAccountCode, setCreditAccountCode] = useState('401'); // Sales
  const [amount, setAmount] = useState<string>('');

  // Advanced multi-line mode
  const [lines, setLines] = useState<JournalLine[]>([
    { id: '1', accountCode: '10102', accountName: 'بانک سامان - ریالی', debit: 0, credit: 0, description: '' },
    { id: '2', accountCode: '401', accountName: 'فروش کالا و محصولات', debit: 0, credit: 0, description: '' },
  ]);

  if (!isOpen) return null;

  const selectableAccounts = accounts.filter((a) => a.level === 'subsidiary' || a.level === 'detail');

  const handleSimpleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(amount);
    if (!val || val <= 0) return;

    const debAcc = accounts.find((a) => a.code === debitAccountCode);
    const credAcc = accounts.find((a) => a.code === creditAccountCode);

    const newEntry: JournalEntry = {
      id: `j-${Date.now()}`,
      voucherNumber,
      date: new Date(dateStr).toISOString(),
      jalaliDate: formatDateByCalendar(dateStr, 'jalali', 'fa'),
      gregorianDate: dateStr,
      description: description || 'سند حسابداری امگافی (OmegaPhi)',
      status: 'posted',
      fiscalYear: settings.fiscalYear,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      totalDebit: val,
      totalCredit: val,
      lines: [
        {
          id: 'l1',
          accountCode: debitAccountCode,
          accountName: debAcc?.name || 'حساب بدهکار',
          debit: val,
          credit: 0,
          description: description,
        },
        {
          id: 'l2',
          accountCode: creditAccountCode,
          accountName: credAcc?.name || 'حساب بستانکار',
          debit: 0,
          credit: val,
          description: description,
        },
      ],
    };

    onSave(newEntry);
    onClose();
    setAmount('');
    setDescription('');
  };

  const handleAddLine = () => {
    setLines([
      ...lines,
      {
        id: String(Date.now()),
        accountCode: selectableAccounts[0]?.code || '10101',
        accountName: selectableAccounts[0]?.name || '',
        debit: 0,
        credit: 0,
        description,
      },
    ]);
  };

  const handleUpdateLine = (index: number, field: keyof JournalLine, value: any) => {
    const updated = [...lines];
    if (field === 'accountCode') {
      const acc = accounts.find((a) => a.code === value);
      updated[index] = { ...updated[index], accountCode: value, accountName: acc ? acc.name : '' };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    setLines(updated);
  };

  const totalDebit = lines.reduce((sum, l) => sum + (Number(l.debit) || 0), 0);
  const totalCredit = lines.reduce((sum, l) => sum + (Number(l.credit) || 0), 0);
  const isBalanced = totalDebit === totalCredit && totalDebit > 0;

  const handleAdvancedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBalanced) return;

    const newEntry: JournalEntry = {
      id: `j-${Date.now()}`,
      voucherNumber,
      date: new Date(dateStr).toISOString(),
      jalaliDate: formatDateByCalendar(dateStr, 'jalali', 'fa'),
      gregorianDate: dateStr,
      description: description || 'سند مرکب دوبل',
      status: 'posted',
      fiscalYear: settings.fiscalYear,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      totalDebit,
      totalCredit,
      lines: lines.map((l) => ({
        ...l,
        debit: Number(l.debit) || 0,
        credit: Number(l.credit) || 0,
      })),
    };

    onSave(newEntry);
    onClose();
    setDescription('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-t-[26px] sm:rounded-[22px] w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-200">
        {/* Sheet Top Grab Handle */}
        <div className="w-10 h-1 bg-[#d4d4d8] rounded-full mx-auto mt-2 sm:hidden" />

        {/* Header */}
        <div className="p-3.5 sm:p-4 border-b border-[#e7e7e7] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h3 className="font-semibold text-xs sm:text-sm text-[#161616]">ثبت سند حسابداری دوبل</h3>
              <span className="font-en font-light text-xs px-2 py-0.5 rounded-full bg-[#eef3fd] text-[#1155cc]">
                #{voucherNumber}
              </span>
            </div>
            <p className="text-[10px] text-[#757575] font-light mt-0.5">منطبق بر استانداردهای IFRS و حسابرسی ایران</p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsAdvanced(!isAdvanced)}
              className="text-[10px] sm:text-[11px] font-medium text-[#1155cc] bg-[#eef3fd] px-2 py-1 rounded-lg hover:bg-[#dbe7fb]"
            >
              {isAdvanced ? 'حالت سریع' : 'پیشرفته (چند سطری)'}
            </button>
            <button onClick={onClose} className="p-1 rounded-lg text-[#757575] hover:text-[#161616]">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3.5 text-xs">
          {/* Date & Description */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-medium mb-1 text-[#161616]">تاریخ سند</label>
              <input
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full px-2.5 py-1.5 sm:py-2 border border-[#e7e7e7] rounded-xl bg-[#f7f7f8] text-xs font-en font-light"
              />
              <span className="text-[9px] sm:text-[10px] text-[#757575] font-light mt-0.5 block">
                شمسی: {formatDateByCalendar(dateStr, 'jalali', 'fa')}
              </span>
            </div>
            <div>
              <label className="block font-medium mb-1 text-[#161616]">شرح کلی سند</label>
              <input
                type="text"
                placeholder="مثال: فروش خدمات"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="w-full px-2.5 py-1.5 sm:py-2 border border-[#e7e7e7] rounded-xl bg-[#f7f7f8] text-xs font-light"
              />
            </div>
          </div>

          {!isAdvanced ? (
            /* SIMPLE 2-ACCOUNT MODE */
            <form onSubmit={handleSimpleSubmit} className="space-y-3">
              <div>
                <label className="block font-medium mb-1 text-[#161616]">
                  مبلغ تراکنش ({settings.currency})
                </label>
                <input
                  type="number"
                  placeholder="مبلغ را وارد کنید..."
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-[#e7e7e7] rounded-xl bg-[#f7f7f8] text-sm font-num font-light focus:border-[#1155cc] focus:bg-white"
                />
              </div>

              {/* Debtor Account */}
              <div className="p-2.5 sm:p-3 rounded-xl bg-[#f7f7f8] border border-[#e7e7e7] space-y-1">
                <span className="text-[10px] sm:text-[11px] font-medium text-blue-700 block">
                  طرف بدهکار (دریافت‌کننده وجه / دارایی / هزینه)
                </span>
                <select
                  value={debitAccountCode}
                  onChange={(e) => setDebitAccountCode(e.target.value)}
                  className="w-full p-1.5 bg-white border border-[#e7e7e7] rounded-lg text-xs font-light"
                >
                  {selectableAccounts.map((a) => (
                    <option key={a.code} value={a.code}>
                      {a.code} - {a.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Creditor Account */}
              <div className="p-2.5 sm:p-3 rounded-xl bg-[#f7f7f8] border border-[#e7e7e7] space-y-1">
                <span className="text-[10px] sm:text-[11px] font-medium text-emerald-700 block">
                  طرف بستانکار (پرداخت‌کننده وجه / درآمد / بدهی)
                </span>
                <select
                  value={creditAccountCode}
                  onChange={(e) => setCreditAccountCode(e.target.value)}
                  className="w-full p-1.5 bg-white border border-[#e7e7e7] rounded-lg text-xs font-light"
                >
                  {selectableAccounts.map((a) => (
                    <option key={a.code} value={a.code}>
                      {a.code} - {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  className="w-full py-2.5 sm:py-3 rounded-xl bg-[#1155cc] text-white font-medium text-xs shadow-md hover:bg-[#0f49af] active:scale-98 transition-all flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  ثبت قطعی در دفتر روزنامه
                </button>
              </div>
            </form>
          ) : (
            /* ADVANCED MULTI-LINE MODE */
            <form onSubmit={handleAdvancedSubmit} className="space-y-3">
              <div className="space-y-2">
                {lines.map((line, idx) => (
                  <div key={line.id} className="p-2 rounded-xl border border-[#e7e7e7] bg-[#f7f7f8] space-y-1.5">
                    <div className="flex justify-between items-center">
                      <select
                        value={line.accountCode}
                        onChange={(e) => handleUpdateLine(idx, 'accountCode', e.target.value)}
                        className="w-full p-1 bg-white border border-[#e7e7e7] rounded-lg text-xs font-light"
                      >
                        {selectableAccounts.map((a) => (
                          <option key={a.code} value={a.code}>
                            {a.code} - {a.name}
                          </option>
                        ))}
                      </select>
                      {lines.length > 2 && (
                        <button
                          type="button"
                          onClick={() => setLines(lines.filter((_, i) => i !== idx))}
                          className="text-rose-500 p-1 mr-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder="بدهکار"
                        value={line.debit || ''}
                        onChange={(e) => handleUpdateLine(idx, 'debit', Number(e.target.value))}
                        className="p-1 bg-white border border-[#e7e7e7] rounded-lg font-num font-light text-xs"
                      />
                      <input
                        type="number"
                        placeholder="بستانکار"
                        value={line.credit || ''}
                        onChange={(e) => handleUpdateLine(idx, 'credit', Number(e.target.value))}
                        className="p-1 bg-white border border-[#e7e7e7] rounded-lg font-num font-light text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddLine}
                className="w-full py-1.5 rounded-lg border border-dashed border-[#1155cc] text-[#1155cc] font-medium text-xs flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                افزودن سطر آرتیکل
              </button>

              <div className="p-2.5 rounded-xl bg-[#eef3fd] text-[#1155cc] flex justify-between items-center font-num font-light text-xs">
                <span>جمع بدهکار: {totalDebit.toLocaleString()}</span>
                <span>جمع بستانکار: {totalCredit.toLocaleString()}</span>
              </div>

              <button
                type="submit"
                disabled={!isBalanced}
                className="w-full py-2.5 rounded-xl bg-[#1155cc] disabled:opacity-40 text-white font-medium text-xs"
              >
                ثبت قطعی سند مرکب
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
