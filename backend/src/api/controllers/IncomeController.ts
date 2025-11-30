// src/api/controllers/IncomeController.ts
import { Request, Response } from "express";
import pool from "../../database/connection";
import rulesEngine from "../../services/RulesEngine";
import eventBridgeService from "../../services/EventBridgeService";

export class IncomeController {
  /**
   * POST /api/income/events
   * Create income event and trigger automation
   */
  async createIncomeEvent(req: Request, res: Response) {
    // Accept camelCase from API
    const { userId, sourceId, amount, category, description } = req.body;

    // Validation
    if (!userId || !amount) {
      return res.status(400).json({
        error: "Missing required fields",
        required: ["userId", "amount"],
      });
    }
    if (amount <= 0) {
      return res.status(400).json({ error: "Amount must be greater than 0" });
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // 1. Create income event with correct column names
      const incomeResult = await client.query(
        `INSERT INTO income_events (user_id, source_id, amount, category, status, description)
         VALUES ($1, $2, $3, $4, 'received', $5)
         RETURNING id, user_id, amount, category, status, created_at`,
        [userId, sourceId, amount, category, description]
      );
      const incomeEvent = incomeResult.rows[0];

      // 2. Match and execute rules
      await rulesEngine.matchAndExecuteRules(
        userId,
        amount,
        incomeEvent.id,
        client
      );

      // 3. Publish to EventBridge (optional integration)
      if (process.env.EVENTBRIDGE_NAME) {
        try {
          await eventBridgeService.publishIncomeEvent({
            userId, // camelCase for API
            incomeEventId: incomeEvent.id,
            amount,
            source: sourceId || "manual",
            category: category || "general",
          });
        } catch (error) {
          // Ignore event bridge send error
        }
      }
      await client.query("COMMIT");

      // Get transaction count
      const transactionCount = await client.query(
        `SELECT COUNT(*) as count FROM transactions WHERE income_event_id = $1`,
        [incomeEvent.id]
      );

      // Return in camelCase
      res.status(201).json({
        success: true,
        data: {
          incomeEvent: {
            id: incomeEvent.id,
            userId: incomeEvent.user_id,
            amount: incomeEvent.amount,
            category: incomeEvent.category,
            status: incomeEvent.status,
            createdAt: incomeEvent.created_at,
          },
          transactionsCreated: parseInt(transactionCount.rows[0].count),
        },
      });
    } catch (error) {
      await client.query("ROLLBACK");
      res.status(500).json({
        error: "Failed to process income event",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      client.release();
    }
  }

  /**
   * GET /api/income/events/:userId
   * Get income history for user
   */
  async getIncomeHistory(req: Request, res: Response) {
    const { userId } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    try {
      const result = await pool.query(
        `SELECT 
          ie.id,
          ie.user_id,
          ie.amount,
          ie.category,
          ie.status,
          ie.description,
          ie.created_at,
          iss.source_name,
          COUNT(t.id) as transaction_count,
          COALESCE(SUM(t.amount_final),0) as total_distributed
        FROM income_events ie
        LEFT JOIN income_sources iss ON iss.id = ie.source_id
        LEFT JOIN transactions t ON t.income_event_id = ie.id
        WHERE ie.user_id = $1
        GROUP BY ie.id, iss.source_name
        ORDER BY ie.created_at DESC
        LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
      );
      const data = result.rows.map((row) => ({
        id: row.id,
        userId: row.user_id,
        amount: row.amount,
        category: row.category,
        status: row.status,
        description: row.description,
        createdAt: row.created_at,
        sourceName: row.source_name,
        transactionCount: Number(row.transaction_count),
        totalDistributed: Number(row.total_distributed),
      }));
      res.json({
        success: true,
        count: data.length,
        data,
      });
    } catch (error) {
      res.status(500).json({
        error: "Failed to fetch income history",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * GET /api/income/sources/:userId
   * Get income sources for user
   */
  async getIncomeSources(req: Request, res: Response) {
    const { userId } = req.params;
    try {
      const result = await pool.query(
        `SELECT id, user_id, source_name, source_type, is_active, created_at
         FROM income_sources
         WHERE user_id = $1
         ORDER BY created_at DESC`,
        [userId]
      );
      const data = result.rows.map((row) => ({
        id: row.id,
        userId: row.user_id,
        sourceName: row.source_name,
        sourceType: row.source_type,
        isActive: row.is_active,
        createdAt: row.created_at,
      }));
      res.json({
        success: true,
        count: data.length,
        data,
      });
    } catch (error) {
      res.status(500).json({
        error: "Failed to fetch income sources",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * POST /api/income/sources
   * Create income source (API camelCase; DB snake_case)
   */
  async createIncomeSource(req: Request, res: Response) {
    const { userId, sourceName, sourceType } = req.body;

    if (!userId || !sourceName) {
      return res.status(400).json({
        error: "Missing required fields",
        required: ["userId", "sourceName"],
      });
    }

    try {
      const result = await pool.query(
        `INSERT INTO income_sources (user_id, source_name, source_type, is_active)
         VALUES ($1, $2, $3, true)
         RETURNING id, user_id, source_name, source_type, is_active, created_at`,
        [userId, sourceName, sourceType]
      );
      const source = result.rows[0];
      res.status(201).json({
        success: true,
        data: {
          id: source.id,
          userId: source.user_id,
          sourceName: source.source_name,
          sourceType: source.source_type,
          isActive: source.is_active,
          createdAt: source.created_at,
        },
      });
    } catch (error) {
      res.status(500).json({
        error: "Failed to create income source",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
}

export default new IncomeController();
