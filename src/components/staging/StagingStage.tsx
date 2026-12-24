"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward, Sparkles, MousePointerClick } from "lucide-react";
import BrowserFrame from "@/components/demo/BrowserFrame";
import BusinessSite from "@/components/demo/BusinessSite";
import FakeCursor, { CtrlButton, HIDDEN_CURSOR, type CursorState } from "@/components/demo/FakeCursor";
import { Cancelled, useDirector, useReducedMotion, useStartWhenVisible } from "@/components/demo/useDirector";
import { CANVAS_W, FULL_SHOT, type Rect } from "@/lib/demo-camera";
import { money, type StagingVertical } from "@/lib/staging-demos";
import StagingWidget, { emptyStaging, STAGING_LAUNCH, STAGING_PANEL, type StagingState } from "./StagingWidget";
import BrokerPanel, { type BrokerEvent } from "./BrokerPanel";

const SHOTS: Record<string, Rect> = {
  full: FULL_SHOT,
  hero: { x: 40, y: 100, w: 620, h: 420 },
  corner: { x: 840, y: 500, w: 440, h: 300 },
  panel: {
    x: STAGING_PANEL.x - 20,
    y: STAGING_PANEL.y - 14,
    w: STAGING_PANEL.w + 40,
    h: STAGING_LAUNCH.y + STAGING_LAUNCH.h + 14 - (STAGING_PANEL.y - 14),
  },
};

type Phase = "autoplay" | "done" | "live";

async function toJpeg(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function StagingStage({ v }: { v: StagingVertical }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const started = useStartWhenVisible(rootRef);
  const { sleep, begin, cancel, playing, setPlaying, speed, setSpeed, speedRef } = useDirector();

  const [phase, setPhase] = useState<Phase>("autoplay");
  const [camera, setCamera] = useState<{ rect: Rect; ms: number }>({ rect: SHOTS.full, ms: 0 });
  const [cursor, setCursor] = useState<CursorState>(HIDDEN_CURSOR);
  const [state, setState] = useState<StagingState>(() => emptyStaging(v));
  const [events, setEvents] = useState<BrokerEvent[]>([]);
  const [busy, setBusy] = useState(false);

  const gen = useRef(0);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const patch = useCallback((p: Partial<StagingState>) => setState((x) => ({ ...x, ...p })), []);
  const log = useCallback((kind: BrokerEvent["kind"], text: string) => setEvents((e) => [...e, { kind, text }]), []);
  const shot = useCallback(
    (r: Rect | keyof typeof SHOTS, ms: number) =>
      setCamera({ rect: typeof r === "string" ? SHOTS[r] : r, ms: Math.round(ms / speedRef.current) }),
    [speedRef]
  );

  const rectOf = useCallback((key: string): Rect | null => {
    const root = canvasRef.current;
    const el = root?.querySelector(`[data-demo="${key}"]`);
    if (!root || !el) return null;
    const rr = root.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    const sc = rr.width / CANVAS_W || 1;
    return { x: (er.left - rr.left) / sc, y: (er.top - rr.top) / sc, w: er.width / sc, h: er.height / sc };
  }, []);

  const resetScene = useCallback(() => {
    gen.current++;
    setState(emptyStaging(v));
    setEvents([]);
    setCursor(HIDDEN_CURSOR);
    setBusy(false);
  }, [v]);

  const runWalkthrough = useCallback(async () => {
    const myGen = ++gen.current;
    const id = begin();
    const wait = async (ms: number) => {
      await sleep(ms, id);
      if (gen.current !== myGen) throw new Cancelled();
    };

    try {
      setPhase("autoplay");
      shot("full", 0);
      await wait(700);

      // Zoom to launcher & open studio
      shot("corner", 700);
      setCursor({
        x: STAGING_LAUNCH.x + STAGING_LAUNCH.w / 2,
        y: STAGING_LAUNCH.y + STAGING_LAUNCH.h / 2,
        show: true,
        click: false,
        ms: 600,
      });
      await wait(650);
      setCursor((c) => ({ ...c, click: true }));
      await wait(160);
      setCursor((c) => ({ ...c, click: false }));
      patch({ open: true });
      shot("panel", 800);
      await wait(650);

      // Fill notes & click Generate
      patch({ style: v.script.style, goal: v.script.goal, notes: v.script.notes });
      await wait(600);
      const runRect = rectOf("run-makeover");
      if (runRect) {
        setCursor({ x: runRect.x + runRect.w / 2, y: runRect.y + runRect.h / 2, show: true, click: false, ms: 450 });
        await wait(500);
        setCursor((c) => ({ ...c, click: true }));
        await wait(150);
        setCursor((c) => ({ ...c, click: false }));
      }

      // Scan phase
      patch({ step: 2, scanStage: 0, plan: v.script.plan, shownObs: 0 });
      log("scan", `Scanning ${v.label} photo (${v.town})...`);
      await wait(650);
      patch({ scanStage: 1, shownObs: 1 });
      await wait(550);
      patch({ scanStage: 2, shownObs: 2 });
      await wait(550);
      patch({ shownObs: 3 });
      await wait(500);

      // Reveal Before/After + 3D perspective
      patch({ step: 3, sliderPct: 22, perspective3D: false });
      log("render", `${v.script.style} 3D makeover ready (${money(v.script.plan.low)}–${money(v.script.plan.high)})`);
      await wait(650);
      patch({ sliderPct: 82 });
      await wait(650);
      patch({ perspective3D: true });
      await wait(700);
      patch({ name: v.script.name, phone: v.script.phone });
      await wait(600);

      // Book tour
      patch({ step: 4 });
      log("lead", `Lead captured: ${v.script.name} (${v.script.phone})`);
      await wait(350);
      log("tour", v.script.plan.brokerNote);
      setCursor(HIDDEN_CURSOR);
      shot("full", 900);
      await wait(900);
      setPhase("done");
      setPlaying(false);
    } catch (e) {
      if (!(e instanceof Cancelled)) throw e;
    }
  }, [begin, log, patch, rectOf, setPlaying, shot, sleep, v]);

  useEffect(() => {
    resetScene();
    if (reducedMotion) {
      patch({
        open: true,
        step: 3,
        style: v.script.style,
        goal: v.script.goal,
        notes: v.script.notes,
        plan: v.script.plan,
        sliderPct: 70,
        perspective3D: true,
        name: v.script.name,
        phone: v.script.phone,
      });
      setPhase("live");
      setPlaying(false);
      return;
    }
    if (started) {
      void runWalkthrough();
    }
    return () => {
      cancel();
    };
  }, [v, started, reducedMotion, resetScene, runWalkthrough, cancel, patch, setPlaying]);

  function enterLive() {
    cancel();
    gen.current++;
    setPlaying(false);
    setCursor(HIDDEN_CURSOR);
    shot("panel", 500);
    setPhase("live");
    patch({ open: true, step: 1, plan: null, photoDataUrl: null, afterPhotoUrl: v.afterPhoto, perspective3D: false });
  }

  async function handleRunLiveMakeover() {
    if (phase !== "live") return;
    const cur = stateRef.current;
    // If using sample photo, animate fast & show high-res pre-rendered Before/After immediately;
    // if user uploaded their own photo, call /api/staging Vision API.
    if (!cur.photoDataUrl) {
      setBusy(true);
      patch({ step: 2, scanStage: 0, shownObs: 0, plan: v.script.plan });
      log("scan", `Analyzing ${v.label} in ${cur.style} style...`);
      await new Promise((r) => setTimeout(r, 500));
      patch({ scanStage: 1, shownObs: 2 });
      await new Promise((r) => setTimeout(r, 500));
      patch({ step: 3, shownObs: 3, sliderPct: 72, perspective3D: true });
      log("render", `${cur.style} preview generated`);
      setBusy(false);
      return;
    }

    setBusy(true);
    patch({ step: 2, scanStage: 0, shownObs: 0 });
    log("scan", "Uploading room photo to AI Vision...");
    try {
      const res = await fetch("/api/staging", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vertical: v.id,
          style: cur.style,
          goal: cur.goal,
          notes: cur.notes,
          image: cur.photoDataUrl,
        }),
      });
      const data = await res.json();
      if (res.ok && data.plan) {
        patch({ step: 3, plan: data.plan, sliderPct: 65, perspective3D: true });
        log("render", `Custom room ${cur.style} makeover plan generated`);
      } else {
        patch({ step: 3, plan: v.script.plan, sliderPct: 65, perspective3D: true });
      }
    } catch {
      patch({ step: 3, plan: v.script.plan, sliderPct: 65, perspective3D: true });
    } finally {
      setBusy(false);
    }
  }

  function handleBookTour() {
    const cur = stateRef.current;
    patch({ step: 4 });
    log("tour", `Walkthrough requested by ${cur.name || "Visitor"} (${cur.phone || "no phone"})`);
  }

  async function handleUploadPhoto(file: File) {
    try {
      const dataUrl = await toJpeg(file);
      patch({ photoDataUrl: dataUrl });
    } catch {
      // ignore invalid image
    }
  }

  return (
    <div ref={rootRef} className="space-y-4">
      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-navy-900/60 px-4 py-3">
        <div className="flex items-center gap-2">
          {phase === "autoplay" && (
            <>
              <CtrlButton onClick={() => setPlaying(!playing)} label={playing ? "Pause" : "Play"}>
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </CtrlButton>
              <CtrlButton onClick={() => setSpeed(speed === 1 ? 1.75 : 1)} label={`${speed}x`}>
                <SkipForward className="w-3.5 h-3.5" />
              </CtrlButton>
            </>
          )}
          <CtrlButton
            onClick={() => {
              resetScene();
              void runWalkthrough();
            }}
            label="Replay"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </CtrlButton>
        </div>

        <button
          type="button"
          onClick={enterLive}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-2 text-xs font-bold text-navy-950 shadow cursor-pointer hover:brightness-110 transition"
        >
          {phase === "live" ? <Sparkles className="w-3.5 h-3.5" /> : <MousePointerClick className="w-3.5 h-3.5" />}
          {phase === "live" ? "Live Mode Active — Drag Slider or Upload Photo" : "Try it yourself"}
        </button>
      </div>

      {/* Split stage: BrowserFrame (left) + BrokerPanel (right) */}
      <div className="grid lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8">
          <BrowserFrame
            domain={v.domain}
            camera={camera}
            live={phase === "live"}
            background={v.brand.colors.bg}
            reducedMotion={reducedMotion}
            label={`${v.brand.business} 3D room makeover demo`}
          >
            <div ref={canvasRef} className="absolute inset-0">
              <BusinessSite b={v.brand} />
              <StagingWidget
                v={v}
                state={state}
                live={phase === "live"}
                busy={busy}
                onPatch={patch}
                onRunMakeover={() => void handleRunLiveMakeover()}
                onBookTour={handleBookTour}
                onUploadPhoto={(f) => void handleUploadPhoto(f)}
              />
              <FakeCursor cursor={cursor} />
            </div>
          </BrowserFrame>
        </div>
        <div className="lg:col-span-4">
          <BrokerPanel v={v} events={events} live={phase === "live"} />
        </div>
      </div>
    </div>
  );
}
