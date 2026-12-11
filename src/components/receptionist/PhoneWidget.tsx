"use client";

import { useEffect, useRef } from "react";
import { Phone, PhoneOff, Mic, MicOff, Grid3x3, Volume2, VolumeX, Send, Signal, Wifi, BatteryFull, Bot, RotateCcw } from "lucide-react";
import type { ReceptionVertical } from "@/lib/receptionist-demos";

export const PHONE = { x: 884, y: 62, w: 348, h: 630 };
export const CALL_BTN = { x: 1072, y: 704, w: 180, h: 50 };

export type CallPhase = "idle" | "ringing" | "live" | "ended";
export type CaptionLine = { id: number; who: "ai" | "caller"; text: string };

type Props = {
  v: ReceptionVertical;
  open: boolean;
  phase: CallPhase;
  lines: CaptionLine[];
  speaking: "ai" | "caller" | null;
  seconds: number;
  clock: string;
  input: string;
  interactive: boolean;
  busy: boolean;
  sound: boolean;
  error: string | null;
  outcome: string | null;
  callPressed: boolean;
  onInput: (v: string) => void;
  onSend: () => void;
  onCall: () => void;
  onEnd: () => void;
  onToggleSound: () => void;
};

export function fmtDuration(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function PhoneWidget(p: Props) {
  const c = p.v.brand.colors;
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [p.lines, p.speaking]);

  useEffect(() => {
    if (p.interactive && p.phase === "live" && !p.busy && window.matchMedia("(pointer: fine)").matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [p.interactive, p.phase, p.busy]);

  return (
    <>
      {/* Call button on the site */}
      <button
        type="button"
        data-demo="call"
        onClick={p.onCall}
        disabled={!p.interactive}
        className="absolute flex items-center justify-center gap-2 rounded-full text-[15px] font-semibold shadow-2xl transition-transform duration-200"
        style={{
          left: CALL_BTN.x,
          top: CALL_BTN.y,
          width: CALL_BTN.w,
          height: CALL_BTN.h,
          background: c.primary,
          color: c.primaryInk,
          transform: p.callPressed ? "scale(0.92)" : "scale(1)",
          cursor: p.interactive ? "pointer" : "default",
        }}
      >
        <span className="relative flex">
          <Phone className="relative h-4.5 w-4.5" />
        </span>
        Call {p.v.brand.phone.replace(/^\(\d+\) /, "")}
      </button>

      {/* The caller's phone */}
      <div
        className="absolute rounded-[52px] p-[10px]"
        style={{
          left: PHONE.x,
          top: PHONE.y,
          width: PHONE.w,
          height: PHONE.h,
          background: "linear-gradient(145deg,#2a2a2e,#0b0b0d)",
          boxShadow: "0 40px 90px -20px rgba(0,0,0,0.6), inset 0 0 0 1.5px #3b3b40",
          transformOrigin: "bottom right",
          transition: "opacity 300ms ease, transform 420ms cubic-bezier(.2,.9,.3,1.15)",
          opacity: p.open ? 1 : 0,
          transform: p.open ? "translateY(0) scale(1)" : "translateY(40px) scale(0.9)",
          pointerEvents: p.open ? "auto" : "none",
        }}
      >
        <div
          className="relative flex h-full w-full flex-col overflow-hidden rounded-[42px] text-white"
          style={{ background: `radial-gradient(120% 70% at 50% 0%, ${c.primary}55, #0b0f19 60%)`, fontFamily: "var(--font-body), system-ui, sans-serif" }}
        >
          {/* Status bar + island */}
          <div className="relative flex items-center justify-between px-7 pt-3.5 text-[13px] font-semibold">
            <span>{p.clock}</span>
            <span className="absolute left-1/2 top-2.5 h-[26px] w-[96px] -translate-x-1/2 rounded-full bg-black" />
            <span className="flex items-center gap-1">
              <Signal className="h-3.5 w-3.5" />
              <Wifi className="h-3.5 w-3.5" />
              <BatteryFull className="h-4 w-4" />
            </span>
          </div>

          {p.phase === "ringing" || p.phase === "idle" ? (
            <div className="flex flex-1 flex-col items-center pt-14 text-center">
              <div className="relative mb-6">
                <span className="phone-ring absolute inset-0 rounded-full" style={{ background: c.primary }} />
                <span className="phone-ring absolute inset-0 rounded-full" style={{ background: c.primary, animationDelay: "0.6s" }} />
                <div className="relative flex h-24 w-24 items-center justify-center rounded-full text-[30px] font-bold" style={{ background: c.primary, color: c.primaryInk }}>
                  {p.v.brand.logoMark}
                </div>
              </div>
              <div className="text-[22px] font-semibold">{p.v.brand.business}</div>
              <div className="mt-1 text-[14px] text-white/60">{p.v.brand.phone}</div>
              <div className="mt-6 text-[15px] text-white/80">calling…</div>
              <div className="mt-auto mb-12 flex h-16 w-16 items-center justify-center rounded-full bg-red-500 shadow-lg">
                <PhoneOff className="h-7 w-7" />
              </div>
            </div>
          ) : (
            <>
              {/* Call header */}
              <div className="flex flex-col items-center pt-5 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full text-[20px] font-bold" style={{ background: c.primary, color: c.primaryInk }}>
                  {p.v.brand.logoMark}
                </div>
                <div className="mt-2 text-[17px] font-semibold leading-tight">{p.v.brand.short}</div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-white/60">
                  <Bot className="h-3.5 w-3.5" />
                  {p.v.agentName} · AI receptionist · <span className="tabular-nums">{fmtDuration(p.seconds)}</span>
                </div>
                <Waveform active={p.speaking} color={c.accent} />
              </div>

              {/* Live captions */}
              <div ref={listRef} className="mx-3 flex-1 space-y-2 overflow-y-auto px-1 py-2" data-demo="captions">
                {p.lines.map((l) => (
                  <div key={l.id} className={`flex ${l.who === "caller" ? "justify-end" : "justify-start"} intake-msg-in`}>
                    <div
                      className="max-w-[86%] rounded-2xl px-3 py-2 text-[13px] leading-snug"
                      style={
                        l.who === "caller"
                          ? { background: c.primary, color: c.primaryInk, borderBottomRightRadius: 6 }
                          : { background: "rgba(255,255,255,0.1)", color: "#f1f5f9", borderBottomLeftRadius: 6 }
                      }
                    >
                      {l.text}
                    </div>
                  </div>
                ))}
                {p.busy && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-1 rounded-2xl bg-white/10 px-3 py-3" style={{ borderBottomLeftRadius: 6 }}>
                      {[0, 200, 400].map((d) => (
                        <span key={d} className="h-1.5 w-1.5 rounded-full bg-white/60 animate-typing-dot" style={{ animationDelay: `${d}ms` }} />
                      ))}
                    </div>
                  </div>
                )}
                {p.error && <div className="rounded-xl bg-red-500/20 px-3 py-2 text-[12px] text-red-100">{p.error}</div>}
                {p.phase === "ended" && (
                  <div className="intake-msg-in mx-auto mt-1 w-fit rounded-full bg-white/10 px-3 py-1.5 text-center text-[11.5px] text-white/80">
                    Call ended · {fmtDuration(p.seconds)}
                    {p.outcome ? ` · ${p.outcome}` : ""}
                  </div>
                )}
              </div>

              {/* Input (live mode) */}
              {p.interactive && p.phase === "live" && (
                <form
                  className="mx-3 mb-2 flex items-center gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    p.onSend();
                  }}
                >
                  <input
                    ref={inputRef}
                    value={p.input}
                    onChange={(e) => p.onInput(e.target.value)}
                    maxLength={800}
                    placeholder="Say something to the receptionist…"
                    aria-label="What you say on the call"
                    className="min-w-0 flex-1 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-[16px] text-white outline-none placeholder:text-white/40 focus:border-white/30"
                  />
                  <button
                    type="submit"
                    disabled={!p.input.trim() || p.busy}
                    aria-label="Send"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full disabled:opacity-40"
                    style={{ background: c.primary, color: c.primaryInk }}
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              )}

              {/* Call controls */}
              <div className="mb-7 mt-1 flex items-center justify-center gap-5">
                <RoundButton label="Mute">{p.phase === "ended" ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}</RoundButton>
                <RoundButton label="Keypad">
                  <Grid3x3 className="h-5 w-5" />
                </RoundButton>
                <RoundButton label={p.sound ? "Speaker on" : "Speaker off"} onClick={p.onToggleSound} active={p.sound}>
                  {p.sound ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                </RoundButton>
                {p.phase === "ended" ? (
                  <button
                    type="button"
                    onClick={() => p.interactive && p.onCall()}
                    aria-label="Call again"
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 shadow-lg"
                  >
                    <RotateCcw className="h-6 w-6" />
                  </button>
                ) : (
                  <button
                    type="button"
                    data-demo="hangup"
                    onClick={() => p.interactive && p.onEnd()}
                    aria-label="End call"
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500 shadow-lg"
                  >
                    <PhoneOff className="h-6 w-6" />
                  </button>
                )}
              </div>
            </>
          )}
          <div className="absolute bottom-2 left-1/2 h-1 w-28 -translate-x-1/2 rounded-full bg-white/50" />
        </div>
      </div>
    </>
  );
}

function RoundButton({ children, label, onClick, active }: { children: React.ReactNode; label: string; onClick?: () => void; active?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors ${active ? "bg-white text-neutral-900" : "bg-white/15 text-white"}`}
    >
      {children}
    </button>
  );
}

function Waveform({ active, color }: { active: "ai" | "caller" | null; color: string }) {
  return (
    <div className="mt-3 flex h-7 items-center gap-[3px]" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => (
        <span
          key={i}
          className={active ? "wave-bar" : ""}
          style={{
            width: 3,
            height: active ? 22 : 4,
            borderRadius: 2,
            background: active === "caller" ? "#ffffff" : color,
            opacity: active ? 0.9 : 0.35,
            animationDelay: `${(i * 73) % 600}ms`,
            transition: "height 200ms",
          }}
        />
      ))}
    </div>
  );
}
