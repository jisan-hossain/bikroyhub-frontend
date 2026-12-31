import { pageContainerClass } from "@/lib/ui";

export default function TermsPage() {
  return (
    <div className={`${pageContainerClass} max-w-4xl py-12`}>
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Legal</p>
      <h1 className="mt-1 text-3xl font-bold">Terms &amp; Conditions</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: December 2026</p>
      <div className="mt-8 space-y-6 rounded-xl border border-border bg-card p-6 text-sm leading-7 text-muted-foreground">
        <section>
          <h2 className="text-base font-semibold text-foreground">1. Using Bechedaw.com</h2>
          <p>By creating an account or using this marketplace, you agree to provide accurate information and follow applicable laws in Bangladesh. You must not list stolen, illegal, counterfeit or prohibited items.</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">2. Buyer and Seller Responsibilities</h2>
          <p>Buyers must be authenticated to purchase. Sellers must obtain admin approval before listing products. Sellers are responsible for the accuracy of descriptions, images, pricing and delivery of sold items.</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">3. Payments and Refunds</h2>
          <p>Payments are processed through Stripe Checkout. Orders are marked paid only after server-side verification with Stripe. Eligible refunds are handled by an admin. Do not share payment credentials with anyone.</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">4. Reviews and Moderation</h2>
          <p>Only buyers with delivered orders may leave reviews. Admins may remove abusive or fraudulent content and suspend accounts that violate these terms.</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">5. Contact</h2>
          <p>For questions about these terms, email support@bechedaw.com.</p>
        </section>
      </div>
    </div>
  );
}
