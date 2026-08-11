/** Refund via gateway — high blast-radius target for demo PR #482 / AEG-4 */

import type { RefundRequest, RefundResult } from "@aegis-demo/shared";
import { PaymentGateway } from "./gateway.js";

export type RefundAuditEntry = {
  at: string;
  charge_ref: string;
  amount_cents: number | null;
  provider_ref: string;
  ok: boolean;
  message: string;
};

/** In-memory audit trail order-svc / support can retrace (demo only). */
const refundAudit: RefundAuditEntry[] = [];

export function listRefundAudit(): readonly RefundAuditEntry[] {
  return refundAudit;
}

export function refundPayment(req: RefundRequest): RefundResult {
  const gw = new PaymentGateway();
  const amount = req.amount_cents ?? null;
  const result = gw.refund(req.charge_ref, amount);

  refundAudit.push({
    at: new Date().toISOString(),
    charge_ref: req.charge_ref,
    amount_cents: amount,
    provider_ref: result.provider_ref,
    ok: result.ok,
    message: result.message,
  });

  if (!result.ok) {
    return {
      ok: false,
      provider_ref: result.provider_ref || undefined,
      message: result.message,
      charge_ref: req.charge_ref,
      amount_cents: amount,
      via_gateway: true,
      error: result.message,
    };
  }

  return {
    ok: true,
    provider_ref: result.provider_ref,
    message: result.message,
    charge_ref: req.charge_ref,
    amount_cents: amount,
    via_gateway: true,
  };
}
