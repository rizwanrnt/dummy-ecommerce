/** Payment gateway client abstraction (AEGIS CIG path: payment-svc/src/gateway.ts) */

export type GatewayResult = {
  ok: boolean;
  provider_ref: string;
  message: string;
  /** full | partial | rejected — helps order-svc audit cancelled checkouts */
  refund_mode?: "full" | "partial" | "rejected";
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

  /**
   * AEG-4 / demo PR: refunds are gateway-routed with validation + partial support.
   * Charge refs issued by charge() are `${provider}-ch-...`.
   */
  refund(chargeRef: string, amountCents?: number | null): GatewayResult {
    if (!chargeRef) {
      return {
        ok: false,
        provider_ref: "",
        message: "missing charge_ref",
        refund_mode: "rejected",
      };
    }
    if (!chargeRef.startsWith(`${this.provider}-`)) {
      return {
        ok: false,
        provider_ref: "",
        message: "unknown charge_ref (not issued by this gateway)",
        refund_mode: "rejected",
      };
    }
    if (amountCents != null && amountCents <= 0) {
      return {
        ok: false,
        provider_ref: "",
        message: "invalid refund amount",
        refund_mode: "rejected",
      };
    }

    const mode: "full" | "partial" = amountCents == null ? "full" : "partial";
    const amountKey = amountCents == null ? "full" : String(amountCents);
    return {
      ok: true,
      provider_ref: `${this.provider}-rf-${chargeRef}-${amountKey}`,
      message:
        mode === "full"
          ? "full refund queued via gateway"
          : `partial refund ${amountCents} queued via gateway`,
      refund_mode: mode,
    };
  }
}
