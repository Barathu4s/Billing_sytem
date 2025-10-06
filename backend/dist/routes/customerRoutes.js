"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const customerService_1 = require("../services/customerService");
const router = (0, express_1.Router)();
router.get('/search', [
    (0, express_validator_1.query)('q')
        .notEmpty()
        .withMessage('Search query is required')
        .isLength({ min: 1, max: 100 })
        .withMessage('Search query must be between 1 and 100 characters'),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            const response = {
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid search parameters',
                },
                timestamp: new Date().toISOString(),
            };
            return res.status(400).json(response);
        }
        const searchTerm = req.query.q;
        const customers = await customerService_1.CustomerService.searchCustomers(searchTerm);
        const response = {
            success: true,
            data: customers,
            timestamp: new Date().toISOString(),
        };
        return res.json(response);
    }
    catch (error) {
        return next(error);
    }
});
router.get('/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const customer = await customerService_1.CustomerService.getCustomerById(id);
        if (!customer) {
            const response = {
                success: false,
                error: {
                    code: 'CUSTOMER_NOT_FOUND',
                    message: 'Customer not found',
                },
                timestamp: new Date().toISOString(),
            };
            return res.status(404).json(response);
        }
        const response = {
            success: true,
            data: customer,
            timestamp: new Date().toISOString(),
        };
        return res.json(response);
    }
    catch (error) {
        return next(error);
    }
});
router.post('/:id/validate-credit', [
    (0, express_validator_1.query)('amount')
        .isFloat({ min: 0 })
        .withMessage('Amount must be a positive number'),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            const response = {
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid amount parameter',
                },
                timestamp: new Date().toISOString(),
            };
            return res.status(400).json(response);
        }
        const { id } = req.params;
        const amount = parseFloat(req.query.amount);
        const validation = await customerService_1.CustomerService.validateCreditLimit(id, amount);
        const response = {
            success: true,
            data: validation,
            timestamp: new Date().toISOString(),
        };
        return res.json(response);
    }
    catch (error) {
        return next(error);
    }
});
exports.default = router;
//# sourceMappingURL=customerRoutes.js.map