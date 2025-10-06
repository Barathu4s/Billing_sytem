import { Router, Request, Response, NextFunction } from 'express';
import { query, validationResult } from 'express-validator';
import { CustomerService } from '../services/customerService';
import { ApiResponse } from '../types';

const router = Router();

/**
 * GET /api/customers/search
 * Search customers by name for autocomplete
 */
router.get('/search', [
  query('q')
    .optional()
    .isLength({ min: 0, max: 100 })
    .withMessage('Search query must be 0 to 100 characters'),
], async (req: Request, res: Response, next: NextFunction) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid search parameters',
        },
        timestamp: new Date().toISOString(),
      };
      return res.status(400).json(response);
    }

    const searchTerm = req.query.q as string;
    const customers = await CustomerService.searchCustomers(searchTerm);

    const response: ApiResponse = {
      success: true,
      data: customers,
      timestamp: new Date().toISOString(),
    };

    return res.json(response);
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/customers/:id
 * Get customer details by ID
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const customer = await CustomerService.getCustomerById(id);

    if (!customer) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'CUSTOMER_NOT_FOUND',
          message: 'Customer not found',
        },
        timestamp: new Date().toISOString(),
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse = {
      success: true,
      data: customer,
      timestamp: new Date().toISOString(),
    };

    return res.json(response);
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/customers/:id/validate-credit
 * Validate customer credit limit for purchase
 */
router.post('/:id/validate-credit', [
  query('amount')
    .isFloat({ min: 0 })
    .withMessage('Amount must be a positive number'),
], async (req: Request, res: Response, next: NextFunction) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const response: ApiResponse = {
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
    const amount = parseFloat(req.query.amount as string);

    const validation = await CustomerService.validateCreditLimit(id, amount);

    const response: ApiResponse = {
      success: true,
      data: validation,
      timestamp: new Date().toISOString(),
    };

    return res.json(response);
  } catch (error) {
    return next(error);
  }
});

export default router;

