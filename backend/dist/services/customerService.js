"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerService = void 0;
const index_1 = require("../index");
const calculations_1 = require("../utils/calculations");
class CustomerService {
    static async searchCustomers(searchTerm) {
        const customers = await index_1.prisma.customerMaster.findMany({
            where: {
                customerName: {
                    contains: searchTerm,
                },
            },
            take: 10,
            orderBy: {
                customerName: 'asc',
            },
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
            availableCredit: calculations_1.BillingCalculations.calculateAvailableCredit(customer.creditLimit, customer.creditAmount),
        }));
    }
    static async getCustomerById(customerId) {
        const customer = await index_1.prisma.customerMaster.findUnique({
            where: { customerId },
        });
        if (!customer)
            return null;
        return {
            customerId: customer.customerId,
            customerName: customer.customerName,
            address: customer.address,
            state: customer.state,
            city: customer.city,
            phoneNumber: customer.phoneNumber,
            creditLimit: customer.creditLimit.toNumber(),
            creditAmount: customer.creditAmount.toNumber(),
            availableCredit: calculations_1.BillingCalculations.calculateAvailableCredit(customer.creditLimit, customer.creditAmount),
        };
    }
    static async updateCreditAmount(customerId, amount, operation) {
        const customer = await index_1.prisma.customerMaster.findUnique({
            where: { customerId },
        });
        if (!customer) {
            throw new Error('Customer not found');
        }
        const currentAmount = customer.creditAmount.toNumber();
        const newAmount = operation === 'ADD'
            ? currentAmount + amount
            : currentAmount - amount;
        if (newAmount < 0) {
            throw new Error('Credit amount cannot be negative');
        }
        await index_1.prisma.customerMaster.update({
            where: { customerId },
            data: { creditAmount: newAmount },
        });
    }
    static async validateCreditLimit(customerId, purchaseAmount) {
        const customer = await this.getCustomerById(customerId);
        if (!customer) {
            return {
                isValid: false,
                availableCredit: 0,
                message: 'Customer not found',
            };
        }
        const validation = calculations_1.BillingCalculations.validateCreditLimit(customer.availableCredit, purchaseAmount);
        return {
            isValid: validation.isValid,
            availableCredit: customer.availableCredit,
            message: validation.message,
        };
    }
}
exports.CustomerService = CustomerService;
//# sourceMappingURL=customerService.js.map