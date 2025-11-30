import axiosInstance from "./axios.config";

export interface PaymentDestinationData {
  userId: string;
  destinationName: string;
  destinationType: "bank" | "paypal" | "crypto" | "other";
}

export interface PaymentDestination {
  id: string;
  userId: string;
  destinationName: string;
  destinationType: string;
  isActive: boolean;
  createdAt: string;
}

export const paymentDestinationsAPI = {
  create: async (data: PaymentDestinationData) => {
    const response = await axiosInstance.post("/payment-destinations", data);
    return response.data;
  },

  getAll: async (userId: string): Promise<PaymentDestination[]> => {
    const response = await axiosInstance.get(`/payment-destinations/${userId}`);
    return response.data;
  },
};
