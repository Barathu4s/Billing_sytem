import { prisma } from '../index';
import { ItemSearchResult } from '../types';

export class ItemService {
  /**
   * Search items by code or name (autocomplete)
   */
  static async searchItems(searchTerm: string = ''): Promise<ItemSearchResult[]> {
    const where = searchTerm
      ? {
          OR: [
            { itemCode: { contains: searchTerm } },
            { itemName: { contains: searchTerm } },
          ],
        }
      : {};

    const items = await prisma.itemMaster.findMany({
      where,
      take: 20,
      orderBy: [{ itemCode: 'asc' }, { itemName: 'asc' }],
    });

    return items.map(item => ({
      itemId: item.itemId,
      itemCode: item.itemCode,
      itemName: item.itemName,
      rate: item.rate.toNumber(),
      gstPercent: item.gstPercent.toNumber(),
      stock: item.stock,
    }));
  }

  /**
   * Get item by ID
   */
  static async getItemById(itemId: string): Promise<ItemSearchResult | null> {
    const item = await prisma.itemMaster.findUnique({
      where: { itemId },
    });

    if (!item) return null;

    return {
      itemId: item.itemId,
      itemCode: item.itemCode,
      itemName: item.itemName,
      rate: item.rate.toNumber(),
      gstPercent: item.gstPercent.toNumber(),
      stock: item.stock,
    };
  }

  /**
   * Get item by code
   */
  static async getItemByCode(itemCode: string): Promise<ItemSearchResult | null> {
    const item = await prisma.itemMaster.findUnique({
      where: { itemCode },
    });

    if (!item) return null;

    return {
      itemId: item.itemId,
      itemCode: item.itemCode,
      itemName: item.itemName,
      rate: item.rate.toNumber(),
      gstPercent: item.gstPercent.toNumber(),
      stock: item.stock,
    };
  }

  /**
   * Update item stock
   */
  static async updateStock(
    itemId: string,
    quantity: number,
    operation: 'ADD' | 'SUBTRACT'
  ): Promise<void> {
    const item = await prisma.itemMaster.findUnique({
      where: { itemId },
    });

    if (!item) {
      throw new Error('Item not found');
    }

    const currentStock = item.stock;
    const newStock = operation === 'ADD' 
      ? currentStock + quantity 
      : currentStock - quantity;

    // Ensure stock doesn't go negative
    if (newStock < 0) {
      throw new Error(`Insufficient stock. Available: ${currentStock}, Required: ${quantity}`);
    }

    await prisma.itemMaster.update({
      where: { itemId },
      data: { stock: newStock },
    });
  }

  /**
   * Validate stock availability
   */
  static async validateStock(
    itemId: string,
    requiredQuantity: number
  ): Promise<{ isValid: boolean; availableStock: number; message?: string }> {
    const item = await this.getItemById(itemId);
    
    if (!item) {
      return {
        isValid: false,
        availableStock: 0,
        message: 'Item not found',
      };
    }

    if (item.stock >= requiredQuantity) {
      return {
        isValid: true,
        availableStock: item.stock,
      };
    }

    return {
      isValid: false,
      availableStock: item.stock,
      message: `Insufficient stock. Available: ${item.stock}, Required: ${requiredQuantity}`,
    };
  }

  /**
   * Batch update stock for multiple items
   */
  static async batchUpdateStock(
    updates: Array<{
      itemId: string;
      quantity: number;
      operation: 'ADD' | 'SUBTRACT';
    }>
  ): Promise<void> {
    // Use transaction for batch updates
    await prisma.$transaction(async (tx) => {
      for (const update of updates) {
        const item = await tx.itemMaster.findUnique({
          where: { itemId: update.itemId },
        });

        if (!item) {
          throw new Error(`Item not found: ${update.itemId}`);
        }

        const currentStock = item.stock;
        const newStock = update.operation === 'ADD' 
          ? currentStock + update.quantity 
          : currentStock - update.quantity;

        if (newStock < 0) {
          throw new Error(
            `Insufficient stock for item ${item.itemCode}. Available: ${currentStock}, Required: ${update.quantity}`
          );
        }

        await tx.itemMaster.update({
          where: { itemId: update.itemId },
          data: { stock: newStock },
        });
      }
    });
  }
}

