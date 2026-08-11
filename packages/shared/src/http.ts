import cors from "cors";
import express, { type Express, type Request, type Response, type NextFunction } from "express";

export function createApp(serviceName: string): Express {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ service: serviceName, status: "ok" });
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(`[${serviceName}]`, err);
    res.status(500).json({ ok: false, error: err.message });
  });

  return app;
}

export async function listen(app: Express, port: number, serviceName: string): Promise<void> {
  await new Promise<void>((resolve) => {
    app.listen(port, () => {
      console.log(`${serviceName} listening on :${port}`);
      resolve();
    });
  });
}
