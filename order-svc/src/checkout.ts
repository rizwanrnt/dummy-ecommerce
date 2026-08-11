/** Checkout orchestration — depends on payment-svc + inventory-svc */

import { postJson, type ChargeResult, type ReserveResult } from "@aegis-demo/shared";

export type CheckoutInput = {
  order_id: string;
  amount_cents: number;
  sku: string;
  qty: number;
  paymentBase: string;
  inventoryBase: string;
};

export async function checkout(input: CheckoutInput) {
  const reserved = await postJson<ReserveResult>(`${input.inventoryBase}/inventory/reserve`, {
    sku: input.sku,
    qty: input.qty,
    order_id: input.order_id,
  });

  if (!reserved.ok) {
    return { ok: false as const, stage: "inventory" as const, detail: reserved };
  }

  const charged = await postJson<ChargeResult>(`${input.paymentBase}/payments/charge`, {
    amount_cents: input.amount_cents,
    order_id: input.order_id,
  });

  if (!charged.ok) {
    return { ok: false as const, stage: "payment" as const, detail: charged };
  }

  return {
    ok: true as const,
    order_id: input.order_id,
    reservation: reserved,
    payment: charged,
  };
}
