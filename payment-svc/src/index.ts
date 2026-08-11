import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { connectMongo, createApp, listen } from "@aegis-demo/shared";
import { chargePayment } from "./charge.js";
import { refundPayment } from "./refund.js";
import { Payment } from "./models.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
dotenv.config({ path: path.join(root, ".env") });

const PORT = Number(process.env.PAYMENT_PORT ?? 8101);
const MONGO_URI = process.env.MONGO_URI ?? "mongodb://127.0.0.1:27017/aegis_demo";

async function main() {
  await connectMongo(MONGO_URI);
  const app = createApp("payment-svc");

  app.post("/payments/charge", async (req, res) => {
    const result = chargePayment({
      amount_cents: Number(req.body.amount_cents ?? 0),
      currency: req.body.currency,
      order_id: req.body.order_id,
    });
    if (result.ok && result.provider_ref) {
      await Payment.create({
        kind: "charge",
        order_id: result.order_id,
        amount_cents: result.amount_cents,
        currency: result.currency,
        provider_ref: result.provider_ref,
        status: "ok",
      });
    }
    res.status(result.ok ? 200 : 400).json(result);
  });

  app.post("/payments/refund", async (req, res) => {
    const result = refundPayment({
      charge_ref: String(req.body.charge_ref ?? ""),
      amount_cents: req.body.amount_cents ?? null,
    });
    if (result.ok && result.provider_ref) {
      await Payment.create({
        kind: "refund",
        amount_cents: result.amount_cents ?? undefined,
        provider_ref: result.provider_ref,
        charge_ref: result.charge_ref,
        via_gateway: true,
        status: "ok",
      });
    }
    res.status(result.ok ? 200 : 400).json(result);
  });

  app.get("/payments", async (_req, res) => {
    const rows = await Payment.find().sort({ createdAt: -1 }).limit(50).lean();
    res.json({ payments: rows });
  });

  await listen(app, PORT, "payment-svc");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
