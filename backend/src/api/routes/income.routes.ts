import { Router } from "express";
import IncomeController from "../controllers/IncomeController";
const router = Router();

router.post("/events", IncomeController.createIncomeEvent);
router.get("/events/:userId", IncomeController.getIncomeHistory);

export default router;
