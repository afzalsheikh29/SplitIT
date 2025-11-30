import axiosInstance from "./axios.config";

export interface PaymentDestinationData {
  userId: string;
  destinationName: string;
  destinationType: string;
  bankDetails?: {
    accountHolder: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
  };
  upiDetails?: {
    upiId: string;
    userName: string;
  };
  walletDetails?: {
    walletProvider: string;
    walletId: string;
  };
  isDefault: boolean;
}

export interface PaymentDestination {
  id: string;
  userId: string;
  destinationName: string;
  destinationType: string;
  bankDetails?: {
    accountHolder: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
  };
  upiDetails?: {
    upiId: string;
    userName: string;
  };
  walletDetails?: {
    walletProvider: string;
    walletId: string;
  };
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export const paymentDestinationsAPI = {
  // ✅ Get all destinations for a user
  getAll: async (userId: string): Promise<PaymentDestination[]> => {
    const response = await axiosInstance.get(`/payment-destinations/${userId}`);
    return response.data;
  },

  // ✅ Create a new destination
  create: async (data: PaymentDestinationData) => {
    const response = await axiosInstance.post("/payment-destinations", data);
    return response.data;
  },

  // ✅ Update a destination
  update: async (id: string, data: Partial<PaymentDestinationData>) => {
    const response = await axiosInstance.put(
      `/payment-destinations/${id}`,
      data
    );
    return response.data;
  },

  // ✅ Delete a destination
  delete: async (id: string) => {
    const response = await axiosInstance.delete(`/payment-destinations/${id}`);
    return response.data;
  },

  // ✅ Set as default destination
  setDefault: async (id: string) => {
    const response = await axiosInstance.post(
      `/payment-destinations/${id}/set-default`
    );
    return response.data;
  },
};
