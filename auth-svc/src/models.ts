import { Schema, model } from "mongoose";

const sessionSchema = new Schema(
  {
    subject: { type: String, required: true },
    token: { type: String, required: true },
    expires_at: { type: Number, required: true },
  },
  { timestamps: true }
);

export const Session = model("Session", sessionSchema);
