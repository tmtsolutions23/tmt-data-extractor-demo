"use client";

/* eslint-disable @next/next/no-img-element -- user photo thumbnail */

import { useEffect, useRef } from "react";
import { Inbox, CheckCircle2, MessageSquare, Database, Timer, CalendarCheck2, ScanSearch, type LucideIcon } from "lucide-react";
import { money, type QuoteVertical } from "@/lib/quote-demos";
import type { QuoteState } from "./QuoteWidget";

export type LeadEventKind = "sms" | "crm" | "follow" | "visit";
export type LeadEvent = { kind: LeadEventKind; text: string };
const ICONS: Record<LeadEventKind, LucideIcon> = { sms: MessageSquare, crm: Database, follow: Timer, visit: CalendarCheck2 };

type Props = { v: QuoteVertical; s: QuoteState; showLead: boolean; events: LeadEvent[] };

export default function LeadPanel({ v, s, showLead, events }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scrollRef.current;
    if (el && events.length) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [events.length]);

  const e = s.estimate && QUOTE_DONE(s) ? s.estimate : null;
  const mid = e ? Math.round((e.low + e.high) / 2) : 0;
  const score = e ? Math.min(98, 62 + (s.photo ? 10 : 0) + (s.contact.address ? 8 : 0) + Math.min(14, s.services.length * 4) + (e.confidence === "High" ? 4 : 0)) : 0;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-navy-900/70 backdrop-blur">
      <div className="border-b border-white/[0.06] px-5 py-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-400/90">
          <Inbox className="h-3.5 w-3.5" />
          Behind the scenes
        </div>
        <h3 className="mt-1 text-base font-bold text-slate-100" style={{ fontFamily: "var(--font-display)" }}>
          What {v.brand.short} sees
        </h3>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Kpi label="Leads (wk)" value={String(v.owner.leadsWeek + (showLead ? 1 : 0))} />
          <Kpi label="Quotes sent" value={String(v.owner.quotesSent + (e ? 1 : 0))} bump={!!e} />
          <Kpi label="Pipeline" value={money(v.owner.pipeline + mid)} bump={!!e} />
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {!showLead ? (
          <p className="rounded-lg border border-dashed border-white/[0.08] px-3 py-4 text-center text-[12.5px] text-slate-500">Waiting for a quote request…</p>
        ) : (
          <section className="intake-msg-in space-y-3 rounded-xl border border-white/[0.08] bg-navy-800/40 p-3.5">
            <div className="flex items-start gap-3">
              {s.photo && <img src={s.photo} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="truncate text-[13.5px] font-semibold text-slate-100">{s.contact.name || "New lead"}</div>
                  <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">NEW LEAD</span>
                </div>
                <div className="truncate text-[11.5px] text-slate-500">
                  {s.contact.phone}
                  {s.contact.address ? ` · ${s.contact.address}` : ""}
                </div>
                <div className="mt-1 truncate text-[11.5px] text-slate-400">{s.services.map((x) => v.services.find((sv) => sv.id === x)?.name).join(" · ")}</div>
              </div>
            </div>
            {e && (
              <div className="intake-msg-in space-y-2.5 border-t border-white/[0.06] pt-3">
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">AI estimate</div>
                    <div className="text-[17px] font-bold tabular-nums text-amber-300">
                      {money(e.low)} – {money(e.high)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">Lead score</div>
                    <div className="text-[17px] font-bold tabular-nums text-emerald-300">{score}</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11.5px]">
                  <div className="rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-slate-300">
                    <span className="block text-[10px] uppercase tracking-wider text-slate-500">Job value</span>
                    {money(mid)}
                  </div>
                  <div className="rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-slate-300">
                    <span className="block text-[10px] uppercase tracking-wider text-slate-500">Crew</span>
                    {e.crew}
                  </div>
                </div>
                <ul className="space-y-1">
                  {e.observations.map((o) => (
                    <li key={o} className="flex gap-1.5 text-[11.5px] leading-snug text-slate-400">
                      <ScanSearch className="mt-0.5 h-3 w-3 shrink-0 text-amber-400/80" /> {o}
                    </li>
                  ))}
                </ul>
                {s.notes && <p className="rounded-lg bg-white/[0.03] px-2.5 py-1.5 text-[11.5px] italic text-slate-400">&ldquo;{s.notes}&rdquo;</p>}
              </div>
            )}
          </section>
        )}

        {events.length > 0 && (
          <section>
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Automations</div>
            <ol className="space-y-1.5">
              {events.map((ev, i) => {
                const Icon = ICONS[ev.kind];
                return (
                  <li key={i} className="intake-msg-in flex items-start gap-2.5 rounded-lg bg-white/[0.03] px-3 py-2 text-[12px]">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-amber-500/10 text-amber-400">
                      <Icon className="h-3 w-3" />
                    </span>
                    <span className="flex-1 leading-snug text-slate-300">{ev.text}</span>
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        <section className="rounded-lg border border-white/[0.06] bg-navy-800/30 px-3 py-2.5 text-[11.5px] text-slate-500">
          Instant quotes this quarter close at <span className="font-semibold text-slate-300">{v.owner.closeRate}%</span>.
        </section>
      </div>
    </div>
  );
}

function QUOTE_DONE(s: QuoteState) {
  return s.step >= 5;
}

function Kpi({ label, value, bump }: { label: string; value: string; bump?: boolean }) {
  return (
    <div className={`rounded-lg border px-2.5 py-2 transition-colors duration-700 ${bump ? "border-emerald-400/30 bg-emerald-400/[0.06]" : "border-white/[0.06] bg-navy-800/40"}`}>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</div>
      <div key={value} className="intake-msg-in truncate text-[15px] font-bold tabular-nums text-slate-100">
        {value}
      </div>
    </div>
  );
}
