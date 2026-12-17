import React, { useState } from 'react';
import {
  Wallet,
  ArrowUpCircle,
  ArrowDownCircle,
  Repeat,
  Plus,
  CreditCard,
  PiggyBank,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { PersonalTransaction, PersonalWallet, AppSettings } from '../types/accounting';
import { formatMoney } from '../utils/currencyFormatter';
import { formatDateByCalendar, getCurrentJalaliDate } from '../utils/dateEngine';

interface PersonalFinanceViewProps {
  wallets: PersonalWallet[];
  transactions: PersonalTransaction[];
  settings: AppSettings;
  onAddTransaction: (txn: PersonalTransaction) => void;
  onDeleteTransaction: (id: string) => void;
  onAddWallet: (wallet: PersonalWallet) => void;
}

export const PersonalFinanceView: React.FC<PersonalFinanceViewProps> = ({
  wallets,
  transactions,
  settings,
  onAddTransaction,
  onDeleteTransaction,
  onAddWallet,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [txnType, setTxnType] = useState<'expense' | 'income' | 'transfer'>('expense');
  const [amount, setAmount] = useState<string>('');
  const [selectedWalletId, setSelectedWalletId] = useState<string>(wallets[0]?.id || '');
  const [targetWalletId, setTargetWalletId] = useState<string>(wallets[1]?.id || '');
  const [category, setCategory] = useState<string>('خرید و مصارف روزمره');
  const [note, setNote] = useState<string>('');

  const totalNetWorth = wallets.reduce((sum, w) => sum + w.balance, 0);

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const handleSaveTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0) return;

    const newTxn: PersonalTransaction = {
      id: `pt-${Date.now()}`,
      type: txnType,
      amount: num,
      walletId: selectedWalletId,
      targetWalletId: txnType === 'transfer' ? targetWalletId : undefined,
      category,
      date: new Date().toISOString(),
      jalaliDate: getCurrentJalaliDate(),
      note: note || (txnType === 'expense' ? 'هزینه روزمره' : 'درآمد'),
    };

    onAddTransaction(newTxn);
    setIsModalOpen(false);
    setAmount('');
    setNote('');
  };

  const categories = [
    'حقوق و دستمزد',
    'پروژه فریلنسری',
    'خرید و مصارف روزمره',
    'اجاره و قبوض',
    'کافه و رستوران',
    'حمل و نقل و اسنپ',
    'سرمایه‌گذاری و طلا',
    'پزشکی و درمان',
    'تفریح و سرگرمی',
    'سایر',
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner: Total Personal Net Worth */}
      <div className="bg-gradient-to-r from-teal-800 to-emerald-900 text-white rounded-2xl p-6 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-semibold text-teal-200">دارایی کل در دسترس (Net Worth)</span>
          <h1 className="text-2xl md:text-3xl font-black mt-1 font-mono">
            {formatMoney(totalNetWorth, settings.currency, settings.language)}
          </h1>
          <p className="text-xs text-teal-100/80 mt-1">
            مجموع موجودی {wallets.length} حساب بانکی، صندوق و کیف پول نقدی
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-white text-teal-900 hover:bg-teal-50 text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4 text-emerald-600" />
          ثبت دخل یا خرج جدید
        </button>
      </div>

      {/* Monthly Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600">
            <ArrowUpCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">مجموع دریافتی‌های ماه</span>
            <div className="text-lg font-bold text-emerald-600 font-mono">
              {formatMoney(totalIncome, settings.currency, settings.language)}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600">
            <ArrowDownCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">مجموع هزینه‌های ماه</span>
            <div className="text-lg font-bold text-rose-600 font-mono">
              {formatMoney(totalExpense, settings.currency, settings.language)}
            </div>
          </div>
        </div>
      </div>

      {/* Wallets & Bank Cards Grid */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Wallet className="w-4 h-4 text-teal-600" />
          کارت‌ها و حساب‌های مالی من
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {wallets.map((wallet) => (
            <div
              key={wallet.id}
              className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-4 rounded-2xl shadow-md border border-slate-700/50 flex flex-col justify-between h-36 relative overflow-hidden"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[11px] text-slate-400 font-medium">{wallet.name}</span>
                  <div className="text-base font-bold font-mono mt-1">
                    {formatMoney(wallet.balance, wallet.currency, settings.language)}
                  </div>
                </div>
                <CreditCard className="w-5 h-5 text-teal-400" />
              </div>

              <div className="text-[11px] text-slate-400 font-mono tracking-wider">
                {wallet.accountNumber || 'حساب نقدی / صندوق'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
          تراکنش‌های اخیر من
        </h3>

        <div className="space-y-3">
          {transactions.map((txn) => {
            const wallet = wallets.find((w) => w.id === txn.walletId);
            return (
              <div
                key={txn.id}
                className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-xl ${
                      txn.type === 'income'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                        : txn.type === 'expense'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
                        : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                    }`}
                  >
                    {txn.type === 'income' ? (
                      <ArrowUpCircle className="w-4 h-4" />
                    ) : txn.type === 'expense' ? (
                      <ArrowDownCircle className="w-4 h-4" />
                    ) : (
                      <Repeat className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white block">
                      {txn.category}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {txn.note} • {wallet?.name || 'کیف پول'} •{' '}
                      {formatDateByCalendar(txn.date, settings.calendar, settings.language)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono font-bold ${
                      txn.type === 'income'
                        ? 'text-emerald-600'
                        : txn.type === 'expense'
                        ? 'text-rose-600'
                        : 'text-blue-600'
                    }`}
                  >
                    {txn.type === 'income' ? '+' : txn.type === 'expense' ? '-' : ''}
                    {formatMoney(txn.amount, settings.currency, settings.language)}
                  </span>
                  <button
                    onClick={() => onDeleteTransaction(txn.id)}
                    className="text-slate-400 hover:text-rose-500 p-1 rounded-md"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal: New Personal Transaction */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              ثبت سریع دخل و خرج شخصی
            </h3>

            {/* Type Switcher */}
            <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              <button
                type="button"
                onClick={() => setTxnType('expense')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  txnType === 'expense'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                هزینه (خرج)
              </button>
              <button
                type="button"
                onClick={() => setTxnType('income')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  txnType === 'income'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                درآمد (دخل)
              </button>
              <button
                type="button"
                onClick={() => setTxnType('transfer')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  txnType === 'transfer'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                انتقال کارت به کارت
              </button>
            </div>

            <form onSubmit={handleSaveTransaction} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  مبلغ ({settings.currency})
                </label>
                <input
                  type="number"
                  placeholder="مثال: ۱۲۰۰۰۰"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  حساب / کارت بانکی مبدا
                </label>
                <select
                  value={selectedWalletId}
                  onChange={(e) => setSelectedWalletId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} (موجودی: {w.balance.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              {txnType === 'transfer' && (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    کارت یا حساب مقصد
                  </label>
                  <select
                    value={targetWalletId}
                    onChange={(e) => setTargetWalletId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                  >
                    {wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {txnType !== 'transfer' && (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    دسته‌بندی
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  یادداشت / بابت چه کاری؟
                </label>
                <input
                  type="text"
                  placeholder="توضیح کوتاه..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 font-medium text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md"
                >
                  ثبت تراکنش
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
