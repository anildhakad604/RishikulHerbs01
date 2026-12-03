// Resolves an Indian PIN code to city/state using the public India Post API.
export async function GET(_request: Request, ctx: RouteContext<"/api/public/pincode-lookup/[pin]">) {
  const { pin } = await ctx.params;
  if (!/^\d{6}$/.test(pin)) return Response.json({ found: false }, { status: 400 });

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) return Response.json({ found: false });
    const data = await res.json();
    const office = data?.[0]?.Status === "Success" ? data[0].PostOffice?.[0] : null;
    if (!office) return Response.json({ found: false });
    return Response.json({ found: true, city: office.District ?? "", state: office.State ?? "" });
  } catch {
    return Response.json({ found: false });
  }
}
