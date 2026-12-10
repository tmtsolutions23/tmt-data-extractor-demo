"use client";

import { useRef, useState } from "react";
import { Scale, Stethoscope, Home, Calculator, Play, MessageCircle, ListChecks, Send, type LucideIcon } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DemoStage from "@/components/intake/DemoStage";
import { VERTICALS } from "@/lib/intake-schemas";
import { SCRIPTS } from "@/lib/intake-scripts";

const ICONS: Record<string, LucideIcon> = {
  law: Scale,
  medical: Stethoscope,
  "real-estate": Home,
  cpa: Calculator,
};

const STEPS = [
  {
    icon: MessageCircle,
    title: "Lives on your website",
    body: "A chat widget in the corner of your site greets every visitor, day or night.",
  },
  {
    icon: ListChecks,
    title: "Asks the right questions",
    body: "It runs your intake conversationally and fills a structured form as it goes.",
  },
  {
    icon: Send,
    title: "Hands you a qualified lead",
    body: "Your team gets the full intake plus a summary, lead score and next step.",
  },
];

export default function IntakePage() {
  const [vertical, setVertical] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const launch = (id: string) => {
    setVertical(id);
    requestAnimationFrame(() =>
      stageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    );
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -right-[20%] -top-[40%] h-[800px] w-[800px] rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.06)_0%,transparent_70%)]" />
        <div className="absolute -bottom-[30%] -left-[20%] h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.05)_0%,transparent_70%)]" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header />

        <section className="mx-auto w-full max-w-7xl px-4 pb-6 pt-8 sm:px-6 sm:pb-8 sm:pt-12">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
              Live Demo
            </div>
            <h2
              className="mb-3 text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              An AI intake assistant
              <br />
              <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">
                on your website.
              </span>
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
              Pick an industry to watch it work on a sample client site: a visitor opens the chat, the assistant runs
              the full intake, and the firm gets a qualified lead. Then try it yourself.
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 sm:px-6 sm:pb-24">
          {/* Industry picker */}
          <div
            className={`grid gap-3 ${vertical ? "grid-cols-2 sm:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-4 sm:gap-4"}`}
            role="tablist"
            aria-label="Choose an industry"
          >
            {Object.values(VERTICALS).map((v) => {
              const Icon = ICONS[v.id];
              const active = v.id === vertical;
              if (vertical) {
                return (
                  <button
                    key={v.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => launch(v.id)}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                      active
                        ? "border-amber-500/40 bg-amber-500/10 text-amber-200"
                        : "border-white/[0.08] bg-navy-900/40 text-slate-400 hover:border-white/20 hover:text-slate-200"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate text-sm font-medium">{v.label}</span>
                  </button>
                );
              }
              return (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  aria-selected={false}
                  onClick={() => launch(v.id)}
                  className="group flex flex-col rounded-2xl border border-white/[0.08] bg-navy-900/40 p-5 text-left transition-all hover:-translate-y-0.5 hover:border-amber-500/30 hover:bg-navy-900/60 sm:p-6"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl"
                      style={{ background: `${v.site.colors.primary}33`, color: v.site.colors.accent }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{v.label}</span>
                  </div>
                  <h3
                    className="mb-1 text-lg font-bold text-slate-200 transition-colors group-hover:text-amber-300"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {v.cardTitle}
                  </h3>
                  <p className="mb-5 flex-1 text-sm leading-relaxed text-slate-500">{v.cardBody}</p>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-400">
                    <Play className="h-3.5 w-3.5 fill-current" /> Launch demo
                  </span>
                </button>
              );
            })}
          </div>

          {vertical && (
            <div ref={stageRef} className="mt-5 scroll-mt-4 sm:mt-6">
              <DemoStage key={vertical} config={VERTICALS[vertical]} script={SCRIPTS[vertical]} />
            </div>
          )}

          {/* How it works */}
          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.title} className="rounded-2xl border border-white/[0.06] bg-navy-900/30 p-5">
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
                    <s.icon className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-semibold text-slate-500">Step {i + 1}</span>
                </div>
                <h4 className="font-bold text-slate-200" style={{ fontFamily: "var(--font-display)" }}>
                  {s.title}
                </h4>
                <p className="mt-1 text-sm leading-relaxed text-slate-500">{s.body}</p>
              </div>
            ))}
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}
