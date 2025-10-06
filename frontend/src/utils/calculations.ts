/**
 * Utility functions for billing calculations
 */

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatNumber = (num: number, decimals: number = 2): string => {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
};

export const calculateValue = (rate: number, quantity: number): number => {
  return Math.round((rate * quantity) * 100) / 100;
};

export const calculateGSTValue = (value: number, gstPercent: number): number => {
  return Math.round((value * gstPercent / 100) * 100) / 100;
};

export const calculateTotalValue = (value: number, gstValue: number): number => {
  return Math.round((value + gstValue) * 100) / 100;
};

export const calculateBillDetailTotals = (
  rate: number,
  quantity: number,
  gstPercent: number
) => {
  const value = calculateValue(rate, quantity);
  const gstValue = calculateGSTValue(value, gstPercent);
  const totalValue = calculateTotalValue(value, gstValue);

  return { value, gstValue, totalValue };
};

export const calculateAvailableCredit = (
  creditLimit: number,
  creditAmount: number
): number => {
  return Math.round((creditLimit - creditAmount) * 100) / 100;
};

export const validateCreditLimit = (
  availableCredit: number,
  purchaseAmount: number
): { isValid: boolean; message?: string } => {
  if (purchaseAmount <= availableCredit) {
    return { isValid: true };
  }

  return {
    isValid: false,
    message: `Purchase amount ${formatCurrency(purchaseAmount)} exceeds available credit limit ${formatCurrency(availableCredit)}`
  };
};

