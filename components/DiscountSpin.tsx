"use client";

import { useEffect, useRef, useState } from "react";
import { CircleCheck, Gift, LoaderCircle, Phone, User, X } from "lucide-react";
import { normalizePhone } from "@/lib/site";

const FONT = "system-ui, -apple-system, Roboto, Arial, sans-serif";

export default function DiscountSpin() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && !done) setTimeout(() => nameRef.current?.focus(), 80);
  }, [open, done]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (sessionStorage.getItem("_spin_done") === "1") setDone(true);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("नाम डालें");
      return;
    }
    const p = normalizePhone(phone);
    if (p.length !== 10) {
      setError("10 अंकों का मोबाइल नंबर डालें");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/discount-spin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), phone: p }),
      });
      if (res.ok || res.status === 200) {
        setDone(true);
        sessionStorage.setItem("_spin_done", "1");
      } else {
        const data = await res.json();
        setError(data.error ?? "कुछ गलत हुआ, फिर कोशिश करें");
      }
    } catch {
      setError("नेटवर्क एरर — फिर कोशिश करें");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="flex justify-center pt-6 pb-8 px-4">
        <button
          onClick={() => setOpen(true)}
          className="spin-discount-cta group relative flex items-center justify-center gap-3 rounded-2xl font-extrabold text-white overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #C9A14A 0%, #a07c2e 100%)",
            boxShadow: "0 14px 38px rgba(201,161,74,0.55), 0 0 0 3px rgba(255,236,170,0.35)",
            fontFamily: FONT,
            padding: "18px 30px",
            fontSize: "1.2rem",
            letterSpacing: 0.3,
            transform: "translateZ(0)",
          }}
        >
          <span className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
            <span className="spin-cta-shine absolute top-0 h-full w-12 bg-white/40 skew-x-12" />
          </span>
          <Gift className="w-7 h-7 text-white drop-shadow" />
          <span className="relative z-[1]">🎁 डिस्काउंट पाने के लिए दबाएँ</span>
        </button>
        <style>{`
          @keyframes spinCtaPulse {
            0%, 100% { transform: scale(1); }
            50%      { transform: scale(1.045); }
          }
          @keyframes spinCtaShine {
            0%   { left: -20%; opacity: 0; }
            20%  { opacity: 1; }
            100% { left: 120%; opacity: 0; }
          }
          .spin-discount-cta {
            animation: spinCtaPulse 2.4s ease-in-out infinite;
            transition: transform 0.2s ease;
          }
          .spin-discount-cta:hover { animation-play-state: paused; transform: scale(1.07); }
          .spin-discount-cta:active { transform: scale(0.96); }
          .spin-cta-shine {
            animation: spinCtaShine 2.6s linear infinite;
          }
          @media (max-width: 640px) {
            .spin-discount-cta {
              padding: 16px 22px !important;
              font-size: 1.05rem !important;
              width: 100%;
              max-width: 360px;
            }
          }
        `}</style>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-[9998] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(3px)" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden"
            style={{ background: "#fffdf7", border: "2px solid #C9A14A" }}
          >
            <div
              className="flex items-center justify-between px-5 py-4"
              style={{ background: "linear-gradient(135deg,#1B5E20,#39593d)", color: "#fff" }}
            >
              <div className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-yellow-300" />
                <span className="font-bold text-base" style={{ fontFamily: FONT }}>
                  स्पेशल डिस्काउंट ऑफर
                </span>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            <div className="px-5 py-5" style={{ fontFamily: FONT }}>
              {done ? (
                <div className="text-center py-4 space-y-3">
                  <div className="flex justify-center">
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg,#C9A14A,#a07c2e)" }}
                    >
                      <CircleCheck className="w-9 h-9 text-white" />
                    </div>
                  </div>
                  <p className="text-xl font-extrabold" style={{ color: "#1B5E20" }}>
                    🎉 बधाई हो!
                  </p>
                  <p className="text-base font-bold" style={{ color: "#C9A14A" }}>
                    आपको 10% का डिस्काउंट मिला है
                  </p>
                  <p className="text-sm text-gray-600 font-medium leading-snug">
                    👉 इस डिस्काउंट को क्लेम करने के लिए
                    <br />
                    <strong>ऊपर जाकर ऑनलाइन पेमेंट करें</strong>
                  </p>
                  <button
                    onClick={() => {
                      setOpen(false);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="mt-2 w-full py-2.5 rounded-xl font-bold text-white text-sm transition-all hover:opacity-90 active:scale-95"
                    style={{ background: "linear-gradient(135deg,#1B5E20,#39593d)" }}
                  >
                    ऊपर जाएं →
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-4">
                  <p className="text-center text-sm text-gray-600 font-medium">
                    नाम और मोबाइल नंबर डालें और पाएं
                    <span className="block text-lg font-extrabold mt-1" style={{ color: "#C9A14A" }}>
                      10% का एक्सक्लूसिव डिस्काउंट!
                    </span>
                  </p>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">आपका नाम</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        ref={nameRef}
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="जैसे: Ramesh Kumar"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 transition-all"
                        disabled={loading}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">मोबाइल नंबर</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="tel"
                        inputMode="numeric"
                        value={phone}
                        onChange={(e) => setPhone(normalizePhone(e.target.value))}
                        placeholder="10 अंकों का नंबर"
                        maxLength={17}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 transition-all"
                        disabled={loading}
                      />
                    </div>
                  </div>
                  {error && <p className="text-xs text-red-600 font-semibold text-center">{error}</p>}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl font-bold text-white text-base flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-95 disabled:opacity-60"
                    style={{ background: "linear-gradient(135deg,#1B5E20,#39593d)" }}
                  >
                    {loading ? (
                      <>
                        <LoaderCircle className="w-4 h-4 animate-spin" /> रुकें…
                      </>
                    ) : (
                      <>🎡 स्पिन करें</>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
