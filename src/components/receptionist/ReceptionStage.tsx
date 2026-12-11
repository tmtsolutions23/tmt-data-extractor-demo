"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward, PhoneCall, Volume2, VolumeX, Moon } from "lucide-react";
import BrowserFrame from "@/components/demo/BrowserFrame";
import BusinessSite from "@/components/demo/BusinessSite";
import FakeCursor, { CtrlButton, HIDDEN_CURSOR, type CursorState } from "@/components/demo/FakeCursor";
import { Cancelled, useDirector, useReducedMotion, useStartWhenVisible } from "@/components/demo/useDirector";
import { prefetchVoice, unlockVoice, useVoice } from "@/components/demo/useVoice";
import { lineAudioUrl } from "@/lib/voice";
import { FULL_SHOT, type Rect } from "@/lib/demo-camera";
import type { CallEvent, CallOutcome, ReceptionVertical } from "@/lib/receptionist-demos";
import PhoneWidget, { CALL_BTN, PHONE, type CallPhase, type CaptionLine } from "./PhoneWidget";
import CallPanel from "./CallPanel";

const SHOTS: Record<string, Rect> = {
  full: FULL_SHOT,
  hero: { x: 40, y: 100, w: 620, h: 420 },
  photo: { x: 632, y: 92, w: 604, h: 408 },
  cards: { x: 48, y: 500, w: 1010, h: 216 },
  corner: { x: 840, y: 500, w: 440, h: 300 },
  phone: { x: PHONE.x - 24, y: PHONE.y - 14, w: PHONE.w + 48, h: CALL_BTN.y + CALL_BTN.h + 12 - (PHONE.y - 14) },
};

type Phase = "autoplay" | "done" | "live";

export default function ReceptionStage({ v }: { v: ReceptionVertical }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [vh, setVh] = useState(540);
  const reducedMotion = useReducedMotion();
  const started = useStartWhenVisible(rootRef);
  const { sleep, begin, cancel, playing, setPlaying, speed, setSpeed, speedRef } = useDirector();
  const speech = useVoice();

  const [phase, setPhase] = useState<Phase>("autoplay");
  const [camera, setCamera] = useState<{ rect: Rect; ms: number }>({ rect: SHOTS.full, ms: 0 });
  const [cursor, setCursor] = useState<CursorState>(HIDDEN_CURSOR);
  const [open, setOpen] = useState(false);
  const [callPhase, setCallPhase] = useState<CallPhase>("idle");
  const [lines, setLines] = useState<CaptionLine[]>([]);
  const [speaking, setSpeaking] = useState<"ai" | "caller" | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pressed, setPressed] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [events, setEvents] = useState<CallEvent[]>([]);
  const [outcome, setOutcome] = useState<CallOutcome | null>(null);
  const [callerLabel, setCallerLabel] = useState(v.caller.number);
  const [overlayHidden, setOverlayHidden] = useState(false);

  const lineId = useRef(0);
  const callGen = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const linesRef = useRef<CaptionLine[]>([]);
  const eventsRef = useRef<CallEvent[]>([]);
  const outcomeRef = useRef<CallOutcome | null>(null);
  useEffect(() => {
    linesRef.current = lines;
    eventsRef.current = events;
    outcomeRef.current = outcome;
  }, [lines, events, outcome]);

  // Pause and resume the voice with the demo.
  const { pause: pauseVoice, resume: resumeVoice } = speech;
  useEffect(() => {
    if (playing) resumeVoice();
    else pauseVoice();
  }, [playing, pauseVoice, resumeVoice]);

  // Call timer.
  useEffect(() => {
    if (callPhase !== "live") return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [callPhase]);

  const shot = useCallback((name: keyof typeof SHOTS, ms: number) => setCamera({ rect: SHOTS[name], ms: Math.round(ms / speedRef.current) }), [speedRef]);

  const addLine = useCallback((who: CaptionLine["who"], text: string) => {
    setLines((l) => [...l, { id: ++lineId.current, who, text }]);
  }, []);

  const addTags = useCallback((t?: string[]) => {
    if (t?.length) setTags((prev) => [...prev, ...t.filter((x) => !prev.includes(x))]);
  }, []);

  const resetScene = useCallback(() => {
    callGen.current++;
    abortRef.current?.abort();
    abortRef.current = null;
    speech.stop();
    setOpen(false);
    setCallPhase("idle");
    setLines([]);
    setSpeaking(null);
    setSeconds(0);
    setInput("");
    setBusy(false);
    setError(null);
    setPressed(false);
    setTags([]);
    setEvents([]);
    setOutcome(null);
    setCallerLabel(v.caller.number);
    setCursor(HIDDEN_CURSOR);
    setOverlayHidden(false);
  }, [speech, v.caller.number]);

  // ---- autoplay ----
  const runAutoplay = useCallback(async () => {
    const id = begin();
    resetScene();
    setPhase("autoplay");
    setCamera({ rect: SHOTS.full, ms: 0 });
    // Start loading the call's audio now: by the time the phone rings, it's in the cache.
    if (speech.isOn()) prefetchVoice(v.script.lines.map((l, i) => lineAudioUrl(v.id, i, l.text)));
    try {
      await sleep(800, id);
      shot("hero", 1600);
      await sleep(2400, id);
      shot("photo", 1500);
      await sleep(2200, id);
      shot("cards", 1500);
      await sleep(2200, id);
      shot("full", 1300);
      await sleep(1200, id);

      setCursor({ x: 620, y: 430, show: true, click: false, ms: 0 });
      await sleep(200, id);
      shot("corner", 1400);
      setCursor({ x: CALL_BTN.x + CALL_BTN.w / 2, y: CALL_BTN.y + CALL_BTN.h / 2, show: true, click: false, ms: Math.round(1300 / speedRef.current) });
      await sleep(1500, id);
      setCursor((c) => ({ ...c, click: true }));
      setPressed(true);
      await sleep(220, id);
      setPressed(false);
      setOpen(true);
      setCallPhase("ringing");
      setCursor((c) => ({ ...c, show: false, click: false }));
      shot("phone", 1100);
      await sleep(2600, id);
      setCallPhase("live");

      for (const [index, line] of v.script.lines.entries()) {
        setSpeaking(line.who);
        const fallback = Math.min(4200, Math.max(1100, line.text.length * (line.who === "ai" ? 38 : 34)));
        if (line.who === "caller") await sleep(500, id);
        addLine(line.who, line.text);
        // Wait for the voice when it's on, but never less than a comfortable reading time,
        // so captions keep their pace even if the browser blocks speech.
        const voiced = speech.isOn();
        const spoken = speech.speak(line.text, line.who, lineAudioUrl(v.id, index, line.text));
        await Promise.all([spoken, sleep(voiced ? Math.round(fallback * 0.6) : fallback, id)]);
        if (voiced) await sleep(250, id);
        setSpeaking(null);
        addTags(line.tags);
        for (const e of line.events ?? []) {
          setEvents((ev) => [...ev, e]);
          await sleep(350, id);
        }
        if (line.who === "caller" && /\d{3}-\d{3}-\d{4}/.test(line.text)) setCallerLabel(`${v.caller.name} · ${v.caller.number}`);
        await sleep(350, id);
      }
      setCallPhase("ended");
      setCallerLabel(`${v.caller.name} · ${v.caller.number}`);
      await sleep(600, id);
      setOutcome(v.script.outcome);
      await sleep(2600, id);
      shot("full", 1500);
      await sleep(1700, id);
      setPhase("done");
    } catch (e) {
      if (!(e instanceof Cancelled)) throw e;
    }
  }, [addLine, addTags, begin, resetScene, shot, sleep, speech, speedRef, v]);

  useEffect(() => {
    if (!started) return;
    const t = setTimeout(() => void runAutoplay(), 0);
    return () => clearTimeout(t);
    // Only start once, when the window first comes into view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started]);

  const skipToEnd = useCallback(() => {
    cancel();
    resetScene();
    lineId.current = 0;
    setLines(v.script.lines.map((l) => ({ id: ++lineId.current, who: l.who, text: l.text })));
    setTags(Array.from(new Set(v.script.lines.flatMap((l) => l.tags ?? []))));
    setEvents(v.script.lines.flatMap((l) => l.events ?? []));
    setOutcome(v.script.outcome);
    setCallerLabel(`${v.caller.name} · ${v.caller.number}`);
    setSeconds(v.script.lines.length * 9);
    setOpen(true);
    setCallPhase("ended");
    setCamera({ rect: SHOTS.phone, ms: 900 });
    setPhase("done");
  }, [cancel, resetScene, v]);

  // ---- live ----
  const startLiveCall = useCallback(async () => {
    unlockVoice();
    cancel();
    resetScene();
    setPhase("live");
    setOpen(true);
    setCallPhase("ringing");
    setCallerLabel("You · (555) 010-0000");
    setCamera({ rect: SHOTS.phone, ms: reducedMotion ? 0 : 1000 });
    const gen = callGen.current;
    await new Promise((r) => setTimeout(r, 1600));
    if (gen !== callGen.current) return;
    setCallPhase("live");
    lineId.current = 0;
    setSpeaking("ai");
    setLines([{ id: ++lineId.current, who: "ai", text: v.greeting }]);
    await speech.speak(v.greeting, "ai", lineAudioUrl(v.id, "g", v.greeting));
    if (gen === callGen.current) setSpeaking(null);
  }, [cancel, reducedMotion, resetScene, speech, v.greeting, v.id]);

  const sendLive = useCallback(async () => {
    const text = input.trim();
    if (!text || busy || callPhase !== "live") return;
    unlockVoice();
    setError(null);
    setInput("");
    const history = [...linesRef.current, { id: ++lineId.current, who: "caller" as const, text }];
    setLines(history);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch("/api/receptionist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vertical: v.id,
          messages: history.slice(1).map((l) => ({ role: l.who === "ai" ? "assistant" : "user", content: l.text })),
          notes: eventsRef.current.map((e) => e.text),
          logged: !!outcomeRef.current,
        }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong on the line.");
      if (Array.isArray(data.events)) setEvents((e) => [...e, ...data.events]);
      if (data.outcome) {
        setOutcome(data.outcome);
        if (Array.isArray(data.outcome.tags)) addTags(data.outcome.tags);
      }
      if (typeof data.reply === "string") {
        setBusy(false);
        setSpeaking("ai");
        addLine("ai", data.reply);
        await speech.speak(data.reply, "ai", typeof data.audio === "string" ? data.audio : null);
        setSpeaking(null);
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setBusy(false);
    }
  }, [addLine, addTags, busy, callPhase, input, speech, v.id]);

  const endLiveCall = useCallback(() => {
    abortRef.current?.abort();
    speech.stop();
    setBusy(false);
    setSpeaking(null);
    setCallPhase("ended");
  }, [speech]);

  const interactive = phase === "live";

  return (
    <div ref={rootRef} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        <BrowserFrame
          domain={v.domain}
          live={interactive}
          background={v.brand.colors.bg}
          camera={camera}
          reducedMotion={reducedMotion}
          label={`Demo: a phone call to ${v.brand.business}, answered by an AI receptionist`}
          onHeight={setVh}
          overlay={
            <>
              <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-navy-950/80 px-3 py-1.5 text-[11.5px] font-medium text-slate-200 shadow-lg backdrop-blur">
                <Moon className="h-3.5 w-3.5 text-amber-300" />
                {interactive ? "Live call · AI receptionist" : `${v.callTime} · ${v.callNote}`}
              </div>
              {phase === "done" && !overlayHidden && (
                <div className="intake-fade-in absolute inset-0 flex items-center justify-center bg-navy-950/55 p-4 backdrop-blur-[2px]">
                  <div className="max-w-sm rounded-2xl border border-white/10 bg-navy-900/95 p-5 text-center shadow-2xl sm:p-6">
                    <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15">
                      <PhoneCall className="h-5 w-5 text-emerald-300" />
                    </div>
                    <h4 className="text-lg font-bold text-slate-100" style={{ fontFamily: "var(--font-display)" }}>
                      Answered, handled, logged.
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                      {v.callNote} at {v.brand.short}, and the call still ended with: &ldquo;{v.script.outcome.outcome}&rdquo;. Now call it yourself.
                    </p>
                    <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => void startLiveCall()}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-2.5 text-sm font-semibold text-navy-950 transition hover:brightness-110"
                      >
                        <PhoneCall className="h-4 w-4" /> Call it yourself
                      </button>
                      <button
                        type="button"
                        onClick={() => void runAutoplay()}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.08]"
                      >
                        <RotateCcw className="h-4 w-4" /> Replay
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOverlayHidden(true);
                        setCamera({ rect: SHOTS.phone, ms: 1000 });
                      }}
                      className="mt-3 text-xs text-slate-500 underline-offset-2 hover:text-slate-300 hover:underline"
                    >
                      Read the call transcript
                    </button>
                  </div>
                </div>
              )}
            </>
          }
        >
          <BusinessSite b={v.brand} />
          <PhoneWidget
            v={v}
            open={open}
            phase={callPhase}
            lines={lines}
            speaking={speaking}
            seconds={seconds}
            clock={v.callTime.split(" · ")[1]?.replace(/ (AM|PM)$/, "") ?? "9:41"}
            input={input}
            interactive={interactive}
            busy={busy}
            sound={speech.enabled}
            error={error}
            outcome={outcome?.outcome ?? null}
            callPressed={pressed}
            onInput={setInput}
            onSend={() => void sendLive()}
            onCall={() => void startLiveCall()}
            onEnd={endLiveCall}
            onToggleSound={speech.toggle}
          />
          <FakeCursor cursor={cursor} />
        </BrowserFrame>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {phase === "autoplay" ? (
            <>
              <CtrlButton onClick={() => setPlaying((p) => !p)} label={playing ? "Pause" : "Play"}>
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </CtrlButton>
              <CtrlButton onClick={() => void runAutoplay()} label="Restart">
                <RotateCcw className="h-3.5 w-3.5" />
              </CtrlButton>
              <CtrlButton onClick={() => setSpeed((x) => (x === 1 ? 2 : 1))} label="speed">
                <span className="text-[11px] font-bold tabular-nums">{speed}×</span>
              </CtrlButton>
              <CtrlButton onClick={skipToEnd} label="Skip to result">
                <SkipForward className="h-3.5 w-3.5" />
              </CtrlButton>
            </>
          ) : phase === "live" ? (
            <>
              <CtrlButton onClick={() => void runAutoplay()} label="Watch the demo">
                <Play className="h-3.5 w-3.5" />
              </CtrlButton>
              <CtrlButton onClick={() => void startLiveCall()} label="New call">
                <RotateCcw className="h-3.5 w-3.5" />
              </CtrlButton>
            </>
          ) : (
            <CtrlButton onClick={() => void runAutoplay()} label="Replay">
              <RotateCcw className="h-3.5 w-3.5" />
            </CtrlButton>
          )}
          {speech.supported && (
            <CtrlButton onClick={speech.toggle} label={speech.enabled ? "Voice on" : "Voice off"}>
              {speech.enabled ? <Volume2 className="h-3.5 w-3.5 text-amber-300" /> : <VolumeX className="h-3.5 w-3.5" />}
            </CtrlButton>
          )}
          {phase !== "live" && (
            <button
              type="button"
              onClick={() => void startLiveCall()}
              className="ml-auto flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-2 text-sm font-semibold text-navy-950 shadow-lg shadow-amber-500/10 transition hover:brightness-110"
            >
              <PhoneCall className="h-4 w-4" /> Call it yourself
            </button>
          )}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {interactive
            ? "You're the caller: type what you'd say. The AI checks real availability and books. Use made-up details; nothing is stored."
            : speech.enabled
              ? "Voice is on. Not hearing it? Check your volume, and on iPhone make sure the silent switch is off."
              : "Turn the voice on to hear the call."}
        </p>
      </div>

      <div className="h-[460px] lg:h-[var(--panel-h)]" style={{ ["--panel-h" as string]: `${vh + 45}px` }}>
        <CallPanel v={v} phase={callPhase} seconds={seconds} callerLabel={callerLabel} tags={tags} events={events} outcome={outcome} />
      </div>
    </div>
  );
}
