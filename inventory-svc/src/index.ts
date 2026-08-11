import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { connectMongo, createApp, listen } from "@aegis-demo/shared";
import { listProducts, reserve, seedProducts } from "./stock.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
dotenv.config({ path: path.join(root, ".env") });

const PORT = Number(process.env.INVENTORY_PORT ?? 8103);
const MONGO_URI = process.env.MONGO_URI ?? "mongodb://127.0.0.1:27017/aegis_demo";

async function main() {
  await connectMongo(MONGO_URI);
  await seedProducts();

  const app = createApp("inventory-svc");

  app.get("/products", async (_req, res) => {
    res.json({ products: await listProducts() });
  });

  app.post("/inventory/reserve", async (req, res) => {
    const result = await reserve({
      sku: String(req.body.sku ?? ""),
      qty: Number(req.body.qty ?? 0),
      order_id: req.body.order_id,
    });
    res.status(result.ok ? 200 : 400).json(result);
  });

  await listen(app, PORT, "inventory-svc");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
