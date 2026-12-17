export type CalendarType = 'jalali' | 'gregorian' | 'hijri';
export type LanguageType = 'fa' | 'en' | 'ar';
export type JurisdictionType = 'ir' | 'ifrs';
export type CurrencyCode = 'TOMAN' | 'IRR' | 'USD' | 'EUR' | 'USDT';
export type AppMode = 'corporate' | 'personal';

export type AccountGroup = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
export type NormalBalance = 'debit' | 'credit';

export interface ChartOfAccount {
  code: string;
  name: string;
  nameEn: string;
  nameAr?: string;
  group: AccountGroup;
  level: 'group' | 'control' | 'subsidiary' | 'detail'; // گروه، کل، معین، تفصیلی
  parentCode?: string;
  normalBalance: NormalBalance;
  description?: string;
  isSystem?: boolean;
}

export interface JournalLine {
  id: string;
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
  description: string;
  partyId?: string;
  partyName?: string;
  costCenter?: string;
}

export interface JournalEntry {
  id: string;
  voucherNumber: number;
  date: string; // ISO 8601 UTC timestamp
  jalaliDate: string; // e.g. 1403/08/18
  gregorianDate: string; // e.g. 2024-11-08
  description: string;
  lines: JournalLine[];
  status: 'draft' | 'posted' | 'voided';
  totalDebit: number;
  totalCredit: number;
  fiscalYear: number;
  createdAt: number;
  updatedAt: number;
}

export interface Party {
  id: string;
  code: string;
  name: string;
  type: 'customer' | 'vendor' | 'employee' | 'partner' | 'other';
  phone?: string;
  nationalId?: string;
  economicCode?: string;
  address?: string;
  creditLimit?: number;
  balance: number; // Positive = Debtor (بدهکار), Negative = Creditor (بستانکار)
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  taxAmount: number;
  totalPrice: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  partyId: string;
  partyName: string;
  type: 'sale' | 'purchase';
  items: InvoiceItem[];
  subtotal: number;
  taxTotal: number;
  discountTotal: number;
  grandTotal: number;
  status: 'draft' | 'issued' | 'paid' | 'cancelled';
  journalEntryId?: string;
}

// Personal Mode Entities
export interface PersonalWallet {
  id: string;
  name: string;
  type: 'bank' | 'cash' | 'crypto' | 'credit_card' | 'savings';
  balance: number;
  accountNumber?: string;
  currency: CurrencyCode;
  color?: string;
}

export interface PersonalTransaction {
  id: string;
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  walletId: string;
  targetWalletId?: string; // for transfers
  category: string;
  date: string; // ISO
  jalaliDate: string;
  note: string;
  tags?: string[];
  counterparty?: string;
}

export interface BudgetGoal {
  id: string;
  category: string;
  monthlyLimit: number;
  spent: number;
  color: string;
}

export interface AppSettings {
  calendar: CalendarType;
  language: LanguageType;
  jurisdiction: JurisdictionType;
  currency: CurrencyCode;
  mode: AppMode;
  fiscalYear: number;
  vatRate: number; // e.g. 10
  companyName: string;
  economicNumber?: string;
  nationalId?: string;
  googleSyncEnabled: boolean;
  lastBackupDate?: string;
}
