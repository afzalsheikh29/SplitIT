// src/services/EncryptionService.ts
import crypto from "crypto";
import dotenv from "dotenv";
import bcrypt from "bcrypt";

dotenv.config();

export class EncryptionService {
  private readonly algorithm: string;
  private readonly key: Buffer;

  constructor() {
    this.algorithm = process.env.ENCRYPTION_ALGORITHM || "aes-256-cbc";

    const encryptionKey = process.env.ENCRYPTION_KEY;
    if (!encryptionKey || encryptionKey.length !== 32) {
      throw new Error("ENCRYPTION_KEY must be exactly 32 characters");
    }

    // Use a Buffer for binary operations
    this.key = Buffer.from(encryptionKey, "utf8");
  }

  /**
   * Encrypt sensitive data
   * Returns string in format: ivHex:encryptedHex
   */
  encrypt(plainText: string): string {
    try {
      const iv = crypto.randomBytes(16); // 16 bytes for AES-256-CBC
      const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);

      const encryptedPart1 = cipher.update(plainText, "utf8", "hex");
      const encryptedPart2 = cipher.final("hex");
      const encrypted = encryptedPart1 + encryptedPart2;

      // Return IV + encrypted data (hex) separated by colon
      return `${iv.toString("hex")}:${encrypted}`;
    } catch (error) {
      console.error("Encryption error:", error);
      throw new Error("Failed to encrypt data");
    }
  }

  /**
   * Decrypt string in format ivHex:encryptedHex
   */
  decrypt(encryptedText: string): string {
    try {
      if (!encryptedText || typeof encryptedText !== "string") {
        throw new Error("Invalid encrypted text");
      }

      const parts = encryptedText.split(":");
      if (parts.length !== 2) {
        throw new Error("Invalid encrypted format. Expected iv:encryptedData");
      }

      const ivHex = parts[0];
      const encryptedHex = parts[1];

      const iv = Buffer.from(ivHex, "hex");
      const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);

      const decryptedPart1 = decipher.update(encryptedHex, "hex", "utf8");
      const decryptedPart2 = decipher.final("utf8");
      const decrypted = decryptedPart1 + decryptedPart2;

      return decrypted;
    } catch (error) {
      console.error("Decryption error:", error);
      throw new Error("Failed to decrypt data");
    }
  }

  /**
   * Hash password using bcrypt
   */
  async hashPassword(password: string): Promise<string> {
    try {
      const saltRounds = 10;
      return await bcrypt.hash(password, saltRounds);
    } catch (error) {
      console.error("Hashing error:", error);
      throw new Error("Failed to hash password");
    }
  }

  /**
   * Verify password
   */
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    try {
      return await bcrypt.compare(password, hash);
    } catch (error) {
      console.error("Password verify error:", error);
      throw new Error("Failed to verify password");
    }
  }
}

export default new EncryptionService();
