import axios, { AxiosResponse } from 'axios';
import { ApiResponse, Customer, Item, Bill, BillHeader, BillDetail, ValidationResult } from '../types';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    
    // Handle common error scenarios
    if (error.response?.status === 401) {
      // Handle unauthorized access
      console.error('Unauthorized access');
    } else if (error.response?.status === 500) {
      // Handle server errors
      console.error('Server error occurred');
    }
    
    return Promise.reject(error);
  }
);

// Customer API
export const customerAPI = {
  search: async (query: string): Promise<Customer[]> => {
    const response = await api.get<ApiResponse<Customer[]>>(`/customers/search?q=${encodeURIComponent(query)}`);
    return response.data.data || [];
  },

  getById: async (id: string): Promise<Customer> => {
    const response = await api.get<ApiResponse<Customer>>(`/customers/${id}`);
    if (!response.data.data) {
      throw new Error('Customer not found');
    }
    return response.data.data;
  },

  validateCredit: async (id: string, amount: number): Promise<ValidationResult> => {
    const response = await api.post<ApiResponse<ValidationResult>>(`/customers/${id}/validate-credit?amount=${amount}`);
    return response.data.data || { isValid: false };
  },
};

// Item API
export const itemAPI = {
  search: async (query: string): Promise<Item[]> => {
    const response = await api.get<ApiResponse<Item[]>>(`/items/search?q=${encodeURIComponent(query)}`);
    return response.data.data || [];
  },

  getById: async (id: string): Promise<Item> => {
    const response = await api.get<ApiResponse<Item>>(`/items/${id}`);
    if (!response.data.data) {
      throw new Error('Item not found');
    }
    return response.data.data;
  },

  getByCode: async (code: string): Promise<Item> => {
    const response = await api.get<ApiResponse<Item>>(`/items/code/${code}`);
    if (!response.data.data) {
      throw new Error('Item not found');
    }
    return response.data.data;
  },

  validateStock: async (id: string, quantity: number): Promise<ValidationResult> => {
    const response = await api.post<ApiResponse<ValidationResult>>(`/items/${id}/validate-stock?quantity=${quantity}`);
    return response.data.data || { isValid: false };
  },
};

// Bill API
export const billAPI = {
  generateNumber: async (): Promise<string> => {
    const response = await api.post<ApiResponse<{ billNumber: string }>>('/bills/generate-number');
    return response.data.data?.billNumber || '';
  },

  create: async (billData: BillHeader): Promise<{ billId: string; billNumber: string }> => {
    const response = await api.post<ApiResponse<{ billId: string; billNumber: string }>>('/bills', billData);
    if (!response.data.data) {
      throw new Error('Failed to create bill');
    }
    return response.data.data;
  },

  getById: async (id: string): Promise<Bill> => {
    const response = await api.get<ApiResponse<Bill>>(`/bills/${id}`);
    if (!response.data.data) {
      throw new Error('Bill not found');
    }
    return response.data.data;
  },

  addItem: async (billId: string, itemData: { itemId: string; itemCode: string; quantity: number }): Promise<BillDetail> => {
    const response = await api.post<ApiResponse<BillDetail>>(`/bills/${billId}/items`, itemData);
    if (!response.data.data) {
      throw new Error('Failed to add item to bill');
    }
    return response.data.data;
  },

  updateItemQuantity: async (billId: string, detailId: string, quantity: number): Promise<BillDetail> => {
    const response = await api.put<ApiResponse<BillDetail>>(`/bills/${billId}/items/${detailId}/quantity`, { quantity });
    if (!response.data.data) {
      throw new Error('Failed to update item quantity');
    }
    return response.data.data;
  },

  removeItem: async (billId: string, detailId: string): Promise<void> => {
    await api.delete(`/bills/${billId}/items/${detailId}`);
  },

  updateCustomer: async (billId: string, customerId: string): Promise<void> => {
    await api.put(`/bills/${billId}/customer`, { customerId });
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/bills/${id}`);
  },

  recalculate: async (id: string): Promise<{ totalValue: number; totalGSTValue: number; totalAmount: number }> => {
    const response = await api.post<ApiResponse<{ totalValue: number; totalGSTValue: number; totalAmount: number }>>(`/bills/${id}/recalculate`);
    return response.data.data || { totalValue: 0, totalGSTValue: 0, totalAmount: 0 };
  },
};

// Health check
export const healthAPI = {
  check: async (): Promise<{ status: string; message: string; timestamp: string }> => {
    const response = await api.get<{ status: string; message: string; timestamp: string }>('/health');
    return response.data;
  },
};

export default api;

