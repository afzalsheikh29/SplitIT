// src/api/transaction.api.ts
import axiosInstance from "./axios.config";

/**
 * Transaction API used by the UI when the app stores one unified list
 * of transactions (instead of separate income/expense endpoints).
 *
 * Adjust endpoint paths if your backend uses different routes.
 */

export interface TransactionPayload {
  userId: string;
  amount: number;
  category?: string;
  description?: string;
  type?: "income" | "expense" | string;
  createdAt?: string;
  account?: string;
  status?: string; // e.g. "recurring"
}

export interface Transaction {
  id: string;
  userId?: string;
  amount: number | string;
  category?: string;
  description?: string;
  type?: string; // "income" | "expense"
  createdAt: string;
  account?: string;
  status?: string;
}

export const transactionAPI = {
  async getEvents(userId: string): Promise<Transaction[]> {
    const response = await axiosInstance.get("/transactions", {
      params: { userId },
    });

    return (response.data && (response.data.data ?? response.data)) ?? [];
  },

  async createEvent(payload: TransactionPayload): Promise<Transaction> {
    const response = await axiosInstance.post("/transactions", payload);
    return (response.data && (response.data.data ?? response.data)) as Transaction;
  },

  async deleteEvent(id: string) {
    const response = await axiosInstance.delete(`/transactions/${id}`);
    return response.data;
  },

  async updateEvent(id: string, payload: Partial<TransactionPayload>) {
    const response = await axiosInstance.patch(`/transactions/${id}`, payload);
    return (response.data && (response.data.data ?? response.data)) as Transaction;
  },
};

// Make sure this file is treated as a module under --isolatedModules
export {};
