"use client";

import { useState } from "react";
import { BUSINESS, FONT, LP, SIDE_PADDING, openOrderModal } from "@/lib/site";
import Logo from "./Logo";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const order = () => {
    setMenuOpen(false);
    openOrderModal();
  };

  return (
    <>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: "#fff",
          borderBottom: "1px solid #eee",
          boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
        }}
      >
        <nav
          style={{
            maxWidth: "100%",
            margin: "0 auto",
            padding: `0 ${SIDE_PADDING}`,
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <button
            onClick={() => setMenuOpen(true)}
            style={{
              background: "none",
              border: "none",
              fontSize: 23,
              cursor: "pointer",
              padding: 0,
              display: "flex",
              alignItems: "center",
            }}
            className="d-lg-none"
            aria-label="Menu"
          >
            ☰
          </button>
          <a href="#" style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
            <Logo variant="header" />
          </a>
          <div style={{ display: "none" }} className="desktop-nav">
            <ul style={{ display: "flex", listStyle: "none", margin: 0, padding: 0, gap: 24 }}>
              <li>
                <a
                  href="#"
                  style={{ fontFamily: FONT, fontWeight: 600, fontSize: 14, letterSpacing: 1, color: "#000", textDecoration: "none" }}
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#"
                  style={{ fontFamily: FONT, fontWeight: 600, fontSize: 14, letterSpacing: 1, color: "#555", textDecoration: "none" }}
                >
                  Men Wellness
                </a>
              </li>
            </ul>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button
              onClick={order}
              style={{
                background: "#39593d",
                color: "#fff",
                border: "none",
                borderRadius: 24,
                padding: "8px 18px",
                fontSize: 13,
                fontWeight: 700,
                fontFamily: FONT,
                cursor: "pointer",
                letterSpacing: 0.5,
              }}
            >
              {LP.LP_CTA_PRIMARY_TEXT || "Order Now"}
            </button>
          </div>
        </nav>
      </header>

      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 1110 }}
        />
      )}

      <div
        style={{
          position: "fixed",
          top: 0,
          left: menuOpen ? 0 : -280,
          width: 280,
          height: "100%",
          background: "#fff",
          boxShadow: "2px 0 10px rgba(0,0,0,0.1)",
          transition: "left 0.3s ease-in-out",
          zIndex: 9999,
          padding: 20,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #eee",
            paddingBottom: 15,
            marginBottom: 20,
          }}
        >
          <Logo variant="menu" />
          <button
            onClick={() => setMenuOpen(false)}
            style={{ background: "none", border: "none", fontSize: 28, cursor: "pointer", lineHeight: 1 }}
          >
            ×
          </button>
        </div>
        <ul style={{ listStyle: "none", padding: 0, margin: 0, flex: 1 }}>
          <li style={{ marginBottom: 20 }}>
            <a href="#" style={{ fontFamily: FONT, fontSize: 18, color: "#000", textDecoration: "none", fontWeight: 600 }}>
              Home
            </a>
          </li>
          <li style={{ marginBottom: 20 }}>
            <a href="#" style={{ fontFamily: FONT, fontSize: 18, color: "#555", textDecoration: "none" }}>
              Men Wellness
            </a>
          </li>
          <li>
            <button
              onClick={order}
              style={{
                background: "#39593d",
                color: "#fff",
                border: "none",
                borderRadius: 24,
                padding: "12px 24px",
                fontSize: 15,
                fontWeight: 700,
                fontFamily: FONT,
                cursor: "pointer",
                width: "100%",
                marginTop: 10,
              }}
            >
              {LP.LP_CTA_PRIMARY_TEXT || "Order Now"} (COD)
            </button>
          </li>
        </ul>
        <div style={{ borderTop: "1px solid #eee", paddingTop: 16, fontSize: 12, color: "#777", fontFamily: FONT }}>
          <p style={{ margin: "0 0 2px", fontWeight: 600, color: "#39593d", fontSize: 11 }}>{BUSINESS.NAME_HINDI}</p>
          <p style={{ margin: "0 0 2px" }}>📞 {LP.LP_CONTACT_PHONE}</p>
          <p style={{ margin: "0 0 2px" }}>📧 {LP.LP_CONTACT_EMAIL}</p>
          <p style={{ margin: "4px 0 0", fontSize: 10, color: "#aaa" }}>GSTIN: {BUSINESS.GSTIN}</p>
        </div>
      </div>
    </>
  );
}
