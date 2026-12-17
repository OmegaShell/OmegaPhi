import React, { useState, useEffect } from 'react';
import {
  loadSettings,
  saveSettings,
  loadCOA,
  saveCOA,
  loadJournalEntries,
  saveJournalEntries,
  loadParties,
  saveParties,
  loadPersonalWallets,
  savePersonalWallets,
  loadPersonalTransactions,
  savePersonalTransactions,
} from './utils/storage';
import {
  AppSettings,
  ChartOfAccount,
  JournalEntry,
  Party,
  PersonalWallet,
  PersonalTransaction,
} from './types/accounting';
import { OmegaPhiHeader } from './components/OmegaPhiHeader';
import { BottomNav, NavTab } from './components/BottomNav';
import { HomeView } from './components/views/HomeView';
import { AssetsView } from './components/views/AssetsView';
import { LedgerView } from './components/views/LedgerView';
import { ReportsView } from './components/views/ReportsView';
import { SettingsView } from './components/views/SettingsView';
import { QuickVoucherSheet } from './components/QuickVoucherSheet';
import { ChartOfAccountsModal } from './components/ChartOfAccountsModal';
import { BackupAndSyncModal } from './components/BackupAndSyncModal';
import { persistNow, capture, restoreSnapshot } from './services/persistence';

export function App() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [accounts, setAccounts] = useState<ChartOfAccount[]>(loadCOA);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(loadJournalEntries);
  const [parties, setParties] = useState<Party[]>(loadParties);
  const [wallets, setWallets] = useState<PersonalWallet[]>(loadPersonalWallets);
  const [personalTxns, setPersonalTxns] = useState<PersonalTransaction[]>(loadPersonalTransactions);

  // Active Bottom Tab
  const [activeTab, setActiveTab] = useState<NavTab>('home');

  // Modals state
  const [isVoucherSheetOpen, setIsVoucherSheetOpen] = useState(false);
  const [isCOAModalOpen, setIsCOAModalOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('dir', settings.language === 'en' ? 'ltr' : 'rtl');
    document.documentElement.setAttribute('lang', settings.language);
  }, [settings.language]);

  const handleUpdateSettings = (newPartial: Partial<AppSettings>) => {
    const updated = { ...settings, ...newPartial };
    saveSettings(updated);
    setSettings(updated);
  };

  const handleSaveJournalEntry = (entry: JournalEntry) => {
    const updated = [...journalEntries, entry];
    saveJournalEntries(updated);
    setJournalEntries(updated);
  };

  const handleAddAccount = (acc: ChartOfAccount) => {
    const updated = [...accounts, acc];
    saveCOA(updated);
    setAccounts(updated);
  };

  const handleRestoreFullData = async (restored: any) => {
    if (!restored || typeof restored !== "object") throw new Error("invalid backup");
    for (const key of ["journalEntries","chartOfAccounts","parties","personalWallets","personalTransactions"]) if (key in restored && !Array.isArray(restored[key])) throw new Error("invalid backup");
    if ("settings" in restored && (!restored.settings || typeof restored.settings !== "object" || Array.isArray(restored.settings))) throw new Error("invalid settings");
    if (!window.confirm("اطلاعات هم‌نام با فایل پشتیبان جایگزین شوند؟")) throw new Error("restore cancelled");
    const snapshot = capture();
    const mapping = {journalEntries:"hesabdar_journal",chartOfAccounts:"hesabdar_coa",parties:"hesabdar_parties",personalWallets:"hesabdar_personal_wallets",personalTransactions:"hesabdar_personal_txns",settings:"hesabdar_settings",invoices:"hesabdar_invoices"};
    for (const [field,key] of Object.entries(mapping)) if (field in restored) snapshot.data[key]=JSON.stringify(restored[field]);
    await restoreSnapshot(snapshot);
    setJournalEntries(loadJournalEntries()); setAccounts(loadCOA()); setParties(loadParties()); setWallets(loadPersonalWallets()); setPersonalTxns(loadPersonalTransactions()); setSettings(loadSettings());
  };

  const nextVoucherNumber =
    journalEntries.length > 0
      ? Math.max(...journalEntries.map((e) => e.voucherNumber || 0)) + 1
      : 1;

  return (
    <div className="min-h-screen bg-[#f7f7f8] text-[#161616] flex flex-col font-sans transition-colors duration-200">
      {/* Sleek MetaBank Header with ΩΦ brand mark & 4-color stripe */}
      <OmegaPhiHeader
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenSettings={() => setActiveTab('settings')}
      />

      {/* Main Single Column Container (Max Width 640px for ideal Mobile & Tablet App feeling) */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 pt-3.5">
        {activeTab === 'home' && (
          <HomeView
            entries={journalEntries}
            accounts={accounts}
            settings={settings}

            onOpenNewVoucher={() => setIsVoucherSheetOpen(true)}
            onNavigateToTab={setActiveTab}
            onOpenBankImport={() => setIsBackupModalOpen(true)}
          />
        )}

        {activeTab === 'assets' && (
          <AssetsView
            accounts={accounts}
            parties={parties}
            entries={journalEntries}
            settings={settings}
          />
        )}

        {activeTab === 'ledger' && (
          <LedgerView
            entries={journalEntries}
            settings={settings}
            onOpenNewVoucher={() => setIsVoucherSheetOpen(true)}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            entries={journalEntries}
            accounts={accounts}
            settings={settings}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}


            onUpdateSettings={handleUpdateSettings}
            onOpenCOA={() => setIsCOAModalOpen(true)}


            data={{
              journalEntries,
              parties,
              chartOfAccounts: accounts,
              personalWallets: wallets,
              personalTransactions: personalTxns,
              settings,
            }}
            onRestoreData={handleRestoreFullData}
          />
        )}
      </main>

      {/* Floating 5-Tab Bottom Navigation Bar */}
      <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />

      {/* Quick Voucher Modal / Bottom Sheet */}
      <QuickVoucherSheet
        isOpen={isVoucherSheetOpen}
        onClose={() => setIsVoucherSheetOpen(false)}
        onSave={handleSaveJournalEntry}
        accounts={accounts}
        parties={parties}
        settings={settings}
        voucherNumber={nextVoucherNumber}
      />

      {/* Chart of Accounts Modal */}
      <ChartOfAccountsModal
        isOpen={isCOAModalOpen}
        onClose={() => setIsCOAModalOpen(false)}
        accounts={accounts}
        onAddAccount={handleAddAccount}
      />

      {/* Bank Statement & Drive Backup Modal */}
      <BackupAndSyncModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        data={{
          journalEntries,
          parties,
          chartOfAccounts: accounts,
          personalTransactions: personalTxns,
          personalWallets: wallets,
        }}
        onRestoreData={handleRestoreFullData}
      />

    </div>
  );
}

export default App;
