"use client";

import { useEffect, useState } from "react";
import TopBar from "./TopBar";
import Header from "./Header";
import ProductSection from "./ProductSection";
import DiscountSpin from "./DiscountSpin";
import Footer from "./Footer";
import OrderModal from "./OrderModal";
import LiveOrderPopup from "./LiveOrderPopup";
import ExitIntent from "./ExitIntent";

export default function LandingPage() {
  const [orderOpen, setOrderOpen] = useState(false);

  useEffect(() => {
    const open = () => setOrderOpen(true);
    window.addEventListener("openOrderModal", open);
    return () => window.removeEventListener("openOrderModal", open);
  }, []);

  return (
    <div style={{ fontFamily: "system-ui, -apple-system, Roboto, Arial, sans-serif", overflowX: "hidden" }}>
      <TopBar />
      <Header />
      <main>
        <ProductSection />
        <DiscountSpin />
        <div id="order-form" />
      </main>
      <Footer />
      <OrderModal open={orderOpen} onClose={() => setOrderOpen(false)} />
      <LiveOrderPopup />
      <ExitIntent />
    </div>
  );
}
