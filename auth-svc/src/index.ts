import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { connectMongo, createApp, listen } from "@aegis-demo/shared";
import { issueToken, validateToken } from "./token.js";
import { Session } from "./models.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
dotenv.config({ path: path.join(root, ".env") });

const PORT = Number(process.env.AUTH_PORT ?? 8104);
const MONGO_URI = process.env.MONGO_URI ?? "mongodb://127.0.0.1:27017/aegis_demo";

async function main() {
  await connectMongo(MONGO_URI);
  const app = createApp("auth-svc");

  app.post("/auth/token", async (req, res) => {
    if (req.body?.action === "validate") {
      const result = validateToken(String(req.body.token ?? ""));
      return res.status(result.ok ? 200 : 401).json(result);
    }
    const subject = String(req.body?.subject ?? "demo-user");
    const issued = issueToken(subject);
    await Session.create({
      subject: issued.subject,
      token: issued.token,
      expires_at: issued.expires_at,
    });
    return res.json(issued);
  });

  await listen(app, PORT, "auth-svc");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
