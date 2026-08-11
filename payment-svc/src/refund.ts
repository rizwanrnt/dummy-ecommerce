/** Refund via gateway — high blast-radius target for demo PR #482 */

import type { RefundRequest, RefundResult } from "@aegis-demo/shared";
import { PaymentGateway } from "./gateway.js";

export function refundPayment(req: RefundRequest): RefundResult {
  const gw = new PaymentGateway();
  const result = gw.refund(req.charge_ref, req.amount_cents);
  return {
    ok: result.ok,
    provider_ref: result.provider_ref,
    message: result.message,
    charge_ref: req.charge_ref,
    amount_cents: req.amount_cents ?? null,
    via_gateway: true,
    error: result.ok ? undefined : result.message,
  };
}
