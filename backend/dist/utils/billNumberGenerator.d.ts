export declare class BillNumberGenerator {
    private static readonly MONTH_ALPHABETS;
    static generate(date: Date, sequence: number): string;
    static extractYearMonth(billNumber: string): {
        year: number;
        month: number;
    } | null;
    static getCurrentMonthPrefix(): string;
    static isValidFormat(billNumber: string): boolean;
}
//# sourceMappingURL=billNumberGenerator.d.ts.map