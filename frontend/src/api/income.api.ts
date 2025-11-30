import axiosInstance from "./axios.config";

export interface IncomeEventData {
  userId: string;
  amount: number;
  description: string;
  category: string;
  sourceId?: string;
}

export interface IncomeEvent {
  id: string;
  userId: string;
  amount: number;
  description: string;
  category: string;
  status: string;
  createdAt: string;
}

export interface IncomeSourceData {
  userId: string;
  sourceName: string;
  sourceType: string;
}

export const incomeAPI = {
  createEvent: async (data: IncomeEventData) => {
    const response = await axiosInstance.post("/income/events", data);
    return response.data;
  },

  getEvents: async (userId: string): Promise<IncomeEvent[]> => {
    const response = await axiosInstance.get(`/income/events/${userId}`);
    return response.data;
  },

  createSource: async (data: IncomeSourceData) => {
    const response = await axiosInstance.post("/income/sources", data);
    return response.data;
  },

  getSources: async (userId: string) => {
    const response = await axiosInstance.get(`/income/sources/${userId}`);
    return response.data;
  },
};
