import { describe, expect, it } from "vitest";
import { upiPayLink, upiQrDataUrl } from "@/lib/upi";

describe("upiPayLink", () => {
  it("puts the amount in the link so the UPI app fills it in", () => {
    expect(upiPayLink("rishikulherbs@axl", "RISHIKUL HERBS", 1349, "VigorKing Order")).toBe(
      "upi://pay?pa=rishikulherbs@axl&pn=RISHIKUL%20HERBS&am=1349&cu=INR&tn=VigorKing%20Order",
    );
  });

  it.each([
    [1349.4, "1349"],
    [1349.6, "1350"],
    [0, "1"],
    [-50, "1"],
    [Number.NaN, "1"],
  ])("rounds amount %s to a whole rupee of at least 1 (am=%s)", (amount, am) => {
    expect(upiPayLink("a@b", "A", amount, "n")).toContain(`&am=${am}&`);
  });

  it("keeps the @ of the UPI ID as-is (like the merchant QR) and encodes characters that would break the link", () => {
    expect(upiPayLink("Rishikulherbs@ybl", "A", 10, "n")).toMatch(/^upi:\/\/pay\?pa=Rishikulherbs@ybl&/);
    const link = upiPayLink("a@b", "A&B=C", 10, "Order #1 & more");
    expect(link).toContain("pn=A%26B%3DC");
    expect(link).toContain("tn=Order%20%231%20%26%20more");
  });
});

describe("upiQrDataUrl", () => {
  it("draws the link as a PNG QR image", async () => {
    const src = await upiQrDataUrl(upiPayLink("rishikulherbs@axl", "RISHIKUL HERBS", 1349, "Order"));
    expect(src).toMatch(/^data:image\/png;base64,/);
    expect(src.length).toBeGreaterThan(1000);
  });
});
