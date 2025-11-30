// src/services/RulesEngine.ts
import pool from "../database/connection";

export enum ScenarioType {
  ALWAYS = 1,
  EQUALS = 2,
  GREATER_THAN = 3,
  LESS_THAN = 4,
  LESS_EQUAL = 5,
  GREATER_EQUAL = 6,
  BETWEEN = 7,
}

export interface RuleAction {
  id: string;
  rule_id?: string;
  destination_id: string;
  percentage_value?: number | null;
  fixed_amount?: number | null;
  execution_order: number;
  is_active?: boolean;
}

export interface AutomationRule {
  id: string;
  user_id: string;
  rule_name: string;
  scenario_type: ScenarioType;
  threshold_value?: number | null; // trigger_rules.threshold_value
  min_threshold_value?: number | null; // logical min (same as threshold for BETWEEN)
  max_threshold_value?: number | null; // trigger_rules.threshold_value_max
  is_enabled: boolean; // trigger_rules.is_active
  priority?: number | null; // not in DB, always null for now
  actions: RuleAction[];
}

export class RulesEngine {
  // ─────────────────────────────────────
  // GET all active rules for a user
  // ─────────────────────────────────────
  async getUserRules(userId: string): Promise<AutomationRule[]> {
    try {
      const rulesResult = await pool.query(
        `SELECT *
         FROM trigger_rules
         WHERE user_id = $1 AND is_active = true
         ORDER BY created_at DESC`,
        [userId]
      );

      const rules: AutomationRule[] = [];

      for (const ruleRow of rulesResult.rows) {
        const actionsResult = await pool.query(
          `SELECT *
           FROM rule_actions
           WHERE rule_id = $1 AND is_active = true
           ORDER BY execution_order ASC`,
          [ruleRow.id]
        );

        const actions: RuleAction[] = actionsResult.rows.map((r: any) => {
          let percentage_value: number | null = null;
          let fixed_amount: number | null = null;

          if (r.amount_type === "percentage") {
            percentage_value = Number(r.amount_value);
          } else if (r.amount_type === "fixed") {
            fixed_amount = Number(r.amount_value);
          }

          return {
            id: r.id,
            rule_id: r.rule_id,
            destination_id: r.destination_id,
            percentage_value,
            fixed_amount,
            execution_order: r.execution_order,
            is_active: r.is_active,
          };
        });

        rules.push({
          id: ruleRow.id,
          user_id: ruleRow.user_id,
          rule_name: ruleRow.rule_name,
          scenario_type: ruleRow.scenario_type,
          threshold_value: ruleRow.threshold_value ?? null,
          min_threshold_value: ruleRow.threshold_value ?? null,
          max_threshold_value: ruleRow.threshold_value_max ?? null,
          is_enabled: ruleRow.is_active,
          priority: null,
          actions,
        });
      }

      return rules;
    } catch (error) {
      console.error("Error fetching user rules:", error);
      throw error;
    }
  }

  // ─────────────────────────────────────
  // Match income against rules + execute
  // ─────────────────────────────────────
  async matchAndExecuteRules(
    userId: string,
    incomeAmount: number,
    incomeEventId: string,
    client: unknown
  ): Promise<void> {
    try {
      const rules = await this.getUserRules(userId);

      console.log(
        `🔍 Checking ${rules.length} rules for income amount: $${incomeAmount}`
      );

      for (const rule of rules) {
        const isMatch = this.evaluateRule(rule, incomeAmount);

        if (isMatch) {
          console.log(`✅ Rule matched: ${rule.rule_name}`);

          await this.executeRuleActions(rule, incomeAmount, incomeEventId);

          // Link rule to income event + update status
          await pool.query(
            `UPDATE income_events
             SET matched_rule_id = $1,
                 status = 'matched_to_rule'
             WHERE id = $2`,
            [rule.id, incomeEventId]
          );
        }
      }
    } catch (error) {
      console.error("Error matching rules:", error);
      throw error;
    }
  }

  // ─────────────────────────────────────
  // Evaluate rule conditions
  // ─────────────────────────────────────
  private evaluateRule(rule: AutomationRule, amount: number): boolean {
    const threshold = rule.threshold_value ?? 0;
    const max = rule.max_threshold_value ?? Infinity;

    switch (rule.scenario_type) {
      case ScenarioType.ALWAYS:
        return true;
      case ScenarioType.EQUALS:
        return amount === threshold;
      case ScenarioType.GREATER_THAN:
        return amount > threshold;
      case ScenarioType.LESS_THAN:
        return amount < threshold;
      case ScenarioType.LESS_EQUAL:
        return amount <= threshold;
      case ScenarioType.GREATER_EQUAL:
        return amount >= threshold;
      case ScenarioType.BETWEEN: {
        const min = threshold;
        return amount >= min && amount <= max;
      }
      default:
        return false;
    }
  }

  // ─────────────────────────────────────
  // Execute actions for a matched rule
  // ─────────────────────────────────────
  private async executeRuleActions(
    rule: AutomationRule,
    incomeAmount: number,
    incomeEventId: string
  ): Promise<void> {
    try {
      if (!rule.actions || rule.actions.length === 0) {
        console.log(`No actions defined for rule ${rule.id}`);
        return;
      }

      for (const action of rule.actions) {
        let paymentAmount = 0;

        if (typeof action.percentage_value === "number") {
          paymentAmount = (incomeAmount * action.percentage_value) / 100;
        } else if (typeof action.fixed_amount === "number") {
          paymentAmount = action.fixed_amount;
        }

        const transactionId = await this.createTransaction({
          userId: rule.user_id,
          incomeEventId,
          destinationId: action.destination_id,
          actionId: action.id,
          amount: paymentAmount,
        });

        console.log(
          `💸 Transaction created: ${transactionId} - $${paymentAmount}`
        );
      }

      // Update income event status
      await pool.query(
        `UPDATE income_events
         SET status = 'actions_queued'
         WHERE id = $1`,
        [incomeEventId]
      );
    } catch (error) {
      console.error("Error executing rule actions:", error);
      throw error;
    }
  }

  // ─────────────────────────────────────
  // Create transaction record
  // ─────────────────────────────────────
  private async createTransaction(data: {
    userId: string;
    incomeEventId: string;
    destinationId: string;
    actionId: string;
    amount: number;
  }): Promise<string> {
    const result = await pool.query(
      `INSERT INTO transactions
       (user_id, income_event_id, destination_id, action_id, amount_original, amount_final, status)
       VALUES ($1, $2, $3, $4, $5, $5, 'pending')
       RETURNING id`,
      [
        data.userId,
        data.incomeEventId,
        data.destinationId,
        data.actionId,
        data.amount,
      ]
    );

    if (!result.rows || result.rows.length === 0) {
      throw new Error("Failed to create transaction");
    }

    return result.rows[0].id;
  }

  // ─────────────────────────────────────
  // Create rule + actions
  // ─────────────────────────────────────
  async createRule(
    userId: string,
    ruleData: {
      ruleName: string;
      scenarioType: ScenarioType;
      thresholdValue?: number;
      minThresholdValue?: number;
      maxThresholdValue?: number;
      executionMode: "immediate" | "scheduled";
      actions: Array<{
        destinationId: string;
        percentageValue?: number;
        fixedAmount?: number;
      }>;
    }
  ): Promise<AutomationRule> {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Map thresholds into new schema
      let thresholdValue: number | null = null;
      let thresholdValueMax: number | null = null;

      if (ruleData.scenarioType === ScenarioType.BETWEEN) {
        thresholdValue =
          ruleData.minThresholdValue ?? ruleData.thresholdValue ?? null;
        thresholdValueMax = ruleData.maxThresholdValue ?? null;
      } else {
        thresholdValue = ruleData.thresholdValue ?? null;
        thresholdValueMax = null;
      }

      const ruleResult = await client.query(
        `INSERT INTO trigger_rules
         (user_id, rule_name, scenario_type, threshold_value, threshold_value_max, execution_mode, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, true)
         RETURNING *`,
        [
          userId,
          ruleData.ruleName,
          ruleData.scenarioType,
          thresholdValue,
          thresholdValueMax,
          ruleData.executionMode,
        ]
      );

      if (!ruleResult.rows || ruleResult.rows.length === 0) {
        throw new Error("Failed to create rule");
      }

      const ruleRow = ruleResult.rows[0];

      const actions: RuleAction[] = [];
      let order = 0;

      for (const actionData of ruleData.actions) {
        let amountType: "fixed" | "percentage";
        let amountValue: number;

        if (typeof actionData.percentageValue === "number") {
          amountType = "percentage";
          amountValue = actionData.percentageValue;
        } else if (typeof actionData.fixedAmount === "number") {
          amountType = "fixed";
          amountValue = actionData.fixedAmount;
        } else {
          throw new Error(
            "Each action must have either percentageValue or fixedAmount"
          );
        }

        const actionResult = await client.query(
          `INSERT INTO rule_actions
           (rule_id, destination_id, action_type, amount_type, amount_value, execution_order, is_active)
           VALUES ($1, $2, 'transfer', $3, $4, $5, true)
           RETURNING *`,
          [
            ruleRow.id,
            actionData.destinationId,
            amountType,
            amountValue,
            order++,
          ]
        );

        if (actionResult.rows && actionResult.rows.length > 0) {
          const a = actionResult.rows[0];

          let percentage_value: number | null = null;
          let fixed_amount: number | null = null;

          if (a.amount_type === "percentage") {
            percentage_value = Number(a.amount_value);
          } else if (a.amount_type === "fixed") {
            fixed_amount = Number(a.amount_value);
          }

          actions.push({
            id: a.id,
            rule_id: a.rule_id,
            destination_id: a.destination_id,
            percentage_value,
            fixed_amount,
            execution_order: a.execution_order,
            is_active: a.is_active,
          });
        }
      }

      await client.query("COMMIT");

      return {
        id: ruleRow.id,
        user_id: ruleRow.user_id,
        rule_name: ruleRow.rule_name,
        scenario_type: ruleRow.scenario_type,
        threshold_value: ruleRow.threshold_value ?? null,
        min_threshold_value: ruleRow.threshold_value ?? null,
        max_threshold_value: ruleRow.threshold_value_max ?? null,
        is_enabled: ruleRow.is_active,
        priority: null,
        actions,
      };
    } catch (error) {
      await client.query("ROLLBACK");
      console.error("Error creating rule:", error);
      throw error;
    } finally {
      client.release();
    }
  }

  // ─────────────────────────────────────
  // Toggle rule active/inactive
  // ─────────────────────────────────────
  async toggleRule(ruleId: string, userId: string): Promise<AutomationRule> {
    const result = await pool.query(
      `UPDATE trigger_rules
       SET is_active = NOT is_active
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [ruleId, userId]
    );

    if (!result.rows || result.rows.length === 0) {
      throw new Error("Rule not found");
    }

    const r = result.rows[0];

    const actionsResult = await pool.query(
      `SELECT *
       FROM rule_actions
       WHERE rule_id = $1
       ORDER BY execution_order ASC`,
      [r.id]
    );

    const actions: RuleAction[] = actionsResult.rows.map((a: any) => {
      let percentage_value: number | null = null;
      let fixed_amount: number | null = null;

      if (a.amount_type === "percentage") {
        percentage_value = Number(a.amount_value);
      } else if (a.amount_type === "fixed") {
        fixed_amount = Number(a.amount_value);
      }

      return {
        id: a.id,
        rule_id: a.rule_id,
        destination_id: a.destination_id,
        percentage_value,
        fixed_amount,
        execution_order: a.execution_order,
        is_active: a.is_active,
      };
    });

    return {
      id: r.id,
      user_id: r.user_id,
      rule_name: r.rule_name,
      scenario_type: r.scenario_type,
      threshold_value: r.threshold_value ?? null,
      min_threshold_value: r.threshold_value ?? null,
      max_threshold_value: r.threshold_value_max ?? null,
      is_enabled: r.is_active,
      priority: null,
      actions,
    };
  }

  // ─────────────────────────────────────
  // Delete rule
  // ─────────────────────────────────────
  async deleteRule(ruleId: string, userId: string): Promise<void> {
    const result = await pool.query(
      `DELETE FROM trigger_rules
       WHERE id = $1 AND user_id = $2`,
      [ruleId, userId]
    );

    if (result.rowCount === 0) {
      throw new Error("Rule not found");
    }
  }

  // ─────────────────────────────────────
  // Get rule + actions by id
  // ─────────────────────────────────────
  async getRuleWithActions(
    ruleId: string
  ): Promise<AutomationRule & { actions: RuleAction[] }> {
    const ruleResult = await pool.query(
      `SELECT * FROM trigger_rules WHERE id = $1`,
      [ruleId]
    );

    if (!ruleResult.rows || ruleResult.rows.length === 0) {
      throw new Error("Rule not found");
    }

    const r = ruleResult.rows[0];

    const actionsResult = await pool.query(
      `SELECT *
       FROM rule_actions
       WHERE rule_id = $1
       ORDER BY execution_order ASC`,
      [ruleId]
    );

    const actions: RuleAction[] = actionsResult.rows.map((a: any) => {
      let percentage_value: number | null = null;
      let fixed_amount: number | null = null;

      if (a.amount_type === "percentage") {
        percentage_value = Number(a.amount_value);
      } else if (a.amount_type === "fixed") {
        fixed_amount = Number(a.amount_value);
      }

      return {
        id: a.id,
        rule_id: a.rule_id,
        destination_id: a.destination_id,
        percentage_value,
        fixed_amount,
        execution_order: a.execution_order,
        is_active: a.is_active,
      };
    });

    return {
      id: r.id,
      user_id: r.user_id,
      rule_name: r.rule_name,
      scenario_type: r.scenario_type,
      threshold_value: r.threshold_value ?? null,
      min_threshold_value: r.threshold_value ?? null,
      max_threshold_value: r.threshold_value_max ?? null,
      is_enabled: r.is_active,
      priority: null,
      actions,
    };
  }
}

export default new RulesEngine();
