// src/api/routes/rules.routes.ts
import { Router } from "express";
import ruleController from "../controllers/RuleController";

const router = Router();

// POST /api/rules - Create rule
router.post("/", (req, res) => ruleController.createRule(req, res));

// GET /api/rules/:userId - Get user's rules
router.get("/:userId", (req, res) => ruleController.getUserRules(req, res));

// GET /api/rules/detail/:ruleId - Get single rule
router.get("/detail/:ruleId", (req, res) => ruleController.getRule(req, res));

// PUT /api/rules/:ruleId/toggle - Toggle rule
router.put("/:ruleId/toggle", (req, res) =>
  ruleController.toggleRule(req, res)
);

// DELETE /api/rules/:ruleId - Delete rule
router.delete("/:ruleId", (req, res) => ruleController.deleteRule(req, res));

export default router;
