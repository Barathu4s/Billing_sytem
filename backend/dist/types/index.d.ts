export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
        stack?: string;
    };
    timestamp: string;
}
export interface CustomerSearchResult {
    customerId: string;
    customerName: string;
    address: string;
    state: string;
    city: string;
    phoneNumber: string;
    creditLimit: number;
    creditAmount: number;
    availableCredit: number;
}
export interface ItemSearchResult {
    itemId: string;
    itemCode: string;
    itemName: string;
    rate: number;
    gstPercent: number;
    stock: number;
}
export interface BillHeaderRequest {
    customerId: string;
    billDate: string;
    paymentType: 'CREDIT' | 'CASH';
}
export interface BillDetailRequest {
    itemId: string;
    itemCode: string;
    quantity: number;
}
export interface BillDetailCalculated extends BillDetailRequest {
    rate: number;
    value: number;
    gstPercent: number;
    gstValue: number;
    totalValue: number;
}
export interface BillSummary {
    totalValue: number;
    totalGSTValue: number;
    totalAmount: number;
}
export interface BillResponse {
    billId: string;
    billNumber: string;
    billDate: string;
    paymentType: 'CREDIT' | 'CASH';
    customer: CustomerSearchResult;
    billDetails: BillDetailCalculated[];
    summary: BillSummary;
}
export interface CreditValidationResult {
    isValid: boolean;
    availableCredit: number;
    requiredCredit: number;
    message?: string;
}
//# sourceMappingURL=index.d.ts.map