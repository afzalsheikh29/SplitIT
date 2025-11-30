import { Request, Response } from "express";
import pool from "../../database/connection";

export class PaymentDestinationController {
  async create(req: Request, res: Response) {
    try {
      const { userId, destinationName, destinationType } = req.body;
      if (!userId || !destinationName) {
        return res
          .status(400)
          .json({ error: "Missing userId or destinationName" });
      }
      const result = await pool.query(
        `INSERT INTO payment_destinations (user_id, destination_name, destination_type)
         VALUES ($1, $2, $3) RETURNING *`,
        [userId, destinationName, destinationType]
      );
      return res.json({ success: true, data: result.rows[0] });
    } catch (err) {
      console.error("PaymentDestController.create:", err);
      res.status(500).json({ error: "Failed to create destination" });
    }
  }

  async getByUser(req: Request, res: Response) {
    try {
      const userId = req.params.userId;
      const result = await pool.query(
        `SELECT * FROM payment_destinations WHERE user_id = $1 ORDER BY created_at DESC`,
        [userId]
      );
      res.json({ success: true, data: result.rows });
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch destinations" });
    }
  }
}

export default new PaymentDestinationController();
