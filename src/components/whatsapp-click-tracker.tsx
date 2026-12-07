"use client";

import { useEffect } from "react";
import { trackWhatsAppClick } from "@/lib/whatsapp-analytics";

export function WhatsAppClickTracker() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (link?.hostname === "wa.me") trackWhatsAppClick("link");
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
