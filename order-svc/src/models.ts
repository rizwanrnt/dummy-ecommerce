import { Schema, model } from "mongoose";

const orderSchema = new Schema(
  {
    order_id: { type: String, required: true, unique: true },
    sku: { type: String, required: true },
    qty: { type: Number, required: true },
    amount_cents: { type: Number, required: true },
    payment_ref: { type: String },
    status: { type: String, default: "paid" },
  },
  { timestamps: true }
);

export const Order = model("Order", orderSchema);
