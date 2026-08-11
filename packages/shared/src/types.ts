export type ChargeRequest = {
  amount_cents: number;
  currency?: string;
  order_id?: string;
};

export type ChargeResult = {
  ok: boolean;
  provider_ref?: string;
  message?: string;
  order_id?: string;
  amount_cents?: number;
  currency?: string;
  error?: string;
};

export type RefundRequest = {
  charge_ref: string;
  amount_cents?: number | null;
};

export type RefundResult = {
  ok: boolean;
  provider_ref?: string;
  message?: string;
  charge_ref?: string;
  amount_cents?: number | null;
  via_gateway?: boolean;
  error?: string;
};

export type ReserveRequest = {
  sku: string;
  qty: number;
  order_id?: string;
};

export type ReserveResult = {
  ok: boolean;
  sku?: string;
  qty?: number;
  remaining?: number;
  order_id?: string;
  error?: string;
  available?: number;
};

export type CheckoutRequest = {
  order_id?: string;
  amount_cents: number;
  sku: string;
  qty?: number;
  subject?: string;
};

export type Product = {
  sku: string;
  name: string;
  price_cents: number;
  stock: number;
};
