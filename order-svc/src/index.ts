import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { connectMongo, createApp, listen, postJson } from "@aegis-demo/shared";
import { checkout } from "./checkout.js";
import { listOrders, recordOrder } from "./order_api.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
dotenv.config({ path: path.join(root, ".env") });

const PORT = Number(process.env.ORDER_PORT ?? 8102);
const MONGO_URI = process.env.MONGO_URI ?? "mongodb://127.0.0.1:27017/aegis_demo";
const PAYMENT_URL = process.env.PAYMENT_URL ?? "http://127.0.0.1:8101";
const INVENTORY_URL = process.env.INVENTORY_URL ?? "http://127.0.0.1:8103";
const NOTIFICATION_URL = process.env.NOTIFICATION_URL ?? "http://127.0.0.1:8105";

async function main() {
  await connectMongo(MONGO_URI);
  const app = createApp("order-svc");

  app.get("/orders", async (_req, res) => {
    res.json({ orders: await listOrders() });
  });

  app.post("/orders/checkout", async (req, res) => {
    const orderId = String(req.body.order_id ?? `ord-${Date.now()}`);
    const result = await checkout({
      order_id: orderId,
      amount_cents: Number(req.body.amount_cents ?? 0),
      sku: String(req.body.sku ?? "SKU-1"),
      qty: Number(req.body.qty ?? 1),
      paymentBase: PAYMENT_URL,
      inventoryBase: INVENTORY_URL,
    });

    if (result.ok) {
      await recordOrder({
        order_id: result.order_id,
        sku: String(req.body.sku ?? "SKU-1"),
        qty: Number(req.body.qty ?? 1),
        amount_cents: Number(req.body.amount_cents ?? 0),
        payment_ref: result.payment.provider_ref,
        status: "paid",
      });

      // Fire-and-forget notification (notification depends on order domain)
      void postJson(`${NOTIFICATION_URL}/notify`, {
        event: "order.paid",
        order_id: result.order_id,
        channel: "email",
      }).catch(() => undefined);
    }

    res.status(result.ok ? 200 : 502).json(result);
  });

  await listen(app, PORT, "order-svc");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
