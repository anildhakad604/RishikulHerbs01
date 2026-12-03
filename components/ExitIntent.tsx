"use client";

import { useEffect, useRef, useState } from "react";
import { LP, openOrderModal } from "@/lib/site";

// Same price as the page's other "अभी ऑर्डर करें" buttons.
const price = LP.LP_PRODUCT_PRICE;

const KEY = "_pk_exit_cta_shown";
const SCROLL_ARM = 0.45;
const SCROLL_UP_PX = 80;

export default function ExitIntent() {
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);
  const armed = useRef(false);

  useEffect(() => {
    if (sessionStorage.getItem(KEY) === "1") return;
    const mobile = window.matchMedia("(max-width: 991px)").matches;
    const trigger = () => {
      if (sessionStorage.getItem(KEY) !== "1") {
        sessionStorage.setItem(KEY, "1");
        setOpen(true);
      }
    };
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? y / max : 0;
      if (!armed.current && pct >= SCROLL_ARM) armed.current = true;
      if (mobile && armed.current && lastY.current - y > SCROLL_UP_PX) trigger();
      lastY.current = y;
      if (!mobile && pct >= 0.7 && armed.current) trigger();
    };
    const onMouseLeave = (e: MouseEvent) => {
      if (mobile) return;
      const rt = e.relatedTarget as Node | null;
      if (armed.current && e.clientY <= 0 && (rt === null || rt?.nodeName === "HTML")) trigger();
    };
    const onVisibility = () => {
      if (armed.current && document.visibilityState === "hidden") trigger();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  if (!open) return null;

  const order = () => {
    setOpen(false);
    openOrderModal();
  };

  return (
    <div
      className="exit-cta-overlay"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="exit-cta-card">
        <button type="button" className="exit-cta-close" aria-label="Close" onClick={() => setOpen(false)}>
          ×
        </button>
        <div className="exit-cta-badge">⚡ LIMITED STOCK</div>
        <h2 className="exit-cta-title">
          रुकिए! जाने से पहले
          <br />
          <span className="exit-cta-title-gold">यह ऑफर मत छोड़िए</span>
        </h2>
        <p className="exit-cta-sub">
          {LP.LP_PRODUCT_NAME} अभी सिर्फ <strong>₹{price}</strong> में
          <br />
          <span className="exit-cta-cod">✅ Cash on Delivery उपलब्ध</span>
        </p>
        <button type="button" className="exit-cta-btn" onClick={order} aria-label={`अभी ऑर्डर करें ₹${price} COD`}>
          <span className="exit-cta-btn-text">अभी ऑर्डर करें ₹{price} COD</span>
        </button>
        <p className="exit-cta-foot">🔒 100% Discreet Packaging · Free Delivery</p>
      </div>
      <style>{`
        .exit-cta-overlay {
          position: fixed;
          inset: 0;
          z-index: 10000;
          background: rgba(0, 0, 0, 0.72);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          animation: exitCtaFade 0.25s ease-out;
        }
        @keyframes exitCtaFade {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        .exit-cta-card {
          position: relative;
          width: 100%;
          max-width: 420px;
          background: #fffdf7;
          border: 2px solid #C9A14A;
          border-radius: 22px;
          padding: 34px 24px 24px;
          text-align: center;
          font-family: system-ui, -apple-system, Roboto, Arial, sans-serif;
          box-shadow: 0 28px 80px rgba(0,0,0,0.45);
          animation: exitCtaPop 0.32s cubic-bezier(.2,.9,.3,1.2);
        }
        @keyframes exitCtaPop {
          from { opacity: 0; transform: translateY(24px) scale(0.92); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .exit-cta-close {
          position: absolute;
          top: 10px;
          right: 12px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(0,0,0,0.08);
          border: none;
          color: #333;
          font-size: 22px;
          line-height: 1;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s;
        }
        .exit-cta-close:hover { background: rgba(0,0,0,0.18); }

        .exit-cta-badge {
          display: inline-block;
          background: linear-gradient(135deg, #ff3b30, #c62828);
          color: #fff;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.6px;
          padding: 5px 12px;
          border-radius: 999px;
          margin-bottom: 14px;
          box-shadow: 0 6px 16px rgba(198,40,40,0.35);
        }
        .exit-cta-title {
          font-size: 22px;
          font-weight: 800;
          color: #1B5E20;
          line-height: 1.3;
          margin: 0 0 12px;
        }
        .exit-cta-title-gold {
          color: #a07c2e;
          background: linear-gradient(90deg, #C9A14A, #a07c2e);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .exit-cta-sub {
          font-size: 14.5px;
          color: #444;
          margin: 0 0 20px;
          line-height: 1.55;
        }
        .exit-cta-sub strong {
          color: #1B5E20;
          font-size: 17px;
        }
        .exit-cta-cod {
          display: inline-block;
          margin-top: 4px;
          color: #1B5E20;
          font-weight: 700;
          font-size: 13px;
        }

        .exit-cta-btn {
          position: relative;
          width: 100%;
          padding: 16px 18px;
          border: none;
          border-radius: 14px;
          background: #000;
          color: #fff;
          font-family: inherit;
          font-size: 17px;
          font-weight: 800;
          cursor: pointer;
          overflow: hidden;
          box-shadow: 0 12px 28px rgba(0,0,0,0.35), 0 0 0 2px rgba(212,184,86,0.35);
          transition: transform 0.18s ease;
        }
        .exit-cta-btn:hover  { transform: translateY(-2px); }
        .exit-cta-btn:active { transform: scale(0.97); }
        .exit-cta-btn::before {
          content: "";
          position: absolute;
          top: -20%;
          left: -30%;
          width: 25%;
          height: 140%;
          background: linear-gradient(90deg, transparent, rgba(255,236,170,0.95), transparent);
          transform: rotate(18deg);
          animation: exitCtaShine 2.4s linear infinite;
        }
        @keyframes exitCtaShine {
          0%   { left: -30%; }
          100% { left: 130%; }
        }
        .exit-cta-btn-text { position: relative; z-index: 1; }

        .exit-cta-foot {
          margin: 14px 0 0;
          font-size: 11.5px;
          color: #777;
        }

        @media (max-width: 480px) {
          .exit-cta-card { padding: 30px 18px 20px; border-radius: 18px; }
          .exit-cta-title { font-size: 19px; }
          .exit-cta-sub   { font-size: 13.5px; }
          .exit-cta-btn   { font-size: 15.5px; padding: 15px 14px; }
        }
      `}</style>
    </div>
  );
}
