import axiosInstance from "./axios.config";

// ---------------- Types ----------------

export interface IncomeEventData {
  userId: string;
  amount: number;
  description: string;
  category: string;
  date?: string;
  sourceId?: string;
}

export interface IncomeEvent {
  id: string;
  userId: string;
  amount: number;
  category: string;
  status: string;
  description?: string;
  createdAt: string;
  sourceName?: string; // for joined source table
  transactionCount: number;
  totalDistributed: number;
}

export interface IncomeSourceData {
  userId: string;
  sourceName: string;
  sourceType: string;
}

export interface IncomeSource {
  id: string;
  userId: string;
  sourceName: string;
  sourceType: string;
  createdAt: string;
}

// ---------------- API Calls ----------------

export const incomeAPI = {
  // Events
  createEvent: async (data: IncomeEventData) => {
    const response = await axiosInstance.post("/income/events", data);
    return response.data;
  },

  getAll: async (userId: string) => {
    const response = await axiosInstance.get(`/income/events/${userId}`);
    return response.data; // { success, count, data[] }
  },

  // Optional alias to keep compatibility with any hook calling getEvents
  getEvents: async (userId: string) => {
    const response = await axiosInstance.get(`/income/events/${userId}`);
    return response.data;
  },

  updateEvent: async (id: string, data: Partial<IncomeEventData>) => {
    const response = await axiosInstance.put(`/income/events/${id}`, data);
    return response.data;
  },

  deleteEvent: async (id: string) => {
    const response = await axiosInstance.delete(`/income/events/${id}`);
    return response.data;
  },

  // Sources
  createSource: async (data: IncomeSourceData) => {
    const response = await axiosInstance.post("/income/sources", data);
    return response.data;
  },

  getSources: async (userId: string) => {
    const response = await axiosInstance.get(`/income/sources/${userId}`);
    return response.data;
  },
};
