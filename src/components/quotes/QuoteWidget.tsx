"use client";

/* eslint-disable @next/next/no-img-element -- user photos and canvas art */

import { useEffect, useRef } from "react";
import { X, Check, Camera, Upload, ScanSearch, Loader2, CalendarCheck2, MessageSquare, ChevronLeft, Calculator, Sparkles, Info } from "lucide-react";
import { money, type Estimate, type QuoteVertical } from "@/lib/quote-demos";

export const QPANEL = { x: 852, y: 84, w: 400, h: 600 };
export const QLAUNCH = { x: 1082, y: 702, w: 170, h: 50 };

export type QuoteStep = "service" | "details" | "photo" | "contact" | "analyzing" | "estimate" | "booked";
export const QUOTE_STEPS: QuoteStep[] = ["service", "details", "photo", "contact", "analyzing", "estimate", "booked"];

export type QuoteState = {
  open: boolean;
  step: number;
  services: string[];
  answers: Record<string, string>;
  notes: string;
  photo: string | null;
  contact: { name: string; phone: string; address: string };
  shownObs: number;
  scanStage: number;
  estimate: Estimate | null;
  error: string | null;
};

export const EMPTY_QUOTE: QuoteState = {
  open: false,
  step: 0,
  services: [],
  answers: {},
  notes: "",
  photo: null,
  contact: { name: "", phone: "", address: "" },
  shownObs: 0,
  scanStage: 0,
  estimate: null,
  error: null,
};

const TITLES: Record<QuoteStep, string> = {
  service: "What do you need?",
  details: "A few quick details",
  photo: "Add a photo",
  contact: "Where should we send it?",
  analyzing: "Building your estimate",
  estimate: "Your instant estimate",
  booked: "You're all set",
};

const SCAN_STEPS = ["Reading your photo", "Estimating size and condition", "Pricing from our rate card"];

type Props = {
  v: QuoteVertical;
  s: QuoteState;
  interactive: boolean;
  launcherPressed: boolean;
  onChange: (patch: Partial<QuoteState>) => void;
  onNext: () => void;
  onBack: () => void;
  onToggle: () => void;
  onUpload: (f: File) => void;
  onRestart: () => void;
};

export function canContinue(v: QuoteVertical, s: QuoteState) {
  const step = QUOTE_STEPS[s.step];
  if (step === "service") return s.services.length > 0;
  if (step === "details") return v.questions.every((q) => s.answers[q.key]);
  if (step === "photo") return !!s.photo;
  if (step === "contact") return !!s.contact.name.trim() && s.contact.phone.replace(/\D/g, "").length >= 7;
  return true;
}

export default function QuoteWidget({ v, s, interactive, launcherPressed, onChange, onNext, onBack, onToggle, onUpload, onRestart }: Props) {
  const c = v.brand.colors;
  const step = QUOTE_STEPS[s.step];
  const bodyRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const display = v.brand.serif ? "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif" : "var(--font-display), system-ui, sans-serif";
  const set = (p: Partial<QuoteState>) => interactive && onChange(p);
  const ok = canContinue(v, s);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [step]);

  const primary =
    step === "contact" ? "See my estimate" : step === "estimate" ? (v.id === "cleaning" ? "Book first clean" : "Book free visit") : step === "booked" ? "Start a new quote" : step === "analyzing" ? "Analyzing…" : "Continue";

  return (
    <>
      <button
        type="button"
        data-demo="launch"
        onClick={onToggle}
        disabled={!interactive}
        className="absolute flex items-center justify-center gap-2 rounded-full text-[15px] font-semibold shadow-2xl transition-transform duration-200"
        style={{ left: QLAUNCH.x, top: QLAUNCH.y, width: QLAUNCH.w, height: QLAUNCH.h, background: c.primary, color: c.primaryInk, transform: launcherPressed ? "scale(0.92)" : "scale(1)", cursor: interactive ? "pointer" : "default" }}
      >
        {s.open ? <X className="h-5 w-5" /> : <Calculator className="h-5 w-5" />}
        {s.open ? "Close" : "Instant quote"}
      </button>

      <div
        className="absolute flex flex-col overflow-hidden rounded-[22px] bg-white text-neutral-900"
        style={{
          left: QPANEL.x,
          top: QPANEL.y,
          width: QPANEL.w,
          height: QPANEL.h,
          boxShadow: "0 24px 70px -12px rgba(0,0,0,0.45), 0 0 0 1px rgba(0,0,0,0.06)",
          transformOrigin: "bottom right",
          transition: "opacity 260ms ease, transform 320ms cubic-bezier(.2,.9,.3,1.2)",
          opacity: s.open ? 1 : 0,
          transform: s.open ? "scale(1)" : "scale(0.88) translateY(24px)",
          pointerEvents: s.open ? "auto" : "none",
          fontFamily: "var(--font-body), system-ui, sans-serif",
        }}
      >
        <div className="border-b border-neutral-100 px-5 pb-3 pt-4">
          <div className="flex items-center gap-3">
            {s.step > 0 && s.step < 4 ? (
              <button type="button" onClick={() => interactive && onBack()} className="-ml-1 rounded-full p-1 text-neutral-500 hover:bg-neutral-100" aria-label="Back">
                <ChevronLeft className="h-5 w-5" />
              </button>
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-xl text-[13px] font-bold" style={{ background: c.primary, color: c.primaryInk, fontFamily: display }}>
                {v.brand.logoMark}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">{s.step < 4 ? `Step ${s.step + 1} of 4` : `${v.brand.short} · Instant quote`}</div>
              <div className="text-[17px] font-semibold leading-tight" style={{ fontFamily: display }}>
                {TITLES[step]}
              </div>
            </div>
            <button type="button" onClick={() => interactive && onToggle()} className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100" aria-label="Close quote">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-neutral-100">
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(1, (s.step + 1) / 6) * 100}%`, background: c.primary }} />
          </div>
        </div>

        <div ref={bodyRef} className="flex-1 overflow-y-auto px-5 py-4" style={{ background: "#fafafa" }}>
          {step === "service" && (
            <div className="grid grid-cols-2 gap-2.5" data-demo="region-services">
              {v.services.map((sv) => {
                const on = s.services.includes(sv.id);
                return (
                  <button
                    key={sv.id}
                    type="button"
                    data-demo={`service-${sv.id}`}
                    onClick={() => set({ services: on ? s.services.filter((x) => x !== sv.id) : [...s.services, sv.id] })}
                    className="booking-pop flex min-h-[72px] items-start justify-between gap-2 rounded-2xl border bg-white p-3 text-left text-[13.5px] font-semibold transition-all"
                    style={{ borderColor: on ? c.primary : "#ececec", boxShadow: on ? `0 0 0 2px ${c.primary}33` : "none" }}
                  >
                    {sv.name}
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2" style={{ borderColor: on ? c.primary : "#d4d4d4", background: on ? c.primary : "transparent" }}>
                      {on && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
              <p className="col-span-2 mt-1 flex items-center gap-1.5 text-[12px] text-neutral-500">
                <Info className="h-3.5 w-3.5" /> Pick everything you&apos;re thinking about.
              </p>
            </div>
          )}

          {step === "details" && (
            <div className="space-y-4" data-demo="region-details">
              {v.questions.map((q) => (
                <div key={q.key}>
                  <div className="mb-1.5 text-[12px] font-semibold uppercase tracking-wider text-neutral-400">{q.label}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {q.options.map((o, i) => {
                      const on = s.answers[q.key] === o;
                      return (
                        <button
                          key={o}
                          type="button"
                          data-demo={`opt-${q.key}-${i}`}
                          onClick={() => set({ answers: { ...s.answers, [q.key]: o } })}
                          className="rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-all"
                          style={on ? { background: c.primary, borderColor: c.primary, color: c.primaryInk } : { background: "#fff", borderColor: "#e5e5e5", color: "#404040" }}
                        >
                          {o}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold uppercase tracking-wider text-neutral-400">Anything else? (optional)</span>
                <textarea
                  data-demo="field-notes"
                  value={s.notes}
                  readOnly={!interactive}
                  maxLength={500}
                  rows={2}
                  onChange={(e) => onChange({ notes: e.target.value })}
                  placeholder="Goals, timing, access, pets…"
                  className="w-full resize-none rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-[16px] leading-snug outline-none placeholder:text-neutral-400 focus:border-neutral-400"
                />
              </label>
            </div>
          )}

          {step === "photo" && (
            <div className="space-y-3" data-demo="region-photo">
              <p className="text-[13px] text-neutral-600">
                <Camera className="mr-1 inline h-4 w-4 align-[-3px]" /> {v.photoHint}. Our AI uses it to size the job and spot anything that changes the price.
              </p>
              {s.photo ? (
                <div className="relative overflow-hidden rounded-2xl">
                  <img src={s.photo} alt="Your photo" className="h-52 w-full object-cover" />
                  <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white">
                    <Check className="h-3 w-3" /> Photo added
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    data-demo="photo-sample"
                    onClick={() => set({ photo: v.samplePhoto })}
                    className="overflow-hidden rounded-2xl border border-neutral-200 bg-white text-left"
                  >
                    <img src={v.samplePhoto} alt="" className="h-28 w-full object-cover" />
                    <div className="px-3 py-2 text-[12.5px] font-semibold">Use sample photo</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => interactive && fileRef.current?.click()}
                    className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-neutral-300 bg-white text-[12.5px] font-semibold text-neutral-600"
                  >
                    <Upload className="h-6 w-6 text-neutral-400" />
                    Upload yours
                    <span className="px-3 text-center text-[11px] font-normal text-neutral-400">JPEG or PNG · analyzed, never stored</span>
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUpload(f);
                      e.target.value = "";
                    }}
                  />
                </div>
              )}
              {s.photo && interactive && (
                <button type="button" onClick={() => onChange({ photo: null })} className="text-[12.5px] font-medium underline-offset-2 hover:underline" style={{ color: c.primary }}>
                  Choose a different photo
                </button>
              )}
            </div>
          )}

          {step === "contact" && (
            <div className="space-y-3" data-demo="region-contact">
              {(
                [
                  ["name", "Name", "Your name"],
                  ["phone", "Mobile", "(555) 000-0000"],
                  ["address", "Job address (optional)", "Street, town"],
                ] as const
              ).map(([key, label, ph]) => (
                <label key={key} className="block">
                  <span className="mb-1 block text-[12px] font-semibold text-neutral-600">{label}</span>
                  <input
                    data-demo={`field-${key}`}
                    value={s.contact[key]}
                    readOnly={!interactive}
                    maxLength={100}
                    onChange={(e) => onChange({ contact: { ...s.contact, [key]: e.target.value } })}
                    placeholder={ph}
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-[16px] outline-none placeholder:text-neutral-400 focus:border-neutral-400"
                  />
                </label>
              ))}
              <p className="text-[11.5px] text-neutral-400">We&apos;ll text you a copy of the estimate. No spam, ever.</p>
            </div>
          )}

          {step === "analyzing" && (
            <div data-demo="region-scan">
              <div className="relative overflow-hidden rounded-2xl">
                {s.photo && <img src={s.photo} alt="" className="h-48 w-full object-cover" />}
                {!s.error && <div className="quote-scan absolute inset-x-0 h-16" style={{ background: `linear-gradient(180deg, transparent, ${c.accent}88, transparent)` }} />}
                <div className="absolute inset-0 ring-2 ring-inset" style={{ ["--tw-ring-color" as string]: `${c.accent}aa` }} />
              </div>
              <div className="mt-3 space-y-1.5">
                {SCAN_STEPS.map((t, i) => (
                  <div key={t} className="flex items-center gap-2 text-[13px]" style={{ color: i <= s.scanStage ? "#262626" : "#a3a3a3" }}>
                    {i < s.scanStage || (s.estimate && i <= s.scanStage) ? (
                      <Check className="h-4 w-4 text-emerald-600" />
                    ) : i === s.scanStage && !s.error ? (
                      <Loader2 className="h-4 w-4 animate-spin" style={{ color: c.primary }} />
                    ) : (
                      <span className="h-4 w-4 rounded-full border-2 border-neutral-200" />
                    )}
                    {t}
                  </div>
                ))}
              </div>
              {s.estimate && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {s.estimate.observations.slice(0, s.shownObs).map((o) => (
                    <span key={o} className="intake-msg-in flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium" style={{ background: `${c.primary}12`, color: c.primary }}>
                      <ScanSearch className="h-3 w-3" /> {o}
                    </span>
                  ))}
                </div>
              )}
              {s.error && (
                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] text-red-700">
                  {s.error}
                  {interactive && (
                    <button type="button" onClick={onNext} className="ml-2 font-semibold underline">
                      Try again
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {step === "estimate" && s.estimate && (
            <div className="space-y-3" data-demo="region-estimate">
              <div className="rounded-2xl p-4 text-center" style={{ background: `${c.primary}0f` }}>
                <div className="text-[11.5px] font-semibold uppercase tracking-wider text-neutral-500">Estimated price</div>
                <div className="booking-check mt-1 text-[30px] font-bold tabular-nums leading-tight" style={{ fontFamily: display, color: c.primary }}>
                  {money(s.estimate.low)} – {money(s.estimate.high)}
                </div>
                <div className="mt-1 text-[12px] text-neutral-500">
                  {s.estimate.crew} · {s.estimate.confidence} confidence
                </div>
              </div>
              <div className="space-y-1.5 rounded-2xl border border-neutral-200 bg-white p-3.5">
                {s.estimate.lineItems.map((li) => (
                  <div key={li.label} className="flex justify-between gap-3 text-[12.5px]">
                    <span className="text-neutral-600">{li.label}</span>
                    <span className="shrink-0 tabular-nums text-neutral-800">
                      {money(li.low)}–{money(li.high)}
                    </span>
                  </div>
                ))}
              </div>
              {s.estimate.upsell && (
                <div className="flex gap-2 rounded-xl px-3 py-2.5 text-[12.5px]" style={{ background: `${c.accent}26` }}>
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: c.primary }} />
                  {s.estimate.upsell}
                </div>
              )}
              <ul className="space-y-0.5 px-1 text-[11.5px] text-neutral-500">
                {s.estimate.assumptions.map((a) => (
                  <li key={a}>· {a}</li>
                ))}
              </ul>
            </div>
          )}

          {step === "booked" && (
            <div className="flex flex-col items-center pt-4 text-center" data-demo="region-booked">
              <div className="booking-check mb-3 flex h-16 w-16 items-center justify-center rounded-full" style={{ background: `${c.primary}1a` }}>
                <CalendarCheck2 className="h-8 w-8" style={{ color: c.primary }} />
              </div>
              <div className="text-[20px] font-semibold" style={{ fontFamily: display }}>
                Request received!
              </div>
              <p className="mt-1 max-w-[280px] text-[13px] text-neutral-500">
                We&apos;ll text {s.contact.phone || "you"} within the hour to set up {v.visit} and lock in your price.
              </p>
              {s.estimate && (
                <div className="mt-4 w-full rounded-2xl border border-neutral-200 bg-white p-4 text-left text-[13px]">
                  <div className="font-semibold">
                    {money(s.estimate.low)} – {money(s.estimate.high)}
                  </div>
                  <div className="mt-0.5 text-neutral-500">{s.services.map((x) => v.services.find((sv) => sv.id === x)?.name).join(" · ")}</div>
                  {s.contact.address && <div className="text-neutral-500">{s.contact.address}</div>}
                </div>
              )}
              <div className="mt-3 flex items-center gap-1.5 text-[12px] text-neutral-500">
                <MessageSquare className="h-3.5 w-3.5" /> A copy of your estimate is on its way by text.
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 border-t border-neutral-100 bg-white px-5 py-3.5">
          <div className="min-w-0 flex-1 text-[12px] leading-tight text-neutral-500">
            {step === "estimate" ? "Final price confirmed on site." : step === "booked" ? "Powered by TMT Tech Solutions" : `${s.services.length} service${s.services.length === 1 ? "" : "s"} selected`}
          </div>
          <button
            type="button"
            data-demo="next"
            disabled={!ok || step === "analyzing"}
            onClick={() => (step === "booked" ? interactive && onRestart() : interactive && onNext())}
            className="flex shrink-0 items-center gap-1.5 rounded-xl px-5 py-3 text-[14px] font-semibold transition-all disabled:opacity-40"
            style={{ background: c.primary, color: c.primaryInk }}
          >
            {step === "analyzing" && <Loader2 className="h-4 w-4 animate-spin" />}
            {primary}
          </button>
        </div>
      </div>
    </>
  );
}
