export interface CreateProviderOrderInput {
  amountPaise: number;
  currency: 'INR';
  receiptId: string;
  notes?: Record<string, string>;
}

export interface CreateProviderOrderResult {
  providerOrderId: string;
  amountPaise: number;
  currency: string;
  publicKeyId: string;
}

export interface VerifyClientPaymentInput {
  providerOrderId: string;
  providerPaymentId: string;
  signature: string;
}

export interface PaymentProvider {
  readonly name: string;
  createOrder(input: CreateProviderOrderInput): Promise<CreateProviderOrderResult>;
  verifyPayment(input: VerifyClientPaymentInput): Promise<boolean>;
  verifyWebhook(rawBody: string, signatureHeader: string): Promise<boolean>;
}
