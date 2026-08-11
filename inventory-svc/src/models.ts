import { Schema, model } from "mongoose";

const productSchema = new Schema(
  {
    sku: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    price_cents: { type: Number, required: true },
    stock: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

export const Product = model("Product", productSchema);
