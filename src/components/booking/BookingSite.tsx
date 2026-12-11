"use client";

/* eslint-disable @next/next/no-img-element -- fixed-size canvas art; next/image adds nothing here */

import { Star, MapPin, Clock, ArrowRight, CalendarCheck2 } from "lucide-react";
import { CANVAS_H, CANVAS_W } from "@/lib/demo-camera";
import { fmtMoney, fmtTime, type BookingVertical } from "@/lib/booking-demos";

/** A fictional business website, laid out on the 1280×800 canvas. */
export default function BookingSite({ v }: { v: BookingVertical }) {
  const c = v.site.colors;
  const display = v.site.serif ? "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif" : "var(--font-display), system-ui, sans-serif";
  const priceList =
    v.mode === "appointment"
      ? v.services.slice(0, 3).map((s) => ({ name: s.name.replace(/ · \d+ min$/, ""), meta: `${s.minutes} min`, price: s.price }))
      : (v.sessions ?? []).slice(1, 4).map((s) => ({ name: s.name, meta: `${fmtTime(s.time)} · ${s.lead}`, price: s.price }));

  return (
    <div
      className="absolute inset-0 select-none overflow-hidden"
      style={{ width: CANVAS_W, height: CANVAS_H, background: c.bg, color: c.ink, fontFamily: "var(--font-body), system-ui, sans-serif" }}
      aria-hidden="true"
    >
      {/* Nav */}
      <div className="absolute left-0 right-0 top-0 flex items-center justify-between px-16" style={{ height: 76, borderBottom: `1px solid ${c.line}` }}>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl text-[15px] font-bold" style={{ background: c.primary, color: c.primaryInk, fontFamily: display }}>
            {v.site.logoMark}
          </div>
          <div className="leading-tight">
            <div className="text-[19px] font-bold" style={{ fontFamily: display }}>
              {v.short}
            </div>
            <div className="text-[11px] uppercase tracking-[0.18em]" style={{ color: c.muted }}>
              {v.site.logoSub}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-9 text-[14px] font-medium" style={{ color: c.muted }}>
          {v.site.nav.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-1.5 text-[13px]" style={{ color: c.muted }}>
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="font-semibold" style={{ color: c.ink }}>
              {v.site.rating}
            </span>
            · {v.site.reviews}
          </div>
          <div className="flex items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-semibold" style={{ background: c.primary, color: c.primaryInk }}>
            <CalendarCheck2 className="h-4 w-4" /> Book online
          </div>
        </div>
      </div>

      {/* Hero copy */}
      <div className="absolute" style={{ left: 64, top: 128, width: 540 }}>
        <div className="mb-5 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.14em]" style={{ background: `${c.accent}2e`, color: c.ink }}>
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.accent }} />
          {v.site.eyebrow}
        </div>
        <h2 className="text-[54px] leading-[1.03] tracking-tight" style={{ fontFamily: display, fontWeight: v.site.serif ? 600 : 800 }}>
          {v.site.headline}
          <br />
          <span style={{ color: c.primary }}>{v.site.accent}</span>
        </h2>
        <p className="mt-5 text-[16.5px] leading-relaxed" style={{ color: c.muted }}>
          {v.site.subhead}
        </p>
        <div className="mt-7 flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold" style={{ background: c.primary, color: c.primaryInk }}>
            Book now <ArrowRight className="h-4 w-4" />
          </div>
          <div className="rounded-full px-6 py-3.5 text-[15px] font-semibold" style={{ border: `1.5px solid ${c.line}`, background: c.surface }}>
            {v.site.secondaryCta}
          </div>
        </div>
        <div className="mt-7 flex items-center gap-6 text-[13px]" style={{ color: c.muted }}>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4" style={{ color: c.primary }} /> {v.site.address}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" style={{ color: c.primary }} /> {v.site.hours}
          </span>
        </div>
      </div>

      {/* Hero photo */}
      <div className="absolute overflow-hidden rounded-[28px]" style={{ left: 652, top: 108, width: 564, height: 376, boxShadow: "0 30px 60px -30px rgba(0,0,0,0.45)" }}>
        <img src={v.photos.hero} alt="" className="h-full w-full object-cover" draggable={false} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 55%, rgba(0,0,0,0.45))" }} />
        <div className="absolute left-5 top-5 flex items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-2.5 text-[#111] shadow-lg">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Next available</div>
            <div className="text-[13.5px] font-bold">{v.site.nextOpen}</div>
          </div>
        </div>
      </div>

      {/* Gallery + price list */}
      <div className="absolute flex gap-5" style={{ left: 64, top: 512 }}>
        {[
          { src: v.photos.a, cap: v.photos.aCaption },
          { src: v.photos.b, cap: v.photos.bCaption },
        ].map((p) => (
          <div key={p.src} className="relative overflow-hidden rounded-2xl" style={{ width: 250, height: 188 }}>
            <img src={p.src} alt="" className="h-full w-full object-cover" draggable={false} />
            <div className="absolute inset-x-0 bottom-0 px-4 pb-3 pt-8 text-[13px] font-semibold text-white" style={{ background: "linear-gradient(transparent, rgba(0,0,0,0.65))" }}>
              {p.cap}
            </div>
          </div>
        ))}
        <div className="rounded-2xl p-5" style={{ width: 456, height: 188, background: c.surface, border: `1px solid ${c.line}` }}>
          <div className="mb-3 flex items-center justify-between">
            <div className="text-[17px] font-bold" style={{ fontFamily: display }}>
              {v.mode === "appointment" ? "Services & prices" : "Today's schedule"}
            </div>
            <div className="text-[12px] font-semibold" style={{ color: c.primary }}>
              See all →
            </div>
          </div>
          <div className="space-y-2.5">
            {priceList.map((p) => (
              <div key={p.name} className="flex items-baseline gap-2 text-[14px]">
                <span className="font-medium">{p.name}</span>
                <span className="text-[12px]" style={{ color: c.muted }}>
                  {p.meta}
                </span>
                <span className="flex-1 border-b border-dotted" style={{ borderColor: c.line }} />
                <span className="font-semibold tabular-nums">{fmtMoney(p.price)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer strip */}
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-16 text-[12px]" style={{ height: 44, borderTop: `1px solid ${c.line}`, color: c.muted }}>
        <span>
          © 2026 {v.business}
        </span>
        <span>Demo site · fictional business created by TMT Tech Solutions</span>
      </div>
    </div>
  );
}
