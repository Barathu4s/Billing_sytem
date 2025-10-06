import { Decimal } from '@prisma/client/runtime/library';

/**
 * Utility class for billing calculations
 */
export class BillingCalculations {
  /**
   * Calculate value from rate and quantity
   */
  static calculateValue(rate: number | Decimal, quantity: number): number {
    const rateNum = typeof rate === 'number' ? rate : rate.toNumber();
    return Math.round((rateNum * quantity) * 100) / 100;
  }

  /**
   * Calculate GST value from value and GST percentage
   */
  static calculateGSTValue(value: number | Decimal, gstPercent: number | Decimal): number {
    const valueNum = typeof value === 'number' ? value : value.toNumber();
    const gstPercentNum = typeof gstPercent === 'number' ? gstPercent : gstPercent.toNumber();
    return Math.round((valueNum * gstPercentNum / 100) * 100) / 100;
  }

  /**
   * Calculate total value (value + GST value)
   */
  static calculateTotalValue(value: number | Decimal, gstValue: number | Decimal): number {
    const valueNum = typeof value === 'number' ? value : value.toNumber();
    const gstValueNum = typeof gstValue === 'number' ? gstValue : gstValue.toNumber();
    return Math.round((valueNum + gstValueNum) * 100) / 100;
  }

  /**
   * Calculate bill detail totals
   */
  static calculateBillDetailTotals(
    rate: number | Decimal,
    quantity: number,
    gstPercent: number | Decimal
  ): {
    value: number;
    gstValue: number;
    totalValue: number;
  } {
    const value = this.calculateValue(rate, quantity);
    const gstValue = this.calculateGSTValue(value, gstPercent);
    const totalValue = this.calculateTotalValue(value, gstValue);

    return { value, gstValue, totalValue };
  }

  /**
   * Calculate bill summary from bill details
   */
  static calculateBillSummary(billDetails: Array<{
    value: number | Decimal;
    gstValue: number | Decimal;
    totalValue: number | Decimal;
  }>): {
    totalValue: number;
    totalGSTValue: number;
    totalAmount: number;
  } {
    let totalValue = 0;
    let totalGSTValue = 0;
    let totalAmount = 0;

    billDetails.forEach(detail => {
      const valueNum = typeof detail.value === 'number' ? detail.value : detail.value.toNumber();
      const gstValueNum = typeof detail.gstValue === 'number' ? detail.gstValue : detail.gstValue.toNumber();
      const totalValueNum = typeof detail.totalValue === 'number' ? detail.totalValue : detail.totalValue.toNumber();

      totalValue += valueNum;
      totalGSTValue += gstValueNum;
      totalAmount += totalValueNum;
    });

    return {
      totalValue: Math.round(totalValue * 100) / 100,
      totalGSTValue: Math.round(totalGSTValue * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100,
    };
  }

  /**
   * Calculate available credit for customer
   */
  static calculateAvailableCredit(
    creditLimit: number | Decimal,
    creditAmount: number | Decimal
  ): number {
    const limitNum = typeof creditLimit === 'number' ? creditLimit : creditLimit.toNumber();
    const amountNum = typeof creditAmount === 'number' ? creditAmount : creditAmount.toNumber();
    return Math.round((limitNum - amountNum) * 100) / 100;
  }

  /**
   * Validate if purchase amount is within credit limit
   */
  static validateCreditLimit(
    availableCredit: number,
    purchaseAmount: number
  ): { isValid: boolean; message?: string } {
    if (purchaseAmount <= availableCredit) {
      return { isValid: true };
    }

    return {
      isValid: false,
      message: `Purchase amount ₹${purchaseAmount.toFixed(2)} exceeds available credit limit ₹${availableCredit.toFixed(2)}`
    };
  }
}

