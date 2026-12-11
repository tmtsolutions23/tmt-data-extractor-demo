"use client";

import { useEffect, useRef } from "react";
import { Headset, CalendarCheck2, MessageSquare, Siren, StickyNote, CreditCard, PhoneIncoming, Clock3, CheckCircle2, Sparkles, type LucideIcon } from "lucide-react";
import type { CallEvent, CallEventKind, CallOutcome, ReceptionVertical, Urgency } from "@/lib/receptionist-demos";
import { fmtDuration, type CallPhase } from "./PhoneWidget";

const ICONS: Record<CallEventKind, LucideIcon> = {
  calendar: CalendarCheck2,
  sms: MessageSquare,
  page: Siren,
  note: StickyNote,
  pay: CreditCard,
};

const URGENCY_STYLE: Record<Urgency, string> = {
  Routine: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  Soon: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  Urgent: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Emergency: "bg-red-500/15 text-red-300 border-red-500/30",
};

type Props = {
  v: ReceptionVertical;
  phase: CallPhase;
  seconds: number;
  callerLabel: string;
  tags: string[];
  events: CallEvent[];
  outcome: CallOutcome | null;
};

export default function CallPanel({ v, phase, seconds, callerLabel, tags, events, outcome }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scrollRef.current;
    if (el && (events.length || outcome)) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [events.length, outcome]);

  const called = phase !== "idle";
  const handled = !!outcome;
  const status =
    phase === "ringing" ? { label: "Ringing", cls: "bg-amber-400/20 text-amber-300" } : phase === "live" ? { label: "Live", cls: "bg-emerald-400/20 text-emerald-300" } : { label: "Completed", cls: "bg-slate-400/20 text-slate-300" };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-navy-900/70 backdrop-blur">
      <div className="border-b border-white/[0.06] px-5 py-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-400/90">
          <Headset className="h-3.5 w-3.5" />
          Behind the scenes
        </div>
        <h3 className="mt-1 text-base font-bold text-slate-100" style={{ fontFamily: "var(--font-display)" }}>
          What {v.brand.short} sees
        </h3>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Kpi label="Calls today" value={String(v.owner.callsToday + (called ? 1 : 0))} />
          <Kpi label="Answered" value="100%" />
          <Kpi label="Handled by AI" value={String(v.owner.booked + (handled ? 1 : 0))} bump={handled} />
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        <section>
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <PhoneIncoming className="h-3.5 w-3.5" /> {called ? "Current call" : "Waiting for a call"}
          </div>
          {called ? (
            <div className="intake-msg-in rounded-xl border border-white/[0.08] bg-navy-800/40 p-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[13.5px] font-semibold text-slate-100">{callerLabel}</div>
                  <div className="text-[11.5px] text-slate-500">
                    {v.callTime} · {v.callNote}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 font-mono text-[11.5px] tabular-nums text-slate-400">
                    <Clock3 className="h-3 w-3" />
                    {fmtDuration(seconds)}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${status.cls}`}>{status.label}</span>
                </div>
              </div>
              {tags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {tags.map((t) => (
                    <span key={t} className="intake-msg-in rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-300">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-white/[0.08] px-3 py-4 text-center text-[12.5px] text-slate-500">The line is open, 24/7.</p>
          )}
        </section>

        {events.length > 0 && (
          <section>
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Actions taken</div>
            <ol className="space-y-1.5">
              {events.map((e, i) => {
                const Icon = ICONS[e.kind];
                return (
                  <li key={i} className="intake-msg-in flex items-start gap-2.5 rounded-lg bg-white/[0.03] px-3 py-2 text-[12px]">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-amber-500/10 text-amber-400">
                      <Icon className="h-3 w-3" />
                    </span>
                    <span className="flex-1 leading-snug text-slate-300">{e.text}</span>
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {outcome && (
          <section className="intake-msg-in space-y-2.5 rounded-xl border border-amber-500/25 bg-gradient-to-br from-amber-500/[0.08] to-transparent p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                <Sparkles className="h-3.5 w-3.5" /> Call summary
              </div>
              <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${URGENCY_STYLE[outcome.urgency]}`}>{outcome.urgency}</span>
            </div>
            <div className="text-[14px] font-semibold text-slate-100">{outcome.outcome}</div>
            <p className="text-[12.5px] leading-relaxed text-slate-300">{outcome.summary}</p>
            {outcome.value && <div className="text-[12px] text-emerald-300">Value: {outcome.value}</div>}
          </section>
        )}

        <section>
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Earlier calls</div>
          <div className="space-y-1.5">
            {v.owner.recent.map((r) => (
              <div key={r.time} className="flex items-center gap-2.5 rounded-lg border border-white/[0.06] bg-navy-800/30 px-3 py-1.5 text-[12px]">
                <span className="w-16 shrink-0 font-mono text-[11px] text-slate-500">{r.time}</span>
                <span className="min-w-0 flex-1 truncate text-slate-300">{r.outcome}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Kpi({ label, value, bump }: { label: string; value: string; bump?: boolean }) {
  return (
    <div className={`rounded-lg border px-2.5 py-2 transition-colors duration-700 ${bump ? "border-emerald-400/30 bg-emerald-400/[0.06]" : "border-white/[0.06] bg-navy-800/40"}`}>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</div>
      <div key={value} className="intake-msg-in text-[15px] font-bold tabular-nums text-slate-100">
        {value}
      </div>
    </div>
  );
}
