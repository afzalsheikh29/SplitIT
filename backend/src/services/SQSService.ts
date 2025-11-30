// src/services/SQSService.ts
import {
  SQSClient,
  SendMessageCommand,
  ReceiveMessageCommand,
  DeleteMessageCommand,
  SendMessageCommandInput,
  ReceiveMessageCommandInput,
  DeleteMessageCommandInput,
} from "@aws-sdk/client-sqs";
import dotenv from "dotenv";

dotenv.config();

export class SQSService {
  private client: SQSClient;
  private queueUrl: string;

  constructor() {
    this.client = new SQSClient({
      region: process.env.AWS_REGION || "us-east-1",
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
    });

    this.queueUrl = process.env.SQS_QUEUE_URL!;
  }

  /**
   * Send message to SQS queue
   */
  async sendMessage(
    messageBody: any,
    delaySeconds: number = 0
  ): Promise<string> {
    try {
      const params: SendMessageCommandInput = {
        QueueUrl: this.queueUrl,
        MessageBody: JSON.stringify(messageBody),
        DelaySeconds: delaySeconds,
      };

      const command = new SendMessageCommand(params);
      const response = await this.client.send(command);

      console.log("✅ Message sent to SQS:", response.MessageId);
      return response.MessageId!;
    } catch (error) {
      console.error("Error sending message to SQS:", error);
      throw error;
    }
  }

  /**
   * Receive messages from SQS queue
   */
  async receiveMessages(maxMessages: number = 10): Promise<any[]> {
    try {
      const params: ReceiveMessageCommandInput = {
        QueueUrl: this.queueUrl,
        MaxNumberOfMessages: maxMessages,
        WaitTimeSeconds: 20, // Long polling
        VisibilityTimeout: 300, // 5 minutes
      };

      const command = new ReceiveMessageCommand(params);
      const response = await this.client.send(command);

      return response.Messages || [];
    } catch (error) {
      console.error("Error receiving messages from SQS:", error);
      throw error;
    }
  }

  /**
   * Delete message from queue
   */
  async deleteMessage(receiptHandle: string): Promise<void> {
    try {
      const params: DeleteMessageCommandInput = {
        QueueUrl: this.queueUrl,
        ReceiptHandle: receiptHandle,
      };

      const command = new DeleteMessageCommand(params);
      await this.client.send(command);

      console.log("✅ Message deleted from SQS");
    } catch (error) {
      console.error("Error deleting message from SQS:", error);
      throw error;
    }
  }
}

export default new SQSService();
