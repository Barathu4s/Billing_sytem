import { useState, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { 
  BillFormData, 
  Customer, 
  Item, 
  BillDetail, 
  PaymentType, 
  CreditInfo 
} from '../types';
import { billAPI, customerAPI, itemAPI } from '../services/api';
import { calculateBillDetailTotals, calculateAvailableCredit } from '../utils/calculations';
import { validateBillDate } from '../utils/dateUtils';

interface UseBillFormReturn {
  formData: BillFormData;
  billId: string | null;
  billNumber: string | null;
  isLoading: boolean;
  creditInfo: CreditInfo | null;
  
  // Actions
  setCustomer: (customer: Customer | null) => void;
  setBillDate: (date: string) => void;
  setPaymentType: (type: PaymentType) => void;
  createBillHeader: () => Promise<boolean>;
  addItem: (item: Item, quantity: number) => Promise<boolean>;
  removeItem: (index: number) => Promise<boolean>;
  updateQuantity: (index: number, quantity: number) => Promise<boolean>;
  saveBill: () => Promise<boolean>;
  cancelBill: () => Promise<boolean>;
  resetForm: () => void;
  
  // Validation
  validateForm: () => { isValid: boolean; errors: string[] };
}

export const useBillForm = (): UseBillFormReturn => {
  const [formData, setFormData] = useState<BillFormData>({
    customer: null,
    billDate: new Date().toISOString().split('T')[0],
    paymentType: 'CREDIT',
    billDetails: [],
  });

  const [billId, setBillId] = useState<string | null>(null);
  const [billNumber, setBillNumber] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [creditInfo, setCreditInfo] = useState<CreditInfo | null>(null);

  // Calculate credit info when customer or bill details change
  const updateCreditInfo = useCallback((customer: Customer | null, billDetails: BillDetail[]) => {
    if (!customer) {
      setCreditInfo(null);
      return;
    }

    const totalAmount = billDetails.reduce((sum, detail) => sum + detail.totalValue, 0);
    // For UI simplicity: show remaining credit limit after this purchase from the credit limit itself
    const afterPurchase = Math.round((customer.creditLimit - totalAmount) * 100) / 100;

    setCreditInfo({
      creditLimit: customer.creditLimit,
      creditAmount: customer.creditAmount,
      availableCredit: Math.round((customer.creditLimit - customer.creditAmount) * 100) / 100,
      afterPurchase,
    });
  }, []);

  const setCustomer = useCallback((customer: Customer | null) => {
    setFormData(prev => ({ ...prev, customer }));
    updateCreditInfo(customer, formData.billDetails);
  }, [formData.billDetails, updateCreditInfo]);

  const setBillDate = useCallback((date: string) => {
    setFormData(prev => ({ ...prev, billDate: date }));
  }, []);

  const setPaymentType = useCallback((type: PaymentType) => {
    setFormData(prev => ({ ...prev, paymentType: type }));
  }, []);

  const createBillHeader = useCallback(async (): Promise<boolean> => {
    if (!formData.customer) {
      toast.error('Please select a customer');
      return false;
    }

    const dateValidation = validateBillDate(formData.billDate);
    if (!dateValidation.isValid) {
      toast.error(dateValidation.message || 'Invalid bill date');
      return false;
    }

    setIsLoading(true);
    try {
      const result = await billAPI.create({
        customerId: formData.customer.customerId,
        billDate: formData.billDate,
        paymentType: formData.paymentType,
      });

      setBillId(result.billId);
      setBillNumber(result.billNumber);
      toast.success('Bill header created successfully');
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to create bill header');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [formData.customer, formData.billDate, formData.paymentType]);

  const addItem = useCallback(async (item: Item, quantity: number): Promise<boolean> => {
    if (!billId) {
      toast.error('Please create bill header first');
      return false;
    }

    // Check if item already exists
    const existingIndex = formData.billDetails.findIndex(detail => detail.itemId === item.itemId);
    
    if (existingIndex >= 0) {
      // Update existing item quantity
      return updateQuantity(existingIndex, formData.billDetails[existingIndex].quantity + quantity);
    }

    // Validate stock
    try {
      const stockValidation = await itemAPI.validateStock(item.itemId, quantity);
      if (!stockValidation.isValid) {
        toast.error(stockValidation.message || 'Insufficient stock');
        return false;
      }
    } catch (error: any) {
      toast.error('Failed to validate stock');
      return false;
    }

    // Calculate totals
    const calculations = calculateBillDetailTotals(item.rate, quantity, item.gstPercent);

    // Validate credit limit for credit payments
    if (formData.paymentType === 'CREDIT' && formData.customer) {
      const newTotal = formData.billDetails.reduce((sum, detail) => sum + detail.totalValue, 0) + calculations.totalValue;
      const creditValidation = await customerAPI.validateCredit(formData.customer.customerId, newTotal);
      
      if (!creditValidation.isValid) {
        toast.error(creditValidation.message || 'Credit limit exceeded');
        return false;
      }
    }

    setIsLoading(true);
    try {
    const billDetail = await billAPI.addItem(billId, {
        itemId: item.itemId,
        itemCode: item.itemCode,
        quantity,
      });

      const newBillDetail: BillDetail = {
        billDetailId: billDetail.billDetailId,
        itemId: billDetail.itemId,
        itemCode: billDetail.itemCode,
        itemName: item.itemName,
        quantity: billDetail.quantity,
        rate: billDetail.rate,
        value: billDetail.value,
        gstPercent: billDetail.gstPercent,
        gstValue: billDetail.gstValue,
        totalValue: billDetail.totalValue,
      };

      setFormData(prev => {
        const newBillDetails = [...prev.billDetails, newBillDetail];
        updateCreditInfo(prev.customer, newBillDetails);
        return { ...prev, billDetails: newBillDetails };
      });

      toast.success('Item added successfully');
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to add item');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [billId, formData.billDetails, formData.paymentType, formData.customer, updateCreditInfo]);

  const removeItem = useCallback(async (index: number): Promise<boolean> => {
    if (!billId || index < 0 || index >= formData.billDetails.length) {
      return false;
    }

    const detail = formData.billDetails[index];
    
    setIsLoading(true);
    try {
      if (detail.billDetailId) {
        await billAPI.removeItem(billId, detail.billDetailId);
      }

      setFormData(prev => {
        const newBillDetails = prev.billDetails.filter((_, i) => i !== index);
        updateCreditInfo(prev.customer, newBillDetails);
        return { ...prev, billDetails: newBillDetails };
      });

      toast.success('Item removed successfully');
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to remove item');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [billId, formData.billDetails, updateCreditInfo]);

  const updateQuantity = useCallback(async (index: number, newQuantity: number): Promise<boolean> => {
    if (index < 0 || index >= formData.billDetails.length || newQuantity <= 0 || !billId) {
      return false;
    }

    const detail = formData.billDetails[index];

    setIsLoading(true);
    try {
      const updated = await billAPI.updateItemQuantity(billId, detail.billDetailId || '', newQuantity);

      setFormData(prev => {
        const newBillDetails = [...prev.billDetails];
        newBillDetails[index] = {
          ...newBillDetails[index],
          quantity: updated.quantity,
          rate: updated.rate,
          value: updated.value,
          gstPercent: updated.gstPercent,
          gstValue: updated.gstValue,
          totalValue: updated.totalValue,
        };
        updateCreditInfo(prev.customer, newBillDetails);
        return { ...prev, billDetails: newBillDetails };
      });

      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to update quantity');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [formData.billDetails, billId, updateCreditInfo]);

  const saveBill = useCallback(async (): Promise<boolean> => {
    if (!billId) {
      toast.error('No bill to save');
      return false;
    }

    try {
      await billAPI.recalculate(billId);
      toast.success('Bill saved successfully');
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to save bill');
      return false;
    }
  }, [billId]);
  const resetForm = useCallback(() => {
    setFormData({
      customer: null,
      billDate: new Date().toISOString().split('T')[0],
      paymentType: 'CREDIT',
      billDetails: [],
    });
    setBillId(null);
    setBillNumber(null);
    setCreditInfo(null);
  }, []);

  const cancelBill = useCallback(async (): Promise<boolean> => {
    if (!billId) {
      toast.error('No bill to cancel');
      return false;
    }

    setIsLoading(true);
    try {
      await billAPI.delete(billId);
      toast.success('Bill cancelled successfully');
      resetForm();
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to cancel bill');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [billId, resetForm]);

  const validateForm = useCallback((): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (!formData.customer) {
      errors.push('Customer is required');
    }

    const dateValidation = validateBillDate(formData.billDate);
    if (!dateValidation.isValid) {
      errors.push(dateValidation.message || 'Invalid bill date');
    }

    if (formData.billDetails.length === 0) {
      errors.push('At least one item is required');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }, [formData]);

  return {
    formData,
    billId,
    billNumber,
    isLoading,
    creditInfo,
    setCustomer,
    setBillDate,
    setPaymentType,
    createBillHeader,
    addItem,
    removeItem,
    updateQuantity,
    saveBill,
    cancelBill,
    resetForm,
    validateForm,
  };
};

