import { ChartOfAccount, JournalEntry } from '../types/accounting';

export interface TrialBalanceRow {
  code: string;
  name: string;
  group: string;
  level: string;
  turnoverDebit: number; // گردش بدهکار
  turnoverCredit: number; // گردش بستانکار
  balanceDebit: number; // مانده بدهکار
  balanceCredit: number; // مانده بستانکار
}

export function calculateTrialBalance(
  entries: JournalEntry[],
  accounts: ChartOfAccount[]
): TrialBalanceRow[] {
  // Aggregate posted entries
  const debitMap: Record<string, number> = {};
  const creditMap: Record<string, number> = {};

  const postedEntries = entries.filter((e) => e.status === 'posted');

  postedEntries.forEach((entry) => {
    entry.lines.forEach((line) => {
      debitMap[line.accountCode] = (debitMap[line.accountCode] || 0) + (line.debit || 0);
      creditMap[line.accountCode] = (creditMap[line.accountCode] || 0) + (line.credit || 0);

      // Roll up to parent codes
      accounts.forEach((acc) => {
        if (line.accountCode.startsWith(acc.code) && line.accountCode !== acc.code) {
          debitMap[acc.code] = (debitMap[acc.code] || 0) + (line.debit || 0);
          creditMap[acc.code] = (creditMap[acc.code] || 0) + (line.credit || 0);
        }
      });
    });
  });

  return accounts.map((acc) => {
    const debit = debitMap[acc.code] || 0;
    const credit = creditMap[acc.code] || 0;
    const diff = debit - credit;

    let balanceDebit = 0;
    let balanceCredit = 0;

    if (acc.normalBalance === 'debit') {
      if (diff >= 0) balanceDebit = diff;
      else balanceCredit = Math.abs(diff);
    } else {
      if (diff <= 0) balanceCredit = Math.abs(diff);
      else balanceDebit = diff;
    }

    return {
      code: acc.code,
      name: acc.name,
      group: acc.group,
      level: acc.level,
      turnoverDebit: debit,
      turnoverCredit: credit,
      balanceDebit,
      balanceCredit,
    };
  });
}

export interface IncomeStatementReport {
  operatingRevenue: number;
  cogs: number;
  grossProfit: number;
  operatingExpenses: number;
  operatingProfit: number;
  otherIncome: number;
  netProfit: number;
  revenueDetails: { code: string; name: string; amount: number }[];
  expenseDetails: { code: string; name: string; amount: number }[];
}

export function calculateIncomeStatement(
  trialBalance: TrialBalanceRow[]
): IncomeStatementReport {
  let operatingRevenue = 0;
  let otherIncome = 0;
  let cogs = 0;
  let operatingExpenses = 0;

  const revenueDetails: { code: string; name: string; amount: number }[] = [];
  const expenseDetails: { code: string; name: string; amount: number }[] = [];

  trialBalance.forEach((row) => {
    if (row.level === 'subsidiary' || row.level === 'detail') {
      if (row.code.startsWith('401') || row.code.startsWith('402')) {
        const netRev = row.balanceCredit - row.balanceDebit;
        if (netRev !== 0) {
          operatingRevenue += netRev;
          revenueDetails.push({ code: row.code, name: row.name, amount: netRev });
        }
      } else if (row.code.startsWith('403')) {
        const netOth = row.balanceCredit - row.balanceDebit;
        otherIncome += netOth;
      } else if (row.code.startsWith('50')) {
        const netCogs = row.balanceDebit - row.balanceCredit;
        if (netCogs !== 0) cogs += netCogs;
      } else if (row.code.startsWith('51')) {
        const netExp = row.balanceDebit - row.balanceCredit;
        if (netExp !== 0) {
          operatingExpenses += netExp;
          expenseDetails.push({ code: row.code, name: row.name, amount: netExp });
        }
      }
    }
  });

  const grossProfit = operatingRevenue - cogs;
  const operatingProfit = grossProfit - operatingExpenses;
  const netProfit = operatingProfit + otherIncome;

  return {
    operatingRevenue,
    cogs,
    grossProfit,
    operatingExpenses,
    operatingProfit,
    otherIncome,
    netProfit,
    revenueDetails,
    expenseDetails,
  };
}

export interface BalanceSheetReport {
  currentAssets: { code: string; name: string; amount: number }[];
  totalCurrentAssets: number;
  nonCurrentAssets: { code: string; name: string; amount: number }[];
  totalNonCurrentAssets: number;
  totalAssets: number;

  currentLiabilities: { code: string; name: string; amount: number }[];
  totalCurrentLiabilities: number;
  nonCurrentLiabilities: { code: string; name: string; amount: number }[];
  totalNonCurrentLiabilities: number;
  totalLiabilities: number;

  equityItems: { code: string; name: string; amount: number }[];
  currentPeriodProfit: number;
  totalEquity: number;
  totalLiabilitiesAndEquity: number;
  isBalanced: boolean;
  imbalanceAmount: number;
}

export function calculateBalanceSheet(
  trialBalance: TrialBalanceRow[],
  incomeStatement: IncomeStatementReport
): BalanceSheetReport {
  const currentAssets: { code: string; name: string; amount: number }[] = [];
  const nonCurrentAssets: { code: string; name: string; amount: number }[] = [];
  const currentLiabilities: { code: string; name: string; amount: number }[] = [];
  const nonCurrentLiabilities: { code: string; name: string; amount: number }[] = [];
  const equityItems: { code: string; name: string; amount: number }[] = [];

  let totalCurrentAssets = 0;
  let totalNonCurrentAssets = 0;
  let totalCurrentLiabilities = 0;
  let totalNonCurrentLiabilities = 0;
  let totalEquityBase = 0;

  trialBalance.forEach((row) => {
    if (row.level === 'subsidiary') {
      const netDebit = row.balanceDebit - row.balanceCredit;
      const netCredit = row.balanceCredit - row.balanceDebit;

      if (row.code.startsWith('10')) {
        currentAssets.push({ code: row.code, name: row.name, amount: netDebit });
        totalCurrentAssets += netDebit;
      } else if (row.code.startsWith('11')) {
        nonCurrentAssets.push({ code: row.code, name: row.name, amount: netDebit });
        totalNonCurrentAssets += netDebit;
      } else if (row.code.startsWith('20')) {
        currentLiabilities.push({ code: row.code, name: row.name, amount: netCredit });
        totalCurrentLiabilities += netCredit;
      } else if (row.code.startsWith('21')) {
        nonCurrentLiabilities.push({ code: row.code, name: row.name, amount: netCredit });
        totalNonCurrentLiabilities += netCredit;
      } else if (row.code.startsWith('30')) {
        equityItems.push({ code: row.code, name: row.name, amount: netCredit });
        totalEquityBase += netCredit;
      }
    }
  });

  const currentPeriodProfit = incomeStatement.netProfit;
  const totalAssets = totalCurrentAssets + totalNonCurrentAssets;
  const totalLiabilities = totalCurrentLiabilities + totalNonCurrentLiabilities;
  const totalEquity = totalEquityBase + currentPeriodProfit;
  const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;

  const imbalanceAmount = Math.abs(totalAssets - totalLiabilitiesAndEquity);
  const isBalanced = imbalanceAmount < 1; // minor rounding margin

  return {
    currentAssets,
    totalCurrentAssets,
    nonCurrentAssets,
    totalNonCurrentAssets,
    totalAssets,
    currentLiabilities,
    totalCurrentLiabilities,
    nonCurrentLiabilities,
    totalNonCurrentLiabilities,
    totalLiabilities,
    equityItems,
    currentPeriodProfit,
    totalEquity,
    totalLiabilitiesAndEquity,
    isBalanced,
    imbalanceAmount,
  };
}
