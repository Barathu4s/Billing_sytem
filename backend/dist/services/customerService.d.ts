import { CustomerSearchResult } from '../types';
export declare class CustomerService {
    static searchCustomers(searchTerm: string): Promise<CustomerSearchResult[]>;
    static getCustomerById(customerId: string): Promise<CustomerSearchResult | null>;
    static updateCreditAmount(customerId: string, amount: number, operation: 'ADD' | 'SUBTRACT'): Promise<void>;
    static validateCreditLimit(customerId: string, purchaseAmount: number): Promise<{
        isValid: boolean;
        availableCredit: number;
        message?: string;
    }>;
}
//# sourceMappingURL=customerService.d.ts.map