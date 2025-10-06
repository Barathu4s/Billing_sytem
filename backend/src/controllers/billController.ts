import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { BillService } from '../services/billService';
import { ApiResponse, BillHeaderRequest, BillDetailRequest } from '../types';

export const BillController = {
  async generateNumber(req: Request, res: Response, next: NextFunction) {
    try {
      const billNumber = await BillService.generateBillNumber();
      const response: ApiResponse = {
        success: true,
        data: { billNumber },
        timestamp: new Date().toISOString(),
      };
      return res.json(response);
    } catch (error) {
      return next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const response: ApiResponse = {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Invalid bill data' },
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const billData: BillHeaderRequest = req.body;
      const result = await BillService.createBillHeader(billData);
      const response: ApiResponse = {
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
      };
      return res.status(201).json(response);
    } catch (error) {
      return next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const response: ApiResponse = {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Invalid bill ID' },
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const { id } = req.params;
      const bill = await BillService.getBillById(id);
      if (!bill) {
        const response: ApiResponse = {
          success: false,
          error: { code: 'BILL_NOT_FOUND', message: 'Bill not found' },
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }
      const response: ApiResponse = {
        success: true,
        data: bill,
        timestamp: new Date().toISOString(),
      };
      return res.json(response);
    } catch (error) {
      return next(error);
    }
  },

  async addItem(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const response: ApiResponse = {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Invalid item data' },
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const { id: billId } = req.params;
      const itemData: BillDetailRequest = req.body;
      const billDetail = await BillService.addBillDetail(billId, itemData);
      const response: ApiResponse = {
        success: true,
        data: billDetail,
        timestamp: new Date().toISOString(),
      };
      return res.status(201).json(response);
    } catch (error) {
      return next(error);
    }
  },

  async updateItemQuantity(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const response: ApiResponse = {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Invalid data' },
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const { id: billId, detailId } = req.params;
      const { quantity } = req.body as { quantity: number };
      const updated = await BillService.updateBillDetailQuantity(billId, detailId, quantity);
      const response: ApiResponse = {
        success: true,
        data: updated,
        timestamp: new Date().toISOString(),
      };
      return res.json(response);
    } catch (error) {
      return next(error);
    }
  },

  async removeItem(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const response: ApiResponse = {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Invalid parameters' },
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const { detailId } = req.params;
      await BillService.removeBillDetail(detailId);
      const response: ApiResponse = {
        success: true,
        data: { message: 'Item removed successfully' },
        timestamp: new Date().toISOString(),
      };
      return res.json(response);
    } catch (error) {
      return next(error);
    }
  },

  async updateCustomer(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const response: ApiResponse = {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Invalid data' },
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const { id: billId } = req.params;
      const { customerId } = req.body as { customerId: string };
      await BillService.updateBillCustomer(billId, customerId);
      const response: ApiResponse = {
        success: true,
        data: { message: 'Customer updated successfully' },
        timestamp: new Date().toISOString(),
      };
      return res.json(response);
    } catch (error) {
      return next(error);
    }
  },

  async deleteBill(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const response: ApiResponse = {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Invalid bill ID' },
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const { id } = req.params;
      await BillService.deleteBill(id);
      const response: ApiResponse = {
        success: true,
        data: { message: 'Bill deleted successfully' },
        timestamp: new Date().toISOString(),
      };
      return res.json(response);
    } catch (error) {
      return next(error);
    }
  },

  async recalculate(req: Request, res: Response, next: NextFunction) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const response: ApiResponse = {
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Invalid bill ID' },
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const { id } = req.params;
      const summary = await BillService.recalculateBillTotals(id);
      const response: ApiResponse = {
        success: true,
        data: summary,
        timestamp: new Date().toISOString(),
      };
      return res.json(response);
    } catch (error) {
      return next(error);
    }
  },
};


