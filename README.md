# Dummy E-commerce (Phase 1) — Node.js + React + TypeScript + MongoDB

Microservices shop used by Project AEGIS as a realistic dependency topology.

## Stack

| Layer | Tech |
|-------|------|
| Services | Node.js, Express, TypeScript, Mongoose |
| Frontend | React 19 + Vite + TypeScript |
| Database | MongoDB 7 (`aegis_demo`) |

## Topology (AEGIS-aligned)

```
order-svc ──► payment-svc
order-svc ──► inventory-svc
notification-svc ──► order-svc (notified on checkout)
auth-svc (isolated)
```

| Service | Port | CIG-relevant paths |
|---------|------|--------------------|
| payment-svc | 8101 | `src/charge.ts`, `refund.ts`, `gateway.ts` |
| order-svc | 8102 | `src/checkout.ts`, `order_api.ts` |
| inventory-svc | 8103 | `src/stock.ts` |
| auth-svc | 8104 | `src/token.ts` |
| notification-svc | 8105 | `src/notify.ts` |
| web | 5173 | React storefront |

## Prerequisites

- Node 18+
- Docker (for MongoDB)

## Run

```bash
cd /Applications/AMPPS/www/Project-AEGIS-work/dummy-ecommerce
npm install
npm run dev
```

This starts:

1. Mongo on `localhost:27017`
2. All five APIs
3. Web UI at **http://localhost:5173**

### Individual commands

```bash
npm run mongo:up
npm run dev:services   # APIs only
npm run dev:web        # UI only
```

## API smoke

```bash
curl -s http://127.0.0.1:8103/products | jq
curl -s -X POST http://127.0.0.1:8102/orders/checkout \
  -H 'Content-Type: application/json' \
  -d '{"sku":"SKU-1","qty":1,"amount_cents":4999}'
curl -s -X POST http://127.0.0.1:8101/payments/refund \
  -H 'Content-Type: application/json' \
  -d '{"charge_ref":"<provider_ref>"}'
```

## Demo PRs (for AEGIS)

- **High blast:** change `payment-svc/src/refund.ts` + `gateway.ts` (gateway refund path)
- **Low blast:** change `auth-svc/src/token.ts` (signing key only)

## Mongo collections

- `products`, `orders`, `payments`, `sessions`, `notifications`
