import { format, parseISO } from 'date-fns';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const formatCurrency = async (amount: number, currency?: string): Promise<string> => {
  let selectedCurrency = currency;
  if (!selectedCurrency) {
    selectedCurrency = (await AsyncStorage.getItem('currency')) || 'NLe';
  }
  
  if (selectedCurrency === 'NLe') {
    return `NLe ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: selectedCurrency,
  }).format(amount);
};

export const formatCurrencySync = (amount: number, currency: string = 'NLe'): string => {
  if (currency === 'NLe') {
    return `NLe ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(amount);
};

export const formatDate = (date: string | Date, formatStr: string = 'MMM dd, yyyy'): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, formatStr);
};

export const formatDateTime = (date: string | Date): string => {
  return formatDate(date, 'MMM dd, yyyy HH:mm');
};

export const getInitials = (firstName?: string, lastName?: string): string => {
  const first = firstName?.charAt(0).toUpperCase() || '';
  const last = lastName?.charAt(0).toUpperCase() || '';
  return `${first}${last}`;
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

export const capitalizeFirst = (text: string): string => {
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const formatPhoneNumber = (phone: string): string => {
  // Basic phone formatting - can be customized based on region
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
};

export const formatCompactNumber = (num: number, currency: string = 'NLe'): string => {
  const absNum = Math.abs(num);
  
  if (absNum >= 1000000) {
    // Millions
    const millions = num / 1000000;
    const formatted = millions % 1 === 0 ? millions.toString() : millions.toFixed(1);
    return `${currency} ${formatted}m`;
  } else if (absNum >= 1000) {
    // Thousands
    const thousands = num / 1000;
    const formatted = thousands % 1 === 0 ? thousands.toString() : thousands.toFixed(1);
    return `${currency} ${formatted}k`;
  }
  
  // Less than 1000, return as is
  return formatCurrencySync(num, currency);
};
