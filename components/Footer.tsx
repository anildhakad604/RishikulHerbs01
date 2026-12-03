import { BUSINESS, LP, SIDE_PADDING } from "@/lib/site";
import Logo from "./Logo";

const GREEN = "#39593d";

export default function Footer() {
  const phone = LP.LP_CONTACT_PHONE;
  const email = LP.LP_CONTACT_EMAIL;
  const link: React.CSSProperties = { color: "#ddd", textDecoration: "none", fontSize: 13.5 };

  return (
    <footer
      style={{
        background: GREEN,
        color: "#ddd",
        padding: "20px 0 12px",
        fontFamily: "system-ui, -apple-system, Roboto, Arial, sans-serif",
        textTransform: "uppercase",
      }}
    >
      <style>
        {
          "@keyframes phShine{0%{background-position:-150% center}100%{background-position:150% center}}.ph-callnum{font-size:19px;font-weight:800;letter-spacing:0.5px;text-decoration:none;white-space:nowrap;background:linear-gradient(90deg,#b8860b 0%,#ffe9a8 22%,#fff7da 50%,#ffe9a8 78%,#b8860b 100%);background-size:200% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:phShine 2.6s linear infinite}"
        }
      </style>
      <div style={{ maxWidth: "100%", margin: "0 auto", padding: `0 ${SIDE_PADDING}` }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginBottom: 14, alignItems: "flex-start" }}>
          <div style={{ flex: "1 1 260px", minWidth: 220 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <Logo variant="footer" />
              <h4 style={{ color: "#fff", fontWeight: 700, margin: 0, fontSize: 13 }}>{BUSINESS.NAME_HINDI}</h4>
            </div>
            <p style={{ margin: "2px 0", fontSize: 12, color: "#ddd" }}>
              📞 Support:{" "}
              <a href={`tel:${BUSINESS.PHONE_TEL}`} className="ph-callnum">
                {phone}
              </a>
            </p>
            <p style={{ margin: "2px 0", fontSize: 12, color: "#ddd" }}>
              <a href={`mailto:${email}`} style={link}>
                {email}
              </a>
            </p>
          </div>
          <div style={{ flex: "1 1 240px", display: "flex", flexWrap: "wrap", gap: 18 }}>
            <div style={{ flex: "1 1 100px" }}>
              <h4 style={{ color: "#fff", fontWeight: 700, marginBottom: 6, marginTop: 0, fontSize: 12 }}>MENU</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {["Home", "Shop", "Contact"].map((a) => (
                  <a key={a} href="#" style={link}>
                    {a}
                  </a>
                ))}
              </div>
            </div>
            <div style={{ flex: "1 1 130px" }}>
              <h4 style={{ color: "#fff", fontWeight: 700, marginBottom: 6, marginTop: 0, fontSize: 12 }}>POLICY</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {["Privacy", "Refund", "Shipping", "Terms"].map((a) => (
                  <a key={a} href="#" style={link}>
                    {a}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div style={{ textAlign: "center", paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.15)" }}>
          <p style={{ color: "#ccc", fontSize: 10.5, margin: 0 }}>© 2026 {BUSINESS.NAME} · GSTIN: {BUSINESS.GSTIN}</p>
        </div>
      </div>
    </footer>
  );
}
