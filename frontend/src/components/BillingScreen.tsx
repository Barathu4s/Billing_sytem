import React, { useState, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { 
  DocumentTextIcon, 
  UserIcon, 
  CalendarIcon,
  CreditCardIcon,
  PlusIcon,
  CheckIcon,
  TrashIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';

import { AutocompleteInput } from './AutocompleteInput';
import { CreditInfoCard } from './CreditInfoCard';
import { BillItemsTable } from './BillItemsTable';

import { useBillForm } from '../hooks/useBillForm';
import { customerAPI, itemAPI, billAPI } from '../services/api';
import { Customer, Item, PaymentType, AutocompleteOption } from '../types';
import { formatCurrency } from '../utils/calculations';
import { getCurrentDate } from '../utils/dateUtils';
import clsx from 'clsx';

export const BillingScreen: React.FC = () => {
  const {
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
  } = useBillForm();

  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [itemQuantity, setItemQuantity] = useState<string>('1');
  const quantityNumber = Number(itemQuantity) > 0 ? Number(itemQuantity) : 0;
  const valuePreview = selectedItem ? Math.round((selectedItem.rate * quantityNumber) * 100) / 100 : 0;
  const gstValuePreview = selectedItem ? Math.round((valuePreview * selectedItem.gstPercent / 100) * 100) / 100 : 0;
  const totalValuePreview = selectedItem ? Math.round((valuePreview + gstValuePreview) * 100) / 100 : 0;
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [previewBillNumber, setPreviewBillNumber] = useState<string | null>(null);

  // Customer search
  const searchCustomers = useCallback(async (query: string): Promise<AutocompleteOption[]> => {
    try {
      const customers = await customerAPI.search(query);
      return customers.map(customer => ({
        value: customer.customerId,
        label: customer.customerName,
        data: {
          subtitle: `${customer.address}, ${customer.city}`,
          customer,
        },
      }));
    } catch (error) {
      console.error('Customer search error:', error);
      return [];
    }
  }, []);

  // Item search
  const searchItems = useCallback(async (query: string): Promise<AutocompleteOption[]> => {
    try {
      const items = await itemAPI.search(query);
      return items.map(item => ({
        value: item.itemId,
        label: `${item.itemCode} - ${item.itemName}`,
        data: {
          subtitle: `Rate: ${formatCurrency(item.rate)} | Stock: ${item.stock} | GST: ${item.gstPercent}%`,
          item,
        },
      }));
    } catch (error) {
      console.error('Item search error:', error);
      return [];
    }
  }, []);

  // Handle customer selection
  const handleCustomerSelect = useCallback((value: string, option?: AutocompleteOption) => {
    if (option?.data?.customer) {
      setCustomer(option.data.customer);
    } else {
      setCustomer(null);
    }
  }, [setCustomer]);

  // Handle item selection
  const handleItemSelect = useCallback((value: string, option?: AutocompleteOption) => {
    if (option?.data?.item) {
      setSelectedItem(option.data.item);
    } else {
      setSelectedItem(null);
    }
  }, []);

  // Create bill header
  const handleCreateBillHeader = async () => {
    // Only validate header requirements (customer + valid date)
    if (!formData.customer) {
      toast.error('Please select a customer');
      return;
    }
    await createBillHeader();
  };

  // Generate bill number preview (before header is created)
  React.useEffect(() => {
    const fetchNumber = async () => {
      if (!billId) {
        try {
          const number = await billAPI.generateNumber();
          setPreviewBillNumber(number);
        } catch {
          setPreviewBillNumber(null);
        }
      }
    };
    fetchNumber();
  }, [billId]);

  // Add item to bill
  const handleAddItem = async () => {
    if (!selectedItem) {
      toast.error('Please select an item');
      return;
    }

    const quantity = parseInt(itemQuantity, 10);
    if (isNaN(quantity) || quantity <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    setIsAddingItem(true);
    try {
      const success = await addItem(selectedItem, quantity);
      if (success) {
        setSelectedItem(null);
        setItemQuantity('1');
      }
    } finally {
      setIsAddingItem(false);
    }
  };

  // Handle bill save
  const handleSaveBill = async () => {
    const validation = validateForm();
    if (!validation.isValid) {
      validation.errors.forEach(error => toast.error(error));
      return;
    }

    await saveBill();
  };

  // Handle new bill
  const handleNewBill = () => {
    if (formData.billDetails.length > 0) {
      if (window.confirm('Are you sure you want to start a new bill? All current data will be lost.')) {
        resetForm();
      }
    } else {
      resetForm();
    }
  };

  const isHeaderCreated = !!billId;
  const canAddItems = isHeaderCreated && !isLoading;
  const totalAmount = formData.billDetails.reduce((sum, item) => sum + item.totalValue, 0);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Store</h1>
              <p className="text-gray-600 mt-1">Billing System</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleNewBill}
                className="btn btn-secondary btn-md"
                disabled={isLoading}
              >
                <ArrowPathIcon className="h-4 w-4 mr-2" />
                New Bill
              </button>
              {isHeaderCreated && (
                <>
                  <button
                    onClick={async () => {
                      if (window.confirm('Cancel this bill? This will delete the bill, reverse credit (if CREDIT), and restore stock.')) {
                        await cancelBill();
                      }
                    }}
                    className="btn btn-danger btn-md"
                    disabled={isLoading}
                  >
                    <TrashIcon className="h-4 w-4 mr-2" />
                    Cancel Bill
                  </button>
                  <button
                    onClick={handleSaveBill}
                    className="btn btn-success btn-md"
                    disabled={isLoading || formData.billDetails.length === 0}
                  >
                    <CheckIcon className="h-4 w-4 mr-2" />
                    Save Bill
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Bill Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Bill Header Card */}
            <div className="card p-6">
              <div className="flex items-center mb-6">
                <DocumentTextIcon className="h-6 w-6 text-primary-600 mr-2" />
                <h2 className="text-xl font-semibold text-gray-900">Bill Information</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Customer Selection */}
                <div className="md:col-span-2">
                  <AutocompleteInput
                    value={formData.customer?.customerName || ''}
                    onChange={handleCustomerSelect}
                    onSearch={searchCustomers}
                    label="Customer Name"
                    placeholder="Search customer..."
                    required
                    disabled={isHeaderCreated}
                  />
                  
                  {formData.customer && (
                    <div className="mt-3 p-4 bg-gray-50 rounded-lg">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-600">Address:</span>
                          <p className="text-gray-900">{formData.customer.address}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">City:</span>
                          <p className="text-gray-900">{formData.customer.city}, {formData.customer.state}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">Phone:</span>
                          <p className="text-gray-900">{formData.customer.phoneNumber}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">Credit Limit:</span>
                          <p className="text-gray-900">{formatCurrency(formData.customer.creditLimit)}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bill Number */}
                <div>
                  <label className="label">Bill Number</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={billNumber || previewBillNumber || 'Auto-generated'}
                      disabled
                      className="input bg-gray-50"
                    />
                    <DocumentTextIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  </div>
                </div>

                {/* Bill Date */}
                <div>
                  <label className="label">Bill Date *</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={formData.billDate}
                      onChange={(e) => setBillDate(e.target.value)}
                      onFocus={(e) => {
                        // Open native date picker when focusing
                        // @ts-ignore
                        if (typeof e.currentTarget.showPicker === 'function') {
                          // @ts-ignore
                          e.currentTarget.showPicker();
                        }
                      }}
                      max={getCurrentDate()}
                      disabled={isHeaderCreated}
                      className="input"
                    />
                    <CalendarIcon className="pointer-events-none absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  </div>
                </div>

                {/* Payment Type */}
                <div className="md:col-span-2">
                  <label className="label">Payment Type *</label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="paymentType"
                        value="CREDIT"
                        checked={formData.paymentType === 'CREDIT'}
                        onChange={(e) => setPaymentType(e.target.value as PaymentType)}
                        disabled={isHeaderCreated}
                        className="mr-2"
                      />
                      <CreditCardIcon className="h-4 w-4 mr-1" />
                      Credit
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="paymentType"
                        value="CASH"
                        checked={formData.paymentType === 'CASH'}
                        onChange={(e) => setPaymentType(e.target.value as PaymentType)}
                        disabled={isHeaderCreated}
                        className="mr-2"
                      />
                      💵 Cash
                    </label>
                  </div>
                </div>
              </div>

              {!isHeaderCreated && (
                <div className="mt-6 pt-6 border-t">
                  <button
                    onClick={handleCreateBillHeader}
                    className="btn btn-primary btn-lg w-full"
                    disabled={isLoading || !formData.customer}
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                        Creating Bill...
                      </>
                    ) : (
                      <>
                        <DocumentTextIcon className="h-5 w-5 mr-2" />
                        Create Bill Header
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Add Items Card */}
            {isHeaderCreated && (
              <div className="card p-6">
                <div className="flex items-center mb-6">
                  <PlusIcon className="h-6 w-6 text-primary-600 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Add Items</h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-6 gap-4">
                  {/* Item Code */}
                  <div className="lg:col-span-2">
                    <AutocompleteInput
                      value={selectedItem ? selectedItem.itemCode : ''}
                      onChange={handleItemSelect}
                      onSearch={searchItems}
                      label="Item Code"
                      placeholder="Search code..."
                      disabled={!canAddItems}
                    />
                  </div>
                  {/* Item Name (auto-filled) */}
                  <div className="lg:col-span-2">
                    <label className="label">Item Name</label>
                    <input
                      type="text"
                      value={selectedItem?.itemName || ''}
                      className="input bg-gray-50"
                      disabled
                    />
                  </div>
                  {/* Rate (auto-filled) */}
                  <div>
                    <label className="label">Rate</label>
                    <input
                      type="number"
                      value={selectedItem?.rate ?? ''}
                      className="input bg-gray-50"
                      disabled
                    />
                  </div>
                  {/* Quantity */}
                  <div>
                    <label className="label">Quantity</label>
                    <input
                      type="number"
                      value={itemQuantity}
                      onChange={(e) => setItemQuantity(e.target.value)}
                      min="1"
                      className="input"
                      disabled={!canAddItems || !selectedItem}
                    />
                  </div>
                  {/* GST% */}
                  <div>
                    <label className="label">GST %</label>
                    <input
                      type="number"
                      value={selectedItem?.gstPercent ?? ''}
                      className="input bg-gray-50"
                      disabled
                    />
                  </div>
                  {/* Value */}
                  <div>
                    <label className="label">Value</label>
                    <input type="number" value={valuePreview} className="input bg-gray-50" disabled />
                  </div>
                  {/* GST Value */}
                  <div>
                    <label className="label">GST Value</label>
                    <input type="number" value={gstValuePreview} className="input bg-gray-50" disabled />
                  </div>
                  {/* Total Value */}
                  <div>
                    <label className="label">Total Value</label>
                    <input type="number" value={totalValuePreview} className="input bg-gray-50" disabled />
                  </div>
                  {/* Actions */}
                  <div className="lg:col-span-6 flex items-end space-x-3">
                    <button
                      onClick={handleAddItem}
                      className="btn btn-primary btn-sm"
                      disabled={!canAddItems || isAddingItem || !selectedItem || quantityNumber <= 0}
                    >
                      {isAddingItem ? (
                        <div className="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full" />
                      ) : (
                        <>Add</>
                      )}
                    </button>
                    <button
                      onClick={() => { setSelectedItem(null); setItemQuantity('1'); }}
                      className="btn btn-secondary btn-sm"
                      disabled={!canAddItems}
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* Stock indicator */}
                {selectedItem && (
                  <div className="mt-2 text-sm text-gray-600">Stock available: <span className={clsx(selectedItem.stock > 10 ? 'text-success-600' : selectedItem.stock > 0 ? 'text-warning-600' : 'text-danger-600')}>{selectedItem.stock}</span></div>
                )}
              </div>
            )}

            {/* Bill Items Table */}
            <BillItemsTable
              items={formData.billDetails}
              onRemoveItem={removeItem}
              onUpdateQuantity={updateQuantity}
              isLoading={isLoading}
            />
          </div>

          {/* Right Column - Summary & Credit Info */}
          <div className="space-y-6">
            {/* Bill Summary */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Bill Summary</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Value:</span>
                  <span className="font-medium">{formatCurrency(totalAmount - formData.billDetails.reduce((sum, item) => sum + item.gstValue, 0))}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total GST:</span>
                  <span className="font-medium">{formatCurrency(formData.billDetails.reduce((sum, item) => sum + item.gstValue, 0))}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Total Amount:</span>
                    <span className="text-xl font-bold text-primary-600">{formatCurrency(totalAmount)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Payment Type:</span>
                  <span className={clsx(
                    'badge',
                    formData.paymentType === 'CREDIT' ? 'badge-warning' : 'badge-success'
                  )}>
                    {formData.paymentType}
                  </span>
                </div>
              </div>
            </div>

            {/* Credit Information */}
            {creditInfo && formData.paymentType === 'CREDIT' && (
              <CreditInfoCard creditInfo={creditInfo} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

