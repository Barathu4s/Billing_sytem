"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillService = void 0;
const index_1 = require("../index");
const billNumberGenerator_1 = require("../utils/billNumberGenerator");
const calculations_1 = require("../utils/calculations");
const customerService_1 = require("./customerService");
const itemService_1 = require("./itemService");
class BillService {
    static async generateBillNumber() {
        const currentDate = new Date();
        const monthPrefix = billNumberGenerator_1.BillNumberGenerator.getCurrentMonthPrefix();
        const lastBill = await index_1.prisma.billHeader.findFirst({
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
        return billNumberGenerator_1.BillNumberGenerator.generate(currentDate, nextSequence);
    }
    static async createBillHeader(data) {
        const customer = await customerService_1.CustomerService.getCustomerById(data.customerId);
        if (!customer) {
            throw new Error('Customer not found');
        }
        const billDate = new Date(data.billDate);
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        if (billDate > today) {
            throw new Error('Bill date cannot be a future date');
        }
        const billNumber = await this.generateBillNumber();
        const billHeader = await index_1.prisma.billHeader.create({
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
    static async addBillDetail(billId, itemData) {
        const bill = await index_1.prisma.billHeader.findUnique({
            where: { billId },
            include: { customer: true },
        });
        if (!bill) {
            throw new Error('Bill not found');
        }
        const item = await itemService_1.ItemService.getItemById(itemData.itemId);
        if (!item) {
            throw new Error('Item not found');
        }
        const stockValidation = await itemService_1.ItemService.validateStock(itemData.itemId, itemData.quantity);
        if (!stockValidation.isValid) {
            throw new Error(stockValidation.message);
        }
        const calculations = calculations_1.BillingCalculations.calculateBillDetailTotals(item.rate, itemData.quantity, item.gstPercent);
        const existingDetail = await index_1.prisma.billDetail.findFirst({
            where: {
                billId,
                itemId: itemData.itemId,
            },
        });
        let billDetail;
        if (existingDetail) {
            const newQuantity = existingDetail.quantity + itemData.quantity;
            const newCalculations = calculations_1.BillingCalculations.calculateBillDetailTotals(item.rate, newQuantity, item.gstPercent);
            billDetail = await index_1.prisma.billDetail.update({
                where: { billDetailId: existingDetail.billDetailId },
                data: {
                    quantity: newQuantity,
                    value: newCalculations.value,
                    gstValue: newCalculations.gstValue,
                    totalValue: newCalculations.totalValue,
                },
            });
        }
        else {
            billDetail = await index_1.prisma.billDetail.create({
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
        await itemService_1.ItemService.updateStock(itemData.itemId, itemData.quantity, 'SUBTRACT');
        await this.recalculateBillTotals(billId);
        if (bill.paymentType === 'CREDIT') {
            await this.validateAndUpdateCustomerCredit(billId);
        }
        return {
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
    static async removeBillDetail(billDetailId) {
        const billDetail = await index_1.prisma.billDetail.findUnique({
            where: { billDetailId },
            include: { billHeader: true },
        });
        if (!billDetail) {
            throw new Error('Bill detail not found');
        }
        await itemService_1.ItemService.updateStock(billDetail.itemId, billDetail.quantity, 'ADD');
        await index_1.prisma.billDetail.delete({
            where: { billDetailId },
        });
        await this.recalculateBillTotals(billDetail.billId);
        if (billDetail.billHeader.paymentType === 'CREDIT') {
            await this.validateAndUpdateCustomerCredit(billDetail.billId);
        }
    }
    static async recalculateBillTotals(billId) {
        const billDetails = await index_1.prisma.billDetail.findMany({
            where: { billId },
        });
        const summary = calculations_1.BillingCalculations.calculateBillSummary(billDetails);
        await index_1.prisma.billHeader.update({
            where: { billId },
            data: {
                totalValue: summary.totalValue,
                totalGSTValue: summary.totalGSTValue,
                totalAmount: summary.totalAmount,
            },
        });
        return summary;
    }
    static async validateAndUpdateCustomerCredit(billId) {
        const bill = await index_1.prisma.billHeader.findUnique({
            where: { billId },
            include: { customer: true },
        });
        if (!bill || bill.paymentType !== 'CREDIT') {
            return;
        }
        const creditValidation = await customerService_1.CustomerService.validateCreditLimit(bill.customerId, bill.totalAmount.toNumber());
        if (!creditValidation.isValid) {
            throw new Error(creditValidation.message);
        }
        await customerService_1.CustomerService.updateCreditAmount(bill.customerId, bill.totalAmount.toNumber(), 'ADD');
    }
    static async getBillById(billId) {
        const bill = await index_1.prisma.billHeader.findUnique({
            where: { billId },
            include: {
                customer: true,
                billDetails: {
                    include: { item: true },
                    orderBy: { createdAt: 'asc' },
                },
            },
        });
        if (!bill)
            return null;
        const customer = await customerService_1.CustomerService.getCustomerById(bill.customerId);
        if (!customer)
            return null;
        const billDetails = bill.billDetails.map(detail => ({
            itemId: detail.itemId,
            itemCode: detail.itemCode,
            quantity: detail.quantity,
            rate: detail.rate.toNumber(),
            value: detail.value.toNumber(),
            gstPercent: detail.gstPercent.toNumber(),
            gstValue: detail.gstValue.toNumber(),
            totalValue: detail.totalValue.toNumber(),
        }));
        const summary = {
            totalValue: bill.totalValue.toNumber(),
            totalGSTValue: bill.totalGSTValue.toNumber(),
            totalAmount: bill.totalAmount.toNumber(),
        };
        return {
            billId: bill.billId,
            billNumber: bill.billNumber,
            billDate: bill.billDate.toISOString().split('T')[0],
            paymentType: bill.paymentType,
            customer,
            billDetails,
            summary,
        };
    }
    static async deleteBill(billId) {
        const bill = await index_1.prisma.billHeader.findUnique({
            where: { billId },
            include: { billDetails: true },
        });
        if (!bill) {
            throw new Error('Bill not found');
        }
        await index_1.prisma.$transaction(async (tx) => {
            for (const detail of bill.billDetails) {
                await itemService_1.ItemService.updateStock(detail.itemId, detail.quantity, 'ADD');
            }
            if (bill.paymentType === 'CREDIT' && bill.totalAmount.toNumber() > 0) {
                await customerService_1.CustomerService.updateCreditAmount(bill.customerId, bill.totalAmount.toNumber(), 'SUBTRACT');
            }
            await tx.billHeader.delete({
                where: { billId },
            });
        });
    }
    static async updateBillCustomer(billId, newCustomerId) {
        const bill = await index_1.prisma.billHeader.findUnique({
            where: { billId },
        });
        if (!bill) {
            throw new Error('Bill not found');
        }
        if (bill.customerId === newCustomerId) {
            return;
        }
        const newCustomer = await customerService_1.CustomerService.getCustomerById(newCustomerId);
        if (!newCustomer) {
            throw new Error('New customer not found');
        }
        await index_1.prisma.$transaction(async (tx) => {
            if (bill.paymentType === 'CREDIT' && bill.totalAmount.toNumber() > 0) {
                await customerService_1.CustomerService.updateCreditAmount(bill.customerId, bill.totalAmount.toNumber(), 'SUBTRACT');
                const creditValidation = await customerService_1.CustomerService.validateCreditLimit(newCustomerId, bill.totalAmount.toNumber());
                if (!creditValidation.isValid) {
                    throw new Error(creditValidation.message);
                }
                await customerService_1.CustomerService.updateCreditAmount(newCustomerId, bill.totalAmount.toNumber(), 'ADD');
            }
            await tx.billHeader.update({
                where: { billId },
                data: { customerId: newCustomerId },
            });
        });
    }
}
exports.BillService = BillService;
//# sourceMappingURL=billService.js.map