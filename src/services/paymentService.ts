/**
 * Modular payment service placeholder.
 * Replace simulatePayment with a real provider (BOG, TBC, Stripe, etc.) later.
 */

export interface PaymentRequest {
  amount: number;
  currency: 'GEL';
  wishId: string;
  userId: string;
  description?: string;
}

export interface PaymentResult {
  ok: boolean;
  simulated: boolean;
  transactionId: string;
  message: string;
}

export async function simulatePayment(req: PaymentRequest): Promise<PaymentResult> {
  await new Promise((r) => setTimeout(r, 600));
  return {
    ok: true,
    simulated: true,
    transactionId: `sim_${Date.now()}`,
    message: `სიმულირებული გადახდა: ${req.amount}₾ — რეალური თანხა არ ჩამოიჭრა.`,
  };
}
