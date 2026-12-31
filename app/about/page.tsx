import Link from "next/link";
import { BadgeCheck, Bot, HandHeart, ShieldCheck, Sparkles } from "lucide-react";
import { pageContainerClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";

const values = [
  {
    title: "Community First",
    text: "We help people across Bangladesh give pre-owned products a second life and save money while doing it.",
    icon: HandHeart,
  },
  {
    title: "Trust & Safety",
    text: "Seller applications and new listings are reviewed by admins before going live.",
    icon: ShieldCheck,
  },
  {
    title: "Verified Sellers",
    text: "Only approved seller accounts can list products and receive orders.",
    icon: BadgeCheck,
  },
  {
    title: "Smart Shopping",
    text: "Bechedaw Assistant helps you describe what you need and find real active listings.",
    icon: Bot,
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="border-b border-border bg-emerald-950 py-16 text-white">
        <div className={`${pageContainerClass} max-w-4xl`}>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-300">About Us</p>
          <h1 className="mt-2 text-4xl font-extrabold">Bechedaw.com — a trusted community marketplace</h1>
          <p className="mt-4 max-w-2xl text-emerald-50/85">
            Bechedaw.com helps people across Bangladesh buy and sell pre-owned products safely. We combine
            moderated listings, verified sellers and secure Stripe payments so every transaction is clear and reliable.
          </p>
        </div>
      </section>

      <section className={`${pageContainerClass} grid gap-8 py-14 lg:grid-cols-2`}>
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-xl font-bold">Our Mission</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Make local buying and selling simple, safe and trustworthy. We believe unused items deserve a second life,
            and buyers deserve honest listings and secure payments.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-xl font-bold">How We Keep It Safe</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
            <li>• Every new listing is reviewed by an admin before it becomes public.</li>
            <li>• Seller applications are checked and approved manually.</li>
            <li>• Payments are processed by Stripe and verified on our backend.</li>
            <li>• Reviews can only be submitted after an order is delivered.</li>
          </ul>
        </div>
      </section>

      <section className={`${pageContainerClass} pb-14`}>
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">What we stand for</p>
        <h2 className="mt-1 text-2xl font-bold">Our Values</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => {
            const Icon = value.icon;
            return (
              <div key={value.title} className="rounded-xl border border-border bg-card p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-3 font-semibold">{value.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{value.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className={`${pageContainerClass} pb-16`}>
        <div className="rounded-2xl bg-emerald-950 px-6 py-10 text-center text-white">
          <Sparkles className="mx-auto h-8 w-8 text-amber-400" />
          <h2 className="mt-3 text-2xl font-bold">Ready to buy or sell?</h2>
          <p className="mt-2 text-sm text-emerald-100/80">Join the Bechedaw community today.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/listings" className={primaryButtonClass}>
              Browse Listings
            </Link>
            <Link
              href="/become-seller"
              className="inline-flex items-center justify-center rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold hover:bg-white/10"
            >
              Become a Seller
            </Link>
            <Link href="/contact" className={secondaryButtonClass}>
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
