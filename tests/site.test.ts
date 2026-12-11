import { describe, expect, it } from "vitest";
import { LP, PACKS, UPI_DEFAULT_AMOUNT, isValidPhone, normalizePhone, validPhoneOrNull } from "@/lib/site";

describe("normalizePhone", () => {
  it.each([
    ["9876543210", "9876543210"],
    ["98765 43210", "9876543210"],
    ["+91 98765-43210", "9876543210"],
    ["919876543210", "9876543210"],
    ["09876543210", "9876543210"],
    ["0919876543210", "9876543210"],
  ])("normalises %j to %j", (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it("handles non-string values", () => {
    expect(normalizePhone(undefined)).toBe("");
    expect(normalizePhone(null)).toBe("");
  });
});

describe("isValidPhone / validPhoneOrNull", () => {
  it.each(["6000000000", "8871327436", "9876543210"])("accepts %s", (p) => {
    expect(isValidPhone(p)).toBe(true);
    expect(validPhoneOrNull(p)).toBe(p);
  });
  it.each(["5876543210", "1234567890", "987654321", ""])("rejects %j", (p) => {
    expect(isValidPhone(p)).toBe(false);
    expect(validPhoneOrNull(p)).toBeNull();
  });
  it("normalises before validating", () => {
    expect(validPhoneOrNull("+91 98765 43210")).toBe("9876543210");
  });
});

describe("prices", () => {
  it("has 1/2/3 packs at ₹1499/₹1999/₹2399", () => {
    expect(PACKS.map((p) => [p.qty, p.price])).toEqual([
      [1, 1499],
      [2, 1999],
      [3, 2399],
    ]);
  });
  it("shows the 1-pack price on the landing page", () => {
    expect(Number(LP.LP_PRODUCT_PRICE)).toBe(PACKS[0].price);
    expect(Number(LP.LP_PRODUCT_ORIGINAL_PRICE)).toBe(PACKS[0].mrp);
  });
  it("UPI default amount is the 1-pack price minus 10%", () => {
    expect(UPI_DEFAULT_AMOUNT).toBe(1349);
  });
});
