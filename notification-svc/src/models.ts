import { Schema, model } from "mongoose";

const notificationSchema = new Schema(
  {
    event: { type: String, required: true },
    order_id: { type: String, required: true },
    channel: { type: String, default: "email" },
    status: { type: String, default: "queued" },
  },
  { timestamps: true }
);

export const Notification = model("Notification", notificationSchema);
