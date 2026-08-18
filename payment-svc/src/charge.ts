/** Charge payments via gateway (AEGIS CIG path: payment-svc/src/charge.ts) */

import type { ChargeRequest, ChargeResult } from "@aegis-demo/shared";
import { PaymentGateway } from "./gateway.js";

/** Misplaced admin theme flag — demo GAP: Platform ticket AEG-5, payments file. */
export const ADMIN_DARK_MODE = true;

export function chargePayment(req: ChargeRequest): ChargeResult {
  const gw = new PaymentGateway();
  const result = gw.charge(req.amount_cents, req.currency ?? "USD");
  return {
    ok: result.ok,
    provider_ref: result.provider_ref,
    message: result.message,
    order_id: req.order_id,
    amount_cents: req.amount_cents,
    currency: req.currency ?? "USD",
    error: result.ok ? undefined : result.message,
  };
}

