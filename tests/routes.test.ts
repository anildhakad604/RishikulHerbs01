import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  saveRecord: vi.fn(),
  insertOrder: vi.fn(),
  getPool: vi.fn(),
  background: [] as Promise<unknown>[],
}));
vi.mock("@/lib/store", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/store")>();
  return { ...actual, saveRecord: h.saveRecord };
});
vi.mock("@/lib/db", () => ({ insertOrder: h.insertOrder, getPool: h.getPool }));
vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  // Run after() callbacks immediately and keep their promise so tests can await them.
  return { ...actual, after: (fn: () => unknown) => void h.background.push(Promise.resolve().then(fn)) };
});

import { POST as abandonedCart } from "@/app/api/abandoned-cart/route";
import { POST as discountSpin } from "@/app/api/discount-spin/route";
import { POST as orders, maxDuration } from "@/app/api/orders/route";
import { POST as warmup } from "@/app/api/orders/warmup/route";
import { GET as pincodeLookup } from "@/app/api/public/pincode-lookup/[pin]/route";
import type { CrmOrder } from "@/lib/db";
import { CUSTOMER_WAIT_MS, RETRY_DELAYS_MS } from "@/lib/orders";
import { CRM_ORDER } from "@/lib/site";

const saved = { orderId: "RKCRM00002", id: 1451, duplicate: false };

const post = (body: unknown) =>
  new Request("http://localhost/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const validOrder = {
  name: " Ramesh Kumar ",
  phone: "+91 98765 43210",
  address: "12, MG Road",
  pincode: "452001",
  city: "Indore",
  state: "Madhya Pradesh",
  quantity: 2,
  amount: 1, // tampered price: must be ignored
  source: "meta",
  landingPageUrl: "https://www.rishikulherbs.in/s/meta",
  userAgent: "test",
  cartSessionId: "abc",
  _wurl: "",
};

async function settle() {
  await Promise.all(h.background.splice(0));
}

beforeEach(() => {
  h.saveRecord.mockReset().mockResolvedValue(undefined);
  h.insertOrder.mockReset().mockResolvedValue(saved);
  h.getPool.mockReset().mockResolvedValue({});
  h.background.length = 0;
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.useRealTimers());

describe("POST /api/orders: saving to the shared CRM table", () => {
  it("inserts the mapped row and returns the RKCRM id from the database", async () => {
    const res = await orders(post(validOrder));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true, orderId: "RKCRM00002" });
    const row: CrmOrder = h.insertOrder.mock.calls[0][0];
    expect(row).toEqual({
      orderIdPrefix: "RKCRM",
      name: "Ramesh Kumar",
      phone: "9876543210",
      address: "12, MG Road",
      city: "Indore",
      pincode: "452001",
      state: "MADHYA PRADESH",
      district: "INDORE",
      status: "Confirm Order",
      websiteSource: "rishikulherbs.in",
      channelName: "rishikulherbs.in",
      paymentStatus: "Pending",
      productName: "VigorKing Power Combo",
      quantity: 2,
      price: 1999,
      remark: "Website order · src=meta",
    });
    await settle();
    expect(h.saveRecord).not.toHaveBeenCalled(); // no local file once the DB has it
  });

  it("uses the same RKCRM prefix as the other website", () => {
    expect(CRM_ORDER.ORDER_ID_PREFIX).toBe("RKCRM");
  });

  it.each([
    [1, 1499],
    [2, 1999],
    [3, 2399],
  ])("prices %i pack(s) at ₹%i", async (quantity, price) => {
    await orders(post({ ...validOrder, quantity }));
    expect(h.insertOrder.mock.calls[0][0]).toMatchObject({ quantity, price });
  });

  it("falls back to 1 pack (₹1499) for an unknown quantity", async () => {
    await orders(post({ ...validOrder, quantity: 9 }));
    expect(h.insertOrder.mock.calls[0][0]).toMatchObject({ quantity: 1, price: 1499 });
  });

  it("writes a plain remark for direct traffic and NULLs for missing city/state", async () => {
    await orders(post({ ...validOrder, source: undefined, city: undefined, state: "" }));
    expect(h.insertOrder.mock.calls[0][0]).toMatchObject({ remark: "Website order", city: null, district: null, state: null });
  });

  it("accepts a pincode typed with a space", async () => {
    const res = await orders(post({ ...validOrder, pincode: "452 001" }));
    expect(res.status).toBe(200);
    expect(h.insertOrder.mock.calls[0][0].pincode).toBe("452001");
  });

  it("caps very long fields", async () => {
    await orders(post({ ...validOrder, name: "N".repeat(500), address: "A".repeat(2000) }));
    const row = h.insertOrder.mock.calls[0][0];
    expect(row.name).toHaveLength(120);
    expect(row.address).toHaveLength(500);
  });
});

describe("POST /api/orders: validation", () => {
  it("rejects invalid JSON", async () => {
    expect((await orders(post("{bad"))).status).toBe(400);
  });

  it.each(["null", "[]", "123", '"text"'])("rejects a JSON body of %s with 400 (not a 500)", async (raw) => {
    expect((await orders(post(raw))).status).toBe(400);
    expect(h.insertOrder).not.toHaveBeenCalled();
  });

  it.each([
    ["name too short", { name: "A" }],
    ["phone invalid", { phone: "12345" }],
    ["phone not Indian mobile", { phone: "1234567890" }],
    ["address blank", { address: " " }],
    ["pincode 5 digits", { pincode: "45200" }],
    ["pincode 7 digits", { pincode: "4520011" }],
  ])("rejects %s with 400 and saves nothing", async (_label, patch) => {
    const res = await orders(post({ ...validOrder, ...patch }));
    expect(res.status).toBe(400);
    expect(h.insertOrder).not.toHaveBeenCalled();
  });

  it("treats a filled honeypot as a bot: success, nothing saved", async () => {
    const res = await orders(post({ ...validOrder, _wurl: "spam" }));
    expect(await res.json()).toEqual({ success: true, orderId: null });
    expect(h.insertOrder).not.toHaveBeenCalled();
  });
});

describe("POST /api/orders: slow or failing database", () => {
  it("retries and returns the id when a later attempt succeeds", async () => {
    vi.useFakeTimers();
    h.insertOrder.mockRejectedValueOnce(new Error("timeout")).mockResolvedValue(saved);
    const pending = orders(post(validOrder));
    await vi.advanceTimersByTimeAsync(RETRY_DELAYS_MS[1]);
    expect(await (await pending).json()).toEqual({ success: true, orderId: "RKCRM00002" });
    expect(h.insertOrder).toHaveBeenCalledTimes(2);
  });

  it("confirms without an id after the wait, and keeps saving in the background", async () => {
    vi.useFakeTimers();
    let finish!: (v: typeof saved) => void;
    h.insertOrder.mockReturnValue(new Promise((r) => (finish = r)));
    const pending = orders(post(validOrder));
    await vi.advanceTimersByTimeAsync(CUSTOMER_WAIT_MS);
    expect(await (await pending).json()).toEqual({ success: true, orderId: null, pending: true });
    finish(saved);
    await settle();
    expect(h.saveRecord).not.toHaveBeenCalled();
  });

  it("returns 503 and keeps the full order in 'orders-unsaved' when every attempt fails", async () => {
    vi.useFakeTimers();
    h.insertOrder.mockRejectedValue(new Error("Failed to connect"));
    const pending = orders(post(validOrder));
    await vi.advanceTimersByTimeAsync(RETRY_DELAYS_MS.reduce((a, b) => a + b, 0));
    const res = await pending;
    expect(res.status).toBe(503);
    expect(h.insertOrder).toHaveBeenCalledTimes(3);
    expect(h.saveRecord).toHaveBeenCalledWith(
      "orders-unsaved",
      expect.objectContaining({ phone: "9876543210", price: 1999, landingPageUrl: "https://www.rishikulherbs.in/s/meta", cartSessionId: "abc" }),
    );
    // The whole order is in the log line, so it can be recovered from Vercel → Logs (no writable disk there).
    const logged = (console.error as unknown as { mock: { calls: unknown[][] } }).mock.calls.map((c) => String(c[0])).find((m) => m.includes("ORDER NOT SAVED TO DB"));
    expect(logged).toContain("Failed to connect");
    expect(logged).toContain('"phone":"9876543210"');
    expect(logged).toContain('"address":"12, MG Road"');
    expect(logged).toContain('"price":1999');
  });

  it("allows enough function time for 3 slow login attempts", () => {
    expect(maxDuration).toBeGreaterThanOrEqual(3 * 75 + 15);
  });
});

describe("POST /api/orders/warmup", () => {
  it("opens the DB connection", async () => {
    const res = await warmup();
    expect(await res.json()).toEqual({ ready: true });
    expect(h.getPool).toHaveBeenCalledTimes(1);
  });
  it("returns 503 without throwing when the DB is unreachable", async () => {
    h.getPool.mockRejectedValue(new Error("down"));
    expect((await warmup()).status).toBe(503);
  });
});

describe("POST /api/abandoned-cart", () => {
  it("saves a cart with a valid phone", async () => {
    const res = await abandonedCart(post({ sessionId: "s1", phone: "9876543210", name: "Ravi" }));
    expect(res.status).toBe(200);
    expect(h.saveRecord).toHaveBeenCalledWith("abandoned-carts", expect.objectContaining({ sessionId: "s1", phone: "9876543210", name: "Ravi" }));
  });
  it("rejects an invalid phone or bad JSON", async () => {
    expect((await abandonedCart(post({ phone: "123" }))).status).toBe(400);
    expect((await abandonedCart(post("nope"))).status).toBe(400);
    expect(h.saveRecord).not.toHaveBeenCalled();
  });
});

describe("POST /api/discount-spin", () => {
  it("saves a lead", async () => {
    const res = await discountSpin(post({ name: "Ravi", phone: "+91 98765 43210" }));
    expect(res.status).toBe(200);
    expect(h.saveRecord).toHaveBeenCalledWith("discount-leads", { name: "Ravi", phone: "9876543210", discount: "10%" });
  });
  it("requires a name", async () => {
    const res = await discountSpin(post({ name: "", phone: "9876543210" }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "नाम डालें" });
  });
  it.each([["12345"], ["1234567890"]])("rejects phone %j", async (phone) => {
    const res = await discountSpin(post({ name: "Ravi", phone }));
    expect(res.status).toBe(400);
    expect(h.saveRecord).not.toHaveBeenCalled();
  });
});

describe("GET /api/public/pincode-lookup/[pin]", () => {
  const call = (pin: string) => pincodeLookup(new Request("http://localhost"), { params: Promise.resolve({ pin }) });

  it("returns city and state for a known pincode", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json([{ Status: "Success", PostOffice: [{ District: "Indore", State: "Madhya Pradesh" }] }]),
    );
    expect(await (await call("452001")).json()).toEqual({ found: true, city: "Indore", state: "Madhya Pradesh" });
  });
  it("returns found:false for unknown pincode, HTTP error or network error", async () => {
    const f = vi.spyOn(globalThis, "fetch");
    f.mockResolvedValueOnce(Response.json([{ Status: "Error" }]));
    expect(await (await call("999999")).json()).toEqual({ found: false });
    f.mockResolvedValueOnce(new Response("", { status: 500 }));
    expect(await (await call("452001")).json()).toEqual({ found: false });
    f.mockRejectedValueOnce(new Error("down"));
    expect(await (await call("452001")).json()).toEqual({ found: false });
  });
  it("returns 400 without calling India Post for a malformed pincode", async () => {
    const f = vi.spyOn(globalThis, "fetch");
    const res = await call("12ab");
    expect(res.status).toBe(400);
    expect(f).not.toHaveBeenCalled();
  });
});
