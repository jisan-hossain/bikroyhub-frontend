import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { pageContainerClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";

export default function UnauthorizedPage() {
  return (
    <div className={`${pageContainerClass} py-20`}>
      <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-8 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-red-500" />
        <h1 className="mt-4 text-2xl font-bold">Unauthorized Access</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You do not have permission to view this page. Please login with the correct account role.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link href="/" className={primaryButtonClass}>Back to Home</Link>
          <Link href="/login" className={secondaryButtonClass}>Login</Link>
        </div>
      </div>
    </div>
  );
}
