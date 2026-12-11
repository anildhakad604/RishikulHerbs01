import { after } from "next/server";
import type { CrmOrder } from "@/lib/db";
import { CUSTOMER_WAIT_MS, saveOrderWithRetry, waitAtMost } from "@/lib/orders";
import { saveRecord, str } from "@/lib/store";
import { CRM_ORDER, PACKS, isValidPhone, normalizePhone } from "@/lib/site";

/**
 * Orders go to dbo.TblOrders in the shared CRM database. Logins to that server take 5 s to
 * over 45 s: the customer waits up to CUSTOMER_WAIT_MS for their RKCRM##### order ID, then the
 * save continues in after(). 3 attempts of up to ~75 s each fit in 300 s.
 */
export const maxDuration = 300;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  // Honeypot field filled → silently accept without saving (bot)
  if (str(body._wurl)) return Response.json({ success: true, orderId: null });

  const name = str(body.name, 120);
  const phone = normalizePhone(body.phone);
  const address = str(body.address, 500);
  const pincode = str(body.pincode, 20).replace(/\D/g, "");

  if (name.length < 2 || !isValidPhone(phone) || !address || pincode.length !== 6) {
    return Response.json({ success: false, error: "Invalid order details" }, { status: 400 });
  }

  // Price always comes from our own pack list, never from the browser.
  const pack = PACKS.find((p) => p.qty === Number(body.quantity)) ?? PACKS[0];
  const city = str(body.city, 80) || null;
  const state = str(body.state, 80) || null;
  const source = str(body.source, 120) || "direct";

  const order: CrmOrder = {
    orderIdPrefix: CRM_ORDER.ORDER_ID_PREFIX,
    name,
    phone,
    address,
    city,
    pincode,
    state: state?.toUpperCase() ?? null,
    district: city?.toUpperCase() ?? null,
    status: CRM_ORDER.STATUS,
    websiteSource: CRM_ORDER.WEBSITE_SOURCE,
    channelName: CRM_ORDER.CHANNEL_NAME,
    paymentStatus: CRM_ORDER.PAYMENT_STATUS,
    productName: CRM_ORDER.PRODUCT_NAME,
    quantity: pack.qty,
    price: pack.price,
    remark: source === "direct" ? "Website order" : `Website order · src=${source}`,
  };

  // Every attempt failed: keep the full order in data/orders-unsaved.jsonl / the logs / ORDER_WEBHOOK_URL.
  const saving = saveOrderWithRetry(order, (o) =>
    saveRecord("orders-unsaved", {
      ...o,
      landingPageUrl: str(body.landingPageUrl, 1000),
      userAgent: str(body.userAgent, 500),
      cartSessionId: str(body.cartSessionId, 80),
    }),
  );
  after(() => saving); // keep the function alive until the save has finished
  const outcome = await waitAtMost(saving, CUSTOMER_WAIT_MS);

  if (outcome === "pending") {
    // Still connecting: confirm now, the order ID is assigned when the insert lands.
    return Response.json({ success: true, orderId: null, pending: true });
  }
  if (outcome === null) {
    return Response.json({ success: false, error: "Order could not be saved" }, { status: 503 });
  }
  return Response.json({ success: true, orderId: outcome.orderId });
}
