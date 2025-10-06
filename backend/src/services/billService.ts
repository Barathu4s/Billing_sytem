import { prisma } from '../index';
import { 
  BillHeaderRequest, 
  BillDetailRequest, 
  BillDetailCalculated, 
  BillResponse, 
  BillSummary 
} from '../types';
import { BillNumberGenerator } from '../utils/billNumberGenerator';
import { BillingCalculations } from '../utils/calculations';
import { CustomerService } from './customerService';
import { ItemService } from './itemService';

export class BillService {
  /**
   * Generate next bill number for current month
   */
  static async generateBillNumber(): Promise<string> {
    const currentDate = new Date();
    const monthPrefix = BillNumberGenerator.getCurrentMonthPrefix();
    
    // Find the highest sequence number for current month
    const lastBill = await prisma.billHeader.findFirst({
      where: {
        billNumber: {
          startsWith: monthPrefix,
        },
      },
      orderBy: {
        billNumber: 'desc',
      },
    });

    let nextSequence = 1;
    if (lastBill) {
      const lastSequence = parseInt(lastBill.billNumber.slice(-4), 10);
      nextSequence = lastSequence + 1;
    }

    return BillNumberGenerator.generate(currentDate, nextSequence);
  }

  /**
   * Create bill header
   */
  static async createBillHeader(data: BillHeaderRequest): Promise<{
    billId: string;
    billNumber: string;
  }> {
    // Validate customer exists
    const customer = await CustomerService.getCustomerById(data.customerId);
    if (!customer) {
      throw new Error('Customer not found');
    }

    // Validate bill date (should not be future date)
    const billDate = new Date(data.billDate);
    const today = new Date();
    today.setHours(23, 59, 59, 999); // End of today
    
    if (billDate > today) {
      throw new Error('Bill date cannot be a future date');
    }

    // Generate bill number
    const billNumber = await this.generateBillNumber();

    // Create bill header
    const billHeader = await prisma.billHeader.create({
      data: {
        customerId: data.customerId,
        billNumber,
        billDate,
        paymentType: data.paymentType,
        totalGSTValue: 0,
        totalValue: 0,
        totalAmount: 0,
      },
    });

    return {
      billId: billHeader.billId,
      billNumber: billHeader.billNumber,
    };
  }

  /**
   * Add item to bill
   */
  static async addBillDetail(
    billId: string,
    itemData: BillDetailRequest
  ): Promise<BillDetailCalculated> {
    // Validate bill exists
    const bill = await prisma.billHeader.findUnique({
      where: { billId },
      include: { customer: true },
    });

    if (!bill) {
      throw new Error('Bill not found');
    }

    // Validate item exists and get details
    const item = await ItemService.getItemById(itemData.itemId);
    if (!item) {
      throw new Error('Item not found');
    }

    // Validate stock availability
    const stockValidation = await ItemService.validateStock(
      itemData.itemId,
      itemData.quantity
    );

    if (!stockValidation.isValid) {
      throw new Error(stockValidation.message);
    }

    // Calculate bill detail totals
    const calculations = BillingCalculations.calculateBillDetailTotals(
      item.rate,
      itemData.quantity,
      item.gstPercent
    );

    // Capture old total for credit delta
    const oldBillTotals = await prisma.billHeader.findUnique({ where: { billId } });

    // Check if item already exists in bill
    const existingDetail = await prisma.billDetail.findFirst({
      where: {
        billId,
        itemId: itemData.itemId,
      },
    });

    let billDetail;
    if (existingDetail) {
      // Update existing detail
      const newQuantity = existingDetail.quantity + itemData.quantity;
      const newCalculations = BillingCalculations.calculateBillDetailTotals(
        item.rate,
        newQuantity,
        item.gstPercent
      );

      billDetail = await prisma.billDetail.update({
        where: { billDetailId: existingDetail.billDetailId },
        data: {
          quantity: newQuantity,
          value: newCalculations.value,
          gstValue: newCalculations.gstValue,
          totalValue: newCalculations.totalValue,
        },
      });
    } else {
      // Create new detail
      billDetail = await prisma.billDetail.create({
        data: {
          billId,
          itemId: itemData.itemId,
          itemCode: item.itemCode,
          rate: item.rate,
          quantity: itemData.quantity,
          value: calculations.value,
          gstPercent: item.gstPercent,
          gstValue: calculations.gstValue,
          totalValue: calculations.totalValue,
        },
      });
    }

    // Update item stock
    await ItemService.updateStock(itemData.itemId, itemData.quantity, 'SUBTRACT');

    // Recalculate bill totals
    const summary = await this.recalculateBillTotals(billId);

    // Validate and update customer credit if payment type is CREDIT
    if (bill.paymentType === 'CREDIT' && oldBillTotals) {
      const oldTotal = oldBillTotals.totalAmount.toNumber();
      const delta = summary.totalAmount - oldTotal;
      if (delta !== 0) {
        await CustomerService.updateCreditAmount(
          bill.customerId,
          Math.abs(delta),
          delta > 0 ? 'ADD' : 'SUBTRACT'
        );
      }
    }

    return {
      billDetailId: billDetail.billDetailId,
      itemId: billDetail.itemId,
      itemCode: billDetail.itemCode,
      quantity: billDetail.quantity,
      rate: billDetail.rate.toNumber(),
      value: billDetail.value.toNumber(),
      gstPercent: billDetail.gstPercent.toNumber(),
      gstValue: billDetail.gstValue.toNumber(),
      totalValue: billDetail.totalValue.toNumber(),
    };
  }

  /**
   * Remove item from bill
   */
  static async removeBillDetail(billDetailId: string): Promise<void> {
    const billDetail = await prisma.billDetail.findUnique({
      where: { billDetailId },
      include: { billHeader: true },
    });

    if (!billDetail) {
      throw new Error('Bill detail not found');
    }

    // Restore item stock
    await ItemService.updateStock(
      billDetail.itemId,
      billDetail.quantity,
      'ADD'
    );

    // Capture old total
    const oldBill = await prisma.billHeader.findUnique({ where: { billId: billDetail.billId } });

    // Delete bill detail
    await prisma.billDetail.delete({
      where: { billDetailId },
    });

    // Recalculate bill totals
    const summary = await this.recalculateBillTotals(billDetail.billId);

    // Update customer credit if payment type is CREDIT
    if (billDetail.billHeader.paymentType === 'CREDIT' && oldBill) {
      const oldTotal = oldBill.totalAmount.toNumber();
      const delta = summary.totalAmount - oldTotal; // will be negative or zero
      if (delta !== 0) {
        await CustomerService.updateCreditAmount(
          billDetail.billHeader.customerId,
          Math.abs(delta),
          delta > 0 ? 'ADD' : 'SUBTRACT'
        );
      }
    }
  }

  /**
   * Recalculate bill totals from bill details
   */
  static async recalculateBillTotals(billId: string): Promise<BillSummary> {
    const billDetails = await prisma.billDetail.findMany({
      where: { billId },
    });

    const summary = BillingCalculations.calculateBillSummary(billDetails);

    await prisma.billHeader.update({
      where: { billId },
      data: {
        totalValue: summary.totalValue,
        totalGSTValue: summary.totalGSTValue,
        totalAmount: summary.totalAmount,
      },
    });

    return summary;
  }

  /**
   * Validate and update customer credit
   */
  static async validateAndUpdateCustomerCredit(billId: string): Promise<void> {
    const bill = await prisma.billHeader.findUnique({
      where: { billId },
      include: { customer: true },
    });

    if (!bill || bill.paymentType !== 'CREDIT') {
      return;
    }

    // Validate credit limit
    const creditValidation = await CustomerService.validateCreditLimit(
      bill.customerId,
      bill.totalAmount.toNumber()
    );

    if (!creditValidation.isValid) {
      throw new Error(creditValidation.message);
    }

    // Update customer credit amount
    await CustomerService.updateCreditAmount(
      bill.customerId,
      bill.totalAmount.toNumber(),
      'ADD'
    );
  }

  /**
   * Get bill by ID
   */
  static async getBillById(billId: string): Promise<BillResponse | null> {
    const bill = await prisma.billHeader.findUnique({
      where: { billId },
      include: {
        customer: true,
        billDetails: {
          include: { item: true },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!bill) return null;

    const customer = await CustomerService.getCustomerById(bill.customerId);
    if (!customer) return null;

    const billDetails: BillDetailCalculated[] = bill.billDetails.map(detail => ({
      itemId: detail.itemId,
      itemCode: detail.itemCode,
      quantity: detail.quantity,
      rate: detail.rate.toNumber(),
      value: detail.value.toNumber(),
      gstPercent: detail.gstPercent.toNumber(),
      gstValue: detail.gstValue.toNumber(),
      totalValue: detail.totalValue.toNumber(),
    }));

    const summary: BillSummary = {
      totalValue: bill.totalValue.toNumber(),
      totalGSTValue: bill.totalGSTValue.toNumber(),
      totalAmount: bill.totalAmount.toNumber(),
    };

    return {
      billId: bill.billId,
      billNumber: bill.billNumber,
      billDate: bill.billDate.toISOString().split('T')[0],
      paymentType: bill.paymentType as 'CREDIT' | 'CASH',
      customer,
      billDetails,
      summary,
    };
  }

  /**
   * Delete entire bill
   */
  static async deleteBill(billId: string): Promise<void> {
    const bill = await prisma.billHeader.findUnique({
      where: { billId },
      include: { billDetails: true },
    });

    if (!bill) {
      throw new Error('Bill not found');
    }

    await prisma.$transaction(async (tx) => {
      // Restore stock for all items
      for (const detail of bill.billDetails) {
        await ItemService.updateStock(detail.itemId, detail.quantity, 'ADD');
      }

      // Reverse customer credit if payment type is CREDIT
      if (bill.paymentType === 'CREDIT' && bill.totalAmount.toNumber() > 0) {
        await CustomerService.updateCreditAmount(
          bill.customerId,
          bill.totalAmount.toNumber(),
          'SUBTRACT'
        );
      }

      // Delete bill (cascade will delete bill details)
      await tx.billHeader.delete({
        where: { billId },
      });
    });
  }

  /**
   * Update bill customer
   */
  static async updateBillCustomer(
    billId: string,
    newCustomerId: string
  ): Promise<void> {
    const bill = await prisma.billHeader.findUnique({
      where: { billId },
    });

    if (!bill) {
      throw new Error('Bill not found');
    }

    if (bill.customerId === newCustomerId) {
      return; // No change needed
    }

    // Validate new customer exists
    const newCustomer = await CustomerService.getCustomerById(newCustomerId);
    if (!newCustomer) {
      throw new Error('New customer not found');
    }

    await prisma.$transaction(async (tx) => {
      // If payment type is CREDIT, adjust credit amounts
      if (bill.paymentType === 'CREDIT' && bill.totalAmount.toNumber() > 0) {
        // Remove credit from old customer
        await CustomerService.updateCreditAmount(
          bill.customerId,
          bill.totalAmount.toNumber(),
          'SUBTRACT'
        );

        // Validate and add credit to new customer
        const creditValidation = await CustomerService.validateCreditLimit(
          newCustomerId,
          bill.totalAmount.toNumber()
        );

        if (!creditValidation.isValid) {
          throw new Error(creditValidation.message);
        }

        await CustomerService.updateCreditAmount(
          newCustomerId,
          bill.totalAmount.toNumber(),
          'ADD'
        );
      }

      // Update bill customer
      await tx.billHeader.update({
        where: { billId },
        data: { customerId: newCustomerId },
      });
    });
  }

  /**
   * Update bill detail quantity safely and adjust credit/stock
   */
  static async updateBillDetailQuantity(
    billId: string,
    billDetailId: string,
    newQuantity: number
  ): Promise<BillDetailCalculated> {
    const detail = await prisma.billDetail.findUnique({ where: { billDetailId } });
    if (!detail) {
      throw new Error('Bill detail not found');
    }

    const bill = await prisma.billHeader.findUnique({ where: { billId } });
    if (!bill) throw new Error('Bill not found');

    const item = await prisma.itemMaster.findUnique({ where: { itemId: detail.itemId } });
    if (!item) throw new Error('Item not found');

    // Stock adjustment: difference
    const diff = newQuantity - detail.quantity;
    if (diff !== 0) {
      if (diff > 0) {
        await ItemService.updateStock(detail.itemId, diff, 'SUBTRACT');
      } else {
        await ItemService.updateStock(detail.itemId, Math.abs(diff), 'ADD');
      }
    }

    const oldBill = await prisma.billHeader.findUnique({ where: { billId } });

    const newCalcs = BillingCalculations.calculateBillDetailTotals(
      item.rate,
      newQuantity,
      item.gstPercent
    );

    const updated = await prisma.billDetail.update({
      where: { billDetailId },
      data: {
        quantity: newQuantity,
        value: newCalcs.value,
        gstValue: newCalcs.gstValue,
        totalValue: newCalcs.totalValue,
      },
    });

    const summary = await this.recalculateBillTotals(billId);

    if (bill.paymentType === 'CREDIT' && oldBill) {
      const oldTotal = oldBill.totalAmount.toNumber();
      const delta = summary.totalAmount - oldTotal;
      if (delta !== 0) {
        await CustomerService.updateCreditAmount(
          bill.customerId,
          Math.abs(delta),
          delta > 0 ? 'ADD' : 'SUBTRACT'
        );
      }
    }

    return {
      billDetailId: updated.billDetailId,
      itemId: updated.itemId,
      itemCode: updated.itemCode,
      quantity: updated.quantity,
      rate: updated.rate.toNumber(),
      value: updated.value.toNumber(),
      gstPercent: updated.gstPercent.toNumber(),
      gstValue: updated.gstValue.toNumber(),
      totalValue: updated.totalValue.toNumber(),
    };
  }
}

