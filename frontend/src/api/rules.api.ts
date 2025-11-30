import axiosInstance from "./axios.config";

export interface RuleActionData {
  destinationId: string;
  percentageValue?: number;
  fixedAmount?: number;
}

export interface RuleData {
  userId: string;
  ruleName: string;
  scenarioType: number; // 1-7
  thresholdValue: number;
  thresholdValueMax?: number;
  executionMode: "immediate" | "scheduled";
  actions: RuleActionData[];
}

export interface Rule {
  id: string;
  userId: string;
  ruleName: string;
  scenarioType: number;
  thresholdValue: number;
  thresholdValueMax?: number;
  isActive: boolean;
  executionMode: string;
  createdAt: string;
}

export const rulesAPI = {
  create: async (data: RuleData) => {
    const response = await axiosInstance.post("/rules", data);
    return response.data;
  },

  getAll: async (userId: string): Promise<Rule[]> => {
    const response = await axiosInstance.get(`/rules/${userId}`);
    return response.data;
  },

  getById: async (ruleId: string) => {
    const response = await axiosInstance.get(`/rules/detail/${ruleId}`);
    return response.data;
  },

  toggle: async (ruleId: string) => {
    const response = await axiosInstance.put(`/rules/${ruleId}/toggle`);
    return response.data;
  },

  delete: async (ruleId: string) => {
    const response = await axiosInstance.delete(`/rules/${ruleId}`);
    return response.data;
  },
};
