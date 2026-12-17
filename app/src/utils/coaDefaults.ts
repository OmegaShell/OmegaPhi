import { ChartOfAccount } from '../types/accounting';

export const DEFAULT_CHART_OF_ACCOUNTS: ChartOfAccount[] = [
  // 1: دارایی‌ها (Assets)
  { code: '1', name: 'دارایی‌ها', nameEn: 'Assets', group: 'ASSET', level: 'group', normalBalance: 'debit', isSystem: true },
  { code: '10', name: 'دارایی‌های جاری', nameEn: 'Current Assets', group: 'ASSET', level: 'control', parentCode: '1', normalBalance: 'debit', isSystem: true },
  { code: '101', name: 'موجودی نقد و بانک', nameEn: 'Cash and Cash Equivalents', group: 'ASSET', level: 'subsidiary', parentCode: '10', normalBalance: 'debit' },
  { code: '10101', name: 'صندوق شرکت', nameEn: 'Cash on Hand', group: 'ASSET', level: 'detail', parentCode: '101', normalBalance: 'debit' },
  { code: '10102', name: 'بانک سامان - ریالی', nameEn: 'Saman Bank - IRR', group: 'ASSET', level: 'detail', parentCode: '101', normalBalance: 'debit' },
  { code: '10103', name: 'بانک ملی - جاری', nameEn: 'Melli Bank - Checking', group: 'ASSET', level: 'detail', parentCode: '101', normalBalance: 'debit' },
  { code: '10104', name: 'کیف پول ارزی / تتر', nameEn: 'Crypto / USDT Wallet', group: 'ASSET', level: 'detail', parentCode: '101', normalBalance: 'debit' },
  
  { code: '102', name: 'حساب‌ها و اسناد دریافتنی تجاری', nameEn: 'Trade Accounts Receivable', group: 'ASSET', level: 'subsidiary', parentCode: '10', normalBalance: 'debit' },
  { code: '10201', name: 'مشتریان تجاری', nameEn: 'Trade Debtors', group: 'ASSET', level: 'detail', parentCode: '102', normalBalance: 'debit' },
  { code: '10202', name: 'اسناد دریافتنی (چک‌های نزد صندوق)', nameEn: 'Notes Receivable', group: 'ASSET', level: 'detail', parentCode: '102', normalBalance: 'debit' },

  { code: '103', name: 'موجودی کالا و مواد', nameEn: 'Inventories', group: 'ASSET', level: 'subsidiary', parentCode: '10', normalBalance: 'debit' },
  { code: '104', name: 'پیش‌پرداخت‌ها و علی‌الحساب‌ها', nameEn: 'Prepayments', group: 'ASSET', level: 'subsidiary', parentCode: '10', normalBalance: 'debit' },

  { code: '11', name: 'دارایی‌های غیرجاری', nameEn: 'Non-Current Assets', group: 'ASSET', level: 'control', parentCode: '1', normalBalance: 'debit', isSystem: true },
  { code: '111', name: 'اموال، ماشین‌آلات و تجهیزات', nameEn: 'Property, Plant & Equipment', group: 'ASSET', level: 'subsidiary', parentCode: '11', normalBalance: 'debit' },
  { code: '112', name: 'استهلاک انباشته دارایی‌های ثابت', nameEn: 'Accumulated Depreciation', group: 'ASSET', level: 'subsidiary', parentCode: '11', normalBalance: 'credit' },

  // 2: بدهی‌ها (Liabilities)
  { code: '2', name: 'بدهی‌ها', nameEn: 'Liabilities', group: 'LIABILITY', level: 'group', normalBalance: 'credit', isSystem: true },
  { code: '20', name: 'بدهی‌های جاری', nameEn: 'Current Liabilities', group: 'LIABILITY', level: 'control', parentCode: '2', normalBalance: 'credit', isSystem: true },
  { code: '201', name: 'حساب‌ها و اسناد پرداختنی تجاری', nameEn: 'Trade Accounts Payable', group: 'LIABILITY', level: 'subsidiary', parentCode: '20', normalBalance: 'credit' },
  { code: '20101', name: 'تامین‌کنندگان و بستانکاران', nameEn: 'Suppliers & Vendors', group: 'LIABILITY', level: 'detail', parentCode: '201', normalBalance: 'credit' },
  { code: '20102', name: 'اسناد پرداختنی (چک‌های صادره)', nameEn: 'Notes Payable', group: 'LIABILITY', level: 'detail', parentCode: '201', normalBalance: 'credit' },

  { code: '202', name: 'مالیات و عوارض پرداختنی (ارزش افزوده)', nameEn: 'Taxes & VAT Payable', group: 'LIABILITY', level: 'subsidiary', parentCode: '20', normalBalance: 'credit' },
  { code: '203', name: 'حقوق و دستمزد پرداختنی', nameEn: 'Salaries Payable', group: 'LIABILITY', level: 'subsidiary', parentCode: '20', normalBalance: 'credit' },
  { code: '204', name: 'پیش‌دریافت‌ها', nameEn: 'Unearned Revenue / Advances', group: 'LIABILITY', level: 'subsidiary', parentCode: '20', normalBalance: 'credit' },

  { code: '21', name: 'بدهی‌های غیرجاری', nameEn: 'Non-Current Liabilities', group: 'LIABILITY', level: 'control', parentCode: '2', normalBalance: 'credit', isSystem: true },
  { code: '211', name: 'تسهیلات و وام‌های بلندمدت بانکی', nameEn: 'Long-term Bank Loans', group: 'LIABILITY', level: 'subsidiary', parentCode: '21', normalBalance: 'credit' },

  // 3: حقوق مالکانه (Equity)
  { code: '3', name: 'حقوق مالکانه / سرمایه', nameEn: 'Equity', group: 'EQUITY', level: 'group', normalBalance: 'credit', isSystem: true },
  { code: '30', name: 'حقوق صاحبان سرمایه', nameEn: 'Shareholders Equity', group: 'EQUITY', level: 'control', parentCode: '3', normalBalance: 'credit', isSystem: true },
  { code: '301', name: 'سرمایه اولیه ثبتی', nameEn: 'Share Capital', group: 'EQUITY', level: 'subsidiary', parentCode: '30', normalBalance: 'credit' },
  { code: '302', name: 'سود (زیان) انباشته', nameEn: 'Retained Earnings', group: 'EQUITY', level: 'subsidiary', parentCode: '30', normalBalance: 'credit' },
  { code: '303', name: 'سود (زیان) جاری دوره', nameEn: 'Current Year Profit/Loss', group: 'EQUITY', level: 'subsidiary', parentCode: '30', normalBalance: 'credit' },
  { code: '304', name: 'جاری شرکا / صاحبان سهام', nameEn: 'Partners Current Account', group: 'EQUITY', level: 'subsidiary', parentCode: '30', normalBalance: 'credit' },

  // 4: درآمدها (Revenue)
  { code: '4', name: 'درآمدها', nameEn: 'Revenue', group: 'REVENUE', level: 'group', normalBalance: 'credit', isSystem: true },
  { code: '40', name: 'درآمدهای عملیاتی', nameEn: 'Operating Revenue', group: 'REVENUE', level: 'control', parentCode: '4', normalBalance: 'credit', isSystem: true },
  { code: '401', name: 'فروش کالا و محصولات', nameEn: 'Sales Revenue', group: 'REVENUE', level: 'subsidiary', parentCode: '40', normalBalance: 'credit' },
  { code: '402', name: 'درآمد ارائه خدمات و پروژه‌ها', nameEn: 'Service Revenue', group: 'REVENUE', level: 'subsidiary', parentCode: '40', normalBalance: 'credit' },
  { code: '403', name: 'سایر درآمدهای عملیاتی و غیرعملیاتی', nameEn: 'Other Operating Income', group: 'REVENUE', level: 'subsidiary', parentCode: '40', normalBalance: 'credit' },

  // 5: هزینه‌ها و بهای تمام شده (Expenses)
  { code: '5', name: 'هزینه‌ها', nameEn: 'Expenses', group: 'EXPENSE', level: 'group', normalBalance: 'debit', isSystem: true },
  { code: '50', name: 'بهای تمام‌شده کالای فروش‌رفته / خدمات', nameEn: 'Cost of Goods Sold (COGS)', group: 'EXPENSE', level: 'control', parentCode: '5', normalBalance: 'debit', isSystem: true },
  { code: '501', name: 'بهای تمام‌شده کالای فروش‌رفته', nameEn: 'Direct Cost of Sales', group: 'EXPENSE', level: 'subsidiary', parentCode: '50', normalBalance: 'debit' },
  
  { code: '51', name: 'هزینه‌های عمومی، اداری و فروش', nameEn: 'Operating & Admin Expenses', group: 'EXPENSE', level: 'control', parentCode: '5', normalBalance: 'debit', isSystem: true },
  { code: '511', name: 'حقوق و مزایای پرسنل', nameEn: 'Salaries & Benefits', group: 'EXPENSE', level: 'subsidiary', parentCode: '51', normalBalance: 'debit' },
  { code: '512', name: 'اجاره محل شرکت و انبار', nameEn: 'Rent Expense', group: 'EXPENSE', level: 'subsidiary', parentCode: '51', normalBalance: 'debit' },
  { code: '513', name: 'آب، برق، گاز و ارتباطات', nameEn: 'Utilities & Internet', group: 'EXPENSE', level: 'subsidiary', parentCode: '51', normalBalance: 'debit' },
  { code: '514', name: 'تبلیغات و بازاریابی', nameEn: 'Marketing & Advertising', group: 'EXPENSE', level: 'subsidiary', parentCode: '51', normalBalance: 'debit' },
  { code: '515', name: 'کارمزد بانکی و مالی', nameEn: 'Bank & Financial Fees', group: 'EXPENSE', level: 'subsidiary', parentCode: '51', normalBalance: 'debit' },
  { code: '516', name: 'هزینه استهلاک', nameEn: 'Depreciation Expense', group: 'EXPENSE', level: 'subsidiary', parentCode: '51', normalBalance: 'debit' },
];
