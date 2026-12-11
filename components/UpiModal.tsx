"use client";

import { useEffect, useState } from "react";
import {
  LP,
  UPI_DEFAULT_AMOUNT,
  UPI_ID,
  UPI_NAME,
  UPI_QR_ID,
  UPI_QR_IMAGE,
  UPI_QR_NAME,
} from "@/lib/site";
import { upiPayLink, upiQrDataUrl } from "@/lib/upi";

const NOTE = `${LP.LP_PRODUCT_NAME} Order`;

function isMobile() {
  return typeof navigator === "undefined"
    ? false
    : /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
}

export default function UpiModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState<number>(UPI_DEFAULT_AMOUNT);
  const [editing, setEditing] = useState(false);
  const payAmount = Math.max(
    1,
    Math.round(Number(amount) || UPI_DEFAULT_AMOUNT),
  );
  // QR with the amount inside, so the UPI app opens with ₹payAmount already filled in.
  // If it cannot be drawn, the client's own QR poster (no amount) is shown instead.
  const [qrFor, setQrFor] = useState<{ amount: number; src: string } | null>(
    null,
  );
  const [qrFailed, setQrFailed] = useState(false);
  const qr =
    qrFor?.amount === payAmount ? qrFor.src : qrFailed ? UPI_QR_IMAGE : null;
  const mobile = isMobile();

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    upiQrDataUrl(upiPayLink(UPI_QR_ID, UPI_QR_NAME, payAmount, NOTE))
      .then((src) => !cancelled && setQrFor({ amount: payAmount, src }))
      .catch(() => !cancelled && setQrFailed(true));
    return () => {
      cancelled = true;
    };
  }, [open, payAmount]);

  if (!open) return null;

  const pay = () => {
    const link = upiPayLink(UPI_ID, UPI_NAME, payAmount, NOTE);
    try {
      window.location.href = link;
    } catch {
      window.open(link, "_self");
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.55)",
        zIndex: 99999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 380,
          maxHeight: "90vh",
          overflowY: "auto",
          background: "#fff",
          borderRadius: 18,
          padding: "22px 20px",
          boxShadow: "0 12px 40px rgba(0,0,0,0.3)",
          fontFamily: "system-ui, -apple-system, Roboto, Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 6,
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: 18,
              fontWeight: 800,
              color: "#1a1a1a",
            }}
          >
            ऑनलाइन पेमेंट — UPI
          </h3>
          <button
            onClick={onClose}
            style={{
              border: "none",
              background: "transparent",
              fontSize: 24,
              lineHeight: 1,
              cursor: "pointer",
              color: "#888",
            }}
          >
            ×
          </button>
        </div>

        <div
          style={{
            background: "#f6f6f6",
            borderRadius: 12,
            padding: "14px 16px",
            marginBottom: 16,
          }}
        >
          <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>
            देय राशि (Amount)
          </div>
          {editing ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: "#1a7a3a" }}>
                ₹
              </span>
              <input
                autoFocus
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                style={{
                  flex: 1,
                  fontSize: 20,
                  fontWeight: 700,
                  padding: "6px 10px",
                  border: "2px solid #d4b856",
                  borderRadius: 8,
                  outline: "none",
                  width: "100%",
                }}
              />
              <button
                onClick={() => setEditing(false)}
                style={{
                  border: "none",
                  background: "#1a7a3a",
                  color: "#fff",
                  borderRadius: 8,
                  padding: "7px 12px",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ठीक
              </button>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ fontSize: 26, fontWeight: 800, color: "#1a7a3a" }}>
                ₹{amount}
              </div>
              <button
                onClick={() => setEditing(true)}
                style={{
                  border: "1px solid #d4b856",
                  background: "#fff8e6",
                  color: "#8a6d1f",
                  borderRadius: 8,
                  padding: "5px 12px",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                बदलें
              </button>
            </div>
          )}
        </div>

        {mobile ? (
          <>
            <p style={{ margin: "0 0 14px", fontSize: 13, color: "#666" }}>
              बटन दबाते ही आपका UPI ऐप (PhonePe / GPay / Paytm) खुल जाएगा। पेमेंट करके
              स्क्रीनशॉट WhatsApp पर भेज दें।
            </p>
            <button
              onClick={pay}
              style={{
                width: "100%",
                padding: "14px",
                background: "linear-gradient(135deg, #1a8f45 0%, #137a37 100%)",
                color: "#fff",
                border: "none",
                borderRadius: 100,
                fontSize: 16,
                fontWeight: 800,
                cursor: "pointer",
                boxShadow: "0 4px 14px rgba(19,122,55,0.35)",
              }}
            >
              UPI ऐप से ₹{amount} भुगतान करें
            </button>
            {qr && (
              <details style={{ marginTop: 14 }}>
                <summary
                  style={{
                    cursor: "pointer",
                    fontSize: 12,
                    color: "#777",
                    textAlign: "center",
                  }}
                >
                  या QR स्कैन करें
                </summary>
                <div style={{ textAlign: "center", marginTop: 10 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qr}
                    alt={`${UPI_NAME} UPI QR`}
                    style={{
                      width: 220,
                      maxWidth: "100%",
                      height: "auto",
                      margin: "0 auto",
                      borderRadius: 12,
                    }}
                  />
                </div>
              </details>
            )}
          </>
        ) : (
          <>
            <p
              style={{
                margin: "0 0 14px",
                fontSize: 13,
                color: "#666",
                textAlign: "center",
              }}
            >
              अपने फ़ोन के किसी भी UPI ऐप (PhonePe / GPay / Paytm) से यह QR स्कैन करें —
              ₹{payAmount} अपने आप भर जाएगा। भुगतान करके स्क्रीनशॉट WhatsApp पर भेज दें।
            </p>
            <div style={{ textAlign: "center" }}>
              {qr ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qr}
                  alt={`${UPI_NAME} UPI QR`}
                  style={{
                    width: 240,
                    maxWidth: "100%",
                    height: "auto",
                    margin: "0 auto",
                    border: "1px solid #eee",
                    borderRadius: 12,
                  }}
                />
              ) : (
                <div
                  style={{
                    height: 240,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#aaa",
                  }}
                >
                  QR बन रहा है…
                </div>
              )}
            </div>
          </>
        )}

        <div
          style={{
            fontSize: 12,
            color: "#777",
            marginTop: 16,
            borderTop: "1px solid #eee",
            paddingTop: 12,
          }}
        >
          <div>
            प्राप्तकर्ता: <b style={{ color: "#333" }}>{UPI_NAME}</b>
          </div>
          <div style={{ wordBreak: "break-all" }}>
            UPI ID: <b style={{ color: "#333" }}>{UPI_ID}</b>
          </div>
        </div>
      </div>
    </div>
  );
}
