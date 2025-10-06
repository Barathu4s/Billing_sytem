import { Router, Request, Response, NextFunction } from 'express';
import { query, validationResult } from 'express-validator';
import { ItemService } from '../services/itemService';
import { ApiResponse } from '../types';

const router = Router();

/**
 * GET /api/items/search
 * Search items by code or name for autocomplete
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
    const items = await ItemService.searchItems(searchTerm);

    const response: ApiResponse = {
      success: true,
      data: items,
      timestamp: new Date().toISOString(),
    };

    return res.json(response);
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/items/:id
 * Get item details by ID
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const item = await ItemService.getItemById(id);

    if (!item) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'ITEM_NOT_FOUND',
          message: 'Item not found',
        },
        timestamp: new Date().toISOString(),
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse = {
      success: true,
      data: item,
      timestamp: new Date().toISOString(),
    };

    return res.json(response);
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/items/code/:code
 * Get item details by code
 */
router.get('/code/:code', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { code } = req.params;
    const item = await ItemService.getItemByCode(code);

    if (!item) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'ITEM_NOT_FOUND',
          message: 'Item not found',
        },
        timestamp: new Date().toISOString(),
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse = {
      success: true,
      data: item,
      timestamp: new Date().toISOString(),
    };

    return res.json(response);
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/items/:id/validate-stock
 * Validate item stock availability
 */
router.post('/:id/validate-stock', [
  query('quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be a positive integer'),
], async (req: Request, res: Response, next: NextFunction) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const response: ApiResponse = {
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
    const quantity = parseInt(req.query.quantity as string, 10);

    const validation = await ItemService.validateStock(id, quantity);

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

