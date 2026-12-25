import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ContactSection from "@/components/ContactSection";

const PRODUCTS = [
  {
    name: "Lib Alexandria",
    headline: "Document Q&A with cited sources",
    description:
      "Organizations upload their documents and ask questions in plain language. Answers come only from their own files with citations, row-level security, and MFA.",
    href: "https://libalexandria.org",
    domain: "libalexandria.org",
  },
  {
    name: "MSPSync",
    headline: "PSA-native knowledge for MSPs",
    description:
      "Connects ConnectWise, Autotask, IT Glue, and Zendesk so technicians get client-scoped answers inside Slack, Teams, or the web.",
    href: "https://mspsync.app",
    domain: "mspsync.app",
  },
  {
    name: "Card Dealer",
    headline: "Inventory and deal alerts for card dealers",
    description:
      "Tracks portfolio value and marketplace fees, scans eBay against market comps, and sends Email, Discord, and Slack alerts.",
    href: "https://card-dealer.app",
    domain: "card-dealer.app",
  },
];

const SERVICES = [
  {
    title: "IT, Email Security & Networking",
    description:
      "Microsoft 365 and Google Workspace migrations, DMARC/SPF/DKIM enforcement, MFA, and Cisco Meraki Wi-Fi and VLAN segmentation.",
    href: null,
    cta: null,
  },
  {
    title: "Websites, Portals & Online Booking",
    description:
      "Fast Next.js websites with self-service scheduling, Stripe payments, and mobile quote intake.",
    href: "/booking",
    cta: "Try booking demo",
  },
  {
    title: "Workflow Automation & Integrations",
    description:
      "n8n, Python, QuickBooks, and CRM integrations that automate follow-ups, reminders, and back-office handoffs.",
    href: null,
    cta: null,
  },
  {
    title: "AI Intake & Document Extraction",
    description:
      "Conversational client intake and PDF/form extraction that turns invoices, tax forms, and intake packets into structured data.",
    href: "/intake",
    cta: "Try intake demo",
  },
];

const DEMOS = [
  {
    href: "/intake",
    title: "Client Intake Chatbot",
    description:
      "A chat widget that qualifies leads conversationally and records structured intake fields. Law, medical, real estate, and CPA examples.",
  },
  {
    href: "/booking",
    title: "Online Booking & Payments",
    description:
      "A customer books, pays, and gets confirmed while the owner's schedule updates live. Training, salon, fitness, and spa examples.",
  },
  {
    href: "/quotes",
    title: "Instant Quotes",
    description:
      "A homeowner uploads a photo and gets an itemized estimate against a rate card in seconds. Landscaping, painting, roofing, and cleaning.",
  },
  {
    href: "/staging",
    title: "AI 3D Room Makeover",
    description:
      "A buyer or seller previews a before-and-after room makeover from a listing photo while the brokerage captures a showing lead.",
  },
];

const GITHUB_URL = "https://github.com/tmtsolutions23";

const OPEN_SOURCE = [
  {
    name: "meraki-msp-dashboard",
    title: "Meraki MSP Dashboard",
    description:
      "Multi-org Cisco Meraki monitoring for device, uplink, client, and license health, webhook alerts, and EOL replacement quotes.",
  },
  {
    name: "pi-learning",
    title: "Self-Learning AI Agent",
    description:
      "Gives a coding agent persistent memory across sessions, reusable skills, and an Obsidian knowledge vault.",
  },
  {
    name: "inkling-8gb",
    title: "Local AI on 8 GB GPUs",
    description:
      "Runs a 16.5 GB MoE model at 21 tokens/second on an 8 GB GPU through llama.cpp optimization and memory patches.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-12 sm:pb-16">
        <div className="max-w-3xl">
          <h2
            className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] mb-4"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Practical IT, automation, and AI systems for local businesses.
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-2xl mb-7">
            I&apos;m Gihuber Then, an IT and software engineer in Ossining, NY
            with 15+ years of enterprise infrastructure experience. I help
            Westchester businesses tighten email and network security, automate
            repetitive workflows, and ship custom web apps.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="#contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 font-semibold text-sm transition-colors"
            >
              Get in Touch
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="#demos"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/[0.1] bg-navy-900/60 text-slate-200 font-semibold text-sm hover:border-white/[0.2] transition-colors"
            >
              See Live Demos
            </Link>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
          <h3
            className="text-2xl sm:text-3xl font-bold tracking-tight mb-6"
            style={{ fontFamily: "var(--font-display)" }}
          >
            What I Build
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {SERVICES.map((service) => (
              <div
                key={service.title}
                className="rounded-2xl border border-white/[0.08] bg-navy-900/40 p-5 sm:p-6 flex flex-col"
              >
                <h4
                  className="text-base sm:text-lg font-bold mb-2 text-slate-100"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {service.title}
                </h4>
                <p className="text-sm text-slate-400 leading-relaxed flex-1">
                  {service.description}
                </p>
                {service.href && (
                  <Link
                    href={service.href}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300 mt-4 transition-colors"
                  >
                    {service.cta}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Demos */}
      <section id="demos" className="border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
          <div className="mb-6">
            <h3
              className="text-2xl sm:text-3xl font-bold tracking-tight mb-1.5"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Live Demos
            </h3>
            <p className="text-sm text-slate-400">
              Interactive workflows you can test right in the browser.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {DEMOS.map((demo) => (
              <Link
                key={demo.href}
                href={demo.href}
                className="group flex flex-col rounded-2xl border border-white/[0.08] bg-navy-900/50 p-5 sm:p-6 hover:border-amber-500/40 transition-colors"
              >
                <h4
                  className="text-base sm:text-lg font-bold mb-1.5 text-slate-100"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {demo.title}
                </h4>
                <p className="text-sm text-slate-400 mb-4 flex-1 leading-relaxed">
                  {demo.description}
                </p>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-400 group-hover:text-amber-300 transition-colors">
                  Launch demo
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Production Software */}
      <section className="border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
          <h3
            className="text-2xl sm:text-3xl font-bold tracking-tight mb-6"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Production Software
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            {PRODUCTS.map((product) => (
              <a
                key={product.name}
                href={product.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col rounded-2xl border border-white/[0.08] bg-navy-900/50 p-5 sm:p-6 hover:border-amber-500/40 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-amber-400">
                    {product.name}
                  </span>
                  <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition-colors" />
                </div>
                <h4
                  className="text-lg font-bold tracking-tight mb-2 text-slate-100"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {product.headline}
                </h4>
                <p className="text-sm text-slate-400 leading-relaxed mb-4 flex-1">
                  {product.description}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 group-hover:text-amber-300 transition-colors">
                  Visit {product.domain}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Open Source */}
      <section id="github" className="border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
            <h3
              className="text-2xl sm:text-3xl font-bold tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Open Source
            </h3>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-400 hover:text-amber-300 transition-colors"
            >
              All repositories on GitHub
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {OPEN_SOURCE.map((repo) => (
              <a
                key={repo.name}
                href={`${GITHUB_URL}/${repo.name}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col rounded-2xl border border-white/[0.08] bg-navy-900/40 p-5 sm:p-6 hover:border-amber-500/40 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4
                    className="text-base font-bold text-slate-100"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {repo.title}
                  </h4>
                  <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition-colors" />
                </div>
                <p className="text-sm text-slate-400 leading-relaxed flex-1">
                  {repo.description}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <ContactSection />

      <Footer />
    </div>
  );
}
