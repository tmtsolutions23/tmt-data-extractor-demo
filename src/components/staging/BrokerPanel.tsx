"use client";

import { Building2, Sparkles, Clock, Users, CalendarCheck, Eye, MessageSquare } from "lucide-react";
import type { StagingVertical } from "@/lib/staging-demos";

export type BrokerEvent = {
  kind: "scan" | "render" | "lead" | "tour";
  text: string;
};

export default function BrokerPanel({
  v,
  events,
  live,
}: {
  v: StagingVertical;
  events: BrokerEvent[];
  live: boolean;
}) {
  const stats = [
    { icon: Building2, label: "Active Listings", val: v.broker.activeListings },
    { icon: Sparkles, label: "Staged (30d)", val: v.broker.stagedThisMonth + (events.some((e) => e.kind === "render") ? 1 : 0) },
    { icon: Clock, label: "Avg Days Saved", val: `${v.broker.avgDaysSaved}d` },
    { icon: Users, label: "Buyer Leads", val: v.broker.buyerInquiries + (events.some((e) => e.kind === "lead" || e.kind === "tour") ? 1 : 0) },
  ];

  return (
    <div className="flex flex-col rounded-2xl border border-white/[0.08] bg-navy-900/60 p-4 h-full">
      <div className="flex items-center justify-between border-b border-white/[0.06] pb-3 mb-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
            Brokerage Lead Panel
          </p>
          <p className="text-sm font-bold text-slate-100">{v.brand.business}</p>
          <p className="text-[11px] text-slate-400">{v.town} · Listing {v.listingPrice}</p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
            live
              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
              : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
          {live ? "Interactive" : "Walkthrough"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-xl border border-white/[0.06] bg-navy-950/60 p-2.5">
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mb-1">
                <Icon className="w-3 h-3 text-amber-400" />
                {s.label}
              </div>
              <p className="text-base font-bold text-slate-100" style={{ fontFamily: "var(--font-display)" }}>
                {s.val}
              </p>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
        Live Activity Feed
      </p>
      <div className="flex-1 space-y-2 overflow-y-auto min-h-[160px] pr-1">
        {events.length === 0 ? (
          <p className="text-xs text-slate-500 italic">
            Waiting for visitor to launch 3D room makeover...
          </p>
        ) : (
          events.map((ev, idx) => {
            const Icon =
              ev.kind === "tour"
                ? CalendarCheck
                : ev.kind === "lead"
                  ? MessageSquare
                  : ev.kind === "render"
                    ? Sparkles
                    : Eye;
            return (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-navy-950/50 p-2.5 text-xs text-slate-300"
              >
                <Icon className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>{ev.text}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
