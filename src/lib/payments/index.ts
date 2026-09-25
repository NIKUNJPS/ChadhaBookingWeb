/**
 * Payment provider abstraction.
 *
 * No real payments are processed. The website currently works as a booking REQUEST system:
 * requests are confirmed directly by the Dharamshala. To add online payment later:
 *   1. Implement `PaymentProvider` (e.g. Razorpay: create order → client checkout → verify signature webhook).
 *   2. Register it below and set PAYMENT_PROVIDER in the environment.
 *   3. Credentials go ONLY in environment variables, never in source code.
 */
import type { Booking } from "@/types";

export interface PaymentIntent {
  provider: string;
  orderId: string;
  amount: number;
  currency: "INR";
  /** Data the client checkout widget needs (public key, order id…). */
  clientData: Record<string, string>;
}

export interface PaymentProvider {
  id: string;
  enabled: boolean;
  createPayment(booking: Booking, amountInPaise: number): Promise<PaymentIntent>;
  verifyPayment(payload: unknown): Promise<{ bookingId: string; paid: boolean }>;
}

const manualProvider: PaymentProvider = {
  id: "none",
  enabled: false,
  async createPayment() {
    throw new Error("Online payment is not enabled.");
  },
  async verifyPayment() {
    throw new Error("Online payment is not enabled.");
  },
};

const providers: Record<string, PaymentProvider> = {
  none: manualProvider,
  // razorpay: razorpayProvider,
};

export function getPaymentProvider(): PaymentProvider {
  return providers[process.env.PAYMENT_PROVIDER ?? "none"] ?? manualProvider;
}
