/** Payment gateway client abstraction (AEGIS CIG path: payment-svc/src/gateway.ts) */

export type GatewayResult = {
  ok: boolean;
  provider_ref: string;
  message: string;
};

export class PaymentGateway {
  constructor(private readonly provider = "stripe-mock") {}

  charge(amountCents: number, currency = "USD"): GatewayResult {
    if (amountCents <= 0) {
      return { ok: false, provider_ref: "", message: "invalid amount" };
    }
    return {
      ok: true,
      provider_ref: `${this.provider}-ch-${amountCents}-${Date.now()}`,
      message: `charged ${amountCents} ${currency}`,
    };
  }

  /** PR #482 style: refunds are gateway-routed */
  refund(chargeRef: string, amountCents?: number | null): GatewayResult {
    if (!chargeRef) {
      return { ok: false, provider_ref: "", message: "missing charge_ref" };
    }
    const suffix = amountCents == null ? "" : ` ${amountCents}`;
    return {
      ok: true,
      provider_ref: `${this.provider}-rf-${chargeRef}`,
      message: `refunded${suffix}`,
    };
  }
}
