import { useCallback, useEffect, useState } from "react";
import {
  checkout,
  health,
  issueToken,
  listOrders,
  listProducts,
  refund,
  type Order,
  type Product,
} from "./api";

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [p, o, h] = await Promise.all([listProducts(), listOrders(), health()]);
      setProducts(p.products);
      setOrders(o.orders);
      setStatus(h);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    void refresh();
    const id = window.setInterval(() => void refresh(), 8000);
    return () => window.clearInterval(id);
  }, [refresh]);

  async function onBuy(product: Product) {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const result = (await checkout({
        amount_cents: product.price_cents,
        sku: product.sku,
        qty: 1,
      })) as { ok: boolean; order_id?: string; payment?: { provider_ref?: string } };
      setMessage(
        result.ok
          ? `Order ${result.order_id} paid (ref ${result.payment?.provider_ref ?? "—"})`
          : "Checkout failed"
      );
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onRefund(paymentRef?: string) {
    if (!paymentRef) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const result = (await refund(paymentRef)) as { ok: boolean; via_gateway?: boolean; provider_ref?: string };
      setMessage(
        result.ok
          ? `Refund via gateway: ${result.provider_ref} (via_gateway=${String(result.via_gateway)})`
          : "Refund failed"
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onLogin() {
    setBusy(true);
    setError(null);
    try {
      const issued = await issueToken("demo-shopper");
      setToken(issued.token);
      setMessage(`Signed in as ${issued.subject}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <header className="hero">
        <div className="brand">AEGIS Demo Shop</div>
        <p className="lede">
          Microservices storefront for Project AEGIS — checkout, payments, inventory, and gateway refunds over
          MongoDB.
        </p>
        <div className="hero-actions">
          <button type="button" className="btn primary" onClick={() => void onLogin()} disabled={busy}>
            Get demo token
          </button>
          <button type="button" className="btn ghost" onClick={() => void refresh()} disabled={busy}>
            Refresh
          </button>
        </div>
        {token && <p className="token">Token: {token.slice(0, 28)}…</p>}
      </header>

      <section className="status-row" aria-label="Service health">
        {Object.entries(status).map(([name, ok]) => (
          <span key={name} className={ok ? "pill ok" : "pill bad"}>
            {name} {ok ? "up" : "down"}
          </span>
        ))}
      </section>

      {(message || error) && (
        <div className={`banner ${error ? "err" : "ok"}`} role="status">
          {error ?? message}
        </div>
      )}

      <section className="panel">
        <h2>Catalog</h2>
        <div className="grid">
          {products.map((p) => (
            <article key={p.sku} className="product">
              <h3>{p.name}</h3>
              <p className="meta">
                {p.sku} · stock {p.stock}
              </p>
              <p className="price">${(p.price_cents / 100).toFixed(2)}</p>
              <button type="button" className="btn primary" disabled={busy || p.stock < 1} onClick={() => void onBuy(p)}>
                Checkout
              </button>
            </article>
          ))}
          {products.length === 0 && <p className="empty">No products — start inventory-svc + MongoDB.</p>}
        </div>
      </section>

      <section className="panel">
        <h2>Orders</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>SKU</th>
                <th>Amount</th>
                <th>Payment</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.order_id}>
                  <td>{o.order_id}</td>
                  <td>
                    {o.sku} × {o.qty}
                  </td>
                  <td>${(o.amount_cents / 100).toFixed(2)}</td>
                  <td className="mono">{o.payment_ref ?? "—"}</td>
                  <td>
                    <button
                      type="button"
                      className="btn ghost sm"
                      disabled={busy || !o.payment_ref}
                      onClick={() => void onRefund(o.payment_ref)}
                    >
                      Refund
                    </button>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty">
                    No orders yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="foot">
        Topology: order → payment + inventory · notification → order · auth isolated · Mongo{" "}
        <code>aegis_demo</code>
      </footer>
    </div>
  );
}
