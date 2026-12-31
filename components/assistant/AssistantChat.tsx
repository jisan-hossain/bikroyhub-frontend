"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bot, RotateCcw, Send, ShoppingBag, Sparkles, User } from "lucide-react";
import ListingCard from "@/components/listings/ListingCard";
import { apiFetch } from "@/lib/api";
import { inputClass, primaryButtonClass } from "@/lib/ui";
import type { Listing } from "@/lib/types";

export interface AssistantFaq {
  id?: string;
  question: string;
  answer: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  mode?: "marketplace" | "general" | "hybrid";
  source?: string;
  generalAdvice?: string;
  listings?: Listing[];
  faqs?: AssistantFaq[];
  notice?: string;
  categories?: string[];
}

interface HistoryItem {
  role: "user" | "assistant";
  content: string;
}

interface FailedRequest {
  content: string;
  history: HistoryItem[];
  message: string;
}

interface AssistantResponse {
  mode?: "marketplace" | "general" | "hybrid";
  reply: string;
  generalAdvice?: string;
  listings?: Listing[];
  faqs?: AssistantFaq[];
  suggestedCategories?: string[];
  source?: string;
  notice?: string;
  message?: string;
}

const suggestions = [
  "Laptop under 70000 taka",
  "How do refunds work?",
  "Tips for inspecting a used phone before buying",
  "Compare SSD vs HDD for a student laptop",
];

const greeting: ChatMessage = {
  role: "assistant",
  content:
    "Hi! I'm Bechedaw Assistant. Ask me to find real active listings by product, budget or location, get official answers about buying, selling, delivery or refunds, or ask any general tech, comparison or shopping question.",
};

const STORAGE_KEY = "bechedaw-assistant-history";

// Restores the conversation when the chat drawer/page is reopened in the same tab.
function loadSavedMessages(): ChatMessage[] | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const safe = parsed
      .filter(
        (item) =>
          item &&
          (item.role === "user" || item.role === "assistant") &&
          typeof item.content === "string",
      )
      .slice(-12);
    return safe.length ? safe : null;
  } catch {
    return null;
  }
}

export default function AssistantChat({
  compact = false,
  autoFocus = false,
}: {
  compact?: boolean;
  autoFocus?: boolean;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([greeting]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [failed, setFailed] = useState<FailedRequest | null>(null);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = loadSavedMessages();
    if (saved) setMessages(saved);
    setHistoryLoaded(true);
  }, []);

  useEffect(() => {
    if (!historyLoaded) return;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-12)));
    } catch {
      // Storage can be unavailable in private mode; chat still works in memory.
    }
  }, [messages, historyLoaded]);

  useEffect(() => {
    let active = true;
    apiFetch<{ configured: boolean }>("/api/ai/status", { auth: false })
      .then((data) => active && setConfigured(Boolean(data.configured)))
      .catch(() => active && setConfigured(null));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, busy, failed]);

  async function runRequest(content: string, history: HistoryItem[]) {
    setBusy(true);
    setFailed(null);
    try {
      const data = await apiFetch<AssistantResponse>("/api/ai/assistant", {
        method: "POST",
        body: { message: content, history },
        auth: false,
        timeout: 95000,
      });
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: data.reply || "Here is what I found.",
          mode: data.mode,
          source: data.source,
          generalAdvice: data.generalAdvice || "",
          // Only real listings returned by the backend are ever rendered.
          listings: data.listings || [],
          faqs: data.faqs || [],
          notice: data.notice,
          categories: data.suggestedCategories || [],
        },
      ]);
    } catch (error) {
      setFailed({
        content,
        history,
        message:
          error instanceof Error
            ? `Sorry, I could not complete that search: ${error.message}`
            : "Sorry, something went wrong. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || busy) return;
    const history: HistoryItem[] = messages
      .filter((message) => message.content)
      .slice(-6)
      .map((message) => ({ role: message.role, content: message.content }));
    setInput("");
    setMessages((current) => [...current, { role: "user", content }]);
    runRequest(content, history);
  }

  function retry() {
    if (!failed || busy) return;
    runRequest(failed.content, failed.history);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
        className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5"
      >
        {configured === false && (
          <p className="rounded-lg bg-gold-50 px-3 py-2 text-xs text-gold-800">
            Gemini AI is not configured on this server, so general AI answers are unavailable right now. You can still
            search real active listings and official FAQ answers.
          </p>
        )}

        {messages.map((message, index) => (
          <div key={index} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            {message.role === "assistant" && (
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                <Bot className="h-4 w-4" />
              </span>
            )}
            <div className={`min-w-0 ${compact ? "max-w-[88%]" : "max-w-[85%]"} ${message.role === "user" ? "order-first" : ""}`}>
              {message.role === "assistant" &&
                message.source === "gemini" &&
                message.mode === "general" &&
                (!message.listings || message.listings.length === 0) &&
                (!message.faqs || message.faqs.length === 0) && (
                  <p className="mb-1 inline-flex items-center gap-1 rounded-full border border-gold-200 bg-gold-50 px-2.5 py-0.5 text-[11px] font-semibold text-gold-800">
                    <Sparkles className="h-3 w-3" /> General AI Answer
                  </p>
                )}
              <div
                className={`whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-6 ${
                  message.role === "user"
                    ? "rounded-tr-sm bg-brand-600 text-white"
                    : "rounded-tl-sm bg-muted text-foreground"
                }`}
              >
                {message.content}
              </div>
              {message.notice && (
                <p
                  role="status"
                  className="mt-2 rounded-lg border border-gold-200 bg-gold-50 px-3 py-2 text-xs leading-5 text-gold-800"
                >
                  {message.notice}
                </p>
              )}
              {message.generalAdvice && (
                <div className="mt-2 rounded-xl border border-gold-200 bg-gold-50/70 px-3.5 py-2.5 text-sm">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gold-800">
                    <Sparkles className="h-3.5 w-3.5" /> General AI Advice
                  </p>
                  <p className="mt-1 whitespace-pre-line leading-6 text-foreground">{message.generalAdvice}</p>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    General guidance from Gemini — not verified against Bechedaw&apos;s listing database.
                  </p>
                </div>
              )}
              {message.faqs && message.faqs.length > 0 && (
                <div className="mt-2 space-y-2">
                  {message.faqs.map((faq, faqIndex) => (
                    <div
                      key={faq.id || faqIndex}
                      className="rounded-xl border border-brand-100 bg-brand-50 px-3.5 py-2.5 text-sm"
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-700">Official FAQ</p>
                      <p className="mt-0.5 font-semibold text-brand-900">{faq.question}</p>
                      <p className="mt-1 leading-6 text-foreground">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              )}
              {message.categories && message.categories.length > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Suggested categories: {message.categories.join(", ")}
                </p>
              )}
              {message.listings && message.listings.length > 0 && (
                <div className="mt-3">
                  <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                    <ShoppingBag className="h-3 w-3" /> Live from Bechedaw
                  </p>
                  <div className={`grid gap-4 ${compact ? "grid-cols-1" : "sm:grid-cols-2"}`}>
                    {message.listings.map((listing) => (
                      <ListingCard key={listing._id} listing={listing} />
                    ))}
                  </div>
                </div>
              )}
            </div>
            {message.role === "user" && (
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                <User className="h-4 w-4" />
              </span>
            )}
          </div>
        ))}

        {busy && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
            Thinking &amp; checking active listings...
          </div>
        )}

        {failed && !busy && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
          >
            <span className="min-w-0 flex-1 break-words">{failed.message}</span>
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 transition hover:bg-red-100"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retry
            </button>
          </div>
        )}
      </div>

      <div className="border-t border-border bg-card p-3 sm:p-4">
        {messages.length <= 1 && !failed && (
          <div className="mb-3 flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => send(suggestion)}
                disabled={busy}
                className="rounded-full border border-border bg-background px-3 py-1.5 text-left text-xs text-muted-foreground transition hover:border-brand-500 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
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
            placeholder="Ask about listings, budgets, FAQs, or any general question..."
            maxLength={1000}
            className={`${inputClass} min-w-0 flex-1`}
            aria-label="Message the assistant"
            autoFocus={autoFocus}
          />
          <button type="submit" disabled={busy || !input.trim()} className={primaryButtonClass}>
            <Send className="h-4 w-4" /> <span className="hidden sm:inline">Send</span>
          </button>
        </form>
        {compact ? (
          <p className="mt-2 text-[11px] text-muted-foreground">
            Live listing cards come from Bechedaw&apos;s database; general AI tips are labeled separately. Always check
            the listing page before paying.
          </p>
        ) : (
          <p className="mt-2 text-[11px] text-muted-foreground">
            Product cards are always real active listings from Bechedaw.com and FAQ cards use official site policy.
            General AI advice is labeled separately. Always check the listing page before paying.{" "}
            <Link href="/listings" className="font-semibold text-brand-600 hover:underline">
              Browse all listings
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
