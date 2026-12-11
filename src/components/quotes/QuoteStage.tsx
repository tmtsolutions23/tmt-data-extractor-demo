"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward, Calculator, MousePointerClick } from "lucide-react";
import BrowserFrame from "@/components/demo/BrowserFrame";
import BusinessSite from "@/components/demo/BusinessSite";
import FakeCursor, { CtrlButton, HIDDEN_CURSOR, type CursorState } from "@/components/demo/FakeCursor";
import { Cancelled, useDirector, useReducedMotion, useStartWhenVisible } from "@/components/demo/useDirector";
import { CANVAS_W, FULL_SHOT, type Rect } from "@/lib/demo-camera";
import { money, type Estimate, type QuoteVertical } from "@/lib/quote-demos";
import QuoteWidget, { EMPTY_QUOTE, QLAUNCH, QPANEL, QUOTE_STEPS, type QuoteState } from "./QuoteWidget";
import LeadPanel, { type LeadEvent } from "./LeadPanel";

const SHOTS: Record<string, Rect> = {
  full: FULL_SHOT,
  hero: { x: 40, y: 100, w: 620, h: 420 },
  photo: { x: 632, y: 92, w: 604, h: 408 },
  cards: { x: 48, y: 500, w: 1010, h: 216 },
  corner: { x: 840, y: 500, w: 440, h: 300 },
  panel: { x: QPANEL.x - 20, y: QPANEL.y - 14, w: QPANEL.w + 40, h: QLAUNCH.y + QLAUNCH.h + 14 - (QPANEL.y - 14) },
};

type Phase = "autoplay" | "done" | "live";

/** Loads an image (URL or File) and re-encodes it as a JPEG data URL, at most 1024 px on its long side. */
async function toJpeg(src: string | File): Promise<string> {
  const url = typeof src === "string" ? src : URL.createObjectURL(src);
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
    if (typeof src !== "string") URL.revokeObjectURL(url);
  }
}

export default function QuoteStage({ v }: { v: QuoteVertical }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [vh, setVh] = useState(540);
  const reducedMotion = useReducedMotion();
  const started = useStartWhenVisible(rootRef);
  const { sleep, begin, cancel, playing, setPlaying, speed, setSpeed, speedRef } = useDirector();

  const [phase, setPhase] = useState<Phase>("autoplay");
  const [camera, setCamera] = useState<{ rect: Rect; ms: number }>({ rect: SHOTS.full, ms: 0 });
  const [cursor, setCursor] = useState<CursorState>(HIDDEN_CURSOR);
  const [q, setQ] = useState<QuoteState>(EMPTY_QUOTE);
  const [pressed, setPressed] = useState(false);
  const [events, setEvents] = useState<LeadEvent[]>([]);
  const [overlayHidden, setOverlayHidden] = useState(false);

  const qRef = useRef(q);
  const phaseRef = useRef<Phase>("autoplay");
  useEffect(() => {
    qRef.current = q;
    phaseRef.current = phase;
  }, [q, phase]);
  const gen = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const patch = useCallback((p: Partial<QuoteState>) => setQ((x) => ({ ...x, ...p })), []);
  const log = useCallback((kind: LeadEvent["kind"], text: string) => setEvents((e) => [...e, { kind, text }]), []);
  const shot = useCallback((r: Rect | keyof typeof SHOTS, ms: number) => setCamera({ rect: typeof r === "string" ? SHOTS[r] : r, ms: Math.round(ms / speedRef.current) }), [speedRef]);

  const rectOf = useCallback((key: string): Rect | null => {
    const root = canvasRef.current;
    const el = root?.querySelector(`[data-demo="${key}"]`);
    if (!root || !el) return null;
    const rr = root.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    const sc = rr.width / CANVAS_W || 1;
    return { x: (er.left - rr.left) / sc, y: (er.top - rr.top) / sc, w: er.width / sc, h: er.height / sc };
  }, []);

  const zoomTo = useCallback(
    (key: string, ms = 900) => {
      const r = rectOf(key);
      if (!r) return;
      const w = Math.max(r.w + 44, 380);
      const h = Math.max(r.h + 44, 240);
      shot({ x: r.x + r.w / 2 - w / 2, y: r.y + r.h / 2 - h / 2, w, h }, ms);
    },
    [rectOf, shot]
  );

  const resetScene = useCallback(() => {
    gen.current++;
    abortRef.current?.abort();
    abortRef.current = null;
    setQ(EMPTY_QUOTE);
    setEvents([]);
    setPressed(false);
    setCursor(HIDDEN_CURSOR);
    setOverlayHidden(false);
  }, []);

  /** Reveal an estimate: scan steps tick, observations pop in, then show the estimate. */
  const reveal = useCallback(
    async (estimate: Estimate, wait: (ms: number) => Promise<void>) => {
      const c = qRef.current;
      patch({ estimate, scanStage: 2 });
      for (let i = 1; i <= estimate.observations.length; i++) {
        await wait(420);
        patch({ shownObs: i });
      }
      await wait(500);
      patch({ scanStage: 3 });
      await wait(700);
      patch({ step: 5 });
      log("sms", `Estimate ${money(estimate.low)}–${money(estimate.high)} texted to ${c.contact.phone}`);
      await wait(400);
      log("follow", "Follow-up text scheduled in 2 days if no reply");
    },
    [log, patch]
  );

  const liveAnalyze = useCallback(async () => {
    const myGen = gen.current;
    const c = qRef.current;
    patch({ step: 4, scanStage: 0, shownObs: 0, estimate: null, error: null });
    const tick = setTimeout(() => gen.current === myGen && patch({ scanStage: 1 }), 1100);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const image = c.photo ? await toJpeg(c.photo) : undefined;
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vertical: v.id, services: c.services, answers: c.answers, notes: c.notes, image }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.estimate) throw new Error(data.error || "We couldn't build that estimate. Please try again.");
      if (gen.current !== myGen) return;
      clearTimeout(tick);
      await reveal(data.estimate as Estimate, (ms) => new Promise((r) => setTimeout(r, ms)));
    } catch (e) {
      clearTimeout(tick);
      if ((e as Error).name === "AbortError" || gen.current !== myGen) return;
      patch({ error: e instanceof Error ? e.message : "Something went wrong." });
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  }, [patch, reveal, v.id]);

  /** Next step, for both the autoplay and the live widget. */
  const advance = useCallback(() => {
    const c = qRef.current;
    const step = QUOTE_STEPS[c.step];
    if (step === "contact") {
      log("crm", `Lead added to CRM: ${c.contact.name} · stage "Quoted"`);
      if (phaseRef.current === "live") void liveAnalyze();
      return;
    }
    if (step === "analyzing") {
      if (phaseRef.current === "live") void liveAnalyze();
      return;
    }
    if (step === "estimate") {
      patch({ step: 6 });
      log("visit", v.id === "cleaning" ? `First clean requested · ${c.contact.name}` : `Site visit requested · ${c.contact.address || c.contact.name}`);
      return;
    }
    patch({ step: c.step + 1 });
  }, [liveAnalyze, log, patch, v.id]);

  // ---- autoplay ----
  const runAutoplay = useCallback(async () => {
    const id = begin();
    resetScene();
    phaseRef.current = "autoplay";
    setPhase("autoplay");
    setCamera({ rect: SHOTS.full, ms: 0 });
    const moveTo = async (key: string, ms = 700) => {
      const r = rectOf(key);
      if (!r) return;
      setCursor((cur) => ({ ...cur, x: r.x + r.w / 2 - 4, y: r.y + r.h / 2 - 2, show: true, click: false, ms: Math.round(ms / speedRef.current) }));
      await sleep(ms + 120, id);
    };
    const click = async (key: string, action: () => void, ms = 700) => {
      await moveTo(key, ms);
      setCursor((cur) => ({ ...cur, click: true }));
      action();
      await sleep(260, id);
      setCursor((cur) => ({ ...cur, click: false }));
    };
    const type = async (key: string, text: string, apply: (t: string) => void) => {
      await moveTo(key, 500);
      const per = Math.min(30, 1000 / text.length);
      for (let i = 1; i <= text.length; i++) {
        apply(text.slice(0, i));
        await sleep(per, id);
      }
      await sleep(150, id);
    };
    const next = async () => {
      await click("next", advance, 600);
      await sleep(500, id);
    };
    const sc = v.script;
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
      await click(
        "launch",
        () => {
          setPressed(true);
          patch({ open: true });
        },
        1300
      );
      setPressed(false);
      await sleep(300, id);
      shot("panel", 1000);
      await sleep(1000, id);

      for (const sid of sc.services) await click(`service-${sid}`, () => setQ((x) => ({ ...x, services: [...x.services, sid] })), 550);
      await sleep(300, id);
      await next();

      zoomTo("region-details");
      await sleep(900, id);
      for (const qn of v.questions) {
        const i = qn.options.indexOf(sc.answers[qn.key]);
        await click(`opt-${qn.key}-${i}`, () => setQ((x) => ({ ...x, answers: { ...x.answers, [qn.key]: qn.options[i] } })), 550);
      }
      await type("field-notes", sc.notes, (t) => patch({ notes: t }));
      shot("panel", 800);
      await sleep(500, id);
      await next();

      zoomTo("region-photo");
      await sleep(900, id);
      await click("photo-sample", () => patch({ photo: v.samplePhoto }));
      await sleep(900, id);
      shot("panel", 800);
      await next();

      zoomTo("region-contact");
      await sleep(800, id);
      await type("field-name", sc.name, (t) => setQ((x) => ({ ...x, contact: { ...x.contact, name: t } })));
      await type("field-phone", sc.phone, (t) => setQ((x) => ({ ...x, contact: { ...x.contact, phone: t } })));
      await type("field-address", sc.address, (t) => setQ((x) => ({ ...x, contact: { ...x.contact, address: t } })));
      shot("panel", 800);
      await sleep(400, id);
      await click("next", advance, 600);
      patch({ step: 4, scanStage: 0, shownObs: 0, estimate: null });
      await sleep(500, id);
      zoomTo("region-scan");
      await sleep(1300, id);
      patch({ scanStage: 1 });
      await sleep(1300, id);
      await reveal(sc.estimate, (ms) => sleep(ms, id));
      await sleep(400, id);
      zoomTo("region-estimate");
      setCursor((cur) => ({ ...cur, show: false }));
      await sleep(3600, id);
      shot("panel", 900);
      await sleep(700, id);
      await click("next", advance, 700);
      await sleep(2400, id);
      setCursor((cur) => ({ ...cur, show: false }));
      shot("full", 1500);
      await sleep(1700, id);
      setPhase("done");
    } catch (e) {
      if (!(e instanceof Cancelled)) throw e;
    }
  }, [advance, begin, patch, rectOf, resetScene, reveal, shot, sleep, speedRef, v, zoomTo]);

  useEffect(() => {
    if (!started) return;
    const t = setTimeout(() => void runAutoplay(), 0);
    return () => clearTimeout(t);
    // Start once, when the window first comes into view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started]);

  const skipToEnd = useCallback(() => {
    cancel();
    resetScene();
    const sc = v.script;
    setQ({
      ...EMPTY_QUOTE,
      open: true,
      step: 6,
      services: sc.services,
      answers: sc.answers,
      notes: sc.notes,
      photo: v.samplePhoto,
      contact: { name: sc.name, phone: sc.phone, address: sc.address },
      shownObs: sc.estimate.observations.length,
      scanStage: 3,
      estimate: sc.estimate,
    });
    setEvents([
      { kind: "crm", text: `Lead added to CRM: ${sc.name} · stage "Quoted"` },
      { kind: "sms", text: `Estimate ${money(sc.estimate.low)}–${money(sc.estimate.high)} texted to ${sc.phone}` },
      { kind: "follow", text: "Follow-up text scheduled in 2 days if no reply" },
      { kind: "visit", text: v.id === "cleaning" ? `First clean requested · ${sc.name}` : `Site visit requested · ${sc.address}` },
    ]);
    setCamera({ rect: SHOTS.panel, ms: 900 });
    setPhase("done");
  }, [cancel, resetScene, v]);

  const goLive = useCallback(() => {
    cancel();
    resetScene();
    phaseRef.current = "live";
    setPhase("live");
    patch({ open: true });
    setCamera({ rect: SHOTS.panel, ms: reducedMotion ? 0 : 1000 });
  }, [cancel, patch, reducedMotion, resetScene]);

  const onUpload = useCallback(
    async (f: File) => {
      if (f.size > 15_000_000) {
        patch({ error: "That photo is too large." });
        return;
      }
      try {
        patch({ photo: await toJpeg(f), error: null });
      } catch {
        patch({ error: "We couldn't read that photo. Try a JPEG or PNG." });
      }
    },
    [patch]
  );

  const interactive = phase === "live";
  const showLead = q.step >= 4;

  return (
    <div ref={rootRef} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        <BrowserFrame
          domain={v.domain}
          live={interactive}
          background={v.brand.colors.bg}
          camera={camera}
          reducedMotion={reducedMotion}
          label={`Demo: ${v.brand.business} website with an instant AI quote widget`}
          onHeight={setVh}
          overlay={
            phase === "done" &&
            !overlayHidden && (
              <div className="intake-fade-in absolute inset-0 flex items-center justify-center bg-navy-950/55 p-4 backdrop-blur-[2px]">
                <div className="max-w-sm rounded-2xl border border-white/10 bg-navy-900/95 p-5 text-center shadow-2xl sm:p-6">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15">
                    <Calculator className="h-5 w-5 text-emerald-300" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-100" style={{ fontFamily: "var(--font-display)" }}>
                    A photo in, a priced lead out.
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                    The homeowner got a {money(v.script.estimate.low)}–{money(v.script.estimate.high)} estimate in seconds, and {v.brand.short} got a scoped lead with a visit already requested.
                  </p>
                  <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={goLive}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-2.5 text-sm font-semibold text-navy-950 transition hover:brightness-110"
                    >
                      <MousePointerClick className="h-4 w-4" /> Try it with your photo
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
                      setQ((x) => ({ ...x, step: 5 }));
                      setCamera({ rect: SHOTS.panel, ms: 1000 });
                    }}
                    className="mt-3 text-xs text-slate-500 underline-offset-2 hover:text-slate-300 hover:underline"
                  >
                    See the full estimate
                  </button>
                </div>
              </div>
            )
          }
        >
          <div ref={canvasRef} className="absolute inset-0">
            <BusinessSite b={v.brand} />
            <QuoteWidget
              v={v}
              s={q}
              interactive={interactive}
              launcherPressed={pressed}
              onChange={patch}
              onNext={advance}
              onBack={() => q.step > 0 && patch({ step: q.step - 1 })}
              onToggle={() => patch({ open: !qRef.current.open })}
              onUpload={(f) => void onUpload(f)}
              onRestart={goLive}
            />
            <FakeCursor cursor={cursor} />
          </div>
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
              <CtrlButton onClick={goLive} label="Start over">
                <RotateCcw className="h-3.5 w-3.5" />
              </CtrlButton>
            </>
          ) : (
            <CtrlButton onClick={() => void runAutoplay()} label="Replay">
              <RotateCcw className="h-3.5 w-3.5" />
            </CtrlButton>
          )}
          {phase !== "live" && (
            <button
              type="button"
              onClick={goLive}
              className="ml-auto flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-2 text-sm font-semibold text-navy-950 shadow-lg shadow-amber-500/10 transition hover:brightness-110"
            >
              <MousePointerClick className="h-4 w-4" /> Try it with your photo
            </button>
          )}
        </div>
        {interactive && (
          <p className="mt-2 text-xs text-slate-500">Upload a photo of your own project (or use the sample). The AI prices it against this business&apos;s rate card. Photos are analyzed, never stored.</p>
        )}
      </div>

      <div className="h-[460px] lg:h-[var(--panel-h)]" style={{ ["--panel-h" as string]: `${vh + 45}px` }}>
        <LeadPanel v={v} s={q} showLead={showLead} events={events} />
      </div>
    </div>
  );
}
