"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingCalculations = void 0;
class BillingCalculations {
    static calculateValue(rate, quantity) {
        const rateNum = typeof rate === 'number' ? rate : rate.toNumber();
        return Math.round((rateNum * quantity) * 100) / 100;
    }
    static calculateGSTValue(value, gstPercent) {
        const valueNum = typeof value === 'number' ? value : value.toNumber();
        const gstPercentNum = typeof gstPercent === 'number' ? gstPercent : gstPercent.toNumber();
        return Math.round((valueNum * gstPercentNum / 100) * 100) / 100;
    }
    static calculateTotalValue(value, gstValue) {
        const valueNum = typeof value === 'number' ? value : value.toNumber();
        const gstValueNum = typeof gstValue === 'number' ? gstValue : gstValue.toNumber();
        return Math.round((valueNum + gstValueNum) * 100) / 100;
    }
    static calculateBillDetailTotals(rate, quantity, gstPercent) {
        const value = this.calculateValue(rate, quantity);
        const gstValue = this.calculateGSTValue(value, gstPercent);
        const totalValue = this.calculateTotalValue(value, gstValue);
        return { value, gstValue, totalValue };
    }
    static calculateBillSummary(billDetails) {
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
    static calculateAvailableCredit(creditLimit, creditAmount) {
        const limitNum = typeof creditLimit === 'number' ? creditLimit : creditLimit.toNumber();
        const amountNum = typeof creditAmount === 'number' ? creditAmount : creditAmount.toNumber();
        return Math.round((limitNum - amountNum) * 100) / 100;
    }
    static validateCreditLimit(availableCredit, purchaseAmount) {
        if (purchaseAmount <= availableCredit) {
            return { isValid: true };
        }
        return {
            isValid: false,
            message: `Purchase amount ₹${purchaseAmount.toFixed(2)} exceeds available credit limit ₹${availableCredit.toFixed(2)}`
        };
    }
}
exports.BillingCalculations = BillingCalculations;
//# sourceMappingURL=calculations.js.map