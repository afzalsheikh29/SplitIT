import { Request, Response } from "express";
import pool from "../../database/connection";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "super_secret";

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      const { email, password, firstName, lastName } = req.body;
      if (!email || !password) {
        return res
          .status(400)
          .json({ success: false, msg: "Missing email or password" });
      }
      const password_hash = await bcrypt.hash(password, 10);
      const id = uuidv4();
      const insertQuery = `
        INSERT INTO users (id, email, password_hash, first_name, last_name)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, email, first_name, last_name, created_at
      `;
      const result = await pool.query(insertQuery, [
        id,
        email,
        password_hash,
        firstName || null,
        lastName || null,
      ]);
      res.json({ success: true, user: result.rows[0] });
    } catch (err) {
      console.error("Registration error:", err);
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      res.status(500).json({
        success: false,
        msg: "Registration failed",
        error: errorMessage,
      });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res
          .status(400)
          .json({ success: false, msg: "Missing email or password" });
      }
      // Fetch user by email
      const result = await pool.query(
        "SELECT id, email, password_hash, first_name, last_name FROM users WHERE email = $1",
        [email]
      );
      if (result.rowCount === 0) {
        return res
          .status(401)
          .json({ success: false, msg: "Invalid credentials" });
      }
      const user = result.rows[0];

      // Compare passwords
      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        return res
          .status(401)
          .json({ success: false, msg: "Invalid credentials" });
      }

      // Issue JWT
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      // Remove password_hash before sending back user
      delete user.password_hash;

      // ✅ SEND RESPONSE (this was missing before)
      return res.json({
        success: true,
        user,
        token,
      });
    } catch (err) {
      console.error("Login error:", err);
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      res
        .status(500)
        .json({ success: false, msg: "Login failed", error: errorMessage });
    }
  }
}

export default new AuthController();
