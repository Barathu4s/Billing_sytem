import { format, isAfter, startOfDay } from 'date-fns';

/**
 * Format date for display
 */
export const formatDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'dd/MM/yyyy');
};

/**
 * Format date for input field (YYYY-MM-DD)
 */
export const formatDateForInput = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'yyyy-MM-dd');
};

/**
 * Get current date in YYYY-MM-DD format
 */
export const getCurrentDate = (): string => {
  return formatDateForInput(new Date());
};

/**
 * Check if date is in the future
 */
export const isFutureDate = (date: Date | string): boolean => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const today = startOfDay(new Date());
  return isAfter(startOfDay(dateObj), today);
};

/**
 * Validate date is not in the future
 */
export const validateBillDate = (date: string): { isValid: boolean; message?: string } => {
  if (!date) {
    return { isValid: false, message: 'Bill date is required' };
  }

  if (isFutureDate(date)) {
    return { isValid: false, message: 'Bill date cannot be a future date' };
  }

  return { isValid: true };
};

