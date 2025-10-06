/**
 * Generates bill number in format: YYYYMXXXX
 * YYYY: Current year
 * M: Alphabet representing current month (A=Jan, B=Feb, ..., L=Dec)
 * XXXX: Incremental number
 */
export class BillNumberGenerator {
  private static readonly MONTH_ALPHABETS = [
    'A', 'B', 'C', 'D', 'E', 'F',
    'G', 'H', 'I', 'J', 'K', 'L'
  ];

  /**
   * Generate bill number for given date and sequence
   */
  static generate(date: Date, sequence: number): string {
    const year = date.getFullYear();
    const monthIndex = date.getMonth(); // 0-based
    const monthAlphabet = this.MONTH_ALPHABETS[monthIndex];
    const sequenceStr = sequence.toString().padStart(4, '0');
    
    return `${year}${monthAlphabet}${sequenceStr}`;
  }

  /**
   * Extract year and month from bill number for filtering
   */
  static extractYearMonth(billNumber: string): { year: number; month: number } | null {
    if (billNumber.length !== 9) return null;
    
    const yearStr = billNumber.substring(0, 4);
    const monthAlphabet = billNumber.substring(4, 5);
    
    const year = parseInt(yearStr, 10);
    const monthIndex = this.MONTH_ALPHABETS.indexOf(monthAlphabet);
    
    if (isNaN(year) || monthIndex === -1) return null;
    
    return { year, month: monthIndex + 1 }; // 1-based month
  }

  /**
   * Get bill number prefix for current month
   */
  static getCurrentMonthPrefix(): string {
    const now = new Date();
    const year = now.getFullYear();
    const monthAlphabet = this.MONTH_ALPHABETS[now.getMonth()];
    
    return `${year}${monthAlphabet}`;
  }

  /**
   * Validate bill number format
   */
  static isValidFormat(billNumber: string): boolean {
    if (billNumber.length !== 9) return false;
    
    const yearStr = billNumber.substring(0, 4);
    const monthAlphabet = billNumber.substring(4, 5);
    const sequenceStr = billNumber.substring(5);
    
    // Check year is numeric
    if (!/^\d{4}$/.test(yearStr)) return false;
    
    // Check month alphabet is valid
    if (!this.MONTH_ALPHABETS.includes(monthAlphabet)) return false;
    
    // Check sequence is numeric
    if (!/^\d{4}$/.test(sequenceStr)) return false;
    
    return true;
  }
}

