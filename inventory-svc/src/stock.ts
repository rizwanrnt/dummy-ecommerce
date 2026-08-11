/** Stock reservation (AEGIS CIG path: inventory-svc/src/stock.ts) */

import type { ReserveRequest, ReserveResult } from "@aegis-demo/shared";
import { Product } from "./models.js";

export async function reserve(req: ReserveRequest): Promise<ReserveResult> {
  if (req.qty <= 0) {
    return { ok: false, error: "invalid qty" };
  }

  const updated = await Product.findOneAndUpdate(
    { sku: req.sku, stock: { $gte: req.qty } },
    { $inc: { stock: -req.qty } },
    { new: true }
  ).lean();

  if (!updated) {
    const current = await Product.findOne({ sku: req.sku }).lean();
    return {
      ok: false,
      error: current ? "insufficient_stock" : "unknown_sku",
      available: current?.stock ?? 0,
      sku: req.sku,
    };
  }

  return {
    ok: true,
    sku: req.sku,
    qty: req.qty,
    remaining: updated.stock,
    order_id: req.order_id,
  };
}

export async function listProducts() {
  return Product.find().sort({ sku: 1 }).lean();
}

export async function seedProducts() {
  const defaults = [
    { sku: "SKU-1", name: "AEGIS Demo Headphones", price_cents: 4999, stock: 100 },
    { sku: "SKU-2", name: "AEGIS Demo Keyboard", price_cents: 8999, stock: 25 },
    { sku: "SKU-3", name: "AEGIS Demo Mug", price_cents: 1500, stock: 50 },
  ];
  for (const p of defaults) {
    await Product.updateOne({ sku: p.sku }, { $setOnInsert: p }, { upsert: true });
  }
}
