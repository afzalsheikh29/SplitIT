import express from "express";
import PaymentDestinationController from "../controllers/PaymentDestinationController";
const router = express.Router();

// Debug log -- you should see this on server start!
console.log("✅ Payment Destinations Routes Loaded");

router.post("/", PaymentDestinationController.create);
router.get("/:userId", PaymentDestinationController.getByUser);

export default router;
