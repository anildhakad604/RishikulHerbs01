/* eslint-disable @next/next/no-img-element */
import { BUSINESS } from "@/lib/site";

// Client's logo (1217x396, transparent PNG).
const LOGO_SRC = "/new-images/rishikul-logo.png";

type Variant = "header" | "menu" | "footer";

export default function Logo({ variant }: { variant: Variant }) {
  if (variant === "footer") {
    // White rounded box so the logo stays readable on the green footer
    return (
      <img
        src={LOGO_SRC}
        alt={BUSINESS.NAME}
        style={{ height: 46, width: "auto", flexShrink: 0, background: "#fff", borderRadius: 10, padding: "4px 8px", display: "block" }}
      />
    );
  }

  if (variant === "menu") {
    return <img src={LOGO_SRC} alt={BUSINESS.NAME} style={{ height: 40, width: "auto", display: "block" }} />;
  }

  return (
    <img
      src={LOGO_SRC}
      alt={BUSINESS.NAME}
      fetchPriority="high"
      decoding="async"
      style={{ height: 52, width: "auto", display: "block" }}
    />
  );
}
