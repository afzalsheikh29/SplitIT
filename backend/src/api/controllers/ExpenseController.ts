// src/api/controllers/ExpenseController.ts
import { Request, Response } from "express";
import pool from "../../database/connection";
import { v4 as uuidv4 } from "uuid";

class ExpenseController {
  /**
   * POST /api/expense/events
   * Create expense event
   */
  async createExpenseEvent(req: Request, res: Response) {
    try {
      // Accept camelCase from API
      const {
        userId,
        amountSpent,
        description,
        expenseCategory,
        paymentDestinationId,
      } = req.body;

      if (!userId || !amountSpent) {
        return res
          .status(400)
          .json({ success: false, msg: "Missing required fields" });
      }

      const id = uuidv4();
      const insertSQL = `
        INSERT INTO expense_events (id, user_id, amount_spent, description, expense_category, payment_destination_id)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, user_id, amount_spent, description, expense_category, payment_destination_id, created_at
      `;
      const values = [
        id,
        userId,
        amountSpent,
        description || null,
        expenseCategory || null,
        paymentDestinationId || null,
      ];
      const result = await pool.query(insertSQL, values);

      // Map snake_case DB fields to camelCase for API response
      const expense = result.rows[0];
      res.status(201).json({
        success: true,
        data: {
          id: expense.id,
          userId: expense.user_id,
          amountSpent: expense.amount_spent,
          description: expense.description,
          expenseCategory: expense.expense_category,
          paymentDestinationId: expense.payment_destination_id,
          createdAt: expense.created_at,
        },
      });
    } catch (err) {
      console.error("Expense event creation error:", err);
      res.status(500).json({
        success: false,
        msg: "Failed to create expense event",
        error: err instanceof Error ? err.message : "Unknown error",
      });
    }
  }

  /**
   * GET /api/expense/events/:userId
   * Get expense history for user
   */
  async getExpenseHistory(req: Request, res: Response) {
    const { userId } = req.params;

    try {
      const sql = `
        SELECT id, user_id, amount_spent, description, expense_category, payment_destination_id, created_at
        FROM expense_events
        WHERE user_id = $1
        ORDER BY created_at DESC
      `;
      const result = await pool.query(sql, [userId]);

      // Map all rows from snake_case to camelCase
      const data = result.rows.map((row) => ({
        id: row.id,
        userId: row.user_id,
        amountSpent: row.amount_spent,
        description: row.description,
        expenseCategory: row.expense_category,
        paymentDestinationId: row.payment_destination_id,
        createdAt: row.created_at,
      }));

      res.json({
        success: true,
        count: data.length,
        data,
      });
    } catch (err) {
      console.error("Fetch expense history error:", err);
      res.status(500).json({
        success: false,
        msg: "Failed to fetch expense history",
        error: err instanceof Error ? err.message : "Unknown error",
      });
    }
  }
}

export default new ExpenseController();
