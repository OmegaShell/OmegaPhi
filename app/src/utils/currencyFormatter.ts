import { CurrencyCode, LanguageType } from '../types/accounting';
import { toPersianDigits } from './dateEngine';

export function formatMoney(
  amount: number,
  currency: CurrencyCode = 'TOMAN',
  lang: LanguageType = 'fa'
): string {
  const isNegative = amount < 0;
  const abs = Math.abs(Math.round(amount));
  const formattedNumber = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  const currencyLabels: Record<CurrencyCode, Record<LanguageType, string>> = {
    TOMAN: { fa: 'تومان', en: 'Toman', ar: 'تومان' },
    IRR: { fa: 'ریال', en: 'IRR', ar: 'ريال' },
    USD: { fa: 'دلار', en: 'USD ($)', ar: 'دولار' },
    EUR: { fa: 'یورو', en: 'EUR (€)', ar: 'يورو' },
    USDT: { fa: 'تتر', en: 'USDT', ar: 'تتر' },
  };

  const unit = currencyLabels[currency]?.[lang] || currency;

  if (lang === 'fa') {
    const persianStr = toPersianDigits(formattedNumber);
    return isNegative ? `(${persianStr}) ${unit}` : `${persianStr} ${unit}`;
  }

  return isNegative ? `-${formattedNumber} ${unit}` : `${formattedNumber} ${unit}`;
}

export function formatNumber(
  num: number | string,
  lang: LanguageType = 'fa'
): string {
  if (num === null || num === undefined) return '';
  const str = String(num);
  return lang === 'fa' ? toPersianDigits(str) : str;
}
