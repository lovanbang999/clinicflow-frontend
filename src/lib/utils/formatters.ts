import { format, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';

/**
 * Format date to Vietnamese format
 * @param date - Date string or Date object
 * @param formatStr - Format string (default: 'dd/MM/yyyy')
 */
export const formatDate = (date: string | Date, formatStr = 'dd/MM/yyyy'): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, formatStr, { locale: vi });
};

/**
 * Format date with time
 * @param date - Date string or Date object
 */
export const formatDateTime = (date: string | Date): string => {
  return formatDate(date, 'dd/MM/yyyy HH:mm');
};

/**
 * Format time only
 * @param time - Time string (HH:mm format)
 */
export const formatTime = (time: string): string => {
  return time; // Already in HH:mm format
};

type Numeric = number | string;

const toIntlLocale = (locale: string): string => (locale === 'vi' ? 'vi-VN' : 'en-US');

/** Plain number with thousands separators, e.g. `1.250.000`. */
export const formatNumber = (value: Numeric, locale = 'vi'): string =>
  new Intl.NumberFormat(toIntlLocale(locale)).format(Number(value));

/**
 * Format currency to VND
 * @param amount - Amount in VND
 */
export const formatCurrency = (amount: Numeric): string =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(amount));

/**
 * Format a VND amount for the active UI locale. The clinic only charges in VND,
 * so the locale changes the number style, never the currency.
 * In components prefer the `useLocaleCurrency` hook.
 */
export const formatLocaleCurrency = (amount: Numeric, locale: string): string =>
  new Intl.NumberFormat(toIntlLocale(locale), { style: 'currency', currency: 'VND' }).format(
    Number(amount),
  );

/** Shortened VND for KPI cards, e.g. `1.5M ₫`. */
export const formatCompactCurrency = (amount: number): string => {
  if (amount >= 1_000_000_000) return `${(amount / 1_000_000_000).toFixed(1)}B ₫`;
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}M ₫`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(0)}K ₫`;
  return `${amount} ₫`;
};

/**
 * Format duration in minutes to readable format
 * @param minutes - Duration in minutes
 */
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} phút`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours} giờ ${mins} phút` : `${hours} giờ`;
};

/**
 * Get relative time (e.g., "2 giờ trước")
 */
export const getRelativeTime = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - dateObj.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'Vừa xong';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} phút trước`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} giờ trước`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} ngày trước`;
  
  return formatDate(dateObj);
};
