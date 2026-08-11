/** Notification dispatch — consumer of order domain */

export function notify(event: string, orderId: string, channel = "email") {
  if (!orderId) {
    return { ok: false as const, error: "order_id required" };
  }
  return {
    ok: true as const,
    event,
    order_id: orderId,
    channel,
    status: "queued" as const,
  };
}
