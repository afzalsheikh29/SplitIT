import axiosInstance from "./axios.config";

export interface ExpenseEventData {
  userId: string;
  amount: number;
  description: string;
  category: string;
  date?: string;
}

export interface ExpenseEvent {
  id: string;
  userId: string;
  amount: number;
  description: string;
  category: string;
  date: string;
  createdAt: string;
}

export const expenseAPI = {
  createEvent: async (data: ExpenseEventData) => {
    const response = await axiosInstance.post("/expense/events", data);
    return response.data;
  },

  getEvents: async (userId: string): Promise<ExpenseEvent[]> => {
    const response = await axiosInstance.get(`/expense/events/${userId}`);
    return response.data;
  },

  // Alias for compatibility
  getAll: async (userId: string): Promise<ExpenseEvent[]> => {
    const response = await axiosInstance.get(`/expense/events/${userId}`);
    return response.data;
  },

  updateEvent: async (id: string, data: Partial<ExpenseEventData>) => {
    const response = await axiosInstance.put(`/expense/events/${id}`, data);
    return response.data;
  },

  deleteEvent: async (id: string) => {
    const response = await axiosInstance.delete(`/expense/events/${id}`);
    return response.data;
  },
};
