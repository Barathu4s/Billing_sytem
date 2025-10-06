import { prisma } from '../index';
import { CustomerSearchResult } from '../types';
import { BillingCalculations } from '../utils/calculations';

export class CustomerService {
  /**
   * Search customers by name (autocomplete)
   */
  static async searchCustomers(searchTerm: string = ''): Promise<CustomerSearchResult[]> {
    const where = searchTerm
      ? { customerName: { contains: searchTerm } }
      : {};
    const customers = await prisma.customerMaster.findMany({
      where,
      take: 20,
      orderBy: { customerName: 'asc' },
    });

    return customers.map(customer => ({
      customerId: customer.customerId,
      customerName: customer.customerName,
      address: customer.address,
      state: customer.state,
      city: customer.city,
      phoneNumber: customer.phoneNumber,
      creditLimit: customer.creditLimit.toNumber(),
      creditAmount: customer.creditAmount.toNumber(),
      availableCredit: BillingCalculations.calculateAvailableCredit(
        customer.creditLimit,
        customer.creditAmount
      ),
    }));
  }

  /**
   * Get customer by ID
   */
  static async getCustomerById(customerId: string): Promise<CustomerSearchResult | null> {
    const customer = await prisma.customerMaster.findUnique({
      where: { customerId },
    });

    if (!customer) return null;

    return {
      customerId: customer.customerId,
      customerName: customer.customerName,
      address: customer.address,
      state: customer.state,
      city: customer.city,
      phoneNumber: customer.phoneNumber,
      creditLimit: customer.creditLimit.toNumber(),
      creditAmount: customer.creditAmount.toNumber(),
      availableCredit: BillingCalculations.calculateAvailableCredit(
        customer.creditLimit,
        customer.creditAmount
      ),
    };
  }

  /**
   * Update customer credit amount
   */
  static async updateCreditAmount(
    customerId: string,
    amount: number,
    operation: 'ADD' | 'SUBTRACT'
  ): Promise<void> {
    const customer = await prisma.customerMaster.findUnique({
      where: { customerId },
    });

    if (!customer) {
      throw new Error('Customer not found');
    }

    const currentAmount = customer.creditAmount.toNumber();
    const newAmount = operation === 'ADD' 
      ? currentAmount + amount 
      : currentAmount - amount;

    // Ensure credit amount doesn't go negative
    if (newAmount < 0) {
      throw new Error('Credit amount cannot be negative');
    }

    await prisma.customerMaster.update({
      where: { customerId },
      data: { creditAmount: newAmount },
    });
  }

  /**
   * Validate credit limit for purchase
   */
  static async validateCreditLimit(
    customerId: string,
    purchaseAmount: number
  ): Promise<{ isValid: boolean; availableCredit: number; message?: string }> {
    const customer = await this.getCustomerById(customerId);
    
    if (!customer) {
      return {
        isValid: false,
        availableCredit: 0,
        message: 'Customer not found',
      };
    }

    const validation = BillingCalculations.validateCreditLimit(
      customer.availableCredit,
      purchaseAmount
    );

    return {
      isValid: validation.isValid,
      availableCredit: customer.availableCredit,
      message: validation.message,
    };
  }
}

