/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PAYMENT_URL?: string;
  readonly VITE_ORDER_URL?: string;
  readonly VITE_INVENTORY_URL?: string;
  readonly VITE_AUTH_URL?: string;
  readonly VITE_NOTIFICATION_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
