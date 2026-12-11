// Business identity — change these to rebrand the whole site.
export const BUSINESS = {
  NAME: "RishiKul Herbs",
  NAME_HINDI: "ऋषिकुल हर्ब्स",
  PHONE_DIGITS: "8871327436", // 10-digit mobile
  PHONE_TEL: "+918871327436", // for tel: links
  PHONE_DISPLAY: "+91 88713 27436", // for sentences / policy pages
  EMAIL: "support@rishikulherbs.com",
  GSTIN: "23MHGPS2643E1Z8",
  SITE_URL: "https://www.rishikulherbs.in",
} as const;

// Landing-page configuration (product copy + contact shown on the page).
export const LP = {
  LP_PRODUCT_NAME: "Rishikul VigorKing Combo",
  // Shown price = the 1-month pack (PACKS[0]); 2/3-month packs are chosen in the order form.
  LP_PRODUCT_PRICE: "1499",
  LP_PRODUCT_ORIGINAL_PRICE: "1999", // crossed-out price = 1-pack MRP
  LP_HERO_HEADLINE: "7 दिनों में बेहतर जीवन की शुरुआत",
  LP_CTA_PRIMARY_TEXT: "अभी ऑर्डर करें",
  LP_WHATSAPP_NUMBER: "91" + BUSINESS.PHONE_DIGITS,
  LP_CONTACT_PHONE: "+91-" + BUSINESS.PHONE_DIGITS,
  LP_CONTACT_EMAIL: BUSINESS.EMAIL,
} as const;

// Product photo, also used as the order-form banner.
export const PRODUCT_IMAGE = "/images/vigorking-combo.jpg";

export const BRAND_GREEN = "#39593d";
export const GOLD = "#e6cf73";
export const FONT = "system-ui, -apple-system, Roboto, Arial, sans-serif";

// Left/right page margin shared by top bar, header, product section and footer.
// 16px on phones, grows with screen width (~62px at 1366px, ~82px at 80% zoom), max 100px.
export const SIDE_PADDING = "clamp(16px, 6vw - 20px, 100px)";

// Order packs (same as the original order modal)
export const PACKS = [
  { qty: 1, label: "1 Pack", price: 1499, mrp: 1999, tag: null, desc: "1 महीने का कोर्स" },
  { qty: 2, label: "2 Packs", price: 1999, mrp: 3998, tag: "Best Seller", desc: "2 महीने का कोर्स" },
  { qty: 3, label: "3 Packs", price: 2399, mrp: 5997, tag: "Best Value", desc: "3 महीने का कोर्स" },
] as const;
export type Pack = (typeof PACKS)[number];

// UPI details shown in the "Pay Online" modal.
// UPI_ID is used by the "pay with UPI app" button and shown as text.
// The QR is generated with the amount in it (UPI_QR_ID / UPI_QR_NAME: the same payee as the
// client's own PhonePe QR poster, which has no amount, so apps asked the customer to type it).
// UPI_QR_IMAGE, that poster, is shown only if the generated QR cannot be drawn.
export const UPI_ID = "Rishikulherbs@ybl";
export const UPI_NAME = BUSINESS.NAME;
export const UPI_QR_ID = "rishikulherbs@axl";
export const UPI_QR_NAME = "RISHIKUL HERBS";
export const UPI_QR_IMAGE = "/new-images/payment-qr.jpeg";
// Product price minus the advertised 10% online-payment discount (1499 -> 1349).
export const UPI_DEFAULT_AMOUNT = Math.round(Number(LP.LP_PRODUCT_PRICE) * 0.9);

/**
 * How orders are written to dbo.TblOrders in the shared RishikulHerbs CRM database
 * (the same table the www.rishikulherbs.shop site writes to).
 */
export const CRM_ORDER = {
  /** Running order number shared with the other website, assigned by the database: RKCRM00001, RKCRM00002, … */
  ORDER_ID_PREFIX: "RKCRM",
  STATUS: "Confirm Order",
  PAYMENT_STATUS: "Pending",
  /** Product name as the CRM knows it (its product filter matches on this). */
  PRODUCT_NAME: "VigorKing Power Combo",
  WEBSITE_SOURCE: "rishikulherbs.in",
  CHANNEL_NAME: "rishikulherbs.in",
} as const;

export function openOrderModal() {
  window.dispatchEvent(new CustomEvent("openOrderModal"));
}

// Phone helpers (identical logic to the original)
export function normalizePhone(v: unknown): string {
  let t = String(v ?? "").replace(/\D/g, "");
  if (t.length > 10) t = t.replace(/^0+/, "");
  if (t.length > 10 && t.startsWith("91")) t = t.slice(2);
  if (t.length > 10) t = t.replace(/^0+/, "");
  return t.slice(0, 10);
}
export function isValidPhone(p: string) {
  return /^[6-9]\d{9}$/.test(p);
}
export function validPhoneOrNull(v: string) {
  const t = normalizePhone(v);
  return isValidPhone(t) ? t : null;
}
