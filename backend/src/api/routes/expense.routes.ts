import { Router } from "express";
import ExpenseController from "../controllers/ExpenseController";
const router = Router();

router.post("/events", ExpenseController.createExpenseEvent);
router.get("/events/:userId", ExpenseController.getExpenseHistory);

export default router;
