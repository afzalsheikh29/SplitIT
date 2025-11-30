// src/services/EventBridgeService.ts
import {
  EventBridgeClient,
  PutEventsCommand,
  PutEventsCommandInput,
} from "@aws-sdk/client-eventbridge";
import dotenv from "dotenv";

dotenv.config();

export class EventBridgeService {
  private client: EventBridgeClient;
  private eventBusName: string;

  constructor() {
    this.client = new EventBridgeClient({
      region: process.env.AWS_REGION || "us-east-1",
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
    });

    this.eventBusName = process.env.EVENTBRIDGE_NAME || "splitit-events";
  }

  /**
   * Publish income event to EventBridge
   */
  async publishIncomeEvent(data: {
    userId: string;
    incomeEventId: string;
    amount: number;
    source: string;
    category: string;
  }): Promise<void> {
    try {
      const params: PutEventsCommandInput = {
        Entries: [
          {
            Source: "splitit.income",
            DetailType: "Income Received",
            Detail: JSON.stringify({
              userId: data.userId,
              incomeEventId: data.incomeEventId,
              amount: data.amount,
              source: data.source,
              category: data.category,
              timestamp: new Date().toISOString(),
            }),
            EventBusName: this.eventBusName,
          },
        ],
      };

      const command = new PutEventsCommand(params);
      const response = await this.client.send(command);

      if (response.FailedEntryCount && response.FailedEntryCount > 0) {
        console.error("❌ Failed to publish event:", response.Entries);
        throw new Error("Failed to publish income event");
      }

      console.log("✅ Event published to EventBridge:", data.incomeEventId);
    } catch (error) {
      console.error("Error publishing event:", error);
      throw error;
    }
  }

  /**
   * Publish payment event
   */
  async publishPaymentEvent(data: {
    userId: string;
    transactionId: string;
    amount: number;
    status: string;
  }): Promise<void> {
    try {
      const params: PutEventsCommandInput = {
        Entries: [
          {
            Source: "splitit.payment",
            DetailType: "Payment Processed",
            Detail: JSON.stringify(data),
            EventBusName: this.eventBusName,
          },
        ],
      };

      const command = new PutEventsCommand(params);
      await this.client.send(command);

      console.log("✅ Payment event published:", data.transactionId);
    } catch (error) {
      console.error("Error publishing payment event:", error);
      throw error;
    }
  }
}

export default new EventBridgeService();
