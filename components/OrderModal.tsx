"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleAlert, CircleCheck, CircleCheckBig, LoaderCircle, MapPin, X } from "lucide-react";
import { BRAND_GREEN as vi, BUSINESS, FONT as Zm, GOLD, LP, PACKS, PRODUCT_IMAGE, type Pack, normalizePhone, validPhoneOrNull, isValidPhone } from "@/lib/site";

type PinStatus = "idle" | "detecting" | "gps_ok" | "pin_ok" | "pin_err" | "gps_denied";

// ---- helpers -------------------------------------------------------------

function cartSessionId() {
  const k = "_pk_cid";
  let id = sessionStorage.getItem(k);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(k, id);
  }
  return id;
}

// Source attribution: /s/:slug, /source-:slug or ?source=
function agencySource(): string {
  try {
    const p = window.location.pathname;
    const m = p.match(/^\/s\/([^/]+)/) || p.match(/^\/source-([^/]+)/);
    if (m) return decodeURIComponent(m[1]);
    return new URLSearchParams(window.location.search).get("source") || "";
  } catch {
    return "";
  }
}

// IST date key (UTC+5:30) used for the "already ordered today" check
function istDate() {
  const d = new Date(Date.now() + 198e5);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
}
function orderedToday(phone: string) {
  try {
    return localStorage.getItem(`crm_ordered_${phone}_${istDate()}`) === "1";
  } catch {
    return false;
  }
}
function markOrderedToday(phone: string) {
  try {
    localStorage.setItem(`crm_ordered_${phone}_${istDate()}`, "1");
  } catch {}
}

function saveAbandonedCart(sessionId: string, name: string, phone: string, address: string, pincode: string, source: string) {
  const n = name.trim();
  const p = normalizePhone(phone);
  const valid = isValidPhone(p) ? p : "";
  if (!valid) return;
  fetch("/api/abandoned-cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId,
      name: n || undefined,
      phone: valid || undefined,
      address: address.trim() || undefined,
      pincode: pincode.trim() || undefined,
      source: source || "Website Store",
    }),
    keepalive: true,
  }).catch(() => {});
}

async function lookupPincode(pin: string): Promise<{ city: string; state: string } | null> {
  try {
    const res = await fetch(`/api/public/pincode-lookup/${pin}`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error("api_error");
    const r = await res.json();
    return r.found ? { city: r.city ?? "", state: r.state ?? "" } : null;
  } catch {
    return null;
  }
}

// ---- sub components ------------------------------------------------------

function PinBadge({ status }: { status: PinStatus }) {
  if (status === "detecting")
    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: "#2563eb", fontWeight: 600 }}>
        <LoaderCircle className="animate-spin" style={{ width: 12, height: 12 }} /> Detecting…
      </span>
    );
  if (status === "gps_ok" || status === "pin_ok")
    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: "#16a34a", fontWeight: 600 }}>
        <CircleCheckBig style={{ width: 12, height: 12 }} /> {status === "gps_ok" ? "GPS Detected ✓" : "Pincode Verified ✓"}
      </span>
    );
  if (status === "pin_err")
    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: "#dc2626", fontWeight: 600 }}>
        <CircleAlert style={{ width: 12, height: 12 }} /> Invalid Pincode
      </span>
    );
  return null;
}

function OrderSuccess({ onClose, pack, customerName, orderId }: { onClose: () => void; pack: Pack; customerName: string; orderId?: string }) {
  const name = (customerName || "").trim();
  return (
    <div
      style={{
        textAlign: "center",
        padding: "26px 20px 20px",
        background: "linear-gradient(180deg, #f0f9f1 0%, #ffffff 40%)",
        borderRadius: 20,
      }}
    >
      <div
        style={{
          width: 92,
          height: 92,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)",
          color: "#16a34a",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 14px",
          boxShadow: "0 6px 20px rgba(22,163,74,0.25)",
        }}
      >
        <CircleCheck style={{ width: 52, height: 52 }} />
      </div>
      <h2 style={{ fontSize: 26, fontWeight: 800, color: vi, marginBottom: 6, fontFamily: Zm }}>ऑर्डर कन्फर्म! 🎉</h2>
      {name && <p style={{ fontSize: 16, fontWeight: 700, color: "#111827", marginBottom: 4 }}>धन्यवाद {name} जी 🙏</p>}
      <p style={{ fontSize: 14, color: "#374151", lineHeight: 1.5, marginBottom: 10 }}>आपका COD ऑर्डर सफलतापूर्वक प्राप्त हो गया है।</p>
      <div
        style={{
          display: "inline-block",
          background: "#f0f9f1",
          border: `1px solid ${vi}30`,
          borderRadius: 10,
          padding: "6px 16px",
          marginBottom: 12,
        }}
      >
        <strong style={{ fontSize: 15, color: "#111827" }}>{pack.label}</strong>
        <span style={{ color: "#6b7280", margin: "0 6px" }}>—</span>
        <strong style={{ fontSize: 15, color: vi }}>₹{pack.price}</strong>
      </div>
      {orderId && (
        <p style={{ fontSize: 12, color: "#6b7280", marginBottom: 12 }}>
          ऑर्डर आईडी: <strong style={{ color: "#374151", letterSpacing: 0.5 }}>{orderId}</strong>
        </p>
      )}
      <div
        style={{
          background: "#eff6ff",
          border: "1px solid #bfdbfe",
          borderRadius: 10,
          padding: "10px 12px",
          marginBottom: 8,
          textAlign: "left",
        }}
      >
        <p style={{ fontSize: 12.5, color: "#1e40af", lineHeight: 1.5, margin: 0 }}>
          📞 हमारी टीम आज या अगले कार्यदिवस में आपके दिए गए मोबाइल नंबर पर ऑर्डर की पुष्टि के लिए कॉल करेगी। कृपया अपना फ़ोन उपलब्ध रखें।
        </p>
      </div>
      <p style={{ fontSize: 12.5, color: "#4b5563", lineHeight: 1.5, marginBottom: 12, textAlign: "left" }}>
        📦 ऑर्डर पुष्टि होने के बाद ही आपका ऑर्डर पैक करके भेजा जाएगा।
      </p>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 14,
          flexWrap: "wrap",
          fontSize: 12.5,
          color: vi,
          fontWeight: 600,
          marginBottom: 12,
        }}
      >
        <span>📦 100% गोपनीय पैकेजिंग</span>
        <span>🛡️ 7 दिन मनी बैक गारंटी*</span>
      </div>
      <p style={{ fontSize: 10.5, color: "#9ca3af", marginBottom: 12 }}>*शर्तें लागू।</p>
      <button
        onClick={onClose}
        style={{
          width: "100%",
          padding: "12px 0",
          borderRadius: 12,
          fontWeight: 800,
          fontSize: 16,
          background: `linear-gradient(135deg, #C9A14A 0%, ${GOLD} 50%, #C9A14A 100%)`,
          color: vi,
          border: "none",
          cursor: "pointer",
          fontFamily: Zm,
          marginBottom: 10,
        }}
      >
        ठीक है ✓
      </button>
      <p style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.4, marginBottom: 8 }}>यदि हमारी कॉल छूट जाए, तो इसी नंबर पर वापस कॉल कर सकते हैं।</p>
      <p style={{ fontSize: 10.5, color: "#9ca3af", lineHeight: 1.4, margin: 0 }}>यदि आपको तुरंत सहायता चाहिए तो कॉल करें: {BUSINESS.PHONE_DIGITS}</p>
    </div>
  );
}

// ---- main modal ----------------------------------------------------------

export default function OrderModal({ open, onClose, bannerUrl }: { open: boolean; onClose: () => void; bannerUrl?: string }) {
  const [packIdx, setPackIdx] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [pinStatus, setPinStatus] = useState<PinStatus>("idle");
  const [pinLoading, setPinLoading] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionRef = useRef<string>("");
  const phoneRef = useRef<HTMLInputElement>(null);
  const pack = PACKS[packIdx];

  const source = () => agencySource() || "direct";

  useEffect(() => {
    if (!sessionRef.current) sessionRef.current = cartSessionId();
  }, []);

  // Debounced abandoned-cart save
  useEffect(() => {
    if (!open || !(name.trim().length > 0 || phone.replace(/\D/g, "").length > 0)) return;
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      saveAbandonedCart(sessionRef.current, name, phone, address, pincode, source());
    }, 1000);
    return () => {
      if (debounce.current) clearTimeout(debounce.current);
    };
  }, [name, phone, address, pincode, open]);

  // Save cart when the page is hidden / closed
  const latest = useRef({ name: "", phone: "", address: "", pincode: "" });
  useEffect(() => {
    latest.current = { name, phone, address, pincode };
  });
  useEffect(() => {
    if (!open) return;
    const save = () => {
      const r = latest.current;
      saveAbandonedCart(sessionRef.current, r.name, r.phone, r.address, r.pincode, source());
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") save();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", save);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [open]);

  // Open the (slow) database connection while the customer fills in the form
  useEffect(() => {
    if (open) fetch("/api/orders/warmup", { method: "POST", keepalive: true }).catch(() => {});
  }, [open]);

  // Focus phone field shortly after opening
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      try {
        phoneRef.current?.focus({ preventScroll: true });
      } catch {
        phoneRef.current?.focus();
      }
    }, 350);
    return () => clearTimeout(t);
  }, [open]);

  async function onPincode(value: string) {
    const pin = value.replace(/\D/g, "").slice(0, 6);
    setPincode(pin);
    if (pin.length !== 6) {
      if (pinStatus === "pin_ok" || pinStatus === "pin_err") setPinStatus("gps_denied");
      return;
    }
    setPinLoading(true);
    const r = await lookupPincode(pin);
    setPinLoading(false);
    if (r) {
      setCity((c) => c || r.city);
      setState((s) => s || r.state);
      setPinStatus("pin_ok");
      setErrors((e) => ({ ...e, pincode: "" }));
    } else {
      setPinStatus("idle");
    }
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) e.name = "पूरा नाम डालें";
    if (!validPhoneOrNull(phone)) e.phone = "10 अंकों का मोबाइल नंबर डालें";
    if (!address.trim()) e.address = "पता डालें (शहर का नाम भी मान्य है)";
    if (!pincode.trim() || pincode.replace(/\D/g, "").length !== 6) e.pincode = "6 अंकों का पिनकोड डालें";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setFormError(null);
    if (honeypot.trim() || !validate()) return;
    const p = validPhoneOrNull(phone);
    if (!p) {
      setFormError("Valid 10-digit mobile number enter करें।");
      return;
    }
    if (orderedToday(p)) {
      setFormError(`इस नंबर से आज पहले से ऑर्डर हो चुका है। कल प्रयास करें या ${BUSINESS.PHONE_DISPLAY} पर call करें।`);
      return;
    }
    setSubmitting(true);
    try {
      let accepted = false;
      let id: string | undefined;
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // The server waits up to 25 s for the database; a retry after this is de-duplicated server-side.
          signal: AbortSignal.timeout(45_000),
          body: JSON.stringify({
            name: name.trim(),
            phone: p,
            address: address.trim(),
            pincode: pincode.trim(),
            city: city.trim() || undefined,
            state: state.trim() || undefined,
            quantity: pack.qty,
            product: LP.LP_PRODUCT_NAME,
            source: source(),
            landingPageUrl: window.location.href,
            userAgent: navigator.userAgent,
            amount: pack.price,
            cartSessionId: sessionRef.current,
            _wurl: "",
          }),
        });
        if (res.ok) {
          const data = await res.json();
          accepted = data.success === true;
          id = data.orderId || undefined; // empty while the DB is still assigning the RKCRM##### id
        }
      } catch {}
      // Only confirm when the server accepted the order; otherwise let the customer retry or call.
      if (!accepted) throw new Error("Order was not accepted by the server");
      markOrderedToday(p);
      setSubmitting(false);
      setOrderId(id);
      setSuccess(true);
    } catch (err) {
      console.error("[Modal] Submit error:", err);
      setSubmitting(false);
      setFormError(`कुछ गलत हुआ। कृपया पुनः प्रयास करें या ${BUSINESS.PHONE_DISPLAY} पर call करें।`);
    }
  }

  function close() {
    setSuccess(false);
    setOrderId(undefined);
    setName("");
    setPhone("");
    setAddress("");
    setPincode("");
    setCity("");
    setState("");
    setErrors({});
    setFormError(null);
    setPinStatus("idle");
    onClose();
  }

  const field = (key: string): React.CSSProperties => ({
    width: "100%",
    padding: "11px 14px",
    borderRadius: 10,
    border: `1.5px solid ${errors[key] || (pinStatus !== "idle" && key === "pincode" && pinStatus === "pin_err") ? "#ef4444" : "#d1d5db"}`,
    outline: "none",
    fontSize: 17,
    fontFamily: Zm,
    fontWeight: 600,
    color: "#111827",
    boxSizing: "border-box",
    background: "#fff",
  });

  const label: React.CSSProperties = { fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 };
  const errText: React.CSSProperties = { color: "#ef4444", fontSize: 11, marginTop: 2 };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "6px",
            background: "rgba(0,0,0,0.65)",
            backdropFilter: "blur(4px)",
          }}
          onClick={close}
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            style={{
              background: "#fff",
              borderRadius: 20,
              width: "100%",
              maxWidth: 480,
              maxHeight: "95vh",
              overflowY: "auto",
              position: "relative",
              fontFamily: Zm,
              boxShadow: "0 25px 60px rgba(0,0,0,0.35)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={close}
              style={{
                position: "absolute",
                top: 12,
                right: 12,
                zIndex: 10,
                width: 32,
                height: 32,
                borderRadius: "50%",
                border: "none",
                background: "rgba(0,0,0,0.15)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <X style={{ width: 16, height: 16, color: "#fff" }} />
            </button>

            {success ? (
              <OrderSuccess onClose={close} pack={pack} customerName={name} orderId={orderId} />
            ) : (
              <>
                <div style={{ borderRadius: "20px 20px 0 0", overflow: "hidden" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={bannerUrl || PRODUCT_IMAGE}
                    alt={`${LP.LP_PRODUCT_NAME} Offer`}
                    style={{ width: "100%", display: "block", maxHeight: 200, objectFit: "cover", objectPosition: "center top" }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = PRODUCT_IMAGE;
                    }}
                  />
                </div>
                <div style={{ padding: "10px 16px 16px" }}>
                  <h2 style={{ fontSize: 17, fontWeight: 700, color: vi, margin: "0 0 2px", textAlign: "center" }}>अपना पैक चुनें — COD उपलब्ध</h2>
                  <p style={{ fontSize: 11, color: "#6b7280", textAlign: "center", margin: "0 0 8px" }}>
                    💰 कोई अग्रिम भुगतान नहीं — डिलीवरी पर भुगतान करें
                  </p>
                  <div
                    style={{
                      background: "#f0f9f1",
                      border: `1px solid ${vi}40`,
                      borderRadius: 10,
                      padding: "8px 12px",
                      marginBottom: 12,
                    }}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: vi, marginBottom: 2 }}>🛡️ 7 दिन की मनी बैक गारंटी</div>
                    <div style={{ fontSize: 11, color: "#4b5563", lineHeight: 1.4 }}>
                      यदि आपको उत्पाद पसंद नहीं आता, तो हमारी शर्तों के अनुसार 7 दिनों के भीतर रिप्लेसमेंट या मनी बैक का विकल्प उपलब्ध है।
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                    {PACKS.map((pk, i) => {
                      const sel = i === packIdx;
                      return (
                        <button
                          key={pk.qty}
                          type="button"
                          onClick={() => setPackIdx(i)}
                          style={{
                            flex: 1,
                            padding: "7px 5px",
                            borderRadius: 12,
                            cursor: "pointer",
                            border: sel ? `2.5px solid ${vi}` : "2px solid #e5e7eb",
                            background: sel ? "#f0f7f1" : "#fafafa",
                            position: "relative",
                            textAlign: "center",
                            transition: "all 0.18s",
                          }}
                        >
                          {pk.tag && (
                            <span
                              style={{
                                position: "absolute",
                                top: -10,
                                left: "50%",
                                transform: "translateX(-50%)",
                                background: pk.tag === "Best Seller" ? "#ef4444" : vi,
                                color: "#fff",
                                fontSize: 9,
                                fontWeight: 700,
                                borderRadius: 20,
                                padding: "2px 8px",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {pk.tag}
                            </span>
                          )}
                          <div style={{ fontSize: 11, fontWeight: 700, color: sel ? vi : "#374151", marginTop: pk.tag ? 4 : 0 }}>{pk.label}</div>
                          <div style={{ fontSize: 15, fontWeight: 800, color: vi, lineHeight: 1.2 }}>₹{pk.price}</div>
                          <div style={{ fontSize: 10, color: "#6b7280", marginTop: 2 }}>{pk.desc}</div>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    style={{
                      background: `linear-gradient(135deg, ${vi}15, ${GOLD}30)`,
                      borderRadius: 10,
                      padding: "10px 14px",
                      marginBottom: 16,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      border: `1px solid ${vi}30`,
                    }}
                  >
                    <span style={{ fontSize: 13, color: vi, fontWeight: 600 }}>
                      {pack.label} — {pack.desc}
                    </span>
                    <span style={{ fontSize: 17, fontWeight: 800, color: vi }}>₹{pack.price}</span>
                  </div>

                  <form onSubmit={submit} noValidate>
                    <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
                      <label htmlFor="wurl_trap">Website</label>
                      <input
                        id="wurl_trap"
                        type="text"
                        name="_wurl"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      <div>
                        <label style={label}>पूरा नाम *</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="जैसे: राहुल शर्मा" style={field("name")} />
                        {errors.name && <p style={errText}>{errors.name}</p>}
                      </div>

                      <div>
                        <label style={label}>मोबाइल नंबर * (10 अंक)</label>
                        <div style={{ position: "relative" }}>
                          <span
                            style={{
                              position: "absolute",
                              left: 14,
                              top: "50%",
                              transform: "translateY(-50%)",
                              fontSize: 17,
                              fontWeight: 700,
                              color: "#374151",
                            }}
                          >
                            +91
                          </span>
                          <input
                            ref={phoneRef}
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(normalizePhone(e.target.value))}
                            maxLength={17}
                            inputMode="numeric"
                            placeholder="98765 43210"
                            style={{ ...field("phone"), paddingLeft: 48 }}
                          />
                        </div>
                        {errors.phone && <p style={errText}>{errors.phone}</p>}
                      </div>

                      <div>
                        <label style={label}>पूरा पता *</label>
                        <textarea
                          rows={2}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="घर/फ्लैट नंबर, गली, मोहल्ला, शहर"
                          style={{ ...field("address"), resize: "none" }}
                        />
                        {errors.address && <p style={errText}>{errors.address}</p>}
                      </div>

                      <div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                          <label style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>पिनकोड * (6 अंक)</label>
                          {pinStatus !== "idle" && <PinBadge status={pinStatus} />}
                        </div>
                        <div style={{ position: "relative" }}>
                          {pinStatus === "detecting" && (
                            <MapPin
                              style={{
                                position: "absolute",
                                left: 12,
                                top: "50%",
                                transform: "translateY(-50%)",
                                width: 14,
                                height: 14,
                                color: "#2563eb",
                              }}
                            />
                          )}
                          <input
                            type="text"
                            inputMode="numeric"
                            value={pincode}
                            onChange={(e) => {
                              onPincode(e.target.value);
                            }}
                            maxLength={6}
                            placeholder={pinStatus === "detecting" ? "Detecting…" : "जैसे: 110001"}
                            style={{ ...field("pincode"), paddingRight: pinLoading ? 38 : undefined }}
                          />
                          {pinLoading && (
                            <LoaderCircle
                              className="animate-spin"
                              style={{
                                position: "absolute",
                                right: 12,
                                top: "50%",
                                transform: "translateY(-50%)",
                                width: 14,
                                height: 14,
                                color: "#9ca3af",
                              }}
                            />
                          )}
                        </div>
                        {errors.pincode && <p style={errText}>{errors.pincode}</p>}
                      </div>
                    </div>

                    {formError && (
                      <div
                        style={{
                          marginTop: 12,
                          padding: "10px 14px",
                          borderRadius: 10,
                          background: "#fef2f2",
                          border: "1px solid #fecaca",
                          color: "#b91c1c",
                          fontSize: 13,
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 8,
                        }}
                      >
                        <CircleAlert style={{ width: 16, height: 16, flexShrink: 0, marginTop: 1 }} />
                        {formError}
                      </div>
                    )}

                    <div
                      style={{
                        display: "flex",
                        gap: 10,
                        marginTop: 14,
                        marginBottom: 14,
                        fontSize: 11,
                        color: "#4b5563",
                        justifyContent: "center",
                      }}
                    >
                      {["🚚 Free Delivery", "📦 Secret Packing", "✅ COD Available"].map((t) => (
                        <span
                          key={t}
                          style={{
                            background: "#f9fafb",
                            border: "1px solid #e5e7eb",
                            borderRadius: 20,
                            padding: "4px 10px",
                            fontWeight: 600,
                          }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      style={{
                        width: "100%",
                        padding: "14px 0",
                        borderRadius: 14,
                        border: "none",
                        background: submitting ? "#9ca3af" : vi,
                        color: "#fff",
                        fontSize: 16,
                        fontWeight: 700,
                        cursor: submitting ? "not-allowed" : "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        fontFamily: Zm,
                        transition: "all 0.2s",
                      }}
                    >
                      {submitting ? (
                        <>
                          <LoaderCircle className="animate-spin" style={{ width: 18, height: 18 }} />
                          Order Place हो रहा है...
                        </>
                      ) : (
                        <>🛒 ₹{pack.price} — COD Order करें</>
                      )}
                    </button>
                    <p style={{ textAlign: "center", fontSize: 11, color: "#9ca3af", marginTop: 8 }}>
                      आपका ऑर्डर बुक हो गया है। आज या कल में हमारी टीम कॉल बैक करेगी।
                    </p>
                  </form>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
