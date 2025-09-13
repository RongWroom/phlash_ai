// src/services/chat/formatters.js
import { DEFAULT_CURRENCY } from './constants';

export const formatPrice = (amount, currencyObj = DEFAULT_CURRENCY) => {
  if (typeof amount !== 'number' || !currencyObj || !currencyObj.symbol) {
    return 'Price unavailable';
  }
  return `${currencyObj.symbol}${amount.toFixed(2)}`;
};
