import { SIDE_PADDING } from "@/lib/site";

export default function TopBar() {
  return (
    <div style={{ padding: "6px 0", background: "#fff", borderBottom: "1px solid #eee", overflow: "hidden" }}>
      <div style={{ maxWidth: "100%", margin: "0 auto", padding: `0 ${SIDE_PADDING}` }}>
        <p
          style={{
            margin: 0,
            textAlign: "center",
            fontSize: 13,
            fontFamily: "system-ui, -apple-system, Roboto, Arial, sans-serif",
            color: "#333",
          }}
        >
          {"🌿 Free Shipping on All Orders  |  Cash on Delivery Available  |  100% Ayurvedic"}
        </p>
      </div>
    </div>
  );
}
