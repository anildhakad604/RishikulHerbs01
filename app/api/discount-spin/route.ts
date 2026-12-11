import { saveRecord, str } from "@/lib/store";
import { isValidPhone, normalizePhone } from "@/lib/site";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "कुछ गलत हुआ, फिर कोशिश करें" }, { status: 400 });
  }
  const name = str(body.name, 120);
  const phone = normalizePhone(body.phone);
  if (!name) return Response.json({ error: "नाम डालें" }, { status: 400 });
  if (!isValidPhone(phone)) return Response.json({ error: "10 अंकों का मोबाइल नंबर डालें" }, { status: 400 });

  await saveRecord("discount-leads", { name, phone, discount: "10%" });
  return Response.json({ success: true });
}
