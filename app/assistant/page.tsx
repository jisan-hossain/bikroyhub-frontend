"use client";

import { Bot } from "lucide-react";
import AssistantChat from "@/components/assistant/AssistantChat";
import { cardClass, pageContainerClass } from "@/lib/ui";

export default function AssistantPage() {
  return (
    <div className={`${pageContainerClass} py-8`}>
      <div className="mx-auto max-w-4xl">
        <div className="mb-5">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">AI Shopping Helper</p>
          <h1 className="mt-1 flex items-center gap-2 text-3xl font-bold">
            <Bot className="h-7 w-7 text-brand-600" /> Bechedaw Assistant
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Describe the product you need and get real, active listings from Bechedaw.com. No made-up products or prices.
          </p>
        </div>

        <div className={`${cardClass} flex h-[62vh] min-h-[420px] flex-col overflow-hidden p-0`}>
          <AssistantChat />
        </div>
      </div>
    </div>
  );
}
