"use client";

import { useEffect, useRef } from "react";
import { X, Check, Clock, Users, CalendarPlus, Lock, CreditCard, ChevronLeft, Loader2, Hourglass, Sparkles } from "lucide-react";
import {
  fmtDay,
  fmtMoney,
  fmtTime,
  sessionBooked,
  slotOpen,
  slotTimes,
  takenSpots,
  type BookingVertical,
  type DayOption,
} from "@/lib/booking-demos";

// Geometry on the 1280×800 canvas (the camera uses these too).
export const PANEL = { x: 852, y: 84, w: 400, h: 600 };
export const LAUNCH = { x: 1090, y: 702, w: 162, h: 50 };

export type StepId = "service" | "time" | "session" | "spot" | "details" | "pay" | "done";

export type BookingState = {
  open: boolean;
  stepIndex: number;
  serviceId: string | null;
  addOns: string[];
  staffId: string; // "any" or a staff id
  dayIndex: number;
  time: string | null;
  sessionId: string | null;
  spot: number | null;
  packageOn: boolean;
  fields: Record<string, string>;
  paying: boolean;
};

export const EMPTY_BOOKING: BookingState = {
  open: false,
  stepIndex: 0,
  serviceId: null,
  addOns: [],
  staffId: "any",
  dayIndex: 1,
  time: null,
  sessionId: null,
  spot: null,
  packageOn: false,
  fields: {},
  paying: false,
};

export const CONTACT_FIELDS = [
  { key: "name", label: "Full name", placeholder: "Your name" },
  { key: "email", label: "Email", placeholder: "you@example.com" },
  { key: "phone", label: "Mobile", placeholder: "(555) 000-0000" },
];

/** Derived facts about the current booking: steps, pricing, availability. */
export function deriveBooking(v: BookingVertical, s: BookingState, days: DayOption[], protect: { slot?: string; sessionId?: string; spot?: number }) {
  const day = days[s.dayIndex] ?? days[0];
  const service = v.services.find((x) => x.id === s.serviceId) ?? null;
  const sessions = (v.sessions ?? []).map((t) => {
    const booked = sessionBooked(v, t, day.key, t.id === protect.sessionId);
    return { ...t, booked, left: Math.max(0, t.capacity - booked), full: booked >= t.capacity };
  });
  const session = sessions.find((x) => x.id === s.sessionId) ?? null;
  const waitlist = v.mode === "class" && !!session?.full;

  let steps: StepId[];
  if (v.mode === "appointment") steps = ["service", "time", "details", "pay", "done"];
  else if (waitlist) steps = ["session", "details", "done"];
  else steps = v.spotPicker ? ["session", "spot", "details", "pay", "done"] : ["session", "details", "pay", "done"];

  const addOns = (v.addOns ?? []).filter((a) => s.addOns.includes(a.id));
  let total = 0;
  const lines: { label: string; amount: number }[] = [];
  if (service) {
    lines.push({ label: service.name, amount: service.price });
    addOns.forEach((a) => lines.push({ label: `+ ${a.name}`, amount: a.price }));
  }
  if (session && !waitlist) {
    lines.push({ label: session.name, amount: session.price });
    if (s.packageOn && v.package) lines.push({ label: `${v.package.label} (per session)`, amount: -v.package.discount });
  }
  total = lines.reduce((a, l) => a + l.amount, 0);
  const due = v.payment.deposit && total > 0 ? Math.min(v.payment.deposit, total) : total;

  const staff = v.staff?.find((x) => x.id === s.staffId) ?? null;
  const when = v.mode === "appointment" ? (s.time ? `${fmtDay(day.date)} · ${fmtTime(s.time)}` : null) : session ? `${fmtDay(day.date)} · ${fmtTime(session.time)}` : null;
  const taken = session && v.spotPicker ? takenSpots(v, session, session.booked, day.key, protect.spot) : new Set<number>();

  return { day, service, sessions, session, waitlist, steps, lines, total, due, staff, when, taken, addOnsChosen: addOns };
}

type Derived = ReturnType<typeof deriveBooking>;

type Props = {
  v: BookingVertical;
  s: BookingState;
  d: Derived;
  days: DayOption[];
  interactive: boolean;
  protectSlot?: string;
  launcherPressed: boolean;
  onChange: (patch: Partial<BookingState>) => void;
  onNext: () => void;
  onBack: () => void;
  onToggle: () => void;
  onRestart: () => void;
};

const STEP_TITLES: Record<StepId, string> = {
  service: "Choose a service",
  time: "Pick a time",
  session: "Pick a session",
  spot: "Choose your bike",
  details: "Your details",
  pay: "Secure checkout",
  done: "Confirmed",
};

export function canContinue(v: BookingVertical, s: BookingState, d: Derived): boolean {
  const step = d.steps[s.stepIndex];
  if (step === "service") return !!s.serviceId;
  if (step === "time") return !!s.time;
  if (step === "session") return !!s.sessionId;
  if (step === "spot") return s.spot !== null;
  if (step === "details") {
    const keys = [...CONTACT_FIELDS.map((f) => f.key), ...v.extraFields.filter((f) => f.options).map((f) => f.key)];
    if (v.id === "soccer") keys.push("athlete");
    return keys.every((k) => (s.fields[k] ?? "").trim()) && /\S+@\S+\.\S+/.test(s.fields.email ?? "");
  }
  return true;
}

export default function BookingWidget({ v, s, d, days, interactive, protectSlot, launcherPressed, onChange, onNext, onBack, onToggle, onRestart }: Props) {
  const c = v.site.colors;
  const step = d.steps[s.stepIndex];
  const bodyRef = useRef<HTMLDivElement>(null);
  const display = v.site.serif ? "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif" : "var(--font-display), system-ui, sans-serif";
  const ok = canContinue(v, s, d);
  const visibleSteps = d.steps.filter((x) => x !== "done");
  const progress = step === "done" ? 1 : (s.stepIndex + 1) / (visibleSteps.length + 1);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [step]);

  const primaryLabel =
    step === "pay"
      ? s.paying
        ? "Processing…"
        : `Pay ${fmtMoney(d.due)}`
      : step === "details" && d.waitlist
        ? "Join waitlist"
        : step === "done"
          ? "Book another"
          : "Continue";

  const set = (patch: Partial<BookingState>) => interactive && onChange(patch);

  return (
    <>
      {/* Launcher */}
      <button
        type="button"
        data-demo="launch"
        onClick={onToggle}
        disabled={!interactive}
        className="absolute flex items-center justify-center gap-2 rounded-full text-[15px] font-semibold shadow-2xl transition-transform duration-200"
        style={{
          left: LAUNCH.x,
          top: LAUNCH.y,
          width: LAUNCH.w,
          height: LAUNCH.h,
          background: c.primary,
          color: c.primaryInk,
          transform: launcherPressed ? "scale(0.92)" : "scale(1)",
          cursor: interactive ? "pointer" : "default",
        }}
      >
        {s.open ? <X className="h-5 w-5" /> : <CalendarPlus className="h-5 w-5" />}
        {s.open ? "Close" : "Book now"}
      </button>

      {/* Panel */}
      <div
        className="absolute flex flex-col overflow-hidden rounded-[22px] bg-white text-neutral-900"
        style={{
          left: PANEL.x,
          top: PANEL.y,
          width: PANEL.w,
          height: PANEL.h,
          boxShadow: "0 24px 70px -12px rgba(0,0,0,0.45), 0 0 0 1px rgba(0,0,0,0.06)",
          transformOrigin: "bottom right",
          transition: "opacity 260ms ease, transform 320ms cubic-bezier(.2,.9,.3,1.2)",
          opacity: s.open ? 1 : 0,
          transform: s.open ? "scale(1)" : "scale(0.88) translateY(24px)",
          pointerEvents: s.open ? "auto" : "none",
          fontFamily: "var(--font-body), system-ui, sans-serif",
        }}
      >
        {/* Header */}
        <div className="border-b border-neutral-100 px-5 pb-3 pt-4">
          <div className="flex items-center gap-3">
            {s.stepIndex > 0 && step !== "done" ? (
              <button type="button" onClick={() => interactive && onBack()} className="-ml-1 rounded-full p-1 text-neutral-500 hover:bg-neutral-100" aria-label="Back">
                <ChevronLeft className="h-5 w-5" />
              </button>
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-xl text-[13px] font-bold" style={{ background: c.primary, color: c.primaryInk, fontFamily: display }}>
                {v.site.logoMark}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                {step === "done" ? v.business : `Step ${s.stepIndex + 1} of ${visibleSteps.length}`}
              </div>
              <div className="text-[17px] font-semibold leading-tight" style={{ fontFamily: display }}>
                {step === "done" && d.waitlist ? "You're on the waitlist" : STEP_TITLES[step]}
              </div>
            </div>
            <button type="button" onClick={() => interactive && onToggle()} className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100" aria-label="Close booking">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-neutral-100">
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress * 100}%`, background: c.primary }} />
          </div>
        </div>

        {/* Body */}
        <div ref={bodyRef} className="flex-1 overflow-y-auto px-5 py-4" style={{ background: "#fafafa" }}>
          {step === "service" && (
            <div className="space-y-2.5" data-demo="region-list">
              {v.services.map((sv) => {
                const on = s.serviceId === sv.id;
                return (
                  <button
                    key={sv.id}
                    type="button"
                    data-demo={`service-${sv.id}`}
                    onClick={() => set({ serviceId: sv.id })}
                    className="booking-pop w-full rounded-2xl border bg-white p-3.5 text-left transition-all"
                    style={{ borderColor: on ? c.primary : "#ececec", boxShadow: on ? `0 0 0 2px ${c.primary}33` : "none" }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-[14.5px] font-semibold">
                          {sv.name}
                          {sv.tag && (
                            <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: `${c.accent}33`, color: c.ink }}>
                              {sv.tag}
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-[12.5px] text-neutral-500">{sv.blurb}</div>
                        <div className="mt-1.5 flex items-center gap-1 text-[12px] text-neutral-500">
                          <Clock className="h-3 w-3" /> {sv.minutes} min
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[15px] font-semibold">{fmtMoney(sv.price)}</div>
                        <div
                          className="mt-2 ml-auto flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors"
                          style={{ borderColor: on ? c.primary : "#d4d4d4", background: on ? c.primary : "transparent" }}
                        >
                          {on && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
              {v.addOns && (
                <div className="pt-1">
                  <div className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-neutral-400">Add a little extra</div>
                  <div className="flex flex-wrap gap-2">
                    {v.addOns.map((a) => {
                      const on = s.addOns.includes(a.id);
                      return (
                        <button
                          key={a.id}
                          type="button"
                          data-demo={`addon-${a.id}`}
                          onClick={() => set({ addOns: on ? s.addOns.filter((x) => x !== a.id) : [...s.addOns, a.id] })}
                          className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-all"
                          style={{ borderColor: on ? c.primary : "#e5e5e5", background: on ? `${c.primary}12` : "#fff", color: on ? c.primary : "#404040" }}
                        >
                          {on ? <Check className="h-3 w-3" /> : <span className="text-[13px] leading-none">+</span>}
                          {a.name} · {fmtMoney(a.price)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {step === "time" && (
            <div className="space-y-4">
              <div data-demo="region-top" className="space-y-3">
                <div>
                  <div className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-neutral-400">{v.staffLabel}</div>
                  <div className="flex gap-2">
                    {[{ id: "any", name: "Any", role: "First available", color: "#a3a3a3" }, ...(v.staff ?? [])].map((st) => {
                      const on = s.staffId === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          data-demo={`staff-${st.id}`}
                          onClick={() => set({ staffId: st.id, time: null })}
                          className="flex flex-1 flex-col items-center gap-1 rounded-xl border bg-white px-1 py-2 transition-all"
                          style={{ borderColor: on ? c.primary : "#ececec", boxShadow: on ? `0 0 0 2px ${c.primary}33` : "none" }}
                        >
                          <span className="flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-bold text-white" style={{ background: st.color }}>
                            {st.id === "any" ? <Users className="h-4 w-4" /> : st.name[0]}
                          </span>
                          <span className="text-[12px] font-semibold">{st.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <DayStrip days={days} v={v} value={s.dayIndex} onPick={(i) => set({ dayIndex: i, time: null })} />
              </div>
              <div data-demo="region-slots">
                <div className="mb-2 flex items-center justify-between text-[12px]">
                  <span className="font-semibold uppercase tracking-wider text-neutral-400">{fmtDay(d.day.date, "long")}</span>
                  <span className="text-neutral-400">{d.service?.minutes} min</span>
                </div>
                {d.day.closed ? (
                  <div className="rounded-xl border border-dashed border-neutral-200 py-6 text-center text-[13px] text-neutral-400">Closed this day</div>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {slotTimes(v).map((t) => {
                      const open = slotOpen(v, s.staffId, d.day.key, t, protectSlot);
                      const on = s.time === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          data-demo={`slot-${t}`}
                          disabled={!open}
                          onClick={() => set({ time: t })}
                          className="rounded-lg border py-2 text-[12.5px] font-medium tabular-nums transition-all disabled:cursor-not-allowed"
                          style={
                            on
                              ? { background: c.primary, borderColor: c.primary, color: c.primaryInk }
                              : open
                                ? { background: "#fff", borderColor: "#e5e5e5", color: "#262626" }
                                : { background: "#f5f5f5", borderColor: "#f0f0f0", color: "#c4c4c4", textDecoration: "line-through" }
                          }
                        >
                          {fmtTime(t).replace(" ", " ")}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === "session" && (
            <div className="space-y-3">
              <DayStrip days={days} v={v} value={s.dayIndex} onPick={(i) => set({ dayIndex: i, sessionId: null, spot: null })} />
              <div className="space-y-2" data-demo="region-list">
                {d.day.closed ? (
                  <div className="rounded-xl border border-dashed border-neutral-200 py-6 text-center text-[13px] text-neutral-400">No sessions this day</div>
                ) : (
                  d.sessions.map((ss) => {
                    const on = s.sessionId === ss.id;
                    const pct = (ss.booked / ss.capacity) * 100;
                    return (
                      <button
                        key={ss.id}
                        type="button"
                        data-demo={`session-${ss.id}`}
                        onClick={() => set({ sessionId: ss.id, spot: null })}
                        className="booking-pop w-full rounded-2xl border bg-white p-3 text-left transition-all"
                        style={{ borderColor: on ? c.primary : "#ececec", boxShadow: on ? `0 0 0 2px ${c.primary}33` : "none" }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-14 shrink-0 text-center">
                            <div className="text-[14px] font-bold tabular-nums">{fmtTime(ss.time).split(" ")[0]}</div>
                            <div className="text-[10.5px] font-semibold text-neutral-400">{fmtTime(ss.time).split(" ")[1]}</div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[14px] font-semibold">{ss.name}</div>
                            <div className="text-[12px] text-neutral-500">
                              {ss.lead} · {ss.minutes} min{ss.note ? ` · ${ss.note}` : ""}
                            </div>
                            <div className="mt-1.5 flex items-center gap-2">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-100">
                                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: ss.full ? "#a3a3a3" : ss.left <= 2 ? "#f97316" : c.primary }} />
                              </div>
                              <span className="text-[11px] font-semibold tabular-nums" style={{ color: ss.full ? "#737373" : ss.left <= 2 ? "#ea580c" : "#525252" }}>
                                {ss.full ? "Full" : ss.capacity === 1 ? "Open" : `${ss.left} left`}
                              </span>
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <div className="text-[14px] font-semibold">{fmtMoney(ss.price)}</div>
                            {ss.full && <div className="mt-0.5 text-[10.5px] font-semibold text-neutral-500">Waitlist</div>}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
              {v.package && d.session && !d.waitlist && (
                <button
                  type="button"
                  data-demo="package"
                  onClick={() => set({ packageOn: !s.packageOn })}
                  className="flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all"
                  style={{ borderColor: s.packageOn ? c.accent : "#ececec", background: s.packageOn ? `${c.accent}14` : "#fff" }}
                >
                  <span className="relative h-5 w-9 shrink-0 rounded-full transition-colors" style={{ background: s.packageOn ? c.accent : "#d4d4d4" }}>
                    <span className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all" style={{ left: s.packageOn ? 18 : 2 }} />
                  </span>
                  <span className="text-[13px]">
                    <span className="font-semibold">{v.package.label}</span>
                    <span className="text-neutral-500"> · save {fmtMoney(v.package.discount)} every session</span>
                  </span>
                </button>
              )}
            </div>
          )}

          {step === "spot" && v.spotPicker && (
            <div data-demo="region-spots">
              <div className="mx-auto mb-4 w-40 rounded-b-2xl py-1.5 text-center text-[11px] font-semibold uppercase tracking-widest text-white" style={{ background: "#262626" }}>
                Instructor · {d.session?.lead}
              </div>
              <div className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(${v.spotPicker.cols}, minmax(0, 1fr))` }}>
                {Array.from({ length: v.spotPicker.rows * v.spotPicker.cols }, (_, i) => i + 1).map((n) => {
                  const taken = d.taken.has(n);
                  const on = s.spot === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      data-demo={`spot-${n}`}
                      disabled={taken}
                      onClick={() => set({ spot: n })}
                      className="flex aspect-square items-center justify-center rounded-full border-2 text-[12px] font-bold transition-all disabled:cursor-not-allowed"
                      style={
                        on
                          ? { background: c.primary, borderColor: c.primary, color: c.primaryInk, transform: "scale(1.1)" }
                          : taken
                            ? { background: "#e5e5e5", borderColor: "#e5e5e5", color: "#a3a3a3" }
                            : { background: "#fff", borderColor: "#d4d4d4", color: "#404040" }
                      }
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 flex justify-center gap-4 text-[11.5px] text-neutral-500">
                <Legend color="#fff" border="#d4d4d4" label="Open" />
                <Legend color="#e5e5e5" border="#e5e5e5" label="Taken" />
                <Legend color={c.primary} border={c.primary} label="Yours" />
              </div>
            </div>
          )}

          {step === "details" && (
            <div className="space-y-3" data-demo="region-form">
              {d.waitlist && (
                <div className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[12.5px] text-amber-800">
                  <Hourglass className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  This session is full. Join the waitlist and we&apos;ll text you the moment a spot opens.
                </div>
              )}
              {[...(v.id === "soccer" ? v.extraFields.slice(0, 1) : []), ...CONTACT_FIELDS].map((f) => (
                <Field key={f.key} f={f} value={s.fields[f.key] ?? ""} interactive={interactive} onChange={(val) => onChange({ fields: { ...s.fields, [f.key]: val } })} />
              ))}
              <div className="grid grid-cols-2 gap-3">
                {v.extraFields
                  .filter((f) => f.options)
                  .map((f) => (
                    <SelectField key={f.key} f={f} value={s.fields[f.key] ?? ""} interactive={interactive} onChange={(val) => onChange({ fields: { ...s.fields, [f.key]: val } })} />
                  ))}
              </div>
              {v.extraFields
                .filter((f) => !f.options && !(v.id === "soccer" && f.key === "athlete"))
                .map((f) => (
                  <Field key={f.key} f={f} value={s.fields[f.key] ?? ""} interactive={interactive} onChange={(val) => onChange({ fields: { ...s.fields, [f.key]: val } })} />
                ))}
            </div>
          )}

          {step === "pay" && (
            <div className="space-y-3" data-demo="region-pay">
              <div className="rounded-2xl border border-neutral-200 bg-white p-4">
                <div className="mb-2 text-[13px] font-semibold">{d.when}</div>
                {d.staff && <div className="mb-2 text-[12.5px] text-neutral-500">with {d.staff.name}</div>}
                <div className="space-y-1.5 border-t border-neutral-100 pt-2">
                  {d.lines.map((l) => (
                    <div key={l.label} className="flex justify-between text-[13px]">
                      <span className={l.amount < 0 ? "text-emerald-700" : "text-neutral-600"}>{l.label}</span>
                      <span className={`tabular-nums ${l.amount < 0 ? "text-emerald-700" : ""}`}>{l.amount < 0 ? `−${fmtMoney(-l.amount)}` : fmtMoney(l.amount)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-neutral-100 pt-1.5 text-[14px] font-semibold">
                    <span>Total</span>
                    <span className="tabular-nums">{fmtMoney(d.total)}</span>
                  </div>
                  {v.payment.deposit && (
                    <div className="flex justify-between text-[13px] font-semibold" style={{ color: c.primary }}>
                      <span>Due today (deposit)</span>
                      <span className="tabular-nums">{fmtMoney(d.due)}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-white p-4">
                <div className="mb-2 flex items-center justify-between text-[12px] font-semibold uppercase tracking-wider text-neutral-400">
                  Card
                  <span className="flex items-center gap-1 normal-case tracking-normal">
                    <Lock className="h-3 w-3" /> Secure
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2.5 text-[14px] tabular-nums text-neutral-700">
                  <CreditCard className="h-4 w-4 text-neutral-400" /> 4242 4242 4242 4242
                  <span className="ml-auto text-neutral-400">12/29</span>
                </div>
                <div className="mt-2 text-[11px] text-neutral-400">Demo checkout · no card is charged</div>
              </div>
              <p className="px-1 text-[11.5px] leading-relaxed text-neutral-500">{v.payment.policy}</p>
            </div>
          )}

          {step === "done" && (
            <div className="flex flex-col items-center pt-2 text-center" data-demo="region-done">
              <div className="booking-check mb-3 flex h-16 w-16 items-center justify-center rounded-full" style={{ background: d.waitlist ? "#fef3c7" : `${c.primary}1a` }}>
                {d.waitlist ? <Hourglass className="h-8 w-8 text-amber-600" /> : <Check className="h-8 w-8" style={{ color: c.primary }} strokeWidth={3} />}
              </div>
              <div className="text-[20px] font-semibold" style={{ fontFamily: display }}>
                {d.waitlist ? "We'll save you a spot" : `See you ${d.day ? fmtDay(d.day.date).split(",")[0] : ""}!`}
              </div>
              <p className="mt-1 text-[13px] text-neutral-500">
                {d.waitlist
                  ? `You're #1 on the waitlist. We'll text ${s.fields.phone || "you"} if a spot opens.`
                  : `Confirmation sent to ${s.fields.email || "your email"}.`}
              </p>
              <div className="mt-4 w-full rounded-2xl border border-neutral-200 bg-white p-4 text-left text-[13px]">
                <div className="font-semibold">{d.service?.name ?? d.session?.name}</div>
                <div className="mt-1 text-neutral-500">{d.when}</div>
                {d.staff && <div className="text-neutral-500">with {d.staff.name}</div>}
                {d.session && <div className="text-neutral-500">with {d.session.lead}{s.spot ? ` · Bike ${s.spot}` : ""}</div>}
                {s.fields.athlete && <div className="text-neutral-500">Player: {s.fields.athlete}</div>}
                <div className="mt-2 text-neutral-500">{v.site.address}</div>
              </div>
              {!d.waitlist && (
                <div className="mt-3 flex w-full gap-2">
                  <span className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white py-2.5 text-[12.5px] font-medium">
                    <CalendarPlus className="h-3.5 w-3.5" /> Add to calendar
                  </span>
                  <span className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white py-2.5 text-[12.5px] font-medium">
                    <Sparkles className="h-3.5 w-3.5" /> Manage booking
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 border-t border-neutral-100 bg-white px-5 py-3.5">
          <div className="min-w-0 flex-1 text-[12px] leading-tight">
            {step === "done" ? (
              <span className="text-neutral-400">Powered by TMT Tech Solutions</span>
            ) : (
              <>
                <div className="truncate font-semibold text-neutral-800">{d.service?.name ?? d.session?.name ?? "Nothing selected yet"}</div>
                <div className="truncate text-neutral-500">{d.when ?? "Choose an option"}{d.total > 0 && !d.waitlist ? ` · ${fmtMoney(d.total)}` : ""}</div>
              </>
            )}
          </div>
          <button
            type="button"
            data-demo="next"
            disabled={!ok || s.paying}
            onClick={() => (step === "done" ? interactive && onRestart() : interactive && onNext())}
            className="flex shrink-0 items-center gap-1.5 rounded-xl px-5 py-3 text-[14px] font-semibold transition-all disabled:opacity-40"
            style={{ background: c.primary, color: c.primaryInk }}
          >
            {s.paying && <Loader2 className="h-4 w-4 animate-spin" />}
            {step === "pay" && !s.paying && <Lock className="h-3.5 w-3.5" />}
            {primaryLabel}
          </button>
        </div>
      </div>
    </>
  );
}

function DayStrip({ days, v, value, onPick }: { days: DayOption[]; v: BookingVertical; value: number; onPick: (i: number) => void }) {
  const c = v.site.colors;
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {days.map((d, i) => {
        const on = value === i;
        return (
          <button
            key={d.key}
            type="button"
            data-demo={`day-${i}`}
            disabled={d.closed}
            onClick={() => onPick(i)}
            className="flex flex-col items-center rounded-xl border py-1.5 transition-all disabled:cursor-not-allowed"
            style={
              on
                ? { background: c.primary, borderColor: c.primary, color: c.primaryInk }
                : d.closed
                  ? { background: "#f5f5f5", borderColor: "#f0f0f0", color: "#c4c4c4" }
                  : { background: "#fff", borderColor: "#e5e5e5", color: "#262626" }
            }
          >
            <span className="text-[10px] font-semibold uppercase opacity-70">{i === 0 ? "Today" : d.date.toLocaleDateString("en-US", { weekday: "short" })}</span>
            <span className="text-[15px] font-bold tabular-nums">{d.date.getDate()}</span>
          </button>
        );
      })}
    </div>
  );
}

function Field({ f, value, interactive, onChange }: { f: { key: string; label: string; placeholder: string }; value: string; interactive: boolean; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-semibold text-neutral-600">{f.label}</span>
      <input
        data-demo={`field-${f.key}`}
        value={value}
        readOnly={!interactive}
        tabIndex={interactive ? 0 : -1}
        maxLength={120}
        onChange={(e) => onChange(e.target.value)}
        placeholder={f.placeholder}
        className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-[16px] text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400"
      />
    </label>
  );
}

function SelectField({ f, value, interactive, onChange }: { f: { key: string; label: string; placeholder: string; options?: string[] }; value: string; interactive: boolean; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-semibold text-neutral-600">{f.label}</span>
      <select
        data-demo={`field-${f.key}`}
        value={value}
        disabled={!interactive}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-[16px] text-neutral-900 outline-none disabled:opacity-100"
      >
        <option value="">{f.placeholder}</option>
        {f.options?.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

function Legend({ color, border, label }: { color: string; border: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-3 w-3 rounded-full border-2" style={{ background: color, borderColor: border }} />
      {label}
    </span>
  );
}
