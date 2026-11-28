import { getServerEnv } from '@/env';
import { constantTimeEqual, hmacSha256Hex } from '@/lib/payments/crypto';
import type {
  CreateProviderOrderInput,
  CreateProviderOrderResult,
  PaymentProvider,
  VerifyClientPaymentInput,
} from '@/lib/payments/provider';

export class RazorpayProvider implements PaymentProvider {
  readonly name = 'razorpay';

  private getKeys() {
    const env = getServerEnv();
    return {
      keyId: env.RAZORPAY_KEY_ID || '',
      keySecret: env.RAZORPAY_KEY_SECRET || '',
      webhookSecret: env.RAZORPAY_WEBHOOK_SECRET || '',
    };
  }

  async createOrder(input: CreateProviderOrderInput): Promise<CreateProviderOrderResult> {
    const { keyId, keySecret } = this.getKeys();
    if (!keyId || !keySecret) {
      throw new Error('Razorpay credentials are not configured on the server.');
    }

    const authHeader = `Basic ${btoa(`${keyId}:${keySecret}`)}`;
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: input.amountPaise,
        currency: input.currency,
        receipt: input.receiptId,
        notes: input.notes || {},
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Razorpay order creation failed (${response.status}): ${errorText}`);
    }

    const data = (await response.json()) as {
      id: string;
      amount: number;
      currency: string;
    };

    return {
      providerOrderId: data.id,
      amountPaise: data.amount,
      currency: data.currency,
      publicKeyId: keyId,
    };
  }

  async verifyPayment(input: VerifyClientPaymentInput): Promise<boolean> {
    const { keySecret } = this.getKeys();
    if (!keySecret || !input.signature) return false;
    const payload = `${input.providerOrderId}|${input.providerPaymentId}`;
    const expected = await hmacSha256Hex(payload, keySecret);
    return constantTimeEqual(expected, input.signature.toLowerCase());
  }

  async verifyWebhook(rawBody: string, signatureHeader: string): Promise<boolean> {
    const { webhookSecret } = this.getKeys();
    if (!webhookSecret || !signatureHeader) return false;
    const expected = await hmacSha256Hex(rawBody, webhookSecret);
    return constantTimeEqual(expected, signatureHeader.toLowerCase());
  }
}

export function getPaymentProvider(): PaymentProvider {
  return new RazorpayProvider();
}
