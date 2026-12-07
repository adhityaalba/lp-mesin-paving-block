"use client";

import { sendGAEvent } from "@next/third-parties/google";

export function trackWhatsAppClick(ctaType: "link" | "form") {
  if (process.env.NODE_ENV !== "production") return;
  sendGAEvent("event", "whatsapp_click", { cta_type: ctaType });
}
