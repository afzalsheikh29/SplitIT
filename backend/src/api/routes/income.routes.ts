import { Router } from "express";
import IncomeController from "../controllers/IncomeController";
import { authMiddleware } from "../middleware/auth.middleware";

const router = Router();

router.post("/events", authMiddleware, IncomeController.createIncomeEvent);
router.get(
  "/events/:userId",
  authMiddleware,
  IncomeController.getIncomeHistory
);
router.post("/sources", authMiddleware, IncomeController.createIncomeSource);
router.get(
  "/sources/:userId",
  authMiddleware,
  IncomeController.getIncomeSources
);

export default router;
