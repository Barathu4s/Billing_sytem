"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const billService_1 = require("../services/billService");
const router = (0, express_1.Router)();
router.post('/generate-number', async (req, res, next) => {
    try {
        const billNumber = await billService_1.BillService.generateBillNumber();
        const response = {
            success: true,
            data: { billNumber },
            timestamp: new Date().toISOString(),
        };
        return res.json(response);
    }
    catch (error) {
        return next(error);
    }
});
router.post('/', [
    (0, express_validator_1.body)('customerId')
        .notEmpty()
        .withMessage('Customer ID is required'),
    (0, express_validator_1.body)('billDate')
        .isISO8601()
        .withMessage('Valid bill date is required'),
    (0, express_validator_1.body)('paymentType')
        .isIn(['CREDIT', 'CASH'])
        .withMessage('Payment type must be CREDIT or CASH'),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            const response = {
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid bill data',
                },
                timestamp: new Date().toISOString(),
            };
            return res.status(400).json(response);
        }
        const billData = req.body;
        const result = await billService_1.BillService.createBillHeader(billData);
        const response = {
            success: true,
            data: result,
            timestamp: new Date().toISOString(),
        };
        return res.status(201).json(response);
    }
    catch (error) {
        return next(error);
    }
});
router.get('/:id', [
    (0, express_validator_1.param)('id')
        .notEmpty()
        .withMessage('Bill ID is required'),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            const response = {
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid bill ID',
                },
                timestamp: new Date().toISOString(),
            };
            return res.status(400).json(response);
        }
        const { id } = req.params;
        const bill = await billService_1.BillService.getBillById(id);
        if (!bill) {
            const response = {
                success: false,
                error: {
                    code: 'BILL_NOT_FOUND',
                    message: 'Bill not found',
                },
                timestamp: new Date().toISOString(),
            };
            return res.status(404).json(response);
        }
        const response = {
            success: true,
            data: bill,
            timestamp: new Date().toISOString(),
        };
        return res.json(response);
    }
    catch (error) {
        return next(error);
    }
});
router.post('/:id/items', [
    (0, express_validator_1.param)('id')
        .notEmpty()
        .withMessage('Bill ID is required'),
    (0, express_validator_1.body)('itemId')
        .notEmpty()
        .withMessage('Item ID is required'),
    (0, express_validator_1.body)('itemCode')
        .notEmpty()
        .withMessage('Item code is required'),
    (0, express_validator_1.body)('quantity')
        .isInt({ min: 1 })
        .withMessage('Quantity must be a positive integer'),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            const response = {
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid item data',
                },
                timestamp: new Date().toISOString(),
            };
            return res.status(400).json(response);
        }
        const { id: billId } = req.params;
        const itemData = req.body;
        const billDetail = await billService_1.BillService.addBillDetail(billId, itemData);
        const response = {
            success: true,
            data: billDetail,
            timestamp: new Date().toISOString(),
        };
        return res.status(201).json(response);
    }
    catch (error) {
        return next(error);
    }
});
router.delete('/:id/items/:detailId', [
    (0, express_validator_1.param)('id')
        .notEmpty()
        .withMessage('Bill ID is required'),
    (0, express_validator_1.param)('detailId')
        .notEmpty()
        .withMessage('Bill detail ID is required'),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            const response = {
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid parameters',
                },
                timestamp: new Date().toISOString(),
            };
            return res.status(400).json(response);
        }
        const { detailId } = req.params;
        await billService_1.BillService.removeBillDetail(detailId);
        const response = {
            success: true,
            data: { message: 'Item removed successfully' },
            timestamp: new Date().toISOString(),
        };
        return res.json(response);
    }
    catch (error) {
        return next(error);
    }
});
router.put('/:id/customer', [
    (0, express_validator_1.param)('id')
        .notEmpty()
        .withMessage('Bill ID is required'),
    (0, express_validator_1.body)('customerId')
        .notEmpty()
        .withMessage('Customer ID is required'),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            const response = {
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid data',
                },
                timestamp: new Date().toISOString(),
            };
            return res.status(400).json(response);
        }
        const { id: billId } = req.params;
        const { customerId } = req.body;
        await billService_1.BillService.updateBillCustomer(billId, customerId);
        const response = {
            success: true,
            data: { message: 'Customer updated successfully' },
            timestamp: new Date().toISOString(),
        };
        return res.json(response);
    }
    catch (error) {
        return next(error);
    }
});
router.delete('/:id', [
    (0, express_validator_1.param)('id')
        .notEmpty()
        .withMessage('Bill ID is required'),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            const response = {
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid bill ID',
                },
                timestamp: new Date().toISOString(),
            };
            return res.status(400).json(response);
        }
        const { id } = req.params;
        await billService_1.BillService.deleteBill(id);
        const response = {
            success: true,
            data: { message: 'Bill deleted successfully' },
            timestamp: new Date().toISOString(),
        };
        return res.json(response);
    }
    catch (error) {
        return next(error);
    }
});
router.post('/:id/recalculate', [
    (0, express_validator_1.param)('id')
        .notEmpty()
        .withMessage('Bill ID is required'),
], async (req, res, next) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            const response = {
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid bill ID',
                },
                timestamp: new Date().toISOString(),
            };
            return res.status(400).json(response);
        }
        const { id } = req.params;
        const summary = await billService_1.BillService.recalculateBillTotals(id);
        const response = {
            success: true,
            data: summary,
            timestamp: new Date().toISOString(),
        };
        return res.json(response);
    }
    catch (error) {
        return next(error);
    }
});
exports.default = router;
//# sourceMappingURL=billRoutes.js.map