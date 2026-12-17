"use client";

import { usePathname } from "next/navigation";
import { trackContact } from "@/lib/analytics/pixel-events";

/** The shop's WhatsApp number, digits only with country code (for wa.me). */
export const WHATSAPP_NUMBER = "2349027903229";

/**
 * Floating "Help me choose" button: opens a WhatsApp chat with the shop, with a
 * message already typed that says which page the customer was on, so staff
 * can see at a glance which perfume they're asking about.
 */
const WhatsAppButton = () => {
  // A plain link (not window.open) so it works inside Instagram's and
  // Facebook's in-app browsers, where ad visitors land.
  const pathname = usePathname() ?? "/";
  const message = `Hi Serena Braide! Can you help me choose a perfume?\n\n(I'm looking at: https://serenabraide.com${pathname})`;
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      // Reported to Meta/TikTok/GA as a contact, like the contact form.
      onClick={() => trackContact()}
      aria-label="Chat with us on WhatsApp for help choosing"
      className="fixed bottom-6 right-4 z-50 flex items-center gap-2 rounded-full bg-[#25D366] text-white h-12.5 lg:h-14 pl-3.5 pr-4 lg:pr-5 shadow-[0px_12px_32px_-8px_rgba(0,0,0,0.45)] hover:scale-105 transition-transform duration-200"
    >
      <svg
        viewBox="0 0 32 32"
        aria-hidden="true"
        className="size-6.5 lg:size-7 shrink-0 fill-current"
      >
        <path d="M16.04 3C8.88 3 3.06 8.8 3.06 15.95c0 2.29.6 4.52 1.74 6.49L3 29l6.73-1.76a12.98 12.98 0 0 0 6.3 1.6h.01c7.15 0 12.97-5.8 12.97-12.95C29.01 8.8 23.19 3 16.04 3Zm0 23.66h-.01a10.8 10.8 0 0 1-5.5-1.5l-.39-.23-4 1.04 1.07-3.89-.26-.4a10.73 10.73 0 0 1-1.65-5.73c0-5.95 4.85-10.79 10.8-10.79 2.88 0 5.59 1.12 7.63 3.16a10.7 10.7 0 0 1 3.16 7.63c0 5.95-4.85 10.71-10.85 10.71Zm5.92-8.08c-.32-.16-1.92-.95-2.22-1.06-.3-.11-.51-.16-.73.16-.22.32-.84 1.06-1.03 1.27-.19.22-.38.24-.7.08-.32-.16-1.37-.5-2.6-1.6-.96-.86-1.61-1.92-1.8-2.24-.19-.32-.02-.5.14-.66.14-.14.32-.38.49-.57.16-.19.22-.32.32-.54.11-.22.05-.4-.03-.57-.08-.16-.73-1.75-1-2.4-.26-.63-.53-.54-.73-.55h-.62c-.22 0-.57.08-.86.4-.3.32-1.13 1.1-1.13 2.69 0 1.58 1.16 3.12 1.32 3.33.16.22 2.28 3.48 5.52 4.88.77.33 1.37.53 1.84.68.77.25 1.48.21 2.03.13.62-.09 1.92-.78 2.19-1.54.27-.76.27-1.41.19-1.54-.08-.14-.3-.22-.62-.38Z" />
      </svg>
      <span className="text-sm font-medium whitespace-nowrap">
        Help me choose
      </span>
    </a>
  );
};

export default WhatsAppButton;
