import { BillHeaderRequest, BillDetailRequest, BillDetailCalculated, BillResponse, BillSummary } from '../types';
export declare class BillService {
    static generateBillNumber(): Promise<string>;
    static createBillHeader(data: BillHeaderRequest): Promise<{
        billId: string;
        billNumber: string;
    }>;
    static addBillDetail(billId: string, itemData: BillDetailRequest): Promise<BillDetailCalculated>;
    static removeBillDetail(billDetailId: string): Promise<void>;
    static recalculateBillTotals(billId: string): Promise<BillSummary>;
    static validateAndUpdateCustomerCredit(billId: string): Promise<void>;
    static getBillById(billId: string): Promise<BillResponse | null>;
    static deleteBill(billId: string): Promise<void>;
    static updateBillCustomer(billId: string, newCustomerId: string): Promise<void>;
}
//# sourceMappingURL=billService.d.ts.map