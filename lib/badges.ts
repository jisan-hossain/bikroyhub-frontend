export const orderStatusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-sky-100 text-sky-700",
  shipped: "bg-violet-100 text-violet-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
  refunded: "bg-slate-200 text-slate-700",
};

export const paymentStatusStyles: Record<string, string> = {
  unpaid: "bg-amber-100 text-amber-800",
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-emerald-100 text-emerald-700",
  failed: "bg-red-100 text-red-700",
  refunded: "bg-slate-200 text-slate-700",
};

export const listingStatusStyles: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-700",
  pending: "bg-amber-100 text-amber-800",
  rejected: "bg-red-100 text-red-700",
  sold: "bg-slate-200 text-slate-700",
  cancelled: "bg-red-100 text-red-700",
};

export const userRoleStyles: Record<string, string> = {
  admin: "bg-violet-100 text-violet-700",
  seller: "bg-sky-100 text-sky-700",
  user: "bg-muted text-muted-foreground",
};

export const sellerStatusStyles: Record<string, string> = {
  approved: "bg-emerald-100 text-emerald-700",
  pending: "bg-amber-100 text-amber-800",
  rejected: "bg-red-100 text-red-700",
  none: "bg-muted text-muted-foreground",
};
