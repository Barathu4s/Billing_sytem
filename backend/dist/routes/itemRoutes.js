"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const itemService_1 = require("../services/itemService");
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
        const items = await itemService_1.ItemService.searchItems(searchTerm);
        const response = {
            success: true,
            data: items,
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
        const item = await itemService_1.ItemService.getItemById(id);
        if (!item) {
            const response = {
                success: false,
                error: {
                    code: 'ITEM_NOT_FOUND',
                    message: 'Item not found',
                },
                timestamp: new Date().toISOString(),
            };
            return res.status(404).json(response);
        }
        const response = {
            success: true,
            data: item,
            timestamp: new Date().toISOString(),
        };
        return res.json(response);
    }
    catch (error) {
        return next(error);
    }
});
router.get('/code/:code', async (req, res, next) => {
    try {
        const { code } = req.params;
        const item = await itemService_1.ItemService.getItemByCode(code);
        if (!item) {
            const response = {
                success: false,
                error: {
                    code: 'ITEM_NOT_FOUND',
                    message: 'Item not found',
                },
                timestamp: new Date().toISOString(),
            };
            return res.status(404).json(response);
        }
        const response = {
            success: true,
            data: item,
            timestamp: new Date().toISOString(),
        };
        return res.json(response);
    }
    catch (error) {
        return next(error);
    }
});
router.post('/:id/validate-stock', [
    (0, express_validator_1.query)('quantity')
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
                    message: 'Invalid quantity parameter',
                },
                timestamp: new Date().toISOString(),
            };
            return res.status(400).json(response);
        }
        const { id } = req.params;
        const quantity = parseInt(req.query.quantity, 10);
        const validation = await itemService_1.ItemService.validateStock(id, quantity);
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
//# sourceMappingURL=itemRoutes.js.map