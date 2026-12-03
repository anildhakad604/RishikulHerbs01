import { saveRecord, str } from "@/lib/store";
import { LP, PACKS, isValidPhone, normalizePhone } from "@/lib/site";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  // Honeypot field filled → silently accept without saving (bot)
  if (str(body._wurl)) return Response.json({ success: true, orderId: undefined });

  const name = str(body.name, 120);
  const phone = normalizePhone(body.phone);
  const address = str(body.address, 500);
  const pincode = str(body.pincode, 6).replace(/\D/g, "");

  if (name.length < 2 || !isValidPhone(phone) || !address || pincode.length !== 6) {
    return Response.json({ success: false, error: "Invalid order details" }, { status: 400 });
  }

  const pack = PACKS.find((p) => p.qty === Number(body.quantity)) ?? PACKS[0];
  const orderId = `RV${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1296)
    .toString(36)
    .toUpperCase()
    .padStart(2, "0")}`;

  await saveRecord("orders", {
    orderId,
    name,
    phone,
    address,
    pincode,
    city: str(body.city, 80),
    state: str(body.state, 80),
    quantity: pack.qty,
    amount: pack.price,
    product: LP.LP_PRODUCT_NAME,
    payment: "COD",
    source: str(body.source, 120) || "direct",
    landingPageUrl: str(body.landingPageUrl, 1000),
    userAgent: str(body.userAgent, 500),
    cartSessionId: str(body.cartSessionId, 80),
  });

  return Response.json({ success: true, orderId });
}
