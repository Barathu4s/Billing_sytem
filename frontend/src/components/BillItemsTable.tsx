import React, { useState } from 'react';
import { TrashIcon, PencilIcon } from '@heroicons/react/24/outline';
import { BillDetail } from '../types';
import { formatCurrency, formatNumber } from '../utils/calculations';
import clsx from 'clsx';

interface BillItemsTableProps {
  items: BillDetail[];
  onRemoveItem: (index: number) => Promise<boolean>;
  onUpdateQuantity: (index: number, quantity: number) => Promise<boolean>;
  isLoading?: boolean;
  className?: string;
}

export const BillItemsTable: React.FC<BillItemsTableProps> = ({
  items,
  onRemoveItem,
  onUpdateQuantity,
  isLoading = false,
  className,
}) => {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingQuantity, setEditingQuantity] = useState<string>('');

  const handleEditStart = (index: number, currentQuantity: number) => {
    setEditingIndex(index);
    setEditingQuantity(currentQuantity.toString());
  };

  const handleEditCancel = () => {
    setEditingIndex(null);
    setEditingQuantity('');
  };

  const handleEditSave = async (index: number) => {
    const newQuantity = parseInt(editingQuantity, 10);
    if (isNaN(newQuantity) || newQuantity <= 0) {
      return;
    }

    const success = await onUpdateQuantity(index, newQuantity);
    if (success) {
      setEditingIndex(null);
      setEditingQuantity('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Enter') {
      handleEditSave(index);
    } else if (e.key === 'Escape') {
      handleEditCancel();
    }
  };

  const calculateTotals = () => {
    return items.reduce(
      (totals, item) => ({
        totalValue: totals.totalValue + item.value,
        totalGSTValue: totals.totalGSTValue + item.gstValue,
        totalAmount: totals.totalAmount + item.totalValue,
      }),
      { totalValue: 0, totalGSTValue: 0, totalAmount: 0 }
    );
  };

  const totals = calculateTotals();

  if (items.length === 0) {
    return (
      <div className={clsx('card p-8 text-center', className)}>
        <div className="text-gray-400 mb-2">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">No items added</h3>
        <p className="text-gray-500">Add items to the bill to see them here</p>
      </div>
    );
  }

  return (
    <div className={clsx('card overflow-hidden', className)}>
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Bill Items</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="table">
          <thead className="table-header">
            <tr>
              <th className="table-header-cell">Item Code</th>
              <th className="table-header-cell">Item Name</th>
              <th className="table-header-cell text-right">Rate</th>
              <th className="table-header-cell text-right">Quantity</th>
              <th className="table-header-cell text-right">Value</th>
              <th className="table-header-cell text-right">GST %</th>
              <th className="table-header-cell text-right">GST Value</th>
              <th className="table-header-cell text-right">Total Value</th>
              <th className="table-header-cell text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="table-body">
            {items.map((item, index) => (
              <tr key={`${item.itemId}-${index}`} className="table-row">
                <td className="table-cell">
                  <div className="font-medium text-gray-900">{item.itemCode}</div>
                </td>
                <td className="table-cell">
                  <div className="font-medium text-gray-900">{item.itemName || ''}</div>
                </td>
                <td className="table-cell text-right">
                  {formatCurrency(item.rate)}
                </td>
                <td className="table-cell text-right">
                  {editingIndex === index ? (
                    <div className="flex items-center justify-end space-x-2">
                      <input
                        type="number"
                        value={editingQuantity}
                        onChange={(e) => setEditingQuantity(e.target.value)}
                        onKeyDown={(e) => handleKeyPress(e, index)}
                        className="w-16 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
                        min="1"
                        autoFocus
                      />
                      <button
                        onClick={() => handleEditSave(index)}
                        className="text-success-600 hover:text-success-700 text-xs"
                        disabled={isLoading}
                      >
                        ✓
                      </button>
                      <button
                        onClick={handleEditCancel}
                        className="text-gray-400 hover:text-gray-600 text-xs"
                        disabled={isLoading}
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-end space-x-2">
                      <span>{formatNumber(item.quantity, 0)}</span>
                      <button
                        onClick={() => handleEditStart(index, item.quantity)}
                        className="text-gray-400 hover:text-primary-600 transition-colors"
                        disabled={isLoading}
                      >
                        <PencilIcon className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </td>
                <td className="table-cell text-right">
                  {formatCurrency(item.value)}
                </td>
                <td className="table-cell text-right">
                  {formatNumber(item.gstPercent)}%
                </td>
                <td className="table-cell text-right">
                  {formatCurrency(item.gstValue)}
                </td>
                <td className="table-cell text-right font-semibold">
                  {formatCurrency(item.totalValue)}
                </td>
                <td className="table-cell text-center">
                  <button
                    onClick={() => onRemoveItem(index)}
                    className="text-danger-600 hover:text-danger-700 transition-colors p-1"
                    disabled={isLoading}
                    title="Remove item"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-gray-50">
            <tr>
              <td colSpan={4} className="px-6 py-4 text-right font-semibold text-gray-900">
                Totals:
              </td>
              <td className="px-6 py-4 text-right font-semibold text-gray-900">
                {formatCurrency(totals.totalValue)}
              </td>
              <td className="px-6 py-4"></td>
              <td className="px-6 py-4 text-right font-semibold text-gray-900">
                {formatCurrency(totals.totalGSTValue)}
              </td>
              <td className="px-6 py-4 text-right font-bold text-lg text-primary-600">
                {formatCurrency(totals.totalAmount)}
              </td>
              <td className="px-6 py-4"></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {isLoading && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center">
          <div className="flex items-center space-x-2">
            <div className="animate-spin h-5 w-5 border-2 border-primary-500 border-t-transparent rounded-full" />
            <span className="text-sm text-gray-600">Updating...</span>
          </div>
        </div>
      )}
    </div>
  );
};

