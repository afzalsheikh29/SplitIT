// src/workers/EventWorker.ts
import sqsService from "../services/SQSService";
import rulesEngine from "../services/RulesEngine";
import pool from "../database/connection";

export class EventWorker {
  private isRunning: boolean = false;

  /**
   * Start polling SQS queue
   */
  async start(): Promise<void> {
    this.isRunning = true;

    console.log("🚀 Event Worker started - Polling SQS queue...");

    while (this.isRunning) {
      try {
        // Receive messages from SQS
        const messages = await sqsService.receiveMessages(10);

        if (messages.length === 0) {
          console.log("⏳ No messages in queue, waiting...");
          await this.sleep(5000); // Wait 5 seconds
          continue;
        }

        console.log(`📬 Received ${messages.length} messages`);

        // Process each message
        for (const message of messages) {
          try {
            await this.processMessage(message);

            // Delete message from queue
            await sqsService.deleteMessage(message.ReceiptHandle!);
          } catch (error) {
            console.error("❌ Error processing message:", error);
            // Message will be retried automatically by SQS
          }
        }
      } catch (error) {
        console.error("❌ Error in worker loop:", error);
        await this.sleep(5000);
      }
    }
  }

  /**
   * Process individual message
   */
  private async processMessage(message: any): Promise<void> {
    const body = JSON.parse(message.Body);
    const detail = JSON.parse(body.detail || body);

    console.log("📝 Processing event:", detail);

    const { userId, incomeEventId, amount } = detail;

    // Match and execute rules
    await rulesEngine.matchAndExecuteRules(userId, amount, incomeEventId, pool);

    // Update income event status
    await pool.query(
      `UPDATE income_events 
       SET processing_status = 'completed', processing_completed_at = CURRENT_TIMESTAMP 
       WHERE id = $1`,
      [incomeEventId]
    );

    console.log("✅ Event processed successfully");
  }

  /**
   * Stop worker
   */
  stop(): void {
    this.isRunning = false;
    console.log("🛑 Event Worker stopped");
  }

  /**
   * Sleep helper
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// Start worker if run directly
if (require.main === module) {
  const worker = new EventWorker();

  worker.start().catch((error) => {
    console.error("Fatal worker error:", error);
    process.exit(1);
  });

  // Graceful shutdown
  process.on("SIGTERM", () => {
    worker.stop();
    process.exit(0);
  });

  process.on("SIGINT", () => {
    worker.stop();
    process.exit(0);
  });
}
