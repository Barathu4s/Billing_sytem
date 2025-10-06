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

export interface Customer {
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

export interface Item {
  itemId: string;
  itemCode: string;
  itemName: string;
  rate: number;
  gstPercent: number;
  stock: number;
}

export type PaymentType = 'CREDIT' | 'CASH';

export interface BillHeader {
  billId?: string;
  customerId: string;
  billNumber?: string;
  billDate: string;
  paymentType: PaymentType;
}

export interface BillDetail {
  billDetailId?: string;
  itemId: string;
  itemCode: string;
  itemName?: string;
  quantity: number;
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

export interface Bill {
  billId: string;
  billNumber: string;
  billDate: string;
  paymentType: PaymentType;
  customer: Customer;
  billDetails: BillDetail[];
  summary: BillSummary;
}

export interface BillFormData {
  customer: Customer | null;
  billDate: string;
  paymentType: PaymentType;
  billDetails: BillDetail[];
}

export interface AutocompleteOption {
  value: string;
  label: string;
  data?: any;
}

export interface ValidationResult {
  isValid: boolean;
  message?: string;
  availableCredit?: number;
  availableStock?: number;
}

export interface CreditInfo {
  creditLimit: number;
  creditAmount: number;
  availableCredit: number;
  afterPurchase: number;
}

