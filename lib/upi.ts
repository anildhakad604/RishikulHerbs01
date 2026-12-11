/**
 * A UPI payment link ("upi://pay?...") with the amount filled in, so the customer's
 * UPI app (PhonePe / GPay / Paytm) opens with the amount already entered.
 * Used for the "pay with UPI app" button and for the QR shown on desktop.
 */
export function upiPayLink(payeeId: string, payeeName: string, amount: number, note: string): string {
  const am = Math.max(1, Math.round(Number(amount) || 0));
  return (
    `upi://pay?pa=${encodeURIComponent(payeeId).replace(/%40/g, "@")}&pn=${encodeURIComponent(payeeName)}` +
    `&am=${am}&cu=INR&tn=${encodeURIComponent(note)}`
  );
}

/** Draws `link` as a QR code image (data: URL). The library loads only when a QR is needed. */
export async function upiQrDataUrl(link: string): Promise<string> {
  const QRCode = await import("qrcode");
  return QRCode.toDataURL(link, { width: 480, margin: 2, errorCorrectionLevel: "M" });
}
