import axiosInstance from "./axios.config";

export interface ExpenseEventData {
  userId: string;
  amountSpent: number;
  expenseCategory: string;
  description: string;
  payment_destination_id: string;
}

export interface ExpenseEvent {
  id: string;
  userId: string;
  amountSpent: number;
  expenseCategory: string;
  description: string;
  status: string;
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
};
