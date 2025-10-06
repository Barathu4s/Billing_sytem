import { ItemSearchResult } from '../types';
export declare class ItemService {
    static searchItems(searchTerm: string): Promise<ItemSearchResult[]>;
    static getItemById(itemId: string): Promise<ItemSearchResult | null>;
    static getItemByCode(itemCode: string): Promise<ItemSearchResult | null>;
    static updateStock(itemId: string, quantity: number, operation: 'ADD' | 'SUBTRACT'): Promise<void>;
    static validateStock(itemId: string, requiredQuantity: number): Promise<{
        isValid: boolean;
        availableStock: number;
        message?: string;
    }>;
    static batchUpdateStock(updates: Array<{
        itemId: string;
        quantity: number;
        operation: 'ADD' | 'SUBTRACT';
    }>): Promise<void>;
}
//# sourceMappingURL=itemService.d.ts.map