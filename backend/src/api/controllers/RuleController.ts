// src/api/controllers/RuleController.ts
import { Request, Response } from "express";
import rulesEngine, { ScenarioType } from "../../services/RulesEngine";

export class RuleController {
  // POST /api/rules – Create automation rule
  async createRule(req: Request, res: Response) {
    const {
      userId,
      ruleName,
      scenarioType,
      thresholdValue,
      minThresholdValue,
      maxThresholdValue,
      executionMode,
      actions,
    } = req.body;

    if (!userId || !ruleName || !scenarioType) {
      return res.status(400).json({
        error: "Missing required fields",
        required: ["userId", "ruleName", "scenarioType"],
      });
    }

    if (!actions || actions.length === 0) {
      return res.status(400).json({ error: "At least one action is required" });
    }

    try {
      const rule = await rulesEngine.createRule(userId, {
        ruleName,
        scenarioType,
        thresholdValue,
        minThresholdValue,
        maxThresholdValue,
        executionMode: executionMode || "immediate",
        actions,
      });

      return res.status(201).json({ success: true, data: rule });
    } catch (error) {
      console.error("❌ Error creating rule:", error);
      return res.status(500).json({
        error: "Failed to create rule",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /api/rules/:userId – List rules
  async getUserRules(req: Request, res: Response) {
    const { userId } = req.params;

    try {
      const rules = await rulesEngine.getUserRules(userId);
      return res.json({
        success: true,
        count: rules.length,
        data: rules,
      });
    } catch (error) {
      console.error("❌ Error fetching rules:", error);
      return res.status(500).json({
        error: "Failed to fetch rules",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /api/rules/detail/:ruleId – Single rule
  async getRule(req: Request, res: Response) {
    const { ruleId } = req.params;

    try {
      const rule = await rulesEngine.getRuleWithActions(ruleId);
      return res.json({ success: true, data: rule });
    } catch (error) {
      console.error("❌ Error fetching rule:", error);
      return res.status(404).json({
        error: "Rule not found",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // PUT /api/rules/:ruleId/toggle – Toggle rule on/off
  async toggleRule(req: Request, res: Response) {
    const { ruleId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        error: "Missing required field: userId",
      });
    }

    try {
      const rule = await rulesEngine.toggleRule(ruleId, userId);
      return res.json({ success: true, data: rule });
    } catch (error) {
      console.error("❌ Error toggling rule:", error);
      return res.status(500).json({
        error: "Failed to toggle rule",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // DELETE /api/rules/:ruleId – Delete rule
  async deleteRule(req: Request, res: Response) {
    const { ruleId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        error: "Missing required field: userId",
      });
    }

    try {
      await rulesEngine.deleteRule(ruleId, userId);
      return res.json({
        success: true,
        message: "Rule deleted successfully",
      });
    } catch (error) {
      console.error("❌ Error deleting rule:", error);
      return res.status(500).json({
        error: "Failed to delete rule",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
}

export default new RuleController();
