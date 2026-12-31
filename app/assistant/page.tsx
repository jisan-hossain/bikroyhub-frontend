"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, User } from "lucide-react";
import ListingCard from "@/components/listings/ListingCard";
import { apiFetch } from "@/lib/api";
import { cardClass, inputClass, pageContainerClass, primaryButtonClass } from "@/lib/ui";
import type { Listing } from "@/lib/types";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  listings?: Listing[];
  notice?: string;
  categories?: string[];
}

const suggestions = [
  "Used smartphone under 20000 taka in Dhaka",
  "Books for programming under 1000",
  "Furniture for a small apartment",
];

interface AssistantResponse {
  reply: string;
  listings?: Listing[];
  suggestedCategories?: string[];
  source?: string;
  notice?: string;
  message?: string;
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm Bechedaw Assistant. Tell me what you're looking for, your budget and your location, and I'll search real active listings for you.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiFetch<{ configured: boolean }>("/api/ai/status", { auth: false })
      .then((data) => setConfigured(Boolean(data.configured)))
      .catch(() => setConfigured(null));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || busy) return;
    setInput("");
    setMessages((current) => [...current, { role: "user", content }]);
    setBusy(true);
    try {
      const history = messages
        .filter((message) => message.content)
        .slice(-6)
        .map((message) => ({ role: message.role, content: message.content }));
      const data = await apiFetch<AssistantResponse>("/api/ai/assistant", {
        method: "POST",
        body: { message: content, history },
        auth: false,
        timeout: 35000,
      });
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: data.reply || "Here is what I found.",
          listings: data.listings || [],
          notice: data.notice,
          categories: data.suggestedCategories || [],
        },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? `Sorry, I could not complete that search: ${error.message}`
              : "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`${pageContainerClass} py-8`}>
      <div className="mx-auto max-w-4xl">
        <div className="mb-5">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">AI Shopping Helper</p>
          <h1 className="mt-1 flex items-center gap-2 text-3xl font-bold">
            <Bot className="h-7 w-7 text-emerald-600" /> Bechedaw Assistant
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Describe the product you need and get real, active listings from Bechedaw.com. No made-up products or prices.
          </p>
          {configured === false && (
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Gemini AI is not configured on this server, so the assistant is using smart keyword search instead.
            </p>
          )}
        </div>

        <div className={`${cardClass} flex h-[62vh] min-h-[420px] flex-col p-0`}>
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
            {messages.map((message, index) => (
              <div key={index} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                {message.role === "assistant" && (
                  <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Bot className="h-4 w-4" />
                  </span>
                )}
                <div className={`max-w-[85%] ${message.role === "user" ? "order-first" : ""}`}>
                  <div
                    className={`whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-6 ${
                      message.role === "user"
                        ? "rounded-tr-sm bg-emerald-600 text-white"
                        : "rounded-tl-sm bg-muted text-foreground"
                    }`}
                  >
                    {message.content}
                  </div>
                  {message.notice && (
                    <p className="mt-1 text-xs text-amber-700">{message.notice}</p>
                  )}
                  {message.categories && message.categories.length > 0 && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Suggested categories: {message.categories.join(", ")}
                    </p>
                  )}
                  {message.listings && message.listings.length > 0 && (
                    <div className="mt-3 grid gap-4 sm:grid-cols-2">
                      {message.listings.map((listing) => (
                        <ListingCard key={listing._id} listing={listing} />
                      ))}
                    </div>
                  )}
                </div>
                {message.role === "user" && (
                  <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <User className="h-4 w-4" />
                  </span>
                )}
              </div>
            ))}
            {busy && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
                Searching active listings...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-border p-3 sm:p-4">
            {messages.length <= 1 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => send(suggestion)}
                    disabled={busy}
                    className="rounded-full border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground hover:border-emerald-500 hover:text-emerald-700"
                  >
                    <Sparkles className="mr-1 inline h-3 w-3" /> {suggestion}
                  </button>
                ))}
              </div>
            )}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                send();
              }}
              className="flex gap-2"
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="e.g. Looking for a used bicycle under 15000 in Dhaka"
                maxLength={1000}
                className={inputClass}
                aria-label="Message the assistant"
              />
              <button type="submit" disabled={busy || !input.trim()} className={primaryButtonClass}>
                <Send className="h-4 w-4" /> <span className="hidden sm:inline">Send</span>
              </button>
            </form>
            <p className="mt-2 text-[11px] text-muted-foreground">
              The assistant only recommends from available database listings. Always check the listing page before paying.{" "}
              <Link href="/listings" className="font-semibold text-emerald-600 hover:underline">
                Browse all listings
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
