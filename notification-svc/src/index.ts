import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { connectMongo, createApp, listen } from "@aegis-demo/shared";
import { notify } from "./notify.js";
import { Notification } from "./models.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
dotenv.config({ path: path.join(root, ".env") });

const PORT = Number(process.env.NOTIFICATION_PORT ?? 8105);
const MONGO_URI = process.env.MONGO_URI ?? "mongodb://127.0.0.1:27017/aegis_demo";

async function main() {
  await connectMongo(MONGO_URI);
  const app = createApp("notification-svc");

  app.post("/notify", async (req, res) => {
    const result = notify(
      String(req.body.event ?? "order.paid"),
      String(req.body.order_id ?? ""),
      String(req.body.channel ?? "email")
    );
    if (result.ok) {
      await Notification.create({
        event: result.event,
        order_id: result.order_id,
        channel: result.channel,
        status: result.status,
      });
    }
    res.status(result.ok ? 200 : 400).json(result);
  });

  app.get("/notifications", async (_req, res) => {
    const rows = await Notification.find().sort({ createdAt: -1 }).limit(50).lean();
    res.json({ notifications: rows });
  });

  await listen(app, PORT, "notification-svc");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
