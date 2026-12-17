import React, { useState } from 'react';
import { X, Search, Plus, Folder, FileCode, CheckCircle2 } from 'lucide-react';
import { ChartOfAccount, AccountGroup } from '../types/accounting';

interface ChartOfAccountsModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: ChartOfAccount[];
  onAddAccount: (account: ChartOfAccount) => void;
}

export const ChartOfAccountsModal: React.FC<ChartOfAccountsModalProps> = ({
  isOpen,
  onClose,
  accounts,
  onAddAccount,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [isAddOpen, setIsAddOpen] = useState(false);

  // New account form state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [group, setGroup] = useState<AccountGroup>('ASSET');
  const [level, setLevel] = useState<'subsidiary' | 'detail'>('detail');
  const [normalBalance, setNormalBalance] = useState<'debit' | 'credit'>('debit');

  if (!isOpen) return null;

  const filteredAccounts = accounts.filter((acc) => {
    const matchesSearch =
      acc.code.includes(searchTerm) ||
      acc.name.includes(searchTerm) ||
      acc.nameEn.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGroup = selectedGroup === 'ALL' || acc.group === selectedGroup;
    return matchesSearch && matchesGroup;
  });

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !name) return;

    const newAcc: ChartOfAccount = {
      code,
      name,
      nameEn: nameEn || name,
      group,
      level,
      normalBalance,
    };

    onAddAccount(newAcc);
    setIsAddOpen(false);
    setCode('');
    setName('');
    setNameEn('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              کدینگ استاندارد حساب‌ها (Chart of Accounts)
            </h3>
            <p className="text-xs text-slate-500">
              سلسله‌مراتب حساب‌های گروه، کل، معین و تفصیلی مطابق IFRS و سازمان حسابرسی
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters & Actions */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex items-center gap-2 flex-1 max-w-sm">
            <div className="relative w-full">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
              <input
                type="text"
                placeholder="جستجوی کد یا نام حساب..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-3 pr-8 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
            >
              <option value="ALL">همه گروه‌ها</option>
              <option value="ASSET">۱. دارایی‌ها (Assets)</option>
              <option value="LIABILITY">۲. بدهی‌ها (Liabilities)</option>
              <option value="EQUITY">۳. حقوق مالکانه (Equity)</option>
              <option value="REVENUE">۴. درآمدها (Revenue)</option>
              <option value="EXPENSE">۵. هزینه‌ها (Expenses)</option>
            </select>

            <button
              onClick={() => setIsAddOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              تعریف حساب جدید
            </button>
          </div>
        </div>

        {/* Tree Table */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                <tr>
                  <th className="py-2.5 px-3">کد حساب</th>
                  <th className="py-2.5 px-3">عنوان فارسی</th>
                  <th className="py-2.5 px-3">عنوان لاتین (IFRS)</th>
                  <th className="py-2.5 px-3">سطح حساب</th>
                  <th className="py-2.5 px-3 text-center">ماهیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredAccounts.map((acc) => (
                  <tr
                    key={acc.code}
                    className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                      acc.level === 'group'
                        ? 'font-black bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white'
                        : acc.level === 'control'
                        ? 'font-bold text-slate-800 dark:text-slate-200'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono">{acc.code}</td>
                    <td className="py-2.5 px-3">
                      <div
                        className="flex items-center gap-1.5"
                        style={{
                          paddingRight:
                            acc.level === 'group'
                              ? '0'
                              : acc.level === 'control'
                              ? '15px'
                              : acc.level === 'subsidiary'
                              ? '30px'
                              : '45px',
                        }}
                      >
                        {acc.level === 'detail' ? (
                          <FileCode className="w-3.5 h-3.5 text-slate-400" />
                        ) : (
                          <Folder className="w-3.5 h-3.5 text-amber-500" />
                        )}
                        <span>{acc.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400">{acc.nameEn}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {acc.level === 'group'
                          ? 'گروه'
                          : acc.level === 'control'
                          ? 'حساب کل'
                          : acc.level === 'subsidiary'
                          ? 'حساب معین'
                          : 'حساب تفصیلی'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          acc.normalBalance === 'debit'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                        }`}
                      >
                        {acc.normalBalance === 'debit' ? 'بدهکار' : 'بستانکار'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal: Add Account Form */}
        {isAddOpen && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 w-full max-w-md border border-slate-200 dark:border-slate-800 space-y-4 text-xs">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                تعریف سرفصل حساب جدید در کدینگ
              </h4>
              <form onSubmit={handleCreateAccount} className="space-y-3">
                <div>
                  <label className="block font-semibold mb-1">کد حساب</label>
                  <input
                    type="text"
                    placeholder="مثال: 10105"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    required
                    className="w-full px-3 py-1.5 font-mono border rounded-xl dark:bg-slate-800 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">نام حساب (فارسی)</label>
                  <input
                    type="text"
                    placeholder="مثال: حساب بانک ملت"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-3 py-1.5 border rounded-xl dark:bg-slate-800 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">نام لاتین (اختیاری)</label>
                  <input
                    type="text"
                    placeholder="Mellat Bank Account"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    className="w-full px-3 py-1.5 font-mono border rounded-xl dark:bg-slate-800 dark:border-slate-700"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold mb-1">گروه اصلی</label>
                    <select
                      value={group}
                      onChange={(e) => setGroup(e.target.value as AccountGroup)}
                      className="w-full px-3 py-1.5 border rounded-xl dark:bg-slate-800 dark:border-slate-700"
                    >
                      <option value="ASSET">دارایی</option>
                      <option value="LIABILITY">بدهی</option>
                      <option value="EQUITY">سرمایه</option>
                      <option value="REVENUE">درآمد</option>
                      <option value="EXPENSE">هزینه</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">سطح</label>
                    <select
                      value={level}
                      onChange={(e) => setLevel(e.target.value as any)}
                      className="w-full px-3 py-1.5 border rounded-xl dark:bg-slate-800 dark:border-slate-700"
                    >
                      <option value="subsidiary">معین</option>
                      <option value="detail">تفصیلی</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="px-4 py-1.5 rounded-xl border text-slate-600"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white font-bold"
                  >
                    ذخیره حساب
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
