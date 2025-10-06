"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ItemService = void 0;
const index_1 = require("../index");
class ItemService {
    static async searchItems(searchTerm) {
        const items = await index_1.prisma.itemMaster.findMany({
            where: {
                OR: [
                    {
                        itemCode: {
                            contains: searchTerm,
                        },
                    },
                    {
                        itemName: {
                            contains: searchTerm,
                        },
                    },
                ],
            },
            take: 10,
            orderBy: [
                { itemCode: 'asc' },
                { itemName: 'asc' },
            ],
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
    static async getItemById(itemId) {
        const item = await index_1.prisma.itemMaster.findUnique({
            where: { itemId },
        });
        if (!item)
            return null;
        return {
            itemId: item.itemId,
            itemCode: item.itemCode,
            itemName: item.itemName,
            rate: item.rate.toNumber(),
            gstPercent: item.gstPercent.toNumber(),
            stock: item.stock,
        };
    }
    static async getItemByCode(itemCode) {
        const item = await index_1.prisma.itemMaster.findUnique({
            where: { itemCode },
        });
        if (!item)
            return null;
        return {
            itemId: item.itemId,
            itemCode: item.itemCode,
            itemName: item.itemName,
            rate: item.rate.toNumber(),
            gstPercent: item.gstPercent.toNumber(),
            stock: item.stock,
        };
    }
    static async updateStock(itemId, quantity, operation) {
        const item = await index_1.prisma.itemMaster.findUnique({
            where: { itemId },
        });
        if (!item) {
            throw new Error('Item not found');
        }
        const currentStock = item.stock;
        const newStock = operation === 'ADD'
            ? currentStock + quantity
            : currentStock - quantity;
        if (newStock < 0) {
            throw new Error(`Insufficient stock. Available: ${currentStock}, Required: ${quantity}`);
        }
        await index_1.prisma.itemMaster.update({
            where: { itemId },
            data: { stock: newStock },
        });
    }
    static async validateStock(itemId, requiredQuantity) {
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
    static async batchUpdateStock(updates) {
        await index_1.prisma.$transaction(async (tx) => {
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
                    throw new Error(`Insufficient stock for item ${item.itemCode}. Available: ${currentStock}, Required: ${update.quantity}`);
                }
                await tx.itemMaster.update({
                    where: { itemId: update.itemId },
                    data: { stock: newStock },
                });
            }
        });
    }
}
exports.ItemService = ItemService;
//# sourceMappingURL=itemService.js.map