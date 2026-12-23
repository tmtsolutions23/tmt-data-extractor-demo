"use client";

import { useState, type FormEvent } from "react";
import { Mail, MapPin, MessageSquare, CheckCircle2, Loader2, Send, Globe } from "lucide-react";

const SERVICE_OPTIONS = [
  "IT / Cyber / M365 / Meraki",
  "Web / Portal / Booking",
  "Workflow Automation / n8n",
  "AI / RAG / Doc Extraction",
  "Bilingual Growth & Intake",
] as const;

export default function ContactSection() {
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [town, setTown] = useState("");
  const [service, setService] = useState<string>(SERVICE_OPTIONS[0]);
  const [language, setLanguage] = useState<"en" | "es">("en");
  const [message, setMessage] = useState("");
  const [websiteHp, setWebsiteHp] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{ leadId: string | null } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          business,
          email,
          phone,
          town,
          service,
          language,
          message,
          website_hp: websiteHp,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please email info@tmtsolutions.tech.");
      } else {
        setSubmitted({ leadId: data.leadId ?? null });
      }
    } catch {
      setError("Network error. Please try again or email info@tmtsolutions.tech.");
    } finally {
      setSubmitting(false);
    }
  }

  function openChatbot() {
    window.dispatchEvent(new CustomEvent("tmt:open-chat"));
  }

  return (
    <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
      <div className="rounded-3xl border border-white/[0.08] bg-navy-900/50 p-6 sm:p-10 lg:p-12">
        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 items-start">
          {/* Left column: Direct info + positioning */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400 mb-3">
              Get Started
            </p>
            <h3
              className="text-3xl sm:text-4xl font-bold tracking-tight mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Let&apos;s talk about your
              <br />
              automation needs.
            </h3>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-6">
              Whether you need email security &amp; Microsoft 365 hardening, a
              modern booking site, n8n workflow automation, or AI document
              intake — I&apos;ll scope it clearly and build it right.
            </p>

            <div className="space-y-3 text-sm mb-6">
              <a
                href="mailto:info@tmtsolutions.tech"
                className="flex items-center gap-3 text-slate-300 hover:text-amber-400 transition-colors"
              >
                <span className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-amber-400" />
                </span>
                <span>info@tmtsolutions.tech</span>
              </a>
              <div className="flex items-center gap-3 text-slate-400">
                <span className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-slate-400" />
                </span>
                <span>TMT Tech Solutions LLC · Ossining, NY (Westchester County)</span>
              </div>
              <div className="flex items-center gap-3 text-slate-400">
                <span className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center shrink-0">
                  <Globe className="w-4 h-4 text-slate-400" />
                </span>
                <span>English &amp; Español (Bilingual support)</span>
              </div>
            </div>

            <button
              type="button"
              onClick={openChatbot}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-xs font-medium text-slate-300 hover:border-amber-500/40 hover:text-amber-300 transition-all cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-amber-400" />
              Prefer chat? Open the quick intake assistant
            </button>
          </div>

          {/* Right column: Contact form */}
          <div className="lg:col-span-3">
            {submitted ? (
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-6 sm:p-8 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
                <h4
                  className="text-xl font-bold text-slate-100 mb-2"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {language === "es" ? "¡Mensaje recibido!" : "Message received!"}
                </h4>
                <p className="text-sm text-slate-300 max-w-md mx-auto mb-4">
                  {language === "es"
                    ? "Gracias por escribir. Gihuber revisará tu solicitud y te responderá dentro de 1 día hábil."
                    : "Thanks for reaching out. I'll review your note and reply within 1 business day."}
                </p>
                {submitted.leadId && (
                  <p className="text-xs text-slate-500 mb-4">
                    Reference: {submitted.leadId}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(null);
                    setMessage("");
                  }}
                  className="text-xs font-medium text-amber-400 hover:text-amber-300 underline cursor-pointer"
                >
                  {language === "es" ? "Enviar otro mensaje" : "Send another message"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Honeypot */}
                <input
                  type="text"
                  name="website_hp"
                  value={websiteHp}
                  onChange={(e) => setWebsiteHp(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full rounded-xl border border-white/[0.1] bg-navy-950/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-amber-500/50 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Business / Firm
                    </label>
                    <input
                      type="text"
                      value={business}
                      onChange={(e) => setBusiness(e.target.value)}
                      placeholder="Acme Dental / Smith CPA"
                      className="w-full rounded-xl border border-white/[0.1] bg-navy-950/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-amber-500/50 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Email *
                    </label>
                    <input
                      type="email"
                      required={!phone.trim()}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full rounded-xl border border-white/[0.1] bg-navy-950/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-amber-500/50 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(914) 555-0199"
                      className="w-full rounded-xl border border-white/[0.1] bg-navy-950/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-amber-500/50 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Town / City
                    </label>
                    <input
                      type="text"
                      value={town}
                      onChange={(e) => setTown(e.target.value)}
                      placeholder="Ossining, NY"
                      className="w-full rounded-xl border border-white/[0.1] bg-navy-950/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-amber-500/50 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      What can I help with?
                    </label>
                    <select
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full rounded-xl border border-white/[0.1] bg-navy-950/90 px-3.5 py-2.5 text-sm text-slate-100 focus:border-amber-500/50 focus:outline-none"
                    >
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Preferred Language
                    </label>
                    <div className="grid grid-cols-2 rounded-xl border border-white/[0.1] bg-navy-950/70 p-1">
                      <button
                        type="button"
                        onClick={() => setLanguage("en")}
                        className={`py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                          language === "en"
                            ? "bg-amber-500 text-navy-950"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        onClick={() => setLanguage("es")}
                        className={`py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                          language === "es"
                            ? "bg-amber-500 text-navy-950"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        Español
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Project / Bottleneck Details *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Briefly describe what you're looking to automate, fix, or build (please avoid sensitive patient or client data)."
                    className="w-full rounded-xl border border-white/[0.1] bg-navy-950/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-amber-500/50 focus:outline-none resize-y"
                  />
                </div>

                {error && (
                  <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-2.5">
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-[11px] text-slate-500">
                    Please do not include sensitive patient, tax, or payment details here.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-navy-950 font-semibold text-sm transition-all shadow-[0_0_20px_rgba(251,191,36,0.15)] hover:shadow-[0_0_30px_rgba(251,191,36,0.25)] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send Inquiry
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
