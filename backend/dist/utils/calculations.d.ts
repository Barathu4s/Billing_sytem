import { Decimal } from '@prisma/client/runtime/library';
export declare class BillingCalculations {
    static calculateValue(rate: number | Decimal, quantity: number): number;
    static calculateGSTValue(value: number | Decimal, gstPercent: number | Decimal): number;
    static calculateTotalValue(value: number | Decimal, gstValue: number | Decimal): number;
    static calculateBillDetailTotals(rate: number | Decimal, quantity: number, gstPercent: number | Decimal): {
        value: number;
        gstValue: number;
        totalValue: number;
    };
    static calculateBillSummary(billDetails: Array<{
        value: number | Decimal;
        gstValue: number | Decimal;
        totalValue: number | Decimal;
    }>): {
        totalValue: number;
        totalGSTValue: number;
        totalAmount: number;
    };
    static calculateAvailableCredit(creditLimit: number | Decimal, creditAmount: number | Decimal): number;
    static validateCreditLimit(availableCredit: number, purchaseAmount: number): {
        isValid: boolean;
        message?: string;
    };
}
//# sourceMappingURL=calculations.d.ts.map