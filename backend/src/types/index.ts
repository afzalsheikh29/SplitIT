// src/types/index.ts

export interface AutomationRule {
  id: string;
  user_id: string;
  rule_name: string;
  scenario_type: string;
  is_enabled: boolean;
  condition?: any;
  created_at?: Date;
  updated_at?: Date;
}

export interface RuleAction {
  id: string;
  rule_id: string;
  destination_id: string;
  execution_order: number;
  action_type?: string;
  config?: any;
}

export interface Income {
  id: string;
  user_id: string;
  sourceId: string;
  amount: number;
  category: string;
  description?: string;
  created_at?: Date;
}
