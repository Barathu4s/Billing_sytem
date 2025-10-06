"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillNumberGenerator = void 0;
class BillNumberGenerator {
    static generate(date, sequence) {
        const year = date.getFullYear();
        const monthIndex = date.getMonth();
        const monthAlphabet = this.MONTH_ALPHABETS[monthIndex];
        const sequenceStr = sequence.toString().padStart(4, '0');
        return `${year}${monthAlphabet}${sequenceStr}`;
    }
    static extractYearMonth(billNumber) {
        if (billNumber.length !== 9)
            return null;
        const yearStr = billNumber.substring(0, 4);
        const monthAlphabet = billNumber.substring(4, 5);
        const year = parseInt(yearStr, 10);
        const monthIndex = this.MONTH_ALPHABETS.indexOf(monthAlphabet);
        if (isNaN(year) || monthIndex === -1)
            return null;
        return { year, month: monthIndex + 1 };
    }
    static getCurrentMonthPrefix() {
        const now = new Date();
        const year = now.getFullYear();
        const monthAlphabet = this.MONTH_ALPHABETS[now.getMonth()];
        return `${year}${monthAlphabet}`;
    }
    static isValidFormat(billNumber) {
        if (billNumber.length !== 9)
            return false;
        const yearStr = billNumber.substring(0, 4);
        const monthAlphabet = billNumber.substring(4, 5);
        const sequenceStr = billNumber.substring(5);
        if (!/^\d{4}$/.test(yearStr))
            return false;
        if (!this.MONTH_ALPHABETS.includes(monthAlphabet))
            return false;
        if (!/^\d{4}$/.test(sequenceStr))
            return false;
        return true;
    }
}
exports.BillNumberGenerator = BillNumberGenerator;
BillNumberGenerator.MONTH_ALPHABETS = [
    'A', 'B', 'C', 'D', 'E', 'F',
    'G', 'H', 'I', 'J', 'K', 'L'
];
//# sourceMappingURL=billNumberGenerator.js.map