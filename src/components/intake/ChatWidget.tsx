"use client";

import { useEffect, useRef } from "react";
import { MessageCircle, X, Send, CheckCircle2, RotateCcw, Lock } from "lucide-react";
import type { VerticalConfig } from "@/lib/intake-schemas";

export type WidgetMessage = { id: number; role: "bot" | "user"; text: string };

// Widget geometry on the 1280×800 canvas (used by the camera too).
export const BUBBLE = { x: 1192, y: 672, size: 60 };
export const PANEL = { x: 872, y: 120, w: 380, h: 540 };

type Props = {
  config: VerticalConfig;
  open: boolean;
  messages: WidgetMessage[];
  botTyping: boolean;
  /** A live reply is still streaming in. */
  busy?: boolean;
  input: string;
  interactive: boolean;
  filled: number;
  total: number;
  completed: boolean;
  error: string | null;
  teaser: boolean;
  bubblePressed: boolean;
  onInputChange?: (v: string) => void;
  onSend?: () => void;
  onToggle?: () => void;
  onRestart?: () => void;
};

function clean(text: string) {
  // The model is asked for plain text; strip stray markdown emphasis just in case.
  return text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/(^|\s)\*(\S.*?\S)\*(?=\s|$)/g, "$1$2");
}

export default function ChatWidget(p: Props) {
  const c = p.config.site.colors;
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the newest message in view without scrolling the page.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [p.messages, p.botTyping, p.completed]);

  // Focus the input on desktop only: on phones it would keep popping the keyboard.
  useEffect(() => {
    if (p.interactive && p.open && !p.busy && window.matchMedia("(pointer: fine)").matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [p.interactive, p.open, p.busy]);

  const pct = p.total ? Math.round((p.filled / p.total) * 100) : 0;

  return (
    <>
      {/* Teaser pill */}
      <div
        className="absolute flex items-center rounded-2xl px-4 py-3 text-[14px] font-medium shadow-xl transition-all duration-500"
        style={{
          right: 1280 - BUBBLE.x + 14,
          top: BUBBLE.y + 6,
          background: "#ffffff",
          color: "#111",
          opacity: p.teaser && !p.open ? 1 : 0,
          transform: p.teaser && !p.open ? "translateX(0)" : "translateX(12px)",
          pointerEvents: "none",
          whiteSpace: "nowrap",
        }}
      >
        👋 {p.config.teaser}
      </div>

      {/* Launcher bubble */}
      <button
        type="button"
        onClick={p.onToggle}
        disabled={!p.interactive}
        aria-label={p.open ? "Close chat" : "Open chat"}
        className="absolute flex items-center justify-center rounded-full shadow-2xl transition-transform duration-200"
        style={{
          left: BUBBLE.x,
          top: BUBBLE.y,
          width: BUBBLE.size,
          height: BUBBLE.size,
          background: c.primary,
          color: c.primaryInk,
          transform: p.bubblePressed ? "scale(0.88)" : "scale(1)",
          cursor: p.interactive ? "pointer" : "default",
        }}
      >
        {!p.open && (
          <span className="absolute inset-0 rounded-full animate-ping" style={{ background: c.primary, opacity: 0.25 }} />
        )}
        {p.open ? <X className="relative h-6 w-6" /> : <MessageCircle className="relative h-7 w-7" />}
      </button>

      {/* Panel */}
      <div
        className="absolute flex flex-col overflow-hidden rounded-[22px] bg-white text-neutral-900"
        style={{
          left: PANEL.x,
          top: PANEL.y,
          width: PANEL.w,
          height: PANEL.h,
          boxShadow: "0 24px 70px -12px rgba(0,0,0,0.35), 0 0 0 1px rgba(0,0,0,0.06)",
          transformOrigin: "bottom right",
          transition: "opacity 260ms ease, transform 320ms cubic-bezier(.2,.9,.3,1.2)",
          opacity: p.open ? 1 : 0,
          transform: p.open ? "scale(1) translateY(0)" : "scale(0.85) translateY(20px)",
          pointerEvents: p.open ? "auto" : "none",
          fontFamily: "var(--font-body), system-ui, sans-serif",
        }}
      >
        {/* Header */}
        <div className="px-5 pb-3 pt-4" style={{ background: c.primary, color: c.primaryInk }}>
          <div className="flex items-center gap-3">
            <div
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[15px] font-bold"
              style={{ background: "rgba(255,255,255,0.18)" }}
            >
              {p.config.botName[0]}
              <span
                className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2"
                style={{ background: "#34d399", borderColor: c.primary }}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-semibold leading-tight">
                {p.config.botName} · {p.config.site.logoText}
              </div>
              <div className="text-[12px] opacity-75">Virtual assistant · replies instantly</div>
            </div>
            {p.interactive && p.onRestart && (
              <button
                type="button"
                onClick={p.onRestart}
                aria-label="Start over"
                className="rounded-full p-1.5 opacity-80 hover:opacity-100 hover:bg-white/10"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="mt-3 flex items-center gap-2.5 text-[11px] opacity-85">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ background: "rgba(255,255,255,0.22)" }}>
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${pct}%`, background: c.primaryInk }}
              />
            </div>
            <span className="tabular-nums">{p.completed ? "Sent ✓" : `${pct}% complete`}</span>
          </div>
        </div>

        {/* Messages */}
        <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto px-4 py-4" style={{ background: "#f7f7f8" }}>
          {p.messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} intake-msg-in`}>
              <div
                className="max-w-[82%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[14px] leading-snug"
                style={
                  m.role === "user"
                    ? { background: c.primary, color: c.primaryInk, borderBottomRightRadius: 6 }
                    : { background: "#ffffff", color: "#1f2937", borderBottomLeftRadius: 6, boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }
                }
              >
                {clean(m.text)}
              </div>
            </div>
          ))}
          {p.botTyping && (
            <div className="flex justify-start intake-msg-in">
              <div className="flex items-center gap-1 rounded-2xl bg-white px-4 py-3.5 shadow-sm" style={{ borderBottomLeftRadius: 6 }}>
                {[0, 200, 400].map((d) => (
                  <span
                    key={d}
                    className="h-1.5 w-1.5 rounded-full bg-neutral-400 animate-typing-dot"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </div>
            </div>
          )}
          {p.completed && !p.botTyping && (
            <div className="intake-msg-in mx-auto flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-[12px] font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Intake sent to the {p.config.site.logoText} team
            </div>
          )}
          {p.error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] text-red-700">{p.error}</div>
          )}
        </div>

        {/* Input */}
        <form
          className="flex items-center gap-2 border-t border-neutral-200 bg-white px-3 py-3"
          onSubmit={(e) => {
            e.preventDefault();
            p.onSend?.();
          }}
        >
          <input
            ref={inputRef}
            value={p.input}
            onChange={(e) => p.onInputChange?.(e.target.value)}
            readOnly={!p.interactive}
            tabIndex={p.interactive ? 0 : -1}
            maxLength={1500}
            placeholder="Type your message…"
            className="min-w-0 flex-1 rounded-full border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-[16px] text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-300"
            aria-label="Message"
          />
          <button
            type="submit"
            disabled={!p.interactive || !p.input.trim() || p.botTyping || p.busy}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-opacity disabled:opacity-40"
            style={{ background: c.primary, color: c.primaryInk }}
            aria-label="Send"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
        <div className="flex items-center justify-center gap-1 bg-white pb-2.5 text-[10.5px] text-neutral-400">
          <Lock className="h-2.5 w-2.5" /> Powered by TMT Tech Solutions
        </div>
      </div>
    </>
  );
}
