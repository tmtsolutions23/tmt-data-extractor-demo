"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward, Sparkles, Lock, ChevronLeft, ChevronRight, MessageSquareText } from "lucide-react";
import MockSite, { CANVAS_H, CANVAS_W } from "./MockSite";
import ChatWidget, { BUBBLE, PANEL, type WidgetMessage } from "./ChatWidget";
import FirmPanel from "./FirmPanel";
import type { IntakeResult, VerticalConfig } from "@/lib/intake-schemas";
import type { IntakeScript } from "@/lib/intake-scripts";

type Rect = { x: number; y: number; w: number; h: number };

const SHOTS: Record<string, Rect> = {
  full: { x: 0, y: 0, w: CANVAS_W, h: CANVAS_H },
  hero: { x: 40, y: 100, w: 660, h: 420 },
  art: { x: 690, y: 92, w: 548, h: 436 },
  services: { x: 40, y: 530, w: 1210, h: 210 },
  corner: { x: 860, y: 500, w: 420, h: 300 },
  chat: {
    x: PANEL.x - 20,
    y: PANEL.y - 16,
    w: PANEL.w + 40,
    h: BUBBLE.y + BUBBLE.size + 16 - (PANEL.y - 16),
  },
};

const BUBBLE_CENTER = { x: BUBBLE.x + BUBBLE.size / 2, y: BUBBLE.y + BUBBLE.size / 2 };

type Phase = "autoplay" | "done" | "live";

class Cancelled extends Error {}

function cameraTransform(r: Rect, vw: number, vh: number) {
  if (!vw || !vh) return "none";
  const s = Math.min(vw / r.w, vh / r.h);
  const cw = CANVAS_W * s;
  const ch = CANVAS_H * s;
  let tx = vw / 2 - (r.x + r.w / 2) * s;
  let ty = vh / 2 - (r.y + r.h / 2) * s;
  tx = cw >= vw ? Math.min(0, Math.max(vw - cw, tx)) : (vw - cw) / 2;
  ty = ch >= vh ? Math.min(0, Math.max(vh - ch, ty)) : (vh - ch) / 2;
  return `translate(${tx}px, ${ty}px) scale(${s})`;
}

type Props = { config: VerticalConfig; script: IntakeScript };

export default function DemoStage({ config, script }: Props) {
  // ---- layout ----
  const viewportRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [vw, setVw] = useState(0);
  const vh = vw >= 640 ? Math.round(vw * 0.625) : Math.min(Math.round(vw * 1.55), 620);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setVw(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
  }, []);

  // ---- scene state ----
  const [phase, setPhase] = useState<Phase>("autoplay");
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [started, setStarted] = useState(false);
  const [camera, setCamera] = useState<{ rect: Rect; ms: number }>({ rect: SHOTS.full, ms: 0 });
  const [cursor, setCursor] = useState({ x: 640, y: 430, show: false, click: false, ms: 0 });

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<WidgetMessage[]>([]);
  const [botTyping, setBotTyping] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [input, setInput] = useState("");
  const [teaser, setTeaser] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [overlayHidden, setOverlayHidden] = useState(false);

  const [fields, setFields] = useState<Record<string, string>>({});
  const [flash, setFlash] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<IntakeResult | null>(null);

  const runId = useRef(0);
  const pausedRef = useRef(false);
  const speedRef = useRef(1);
  const msgId = useRef(0);
  const flashTimers = useRef<number[]>([]);
  const liveAbort = useRef<AbortController | null>(null);
  const messagesRef = useRef<WidgetMessage[]>([]);
  const fieldsRef = useRef<Record<string, string>>({});
  messagesRef.current = messages;
  fieldsRef.current = fields;

  useEffect(() => {
    pausedRef.current = !playing;
  }, [playing]);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const total = config.schema.length;
  const filled = config.schema.filter((f) => fields[f.key]).length;

  // ---- helpers ----
  const sleep = useCallback(async (ms: number, id: number) => {
    let left = ms;
    while (left > 0) {
      if (runId.current !== id) throw new Cancelled();
      const step = Math.min(40, left);
      await new Promise((r) => setTimeout(r, step));
      if (!pausedRef.current) left -= step * speedRef.current;
    }
    if (runId.current !== id) throw new Cancelled();
  }, []);

  const shot = useCallback((name: keyof typeof SHOTS, ms: number) => {
    setCamera({ rect: SHOTS[name], ms: Math.round(ms / speedRef.current) });
  }, []);

  const addMessage = useCallback((role: WidgetMessage["role"], text: string) => {
    const m = { id: ++msgId.current, role, text };
    setMessages((prev) => [...prev, m]);
    return m.id;
  }, []);

  const mergeFields = useCallback((updates: Record<string, string>) => {
    const keys = Object.keys(updates);
    if (!keys.length) return;
    setFields((prev) => ({ ...prev, ...updates }));
    setFlash((prev) => new Set([...prev, ...keys]));
    const t = window.setTimeout(() => {
      setFlash((prev) => {
        const next = new Set(prev);
        keys.forEach((k) => next.delete(k));
        return next;
      });
    }, 1400);
    flashTimers.current.push(t);
  }, []);

  const resetScene = useCallback(() => {
    liveAbort.current?.abort();
    liveAbort.current = null;
    flashTimers.current.forEach((t) => clearTimeout(t));
    flashTimers.current = [];
    setOpen(false);
    setMessages([]);
    setBotTyping(false);
    setStreaming(false);
    setInput("");
    setTeaser(false);
    setPressed(false);
    setError(null);
    setFields({});
    setFlash(new Set());
    setResult(null);
    setCursor({ x: 640, y: 430, show: false, click: false, ms: 0 });
    setOverlayHidden(false);
  }, []);

  // ---- autoplay director ----
  const runAutoplay = useCallback(async () => {
    const id = ++runId.current;
    resetScene();
    setPhase("autoplay");
    setPlaying(true);
    setCamera({ rect: SHOTS.full, ms: 0 });
    try {
      await sleep(900, id);
      shot("hero", 1700);
      await sleep(2700, id);
      shot("art", 1500);
      await sleep(2200, id);
      shot("services", 1500);
      await sleep(2200, id);
      shot("full", 1300);
      setTeaser(true);
      await sleep(1500, id);

      // Cursor glides to the chat bubble while the camera dives into the corner.
      setCursor({ x: 600, y: 420, show: true, click: false, ms: 0 });
      await sleep(250, id);
      setCursor({ x: BUBBLE_CENTER.x + 6, y: BUBBLE_CENTER.y + 8, show: true, click: false, ms: Math.round(1300 / speedRef.current) });
      shot("corner", 1400);
      await sleep(1600, id);
      setCursor((c) => ({ ...c, click: true }));
      setPressed(true);
      await sleep(200, id);
      setPressed(false);
      setTeaser(false);
      setOpen(true);
      await sleep(350, id);
      setCursor((c) => ({ ...c, show: false, click: false }));
      shot("chat", 1100);
      await sleep(900, id);

      setBotTyping(true);
      await sleep(900, id);
      setBotTyping(false);
      addMessage("bot", config.greeting);

      for (const turn of script.turns) {
        await sleep(1000, id);
        const perChar = Math.min(34, 1900 / turn.user.length);
        for (let i = 1; i <= turn.user.length; i++) {
          setInput(turn.user.slice(0, i));
          await sleep(perChar, id);
        }
        await sleep(350, id);
        setInput("");
        addMessage("user", turn.user);
        await sleep(450, id);
        setBotTyping(true);
        mergeFields(turn.fields);
        await sleep(Math.min(1500, Math.max(800, turn.bot.length * 11)), id);
        setBotTyping(false);
        addMessage("bot", turn.bot);
      }

      await sleep(700, id);
      setResult(script.result);
      await sleep(1800, id);
      shot("full", 1500);
      await sleep(1700, id);
      setPhase("done");
    } catch (e) {
      if (!(e instanceof Cancelled)) throw e;
    }
  }, [addMessage, config.greeting, mergeFields, resetScene, script, shot, sleep]);

  // Start the first autoplay once the window is on screen.
  useEffect(() => {
    if (started || !rootRef.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(rootRef.current);
    return () => io.disconnect();
  }, [started]);

  useEffect(() => {
    if (started) runAutoplay();
  }, [started, runAutoplay]);

  // Cancel everything on unmount.
  useEffect(
    () => () => {
      runId.current++;
      liveAbort.current?.abort();
      flashTimers.current.forEach((t) => clearTimeout(t));
    },
    []
  );

  const skipToEnd = useCallback(() => {
    runId.current++;
    resetScene();
    msgId.current = 0;
    const msgs: WidgetMessage[] = [{ id: ++msgId.current, role: "bot", text: config.greeting }];
    let all: Record<string, string> = {};
    for (const t of script.turns) {
      msgs.push({ id: ++msgId.current, role: "user", text: t.user });
      msgs.push({ id: ++msgId.current, role: "bot", text: t.bot });
      all = { ...all, ...t.fields };
    }
    setMessages(msgs);
    setFields(all);
    setResult(script.result);
    setOpen(true);
    setCamera({ rect: SHOTS.chat, ms: 900 });
    setPlaying(true);
    setPhase("done");
  }, [config.greeting, resetScene, script]);

  // ---- live mode ----
  const goLive = useCallback(() => {
    runId.current++;
    resetScene();
    setPhase("live");
    setPlaying(true);
    setOpen(true);
    setCamera({ rect: SHOTS.chat, ms: reducedMotion ? 0 : 1000 });
    msgId.current = 0;
    setMessages([{ id: ++msgId.current, role: "bot", text: config.greeting }]);
  }, [config.greeting, reducedMotion, resetScene]);

  const sendLive = useCallback(async () => {
    const text = input.trim();
    if (!text || streaming) return;
    setError(null);
    setInput("");
    const history = [...messagesRef.current, { id: ++msgId.current, role: "user" as const, text }];
    setMessages(history);
    setBotTyping(true);
    setStreaming(true);

    const controller = new AbortController();
    liveAbort.current = controller;

    // The greeting is fixed per industry; the server adds it, so it's not sent.
    const apiMessages = history.slice(1).map((m) => ({
      role: m.role === "bot" ? "assistant" : "user",
      content: m.text,
    }));

    let currentBotId: number | null = null;
    let gotText = false;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vertical: config.id,
          messages: apiMessages,
          fields: fieldsRef.current,
          completed: result !== null,
        }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          let ev: { t: string; v?: unknown };
          try {
            ev = JSON.parse(line);
          } catch {
            continue;
          }
          if (ev.t === "text" && typeof ev.v === "string") {
            const delta = ev.v;
            gotText = true;
            setBotTyping(false);
            if (currentBotId === null) {
              currentBotId = ++msgId.current;
              const idNow = currentBotId;
              setMessages((prev) => [...prev, { id: idNow, role: "bot", text: delta }]);
            } else {
              const idNow = currentBotId;
              setMessages((prev) => prev.map((m) => (m.id === idNow ? { ...m, text: m.text + delta } : m)));
            }
          } else if (ev.t === "break") {
            currentBotId = null;
          } else if (ev.t === "fields" && ev.v && typeof ev.v === "object") {
            mergeFields(ev.v as Record<string, string>);
          } else if (ev.t === "complete" && ev.v && typeof ev.v === "object") {
            setResult(ev.v as IntakeResult);
          } else if (ev.t === "error" && typeof ev.v === "string") {
            setError(ev.v);
          }
        }
      }
      if (!gotText) setMessages((prev) => prev.filter((m) => m.id !== currentBotId));
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      // A reset aborts the request and has already cleared the scene; don't touch the new one.
      if (liveAbort.current === controller) {
        liveAbort.current = null;
        setBotTyping(false);
        setStreaming(false);
      }
    }
  }, [streaming, config.id, input, mergeFields, result]);

  const transform = useMemo(() => cameraTransform(camera.rect, vw, vh), [camera.rect, vw, vh]);
  const camMs = reducedMotion ? 0 : camera.ms;
  const userTurns = script.turns.length;

  return (
    <div ref={rootRef} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        {/* Browser window */}
        <div className="intake-window-in overflow-hidden rounded-2xl border border-white/10 bg-[#e9eaee] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.8)]">
          <div className="flex items-center gap-3 border-b border-black/10 bg-[#e9eaee] px-3 py-2.5 sm:px-4">
            <div className="flex gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <span className="h-3 w-3 rounded-full bg-[#28c840]" />
            </div>
            <div className="hidden items-center gap-1 text-neutral-400 sm:flex">
              <ChevronLeft className="h-4 w-4" />
              <ChevronRight className="h-4 w-4" />
            </div>
            <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[12px] text-neutral-600 shadow-sm">
              <Lock className="h-3 w-3 shrink-0 text-neutral-400" />
              <span className="truncate">{config.site.domain}</span>
            </div>
            <div
              className={`hidden shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:flex ${
                phase === "live" ? "bg-emerald-500/15 text-emerald-700" : "bg-black/[0.06] text-neutral-600"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${phase === "live" ? "bg-emerald-500 animate-pulse" : "bg-neutral-400"}`} />
              {phase === "live" ? "Live AI" : "Demo"}
            </div>
          </div>

          <div
            ref={viewportRef}
            className="relative overflow-hidden"
            style={{ height: vh || undefined, aspectRatio: vw ? undefined : "16 / 10", background: config.site.colors.bg }}
            onScroll={(e) => {
              e.currentTarget.scrollTop = 0;
              e.currentTarget.scrollLeft = 0;
            }}
            aria-label={`Demo: ${config.firmName} website with an AI intake chat widget`}
          >
            <div
              className="absolute left-0 top-0 origin-top-left will-change-transform"
              style={{
                width: CANVAS_W,
                height: CANVAS_H,
                transform,
                transition: `transform ${camMs}ms cubic-bezier(0.65, 0, 0.35, 1)`,
                visibility: vw ? "visible" : "hidden",
              }}
            >
              <MockSite site={config.site} />
              <ChatWidget
                config={config}
                open={open}
                messages={messages}
                botTyping={botTyping}
                busy={streaming}
                input={input}
                interactive={phase === "live"}
                filled={filled}
                total={total}
                completed={result !== null}
                error={error}
                teaser={teaser}
                bubblePressed={pressed}
                onInputChange={setInput}
                onSend={sendLive}
                onToggle={() => setOpen((o) => !o)}
                onRestart={goLive}
              />
              {/* Fake cursor */}
              <div
                className="pointer-events-none absolute"
                style={{
                  left: cursor.x,
                  top: cursor.y,
                  opacity: cursor.show ? 1 : 0,
                  transition: `left ${cursor.ms}ms cubic-bezier(0.45, 0, 0.2, 1), top ${cursor.ms}ms cubic-bezier(0.45, 0, 0.2, 1), opacity 250ms`,
                  zIndex: 50,
                }}
              >
                {cursor.click && <span className="intake-ripple absolute -left-5 -top-5 h-10 w-10 rounded-full border-2 border-white" />}
                <svg
                  width="26"
                  height="30"
                  viewBox="0 0 26 30"
                  style={{ transform: cursor.click ? "scale(0.85)" : "scale(1)", transition: "transform 120ms", filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.35))" }}
                >
                  <path d="M2 2 L2 24 L8 18.5 L12.5 28 L16.5 26.2 L12 17 L20 17 Z" fill="#111" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            {/* End-of-autoplay call to action */}
            {phase === "done" && !overlayHidden && (
              <div className="intake-fade-in absolute inset-0 flex items-center justify-center bg-navy-950/55 p-4 backdrop-blur-[2px]">
                <div className="max-w-sm rounded-2xl border border-white/10 bg-navy-900/95 p-5 text-center shadow-2xl sm:p-6">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15">
                    <Sparkles className="h-5 w-5 text-emerald-300" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-100" style={{ fontFamily: "var(--font-display)" }}>
                    Qualified lead, delivered.
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                    {userTurns} messages became a complete intake, a lead score and a next step for the {config.firmName} team.
                    Now try it with your own answers.
                  </p>
                  <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={goLive}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-2.5 text-sm font-semibold text-navy-950 transition hover:brightness-110"
                    >
                      <MessageSquareText className="h-4 w-4" /> Try it yourself
                    </button>
                    <button
                      type="button"
                      onClick={() => runAutoplay()}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.08]"
                    >
                      <RotateCcw className="h-4 w-4" /> Replay
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlayHidden(true);
                      setCamera({ rect: SHOTS.chat, ms: 1000 });
                    }}
                    className="mt-3 text-xs text-slate-500 underline-offset-2 hover:text-slate-300 hover:underline"
                  >
                    Review the conversation
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {phase === "autoplay" ? (
            <>
              <CtrlButton onClick={() => setPlaying((p) => !p)} label={playing ? "Pause" : "Play"}>
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </CtrlButton>
              <CtrlButton onClick={() => runAutoplay()} label="Restart">
                <RotateCcw className="h-3.5 w-3.5" />
              </CtrlButton>
              <CtrlButton onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))} label={speed === 1 ? "1× speed" : "2× speed"}>
                <span className="text-[11px] font-bold tabular-nums">{speed}×</span>
              </CtrlButton>
              <CtrlButton onClick={skipToEnd} label="Skip to result">
                <SkipForward className="h-3.5 w-3.5" />
              </CtrlButton>
            </>
          ) : phase === "live" ? (
            <>
              <CtrlButton onClick={() => runAutoplay()} label="Watch the demo">
                <Play className="h-3.5 w-3.5" />
              </CtrlButton>
              <CtrlButton onClick={goLive} label="Start over">
                <RotateCcw className="h-3.5 w-3.5" />
              </CtrlButton>
              <span className="ml-1 hidden text-xs text-slate-500 sm:inline">
                Live with Claude AI. Use made-up details; nothing is stored.
              </span>
            </>
          ) : (
            <CtrlButton onClick={() => runAutoplay()} label="Replay">
              <RotateCcw className="h-3.5 w-3.5" />
            </CtrlButton>
          )}
          {phase !== "live" && (
            <button
              type="button"
              onClick={goLive}
              className="ml-auto flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-2 text-sm font-semibold text-navy-950 shadow-lg shadow-amber-500/10 transition hover:brightness-110"
            >
              <MessageSquareText className="h-4 w-4" /> Try it yourself
            </button>
          )}
        </div>
        {phase === "live" && (
          <p className="mt-2 text-xs text-slate-500 sm:hidden">Live with Claude AI. Use made-up details; nothing is stored.</p>
        )}
      </div>

      <div className="h-[440px] lg:h-[var(--panel-h)]" style={{ ["--panel-h" as string]: `${vh + 45}px` }}>
        <FirmPanel config={config} fields={fields} flash={flash} result={result} />
      </div>
    </div>
  );
}

function CtrlButton({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/[0.08] hover:text-slate-100"
    >
      {children}
      {label}
    </button>
  );
}
