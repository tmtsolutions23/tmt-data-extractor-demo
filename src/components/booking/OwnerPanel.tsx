"use client";

import { useEffect, useRef } from "react";
import { LayoutDashboard, CalendarDays, Zap, CheckCircle2, Mail, MessageSquare, CreditCard, UserPlus, Timer, Hourglass, Star, type LucideIcon } from "lucide-react";
import { fmtDay, fmtMoney, fmtTime, type BookingVertical } from "@/lib/booking-demos";

export type AutomationKind = "hold" | "profile" | "payment" | "email" | "sms" | "waitlist" | "review";

export type Automation = { id: number; kind: AutomationKind; text: string; at: string };

const ICONS: Record<AutomationKind, LucideIcon> = {
  hold: Timer,
  profile: UserPlus,
  payment: CreditCard,
  email: Mail,
  sms: MessageSquare,
  waitlist: Hourglass,
  review: Star,
};

export type NewBooking = { time: string; client: string; what: string; staff?: string; amount: number; waitlist: boolean };

type Props = {
  v: BookingVertical;
  day: Date;
  automations: Automation[];
  booking: NewBooking | null;
};

export default function OwnerPanel({ v, day, automations, booking }: Props) {
  const confirmed = booking && !booking.waitlist;
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scrollRef.current;
    if (el && automations.length) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [automations.length]);
  const rows = [
    ...v.owner.seeds.map((s) => ({ ...s, isNew: false, waitlist: false })),
    ...(booking ? [{ time: booking.time, client: booking.client, what: booking.what, staff: booking.staff, isNew: true, waitlist: booking.waitlist }] : []),
  ].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-navy-900/70 backdrop-blur">
      <div className="border-b border-white/[0.06] px-5 py-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-400/90">
          <LayoutDashboard className="h-3.5 w-3.5" />
          Behind the scenes
        </div>
        <h3 className="mt-1 text-base font-bold text-slate-100" style={{ fontFamily: "var(--font-display)" }}>
          What {v.short} sees
        </h3>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Kpi label="This week" value={String(v.owner.weekBookings + (confirmed ? 1 : 0))} bump={!!confirmed} />
          <Kpi label="Revenue" value={fmtMoney(v.owner.weekRevenue + (confirmed ? booking.amount : 0))} bump={!!confirmed} />
          <Kpi label="Booked" value={`${Math.min(100, v.owner.utilization + (confirmed ? 1 : 0))}%`} bump={!!confirmed} />
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        <section>
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <CalendarDays className="h-3.5 w-3.5" /> {fmtDay(day)}
          </div>
          <div className="space-y-1.5">
            {rows.map((r) => (
              <div
                key={`${r.time}-${r.client}`}
                className={`flex items-center gap-2.5 rounded-lg border px-3 py-1.5 text-[12px] ${
                  r.isNew
                    ? r.waitlist
                      ? "intake-msg-in border-amber-400/40 bg-amber-400/[0.08]"
                      : "intake-msg-in border-emerald-400/40 bg-emerald-400/[0.08]"
                    : "border-white/[0.06] bg-navy-800/30"
                }`}
              >
                <span className="w-[3.6rem] shrink-0 font-mono text-[11px] tabular-nums text-slate-400">{fmtTime(r.time)}</span>
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-medium text-slate-200">{r.client}</span>
                  <span className="text-slate-500">
                    {" · "}
                    {r.what}
                    {r.staff ? ` · ${r.staff}` : ""}
                  </span>
                </span>
                {r.isNew && (
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${r.waitlist ? "bg-amber-400/20 text-amber-300" : "bg-emerald-400/20 text-emerald-300"}`}>
                    {r.waitlist ? "WAITLIST" : "NEW"}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <Zap className="h-3.5 w-3.5" /> Automations
          </div>
          {automations.length === 0 ? (
            <p className="rounded-lg border border-dashed border-white/[0.08] px-3 py-4 text-center text-[12.5px] text-slate-500">
              Waiting for a booking…
            </p>
          ) : (
            <ol className="space-y-1.5">
              {automations.map((a) => {
                const Icon = ICONS[a.kind];
                return (
                  <li key={a.id} className="intake-msg-in flex items-start gap-2.5 rounded-lg bg-white/[0.03] px-3 py-2 text-[12px]">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-amber-500/10 text-amber-400">
                      <Icon className="h-3 w-3" />
                    </span>
                    <span className="flex-1 leading-snug text-slate-300">{a.text}</span>
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}

function Kpi({ label, value, bump }: { label: string; value: string; bump: boolean }) {
  return (
    <div className={`rounded-lg border px-2.5 py-2 transition-colors duration-700 ${bump ? "border-emerald-400/30 bg-emerald-400/[0.06]" : "border-white/[0.06] bg-navy-800/40"}`}>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</div>
      <div key={value} className="intake-msg-in text-[15px] font-bold tabular-nums text-slate-100">
        {value}
      </div>
    </div>
  );
}
