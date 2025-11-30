// src/app.ts
import express, { Request, Response, NextFunction } from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import pool from "./database/connection";

import authRoutes from "./api/routes/auth.routes";
import incomeRoutes from "./api/routes/income.routes";
import ruleRoutes from "./api/routes/rules.routes";
import expenseRoutes from "./api/routes/expense.routes";
import paymentDestinationsRouter from "./api/routes/paymentDestinations.routes";

dotenv.config();

const app = express();

// ✅ CORS Configuration
app.use(
  cors({
    origin: [
      "http://localhost:3000", // Local development
      "http://localhost:5173", // Vite dev
      "https://your-frontend-domain.com", // Production
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// ========================
// MIDDLEWARE
// ========================
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(morgan("combined"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ========================
// ROUTES
// ========================

// Health check (ALB - no DB dep)
app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// Root API documentation endpoint
app.get("/", (req: Request, res: Response) => {
  res.json({
    name: "SplitIT Backend API",
    version: "1.0.0",
    status: "running",
    endpoints: {
      health: "GET /health",
      auth: {
        register: "POST /api/auth/register",
        login: "POST /api/auth/login",
      },
      income: {
        createEvent: "POST /api/income/events",
        getHistory: "GET /api/income/events/:userId",
        getSources: "GET /api/income/sources/:userId",
        createSource: "POST /api/income/sources",
      },
      expense: {
        createEvent: "POST /api/expense/events",
        getHistory: "GET /api/expense/events/:userId",
      },
      rules: {
        create: "POST /api/rules",
        list: "GET /api/rules/:userId",
        get: "GET /api/rules/detail/:ruleId",
        toggle: "PUT /api/rules/:ruleId/toggle",
        delete: "DELETE /api/rules/:ruleId",
      },
      paymentDestinations: {
        create: "POST /api/payment-destinations",
        list: "GET /api/payment-destinations/:userId",
      },
    },
  });
});

// ---- REGISTER ACTUAL ROUTERS HERE ----
app.use("/api/auth", authRoutes);
app.use("/api/income", incomeRoutes);
app.use("/api/rules", ruleRoutes);
app.use("/api/expense", expenseRoutes);
app.use("/api/payment-destinations", paymentDestinationsRouter);

console.log("📌 Mounted: /api/payment-destinations");

// ========================
// 404 handler (must be last before the error handler)
// ========================
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: "Not Found",
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString(),
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("❌ Error:", err);
  res.status(500).json({
    error: "Internal Server Error",
    message: err.message,
    timestamp: new Date().toISOString(),
  });
});

// ========================
// START SERVER
// ========================
const PORT = process.env.PORT || 3001;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log("═══════════════════════════════════════");
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`🗄️  Database: ${process.env.DB_HOST}`);
    console.log(`📮 Database Name: ${process.env.DB_NAME}`);
    console.log(`☁️  AWS Region: ${process.env.AWS_REGION}`);
    console.log(`📬 EventBridge: ${process.env.EVENTBRIDGE_NAME}`);
    console.log(`📥 SQS Queue: ${process.env.SQS_QUEUE_URL?.split("/").pop()}`);
    console.log(
      `🔐 Encryption: ${process.env.ENCRYPTION_KEY ? "Configured" : "Missing"}`
    );
    console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
    console.log("🔥 API Ready: /api/payment-destinations live");
    console.log("═══════════════════════════════════════");
  });
}

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM signal received: closing HTTP server");
  await pool.end();
  process.exit(0);
});

export default app;
