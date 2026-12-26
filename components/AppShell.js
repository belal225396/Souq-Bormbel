"use client";

import { MessageCircle } from "lucide-react";
import { StoreProvider } from "@/lib/store-context";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import CartDrawer from "./CartDrawer";
import { getWhatsAppSupportUrl } from "@/lib/whatsapp";

export default function AppShell({ children }) {
  return (
    <StoreProvider>
      <SiteHeader />
      <main style={{ minHeight: "65vh" }}>{children}</main>
      <SiteFooter />
      <CartDrawer />
      <a
        href={getWhatsAppSupportUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className="wa-float"
        aria-label="تواصل معنا عبر واتساب"
        title="تواصل مع سوق البرمبل عبر واتساب"
      >
        <MessageCircle size={26} />
      </a>
    </StoreProvider>
  );
}
