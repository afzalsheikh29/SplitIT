// src/api/rules.api.ts
import axiosInstance from "./axios.config";

export interface RuleActionPayload {
  destinationId: string;
  percentageValue?: number;
  fixedAmount?: number;
}

export interface RuleData {
  userId: string;
  ruleName: string;
  scenarioType: number;
  thresholdValue: number;
  thresholdValueMax?: number;
  executionMode: "immediate" | "scheduled";
  actions: RuleActionPayload[];
}

export interface Rule {
  id: string;
  userId: string;
  ruleName: string;
  scenarioType: number;
  thresholdValue: number;
  thresholdValueMax?: number;
  executionMode: "immediate" | "scheduled";
  isActive: boolean;
  actions: RuleActionPayload[];
  createdAt: string;
  updatedAt: string;
}

export const rulesAPI = {
  /**
   * Get all rules for a user
   * GET /api/rules/:userId
   */
  getAll: async (userId: string): Promise<Rule[]> => {
    const response = await axiosInstance.get<Rule[]>(`/rules/${userId}`);
    return response.data;
  },

  /**
   * Get a single rule (optional, if needed)
   * GET /api/rules/detail/:ruleId
   */
  getOne: async (ruleId: string): Promise<Rule> => {
    const response = await axiosInstance.get<Rule>(`/rules/detail/${ruleId}`);
    return response.data;
  },

  /**
   * Create a new rule
   * POST /api/rules
   */
  create: async (data: RuleData): Promise<Rule> => {
    const response = await axiosInstance.post<Rule>("/rules", data);
    return response.data;
  },

  /**
   * Update an existing rule (if you ever support editing)
   * PUT /api/rules/:ruleId
   */
  update: async (id: string, data: Partial<RuleData>): Promise<Rule> => {
    const response = await axiosInstance.put<Rule>(`/rules/${id}`, data);
    return response.data;
  },

  /**
   * Delete a rule
   * DELETE /api/rules/:ruleId
   */
  delete: async (id: string): Promise<{ success?: boolean }> => {
    const response = await axiosInstance.delete<{ success?: boolean }>(
      `/rules/${id}`
    );
    return response.data;
  },

  /**
   * Toggle rule active/inactive
   * PUT /api/rules/:ruleId/toggle
   */
  toggle: async (id: string): Promise<Rule> => {
    const response = await axiosInstance.put<Rule>(`/rules/${id}/toggle`);
    return response.data;
  },

  /**
   * Execute rules for a user (if backend supports it)
   * POST /api/rules/:userId/execute
   */
  executeRules: async (userId: string) => {
    const response = await axiosInstance.post(`/rules/${userId}/execute`);
    return response.data;
  },
};
