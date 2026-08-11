import { Schema, model, type InferSchemaType } from "mongoose";

const paymentSchema = new Schema(
  {
    kind: { type: String, enum: ["charge", "refund"], required: true },
    order_id: { type: String },
    amount_cents: { type: Number },
    currency: { type: String, default: "USD" },
    provider_ref: { type: String, required: true },
    charge_ref: { type: String },
    via_gateway: { type: Boolean, default: false },
    status: { type: String, default: "ok" },
  },
  { timestamps: true }
);

export type PaymentDoc = InferSchemaType<typeof paymentSchema>;
export const Payment = model("Payment", paymentSchema);
