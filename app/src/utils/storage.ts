import { queueSnapshot } from '../services/persistence';
import {
  AppSettings,
  ChartOfAccount,
  JournalEntry,
  Party,
  PersonalTransaction,
  PersonalWallet,
  Invoice,
} from '../types/accounting';
import { DEFAULT_CHART_OF_ACCOUNTS } from './coaDefaults';
import { getCurrentJalaliDate } from './dateEngine';

const STORAGE_KEYS = {
  SETTINGS: 'hesabdar_settings',
  COA: 'hesabdar_coa',
  JOURNAL: 'hesabdar_journal',
  PARTIES: 'hesabdar_parties',
  INVOICES: 'hesabdar_invoices',
  PERSONAL_WALLETS: 'hesabdar_personal_wallets',
  PERSONAL_TXNS: 'hesabdar_personal_txns',
};

export const DEFAULT_SETTINGS: AppSettings = {
  calendar: 'jalali',
  language: 'fa',
  jurisdiction: 'ir',
  currency: 'TOMAN',
  mode: 'corporate',
  fiscalYear: 1403,
  vatRate: 10,
  companyName: '',
  economicNumber: '',
  nationalId: '',
  googleSyncEnabled: false,
  lastBackupDate: '',
};

export const INITIAL_PARTIES: Party[] = [];

export const INITIAL_JOURNAL_ENTRIES: JournalEntry[] = [];

export const INITIAL_WALLETS: PersonalWallet[] = [];

export const INITIAL_PERSONAL_TXNS: PersonalTransaction[] = [];

export function loadSettings(): AppSettings {
  const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
}

export function saveSettings(settings: AppSettings) {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  queueSnapshot();
}

export function loadCOA(): ChartOfAccount[] {
  const saved = localStorage.getItem(STORAGE_KEYS.COA);
  return saved ? JSON.parse(saved) : DEFAULT_CHART_OF_ACCOUNTS;
}

export function saveCOA(coa: ChartOfAccount[]) {
  localStorage.setItem(STORAGE_KEYS.COA, JSON.stringify(coa));
  queueSnapshot();
}

export function loadJournalEntries(): JournalEntry[] {
  const saved = localStorage.getItem(STORAGE_KEYS.JOURNAL);
  return saved ? JSON.parse(saved) : INITIAL_JOURNAL_ENTRIES;
}

export function saveJournalEntries(entries: JournalEntry[]) {
  localStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(entries));
  queueSnapshot();
}

export function loadParties(): Party[] {
  const saved = localStorage.getItem(STORAGE_KEYS.PARTIES);
  return saved ? JSON.parse(saved) : INITIAL_PARTIES;
}

export function saveParties(parties: Party[]) {
  localStorage.setItem(STORAGE_KEYS.PARTIES, JSON.stringify(parties));
  queueSnapshot();
}

export function loadPersonalWallets(): PersonalWallet[] {
  const saved = localStorage.getItem(STORAGE_KEYS.PERSONAL_WALLETS);
  return saved ? JSON.parse(saved) : INITIAL_WALLETS;
}

export function savePersonalWallets(wallets: PersonalWallet[]) {
  localStorage.setItem(STORAGE_KEYS.PERSONAL_WALLETS, JSON.stringify(wallets));
  queueSnapshot();
}

export function loadPersonalTransactions(): PersonalTransaction[] {
  const saved = localStorage.getItem(STORAGE_KEYS.PERSONAL_TXNS);
  return saved ? JSON.parse(saved) : INITIAL_PERSONAL_TXNS;
}

export function savePersonalTransactions(txns: PersonalTransaction[]) {
  localStorage.setItem(STORAGE_KEYS.PERSONAL_TXNS, JSON.stringify(txns));
  queueSnapshot();
}
