"use client";

import {
  Scale,
  Users,
  Shield,
  FileText,
  Heart,
  CalendarDays,
  Baby,
  Home,
  KeyRound,
  TrendingUp,
  Calculator,
  Receipt,
  Briefcase,
  Stethoscope,
  Phone,
  Star,
  CheckCircle2,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import type { ServiceIcon, SiteContent } from "@/lib/intake-schemas";

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

const ICONS: Record<ServiceIcon, LucideIcon> = {
  scale: Scale,
  users: Users,
  shield: Shield,
  file: FileText,
  heart: Heart,
  calendar: CalendarDays,
  baby: Baby,
  home: Home,
  key: KeyRound,
  trending: TrendingUp,
  calculator: Calculator,
  receipt: Receipt,
  briefcase: Briefcase,
  stethoscope: Stethoscope,
};

/** A fictional client website, laid out on a fixed 1280×800 canvas. */
export default function MockSite({ site }: { site: SiteContent }) {
  const c = site.colors;
  const display = site.serif
    ? "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif"
    : "var(--font-display), system-ui, sans-serif";

  return (
    <div
      className="absolute inset-0 select-none"
      style={{ width: CANVAS_W, height: CANVAS_H, background: c.bg, color: c.ink, fontFamily: "var(--font-body), system-ui, sans-serif" }}
      aria-hidden="true"
    >
      {/* Nav */}
      <div
        className="absolute left-0 right-0 top-0 flex items-center justify-between px-16"
        style={{ height: 76, borderBottom: `1px solid ${c.line}`, background: c.surface }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-lg text-[15px] font-bold"
            style={{ width: 40, height: 40, background: c.primary, color: c.primaryInk, fontFamily: display }}
          >
            {site.logoMark}
          </div>
          <div className="leading-tight">
            <div className="text-[19px] font-bold" style={{ fontFamily: display }}>
              {site.logoText}
            </div>
            <div className="text-[11px] uppercase tracking-[0.18em]" style={{ color: c.muted }}>
              {site.logoSub}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-9 text-[14px] font-medium" style={{ color: c.muted }}>
          {site.nav.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2 text-[14px] font-semibold">
            <Phone className="h-4 w-4" style={{ color: c.primary }} />
            {site.phone}
          </div>
          <div
            className="rounded-full px-5 py-2.5 text-[14px] font-semibold"
            style={{ background: c.primary, color: c.primaryInk }}
          >
            {site.navCta}
          </div>
        </div>
      </div>

      {/* Hero copy */}
      <div className="absolute" style={{ left: 64, top: 120, width: 630 }}>
        <div
          className="mb-5 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.14em]"
          style={{ background: `${c.accent}26`, color: c.ink }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.accent }} />
          {site.eyebrow}
        </div>
        <h2
          className="text-[50px] leading-[1.06] tracking-tight"
          style={{ fontFamily: display, fontWeight: site.serif ? 600 : 800 }}
        >
          {site.headline}
          <br />
          <span style={{ color: c.primary }}>{site.headlineAccent}</span>
        </h2>
        <p className="mt-5 text-[17px] leading-relaxed" style={{ color: c.muted, maxWidth: 540 }}>
          {site.subhead}
        </p>
        <div className="mt-7 flex items-center gap-3">
          <div
            className="flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold"
            style={{ background: c.primary, color: c.primaryInk }}
          >
            {site.primaryCta}
            <ArrowRight className="h-4 w-4" />
          </div>
          <div
            className="rounded-full px-6 py-3.5 text-[15px] font-semibold"
            style={{ border: `1.5px solid ${c.line}`, background: c.surface }}
          >
            {site.secondaryCta}
          </div>
        </div>
        <div className="mt-8 flex gap-10">
          {site.stats.map((s) => (
            <div key={s.label}>
              <div className="text-[26px] font-bold" style={{ fontFamily: display }}>
                {s.value}
              </div>
              <div className="text-[13px]" style={{ color: c.muted }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hero art */}
      <div
        className="absolute overflow-hidden rounded-[28px]"
        style={{
          left: 712,
          top: 112,
          width: 504,
          height: 396,
          background: `linear-gradient(135deg, ${c.heroFrom}, ${c.heroTo})`,
          boxShadow: "0 30px 60px -30px rgba(0,0,0,0.35)",
        }}
      >
        <HeroArt site={site} />
        <div
          className="absolute left-6 top-6 flex items-center gap-3 rounded-2xl px-4 py-3 shadow-lg"
          style={{ background: "rgba(255,255,255,0.95)", color: "#111" }}
        >
          <CheckCircle2 className="h-5 w-5" style={{ color: c.primary }} />
          <div>
            <div className="text-[13px] font-bold">{site.artCards[0].title}</div>
            <div className="text-[12px] text-neutral-500">{site.artCards[0].body}</div>
          </div>
        </div>
        <div
          className="absolute bottom-6 left-6 flex items-center gap-3 rounded-2xl px-4 py-3 shadow-lg"
          style={{ background: "rgba(255,255,255,0.95)", color: "#111" }}
        >
          <div className="flex">
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            ))}
          </div>
          <div>
            <div className="text-[13px] font-bold">{site.artCards[1].title}</div>
            <div className="text-[12px] text-neutral-500">{site.artCards[1].body}</div>
          </div>
        </div>
      </div>

      {/* Services */}
      <div className="absolute flex gap-6" style={{ left: 64, top: 548 }}>
        {site.services.map((s) => {
          const Icon = ICONS[s.icon];
          return (
            <div
              key={s.title}
              className="rounded-2xl p-6"
              style={{ width: 368, height: 172, background: c.surface, border: `1px solid ${c.line}` }}
            >
              <div
                className="mb-4 flex items-center justify-center rounded-xl"
                style={{ width: 44, height: 44, background: `${c.primary}14`, color: c.primary }}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="text-[18px] font-bold" style={{ fontFamily: display }}>
                {s.title}
              </div>
              <div className="mt-1.5 text-[14px] leading-relaxed" style={{ color: c.muted }}>
                {s.body}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer strip */}
      <div
        className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-16 text-[12px]"
        style={{ height: 44, borderTop: `1px solid ${c.line}`, color: c.muted, background: c.surface }}
      >
        <span>© 2026 {site.logoText} {site.logoSub}</span>
        <span>Demo site · fictional business created by TMT Tech Solutions</span>
      </div>
    </div>
  );
}

function HeroArt({ site }: { site: SiteContent }) {
  const c = site.colors;
  switch (site.art) {
    case "law":
      return (
        <svg className="absolute inset-0" width="504" height="396" viewBox="0 0 504 396">
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={150 + i * 52} y={150} width={24} height={170} rx={4} fill="rgba(255,255,255,0.13)" />
          ))}
          <polygon points="130,148 384,148 257,92" fill="rgba(255,255,255,0.18)" />
          <rect x={130} y={320} width={254} height={14} rx={3} fill="rgba(255,255,255,0.18)" />
          <circle cx={420} cy={70} r={90} fill={c.accent} opacity={0.18} />
          <g transform="translate(330 196)" stroke="#f3dfb8" strokeWidth={3} fill="none" strokeLinecap="round">
            <line x1={50} y1={0} x2={50} y2={110} />
            <line x1={0} y1={20} x2={100} y2={20} />
            <path d="M0 20 L-14 60 L14 60 Z" />
            <path d="M100 20 L86 60 L114 60 Z" />
            <line x1={30} y1={110} x2={70} y2={110} />
          </g>
        </svg>
      );
    case "medical":
      return (
        <svg className="absolute inset-0" width="504" height="396" viewBox="0 0 504 396">
          <circle cx={380} cy={110} r={120} fill="#ffffff" opacity={0.35} />
          <circle cx={120} cy={320} r={110} fill="#ffffff" opacity={0.25} />
          <g transform="translate(290 170)">
            <rect x={0} y={0} width={140} height={140} rx={36} fill="#ffffff" opacity={0.9} />
            <rect x={56} y={28} width={28} height={84} rx={8} fill={c.primary} />
            <rect x={28} y={56} width={84} height={28} rx={8} fill={c.primary} />
          </g>
          <path
            d="M40 220 L120 220 L140 180 L165 260 L190 200 L205 220 L270 220"
            stroke={c.primary}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.7}
          />
        </svg>
      );
    case "realestate":
      return (
        <svg className="absolute inset-0" width="504" height="396" viewBox="0 0 504 396">
          <circle cx={390} cy={96} r={46} fill="#fff4d6" opacity={0.9} />
          <path d="M0 300 Q120 230 250 280 T504 250 L504 396 L0 396 Z" fill="#5b8a5a" opacity={0.55} />
          <path d="M0 330 Q140 280 280 320 T504 300 L504 396 L0 396 Z" fill="#3f6e45" opacity={0.7} />
          <g transform="translate(220 150)">
            <polygon points="0,80 110,0 220,80" fill={c.primary} />
            <rect x={18} y={78} width={184} height={130} fill="#fdfaf5" />
            <rect x={90} y={130} width={40} height={78} fill={c.accent} />
            <rect x={36} y={104} width={38} height={34} fill="#9cc3e6" />
            <rect x={146} y={104} width={38} height={34} fill="#9cc3e6" />
            <rect x={160} y={14} width={22} height={46} fill={c.primary} />
          </g>
        </svg>
      );
    case "cpa":
      return (
        <svg className="absolute inset-0" width="504" height="396" viewBox="0 0 504 396">
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={60} x2={460} y1={130 + i * 56} y2={130 + i * 56} stroke="rgba(255,255,255,0.1)" />
          ))}
          {[70, 110, 95, 150, 140, 190].map((h, i) => (
            <rect
              key={i}
              x={190 + i * 44}
              y={300 - h}
              width={28}
              height={h}
              rx={6}
              fill={i === 5 ? c.accent : "rgba(255,255,255,0.28)"}
            />
          ))}
          <path
            d="M204 236 L248 196 L292 208 L336 156 L380 164 L424 112"
            stroke={c.accent}
            strokeWidth={3.5}
            fill="none"
            strokeLinecap="round"
          />
          <circle cx={424} cy={112} r={7} fill={c.accent} />
        </svg>
      );
  }
}
