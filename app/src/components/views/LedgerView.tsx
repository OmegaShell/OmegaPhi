import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { JournalEntry, AppSettings } from '../../types/accounting';
import { formatMoney } from '../../utils/currencyFormatter';
import { formatDateByCalendar, toPersianDigits } from '../../utils/dateEngine';

interface LedgerViewProps {
  entries: JournalEntry[];
  settings: AppSettings;
  onOpenNewVoucher: () => void;
}

export const LedgerView: React.FC<LedgerViewProps> = ({ entries, settings, onOpenNewVoucher }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const fmt = (val: number) => {
    const formatted = Math.abs(Math.round(val)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return settings.language === 'fa' ? toPersianDigits(formatted) : formatted;
  };

  return (
    <div className="space-y-3.5 safe-pb w-full max-w-full overflow-hidden">
      {/* Header bar */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#161616]">دفتر روزنامه اسناد دوبل</h2>
          <p className="text-[10px] sm:text-[11px] text-[#757575] font-light">ترتیب زمانی رویدادهای مالی ثبت‌شده</p>
        </div>
        <button
          onClick={onOpenNewVoucher}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#1155cc] text-white text-xs font-medium shadow-xs active:scale-95 transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          ثبت سند
        </button>
      </div>

      <div className="space-y-2.5">
        {entries.map((entry) => {
          const isExpanded = expandedId === entry.id;
          const vNumStr = settings.language === 'fa' ? toPersianDigits(entry.voucherNumber) : entry.voucherNumber;
          const linesCountStr = settings.language === 'fa' ? toPersianDigits(entry.lines.length) : entry.lines.length;

          return (
            <div
              key={entry.id}
              className="card-metabank overflow-hidden transition-all duration-200"
            >
              <div
                onClick={() => toggleExpand(entry.id)}
                className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-[#fafafb] transition-colors gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-[#eef3fd] text-[#1155cc] font-light text-[11px] flex items-center justify-center shrink-0">
                    #{vNumStr}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-medium text-xs text-[#161616] truncate">
                      {entry.description}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[9px] sm:text-[10px] text-[#757575] font-light truncate">
                      <span>{formatDateByCalendar(entry.date, settings.calendar, settings.language)}</span>
                      <span>•</span>
                      <span>{linesCountStr} آرتیکل</span>
                      <span>•</span>
                      <span className="text-emerald-600 font-medium">ثبت قطعی</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-light text-xs sm:text-sm text-[#161616]">
                    {formatMoney(entry.totalDebit, settings.currency, settings.language)}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-[#757575]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#757575]" />
                  )}
                </div>
              </div>

              {/* Accordion Double-Entry Details */}
              {isExpanded && (
                <div className="border-t border-[#e7e7e7] bg-[#f7f7f8] p-3 text-xs overflow-x-auto">
                  <table className="w-full text-right text-[10px] sm:text-[11px] min-w-[280px]">
                    <thead>
                      <tr className="text-[#757575] border-b border-[#e7e7e7] font-light">
                        <th className="pb-1.5 font-light">کد و حساب</th>
                        <th className="pb-1.5 font-light">شرح</th>
                        <th className="pb-1.5 text-left font-light">بدهکار</th>
                        <th className="pb-1.5 text-left font-light">بستانکار</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e7e7e7]">
                      {entry.lines.map((l) => (
                        <tr key={l.id}>
                          <td className="py-1.5 text-[#161616]">
                            <span className="font-light text-[10px] text-[#757575] ml-1">
                              {settings.language === 'fa' ? toPersianDigits(l.accountCode) : l.accountCode}
                            </span>
                            <span className="font-light">{l.accountName}</span>
                          </td>
                          <td className="py-1.5 text-[#757575] font-light">{l.description || '-'}</td>
                          <td className="py-1.5 text-left font-light text-blue-600">
                            {l.debit > 0 ? fmt(l.debit) : '-'}
                          </td>
                          <td className="py-1.5 text-left font-light text-emerald-600">
                            {l.credit > 0 ? fmt(l.credit) : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
