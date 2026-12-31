export const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60";

export const labelClass = "mb-1 block text-sm font-medium";

export const cardClass = "rounded-xl border border-border bg-card p-5 shadow-sm";

export const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60";

export const dangerButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60";

export const badgeClass =
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold";

export const pageContainerClass = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

export const CONDITION_OPTIONS = ["new", "like-new", "used", "refurbished"] as const;

export const ORDER_STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

export const PAYMENT_STATUS_OPTIONS = ["unpaid", "paid", "failed", "refunded"] as const;
