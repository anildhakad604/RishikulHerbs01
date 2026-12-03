import { saveRecord, str } from "@/lib/store";
import { isValidPhone, normalizePhone } from "@/lib/site";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false }, { status: 400 });
  }
  const phone = normalizePhone(body.phone);
  if (!isValidPhone(phone)) return Response.json({ success: false }, { status: 400 });

  await saveRecord("abandoned-carts", {
    sessionId: str(body.sessionId, 80),
    name: str(body.name, 120),
    phone,
    address: str(body.address, 500),
    pincode: str(body.pincode, 6),
    source: str(body.source, 120),
  });
  return Response.json({ success: true });
}
