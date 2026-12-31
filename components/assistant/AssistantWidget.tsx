"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bot, X } from "lucide-react";
import AssistantChat from "@/components/assistant/AssistantChat";

// Shown on public and marketplace pages only; dashboards, auth and payment pages are excluded.
const HIDDEN_PREFIXES = ["/dashboard", "/login", "/register", "/assistant", "/payment"];

export default function AssistantWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const hidden = HIDDEN_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (hidden) return null;

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label="Bechedaw Assistant chat"
          className="fixed bottom-4 right-4 z-[60] flex h-[min(72vh,620px)] max-h-[calc(100dvh-5rem)] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:bottom-6 sm:right-6"
        >
          <header className="flex items-center justify-between gap-3 bg-brand-950 px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                <Bot className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">Bechedaw Assistant</p>
                <p className="truncate text-[11px] text-brand-100">Live listings • FAQ • AI helper</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant chat"
              className="rounded-lg p-1.5 text-brand-100 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              <X className="h-5 w-5" />
            </button>
          </header>
          <div className="flex min-h-0 flex-1 flex-col">
            <AssistantChat compact autoFocus />
          </div>
        </section>
      )}

      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Bechedaw Assistant"
          aria-haspopup="dialog"
          className="fixed bottom-5 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-900/25 transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 sm:right-6"
        >
          <Bot className="h-5 w-5" />
          <span className="hidden sm:inline">Ask Assistant</span>
        </button>
      )}
    </>
  );
}
