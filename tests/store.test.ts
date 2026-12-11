import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ mkdir: vi.fn(), appendFile: vi.fn() }));
vi.mock("node:fs/promises", () => ({ mkdir: h.mkdir, appendFile: h.appendFile }));

import { saveRecord, str } from "@/lib/store";

beforeEach(() => {
  h.mkdir.mockReset().mockResolvedValue(undefined);
  h.appendFile.mockReset().mockResolvedValue(undefined);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.unstubAllEnvs());

describe("str", () => {
  it("trims and caps strings", () => {
    expect(str("  hi  ")).toBe("hi");
    expect(str("abcdef", 3)).toBe("abc");
  });
  it("returns '' for non-strings", () => {
    expect(str(123)).toBe("");
    expect(str(undefined)).toBe("");
    expect(str({ a: 1 })).toBe("");
  });
});

describe("saveRecord", () => {
  it("appends one JSON line with type and timestamp to data/<file>.jsonl", async () => {
    await saveRecord("orders", { orderId: "RV1" });
    expect(h.appendFile).toHaveBeenCalledTimes(1);
    const [file, line, enc] = h.appendFile.mock.calls[0];
    expect(String(file)).toMatch(/data[\\/]orders\.jsonl$/);
    expect(enc).toBe("utf8");
    expect(line.endsWith("\n")).toBe(true);
    const row = JSON.parse(line);
    expect(row).toMatchObject({ orderId: "RV1", _type: "orders" });
    expect(new Date(row._at).toString()).not.toBe("Invalid Date");
  });

  it("does not throw when the disk is read-only (e.g. Vercel)", async () => {
    h.appendFile.mockRejectedValue(new Error("EROFS: read-only file system"));
    await expect(saveRecord("orders", { orderId: "RV1" })).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalled();
  });

  it("posts the record to ORDER_WEBHOOK_URL when set", async () => {
    vi.stubEnv("ORDER_WEBHOOK_URL", "https://hook.example/orders");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("ok"));
    await saveRecord("orders", { orderId: "RV1" });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://hook.example/orders",
      expect.objectContaining({ method: "POST", body: expect.stringContaining('"orderId":"RV1"') }),
    );
  });

  it("skips the webhook when not configured, and survives a webhook failure", async () => {
    vi.stubEnv("ORDER_WEBHOOK_URL", "");
    const fetchMock = vi.spyOn(globalThis, "fetch");
    await saveRecord("orders", { orderId: "RV1" });
    expect(fetchMock).not.toHaveBeenCalled();

    vi.stubEnv("ORDER_WEBHOOK_URL", "https://hook.example/orders");
    fetchMock.mockRejectedValue(new Error("down"));
    await expect(saveRecord("orders", { orderId: "RV2" })).resolves.toBeUndefined();
  });
});
