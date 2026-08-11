export type Product = {
  sku: string;
  name: string;
  price_cents: number;
  stock: number;
};

export type Order = {
  order_id: string;
  sku: string;
  qty: number;
  amount_cents: number;
  payment_ref?: string;
  status: string;
  createdAt?: string;
};

const ORDER = import.meta.env.VITE_ORDER_URL ?? "http://127.0.0.1:8102";
const INVENTORY = import.meta.env.VITE_INVENTORY_URL ?? "http://127.0.0.1:8103";
const PAYMENT = import.meta.env.VITE_PAYMENT_URL ?? "http://127.0.0.1:8101";
const AUTH = import.meta.env.VITE_AUTH_URL ?? "http://127.0.0.1:8104";

async function json<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json();
  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? res.statusText);
  }
  return data as T;
}

export function listProducts() {
  return json<{ products: Product[] }>(`${INVENTORY}/products`);
}

export function listOrders() {
  return json<{ orders: Order[] }>(`${ORDER}/orders`);
}

export function checkout(body: {
  order_id?: string;
  amount_cents: number;
  sku: string;
  qty: number;
}) {
  return json(`${ORDER}/orders/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function refund(charge_ref: string) {
  return json(`${PAYMENT}/payments/refund`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ charge_ref }),
  });
}

export function issueToken(subject: string) {
  return json<{ token: string; subject: string; expires_at: number }>(`${AUTH}/auth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subject }),
  });
}

export async function health() {
  const ports = [
    ["payment", PAYMENT],
    ["order", ORDER],
    ["inventory", INVENTORY],
    ["auth", AUTH],
  ] as const;
  const results: Record<string, boolean> = {};
  await Promise.all(
    ports.map(async ([name, base]) => {
      try {
        const res = await fetch(`${base}/health`);
        results[name] = res.ok;
      } catch {
        results[name] = false;
      }
    })
  );
  return results;
}
