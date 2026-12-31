"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { cardClass, inputClass, labelClass, pageContainerClass, primaryButtonClass } from "@/lib/ui";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState("loading");
    setMessage("");
    try {
      const data = await apiFetch<{ message?: string }>("/api/contact", {
        method: "POST",
        body: form,
        auth: false,
      });
      setState("success");
      setMessage(data.message || "Message sent successfully");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Could not send message");
    }
  }

  return (
    <div className={`${pageContainerClass} py-12`}>
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Get in touch</p>
        <h1 className="mt-1 text-3xl font-bold">Contact Us</h1>
        <p className="mt-1 text-sm text-muted-foreground">Questions about buying, selling or payments? Send us a message.</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <form onSubmit={onSubmit} className={cardClass}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="contact-name">Name</label>
              <input id="contact-name" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass} htmlFor="contact-email">Email</label>
              <input id="contact-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
            </div>
          </div>
          <div className="mt-4">
            <label className={labelClass} htmlFor="contact-subject">Subject</label>
            <input id="contact-subject" required minLength={2} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className={inputClass} />
          </div>
          <div className="mt-4">
            <label className={labelClass} htmlFor="contact-message">Message</label>
            <textarea id="contact-message" required minLength={10} rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={inputClass} />
          </div>
          {message && (
            <p className={`mt-3 rounded-lg px-3 py-2 text-sm ${state === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>{message}</p>
          )}
          <button type="submit" disabled={state === "loading"} className={`${primaryButtonClass} mt-4`}>
            <Send className="h-4 w-4" /> {state === "loading" ? "Sending..." : "Send Message"}
          </button>
        </form>
        <div className="space-y-4">
          <div className={cardClass}>
            <Mail className="h-5 w-5 text-emerald-600" />
            <h2 className="mt-2 font-semibold">Email</h2>
            <p className="mt-1 text-sm text-muted-foreground">support@bechedaw.com</p>
          </div>
          <div className={cardClass}>
            <Phone className="h-5 w-5 text-emerald-600" />
            <h2 className="mt-2 font-semibold">Phone</h2>
            <p className="mt-1 text-sm text-muted-foreground">+880 1700-000000 (Sat–Thu, 10am–6pm)</p>
          </div>
          <div className={cardClass}>
            <MapPin className="h-5 w-5 text-emerald-600" />
            <h2 className="mt-2 font-semibold">Office</h2>
            <p className="mt-1 text-sm text-muted-foreground">Dhaka, Bangladesh</p>
          </div>
        </div>
      </div>
    </div>
  );
}
