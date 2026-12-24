"use client";

/* eslint-disable @next/next/no-img-element -- small decorative card photos */

import { useRef, useState } from "react";
import { Play, Sofa, UtensilsCrossed, Monitor, Trees, Camera, Box, CalendarCheck2, type LucideIcon } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StagingStage from "@/components/staging/StagingStage";
import { STAGING_VERTICALS } from "@/lib/staging-demos";

const ICONS: Record<string, LucideIcon> = {
  living: Sofa,
  kitchen: UtensilsCrossed,
  basement: Monitor,
  patio: Trees,
};

const STEPS = [
  {
    icon: Camera,
    title: "Snap or pick a room",
    body: "A seller or buyer picks a room photo, chooses a design style, and sets their listing goal.",
  },
  {
    icon: Box,
    title: "3D makeover & scope",
    body: "AI stages the room, compares Before & After in interactive 3D tilt, and estimates Westchester value-add.",
  },
  {
    icon: CalendarCheck2,
    title: "Qualified brokerage lead",
    body: "The agent gets the buyer's preferred style, budget comfort, and a booked showing request.",
  },
];

export default function StagingPage() {
  const [vertical, setVertical] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const launch = (id: string) => {
    setVertical(id);
    requestAnimationFrame(() => stageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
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
              Real Estate AI Demo
            </div>
            <h2
              className="mb-3 text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              AI 3D room makeovers
              <br />
              <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">
                from a single listing photo.
              </span>
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
              Pick a Westchester property scenario and watch a buyer or seller preview an interactive Before &amp; After 3D makeover while the brokerage captures a qualified showing lead. Then try it with a room photo of your own.
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 sm:px-6 sm:pb-24">
          <div
            className={`grid gap-3 ${vertical ? "grid-cols-2 sm:grid-cols-4" : "sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"}`}
            role="group"
            aria-label="Choose a real estate scenario"
          >
            {Object.values(STAGING_VERTICALS).map((v) => {
              const Icon = ICONS[v.id];
              const active = v.id === vertical;
              if (vertical) {
                return (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => launch(v.id)}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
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
                  onClick={() => launch(v.id)}
                  className="group relative flex min-h-[260px] flex-col overflow-hidden rounded-2xl border border-white/[0.08] text-left transition-all hover:-translate-y-0.5 hover:border-amber-500/40 cursor-pointer"
                >
                  <img
                    src={v.afterPhoto}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/75 to-navy-950/10" />
                  <div className="relative mt-auto p-5">
                    <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-amber-300/90">
                      <Icon className="h-3.5 w-3.5" /> {v.label}
                    </div>
                    <h3 className="mb-1 text-lg font-bold text-slate-100" style={{ fontFamily: "var(--font-display)" }}>
                      {v.cardTitle}
                    </h3>
                    <p className="mb-4 text-sm leading-relaxed text-slate-300/80">{v.cardBody}</p>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-400">
                      <Play className="h-3.5 w-3.5 fill-current" /> Launch demo
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {vertical ? (
            <div ref={stageRef} className="mt-6 scroll-mt-6">
              <StagingStage key={vertical} v={STAGING_VERTICALS[vertical]} />
            </div>
          ) : (
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {STEPS.map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.title} className="rounded-2xl border border-white/[0.06] bg-navy-900/40 p-5">
                    <Icon className="w-5 h-5 text-amber-400 mb-3" />
                    <h4 className="text-sm font-bold text-slate-100 mb-1" style={{ fontFamily: "var(--font-display)" }}>
                      {s.title}
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{s.body}</p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <Footer />
      </div>
    </div>
  );
}
