/** Order list / persistence API */

import { Order } from "./models.js";

export async function listOrders() {
  return Order.find().sort({ createdAt: -1 }).limit(100).lean();
}

export async function recordOrder(data: {
  order_id: string;
  sku: string;
  qty: number;
  amount_cents: number;
  payment_ref?: string;
  status: string;
}) {
  return Order.create(data);
}
