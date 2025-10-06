import React from 'react';
import { CreditCardIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { CreditInfo } from '../types';
import { formatCurrency } from '../utils/calculations';
import clsx from 'clsx';

interface CreditInfoCardProps {
  creditInfo: CreditInfo;
  className?: string;
}

export const CreditInfoCard: React.FC<CreditInfoCardProps> = ({ 
  creditInfo, 
  className 
}) => {
  const isOverLimit = creditInfo.afterPurchase < 0;
  const afterPurchasePercent = ((creditInfo.creditLimit - creditInfo.afterPurchase) / creditInfo.creditLimit) * 100;

  return (
    <div className={clsx('card p-6', className)}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <CreditCardIcon className="h-5 w-5 text-primary-600" />
          <h3 className="text-lg font-semibold text-gray-900">Credit Information</h3>
        </div>
        {isOverLimit && (
          <div className="flex items-center space-x-1 text-danger-600">
            <ExclamationTriangleIcon className="h-4 w-4" />
            <span className="text-sm font-medium">Over Limit</span>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {/* Credit Limit */}
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-600">Credit Limit</span>
          <span className="text-sm font-semibold text-gray-900">
            {formatCurrency(creditInfo.creditLimit)}
          </span>
        </div>

        {/* Only show Credit Limit & After Purchase */}

        {/* Spacer */}
        <div />

        {/* After Purchase */}
        <div className="border-t pt-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">After This Purchase</span>
            <span className={clsx(
              'text-sm font-semibold',
              creditInfo.afterPurchase >= 0 ? 'text-success-600' : 'text-danger-600'
            )}>
              {formatCurrency(Math.abs(creditInfo.afterPurchase))}
              {creditInfo.afterPurchase < 0 && ' (Over Limit)'}
            </span>
          </div>

          {/* Progress Bar - After Purchase */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Usage After Purchase</span>
              <span>{afterPurchasePercent.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={clsx(
                  'h-2 rounded-full transition-all duration-300',
                  afterPurchasePercent <= 100 ? (
                    afterPurchasePercent < 70 ? 'bg-success-500' :
                    afterPurchasePercent < 90 ? 'bg-warning-500' : 'bg-danger-500'
                  ) : 'bg-danger-600'
                )}
                style={{ width: `${Math.min(afterPurchasePercent, 100)}%` }}
              />
              {afterPurchasePercent > 100 && (
                <div className="relative">
                  <div 
                    className="absolute top-0 h-2 bg-danger-700 rounded-r-full"
                    style={{ 
                      left: '100%',
                      width: `${Math.min((afterPurchasePercent - 100) / 100 * 100, 50)}%`
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Warning Message */}
        {isOverLimit && (
          <div className="bg-danger-50 border border-danger-200 rounded-lg p-3">
            <div className="flex items-start space-x-2">
              <ExclamationTriangleIcon className="h-4 w-4 text-danger-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-danger-700">
                <p className="font-medium">Credit limit will be exceeded</p>
                <p className="mt-1">
                  This purchase will exceed the customer's credit limit by{' '}
                  <span className="font-semibold">
                    {formatCurrency(Math.abs(creditInfo.afterPurchase))}
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

