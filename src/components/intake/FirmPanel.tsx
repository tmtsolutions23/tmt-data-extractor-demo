"use client";

import { useEffect, useRef, useState } from "react";
import { Inbox, Copy, Download, Check, Sparkles, ArrowRight, Flag } from "lucide-react";
import type { IntakeResult, VerticalConfig } from "@/lib/intake-schemas";

type Props = {
  config: VerticalConfig;
  fields: Record<string, string>;
  flash: Set<string>;
  result: IntakeResult | null;
};

const PRIORITY_STYLE: Record<IntakeResult["priority"], string> = {
  Low: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  Medium: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  High: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Urgent: "bg-red-500/15 text-red-300 border-red-500/30",
};

export default function FirmPanel({ config, fields, flash, result }: Props) {
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(copiedTimer.current), []);
  const required = config.schema.filter((f) => f.required);
  const filledRequired = required.filter((f) => fields[f.key]).length;
  const pct = required.length ? (filledRequired / required.length) * 100 : 0;

  const payload = () =>
    JSON.stringify(
      {
        firm: config.firmName,
        submittedAt: new Date().toISOString(),
        fields,
        ...(result ?? {}),
      },
      null,
      2
    );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(payload());
      setCopied(true);
      clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([payload()], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `intake-${config.id}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-navy-900/70 backdrop-blur">
      <div className="border-b border-white/[0.06] px-5 py-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-400/90">
          <Inbox className="h-3.5 w-3.5" />
          Behind the scenes
        </div>
        <h3 className="mt-1 text-base font-bold text-slate-100" style={{ fontFamily: "var(--font-display)" }}>
          What {config.firmName} receives
        </h3>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-navy-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-700"
              style={{ width: `${result ? 100 : pct}%` }}
            />
          </div>
          <span className="text-xs tabular-nums text-slate-500">
            {filledRequired}/{required.length} required
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {result && (
          <div className="intake-msg-in space-y-3 rounded-xl border border-amber-500/25 bg-gradient-to-br from-amber-500/[0.08] to-transparent p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                <Sparkles className="h-3.5 w-3.5" /> AI lead summary
              </div>
              <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${PRIORITY_STYLE[result.priority]}`}>
                {result.priority} priority
              </span>
            </div>
            <div className="flex items-center gap-4">
              <ScoreRing score={result.leadScore} />
              <p className="text-[13px] leading-relaxed text-slate-300">{result.summary}</p>
            </div>
            <div className="flex gap-2 rounded-lg bg-navy-950/50 px-3 py-2.5 text-[13px] text-slate-200">
              <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>
                <span className="font-semibold text-emerald-300">Next step: </span>
                {result.nextStep}
              </span>
            </div>
            {result.flags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {result.flags.map((f) => (
                  <span
                    key={f}
                    className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-1 text-[11.5px] text-slate-300"
                  >
                    <Flag className="h-3 w-3 text-amber-400/80" />
                    {f}
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={copy}
                className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.09]"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? "Copied" : "Copy JSON"}
              </button>
              <button
                type="button"
                onClick={download}
                className="flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/15"
              >
                <Download className="h-3 w-3" /> Export
              </button>
            </div>
          </div>
        )}

        <dl className="grid grid-cols-2 gap-2">
          {config.schema.map((f) => {
            const value = fields[f.key];
            const wide = f.key === "description" || f.key === "taxSituation" || f.key === "notes" || f.key === "reasonForVisit";
            return (
              <div
                key={f.key}
                className={`rounded-lg border px-3 py-2 transition-colors duration-700 ${wide ? "col-span-2" : ""} ${
                  flash.has(f.key)
                    ? "border-amber-400/60 bg-amber-400/[0.12]"
                    : value
                      ? "border-emerald-500/20 bg-emerald-500/[0.04]"
                      : "border-white/[0.06] bg-navy-800/30"
                }`}
              >
                <dt className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                  {f.label}
                  {f.required && <span className="ml-0.5 text-amber-500/70">*</span>}
                </dt>
                <dd className={`mt-0.5 break-words text-[13px] ${value ? "text-slate-100" : "italic text-slate-600"}`}>
                  {value || "—"}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const r = 26;
  const circ = 2 * Math.PI * r;
  const color = score >= 80 ? "#34d399" : score >= 60 ? "#fbbf24" : "#f87171";
  return (
    <div className="relative h-16 w-16 shrink-0">
      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
        <circle cx="32" cy="32" r={r} stroke="rgba(255,255,255,0.08)" strokeWidth="6" fill="none" />
        <circle
          cx="32"
          cy="32"
          r={r}
          stroke={color}
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - score / 100)}
          style={{ transition: "stroke-dashoffset 1.2s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold leading-none text-slate-100">{score}</span>
        <span className="text-[9px] uppercase tracking-wider text-slate-500">score</span>
      </div>
    </div>
  );
}
