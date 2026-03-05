import { getCurrencySymbol } from '@/constants/categories';

export const formatCurrency = (
  amount: number,
  currencyCode: string,
  compact = false
): string => {
  const symbol = getCurrencySymbol(currencyCode);
  const formatted = compact && amount >= 1000
    ? `${(amount / 1000).toFixed(1)}k`
    : amount % 1 === 0
    ? amount.toFixed(0)
    : amount.toFixed(2);
  return `${symbol}${formatted}`;
};

export const convertToDefaultCurrency = (
  amount: number,
  fromCurrency: string,
  toCurrency: string
): number => {
  if (fromCurrency === toCurrency) return amount;
  return amount;
};
