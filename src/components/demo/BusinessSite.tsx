"use client";

/* eslint-disable @next/next/no-img-element -- fixed-size canvas art; next/image adds nothing here */

import { Star, MapPin, Clock, ArrowRight, Phone, type LucideIcon } from "lucide-react";
import { CANVAS_H, CANVAS_W } from "@/lib/demo-camera";

export type SiteBrand = {
  business: string;
  short: string;
  logoMark: string;
  logoSub: string;
  nav: string[];
  phone: string;
  navCta: string;
  eyebrow: string;
  headline: string;
  accent: string;
  subhead: string;
  primaryCta: string;
  secondaryCta: string;
  rating: string;
  reviews: string;
  address: string;
  hours: string;
  badgeLabel: string;
  badgeValue: string;
  photo: string;
  serif: boolean;
  colors: { bg: string; surface: string; ink: string; muted: string; primary: string; primaryInk: string; accent: string; line: string };
  cards: { icon: LucideIcon; title: string; body: string; meta?: string }[];
};

/** A fictional business website on the 1280×800 canvas: nav, hero copy, hero photo, three feature cards. */
export default function BusinessSite({ b }: { b: SiteBrand }) {
  const c = b.colors;
  const display = b.serif ? "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif" : "var(--font-display), system-ui, sans-serif";
  return (
    <div
      className="absolute inset-0 select-none overflow-hidden"
      style={{ width: CANVAS_W, height: CANVAS_H, background: c.bg, color: c.ink, fontFamily: "var(--font-body), system-ui, sans-serif" }}
      aria-hidden="true"
    >
      <div className="absolute left-0 right-0 top-0 flex items-center justify-between px-16" style={{ height: 76, borderBottom: `1px solid ${c.line}`, background: c.surface }}>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl text-[15px] font-bold" style={{ background: c.primary, color: c.primaryInk, fontFamily: display }}>
            {b.logoMark}
          </div>
          <div className="leading-tight">
            <div className="text-[19px] font-bold" style={{ fontFamily: display }}>
              {b.short}
            </div>
            <div className="text-[11px] uppercase tracking-[0.18em]" style={{ color: c.muted }}>
              {b.logoSub}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-9 text-[14px] font-medium" style={{ color: c.muted }}>
          {b.nav.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2 text-[14px] font-semibold">
            <Phone className="h-4 w-4" style={{ color: c.primary }} />
            {b.phone}
          </div>
          <div className="rounded-full px-5 py-2.5 text-[14px] font-semibold" style={{ background: c.primary, color: c.primaryInk }}>
            {b.navCta}
          </div>
        </div>
      </div>

      <div className="absolute" style={{ left: 64, top: 124, width: 560 }}>
        <div className="mb-5 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.14em]" style={{ background: `${c.accent}2e`, color: c.ink }}>
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.accent }} />
          {b.eyebrow}
        </div>
        <h2 className="text-[52px] leading-[1.04] tracking-tight" style={{ fontFamily: display, fontWeight: b.serif ? 600 : 800 }}>
          {b.headline}
          <br />
          <span style={{ color: c.primary }}>{b.accent}</span>
        </h2>
        <p className="mt-5 text-[16.5px] leading-relaxed" style={{ color: c.muted }}>
          {b.subhead}
        </p>
        <div className="mt-7 flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold" style={{ background: c.primary, color: c.primaryInk }}>
            {b.primaryCta} <ArrowRight className="h-4 w-4" />
          </div>
          <div className="rounded-full px-6 py-3.5 text-[15px] font-semibold" style={{ border: `1.5px solid ${c.line}`, background: c.surface }}>
            {b.secondaryCta}
          </div>
        </div>
        <div className="mt-7 flex items-center gap-6 text-[13px]" style={{ color: c.muted }}>
          <span className="flex items-center gap-1.5">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <b style={{ color: c.ink }}>{b.rating}</b> · {b.reviews}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4" style={{ color: c.primary }} /> {b.address}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" style={{ color: c.primary }} /> {b.hours}
          </span>
        </div>
      </div>

      <div className="absolute overflow-hidden rounded-[28px]" style={{ left: 652, top: 108, width: 564, height: 376, boxShadow: "0 30px 60px -30px rgba(0,0,0,0.45)" }}>
        <img src={b.photo} alt="" className="h-full w-full object-cover" draggable={false} />
        <div className="absolute left-5 top-5 flex items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-2.5 text-[#111] shadow-lg">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">{b.badgeLabel}</div>
            <div className="text-[13.5px] font-bold">{b.badgeValue}</div>
          </div>
        </div>
      </div>

      <div className="absolute flex gap-5" style={{ left: 64, top: 520 }}>
        {b.cards.map((k) => (
          <div key={k.title} className="rounded-2xl p-5" style={{ width: 316, height: 176, background: c.surface, border: `1px solid ${c.line}` }}>
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${c.primary}14`, color: c.primary }}>
              <k.icon className="h-5 w-5" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <div className="text-[17px] font-bold" style={{ fontFamily: display }}>
                {k.title}
              </div>
              {k.meta && (
                <div className="shrink-0 text-[13px] font-semibold" style={{ color: c.primary }}>
                  {k.meta}
                </div>
              )}
            </div>
            <div className="mt-1.5 text-[13.5px] leading-relaxed" style={{ color: c.muted }}>
              {k.body}
            </div>
          </div>
        ))}
      </div>

      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-16 text-[12px]" style={{ height: 44, borderTop: `1px solid ${c.line}`, color: c.muted, background: c.surface }}>
        <span>© 2026 {b.business}</span>
        <span>Demo site · fictional business created by TMT Tech Solutions</span>
      </div>
    </div>
  );
}
