// src/api/routes/rules.routes.ts
import { Router } from "express";
import ruleController from "../controllers/RuleController";

const router = Router();

/**
 * Mounted in app.ts as:
 *   app.use("/api/rules", ruleRoutes);
 *
 * So full paths are:
 *   POST   /api/rules
 *   GET    /api/rules/:userId
 *   GET    /api/rules/detail/:ruleId
 *   PUT    /api/rules/:ruleId/toggle
 *   DELETE /api/rules/:ruleId
 */

// CREATE rule - POST /api/rules
router.post("/", (req, res) => ruleController.createRule(req, res));

// ⚠️ IMPORTANT: put this BEFORE "/:userId" so "detail" isn't treated as a userId
// GET single rule - GET /api/rules/detail/:ruleId
router.get("/detail/:ruleId", (req, res) => ruleController.getRule(req, res));

// GET all rules for a user - GET /api/rules/:userId
router.get("/:userId", (req, res) => ruleController.getUserRules(req, res));

// TOGGLE rule on/off - PUT /api/rules/:ruleId/toggle
router.put("/:ruleId/toggle", (req, res) =>
  ruleController.toggleRule(req, res)
);

// DELETE rule - DELETE /api/rules/:ruleId
router.delete("/:ruleId", (req, res) => ruleController.deleteRule(req, res));

export default router;
