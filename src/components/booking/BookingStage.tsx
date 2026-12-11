"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward, CalendarCheck2, MousePointerClick } from "lucide-react";
import BrowserFrame from "@/components/demo/BrowserFrame";
import FakeCursor, { CtrlButton, HIDDEN_CURSOR, type CursorState } from "@/components/demo/FakeCursor";
import { Cancelled, useDirector, useReducedMotion, useStartWhenVisible } from "@/components/demo/useDirector";
import { CANVAS_W, FULL_SHOT, type Rect } from "@/lib/demo-camera";
import { fmtDay, fmtMoney, scriptDayIndex, upcomingDays, type BookingVertical } from "@/lib/booking-demos";
import BookingSite from "./BookingSite";
import BookingWidget, { EMPTY_BOOKING, LAUNCH, PANEL, deriveBooking, type BookingState } from "./BookingWidget";
import OwnerPanel, { type Automation, type AutomationKind, type NewBooking } from "./OwnerPanel";

const SHOTS: Record<string, Rect> = {
  full: FULL_SHOT,
  hero: { x: 632, y: 92, w: 604, h: 408 },
  copy: { x: 40, y: 104, w: 600, h: 420 },
  gallery: { x: 48, y: 496, w: 1040, h: 220 },
  corner: { x: 840, y: 500, w: 440, h: 300 },
  panel: { x: PANEL.x - 20, y: PANEL.y - 14, w: PANEL.w + 40, h: LAUNCH.y + LAUNCH.h + 14 - (PANEL.y - 14) },
};

type Phase = "autoplay" | "done" | "live";

function firstName(name?: string) {
  return (name ?? "").trim().split(/\s+/)[0] || "The client";
}

export default function BookingStage({ v }: { v: BookingVertical }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [vh, setVh] = useState(540);
  const reducedMotion = useReducedMotion();
  const started = useStartWhenVisible(rootRef);
  const { sleep, begin, cancel, playing, setPlaying, speed, setSpeed, speedRef } = useDirector();

  const days = useMemo(() => upcomingDays(v), [v]);
  const scriptDay = useMemo(() => scriptDayIndex(days), [days]);
  const protect = useMemo(
    () => ({ slot: v.script.staffId && v.script.time ? `${v.script.staffId}|${v.script.time}` : undefined, sessionId: v.script.sessionId, spot: v.script.spot }),
    [v]
  );

  const [phase, setPhase] = useState<Phase>("autoplay");
  const [camera, setCamera] = useState<{ rect: Rect; ms: number }>({ rect: SHOTS.full, ms: 0 });
  const [cursor, setCursor] = useState<CursorState>(HIDDEN_CURSOR);
  const [booking, setBooking] = useState<BookingState>({ ...EMPTY_BOOKING, dayIndex: scriptDay });
  const [pressed, setPressed] = useState(false);
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [newBooking, setNewBooking] = useState<NewBooking | null>(null);
  const [overlayHidden, setOverlayHidden] = useState(false);

  const bookingRef = useRef(booking);
  useEffect(() => {
    bookingRef.current = booking;
  }, [booking]);
  const autoId = useRef(0);
  const gen = useRef(0); // bumps on every reset so stale timers do nothing

  const d = deriveBooking(v, booking, days, protect);

  // ---- helpers ----
  const patch = useCallback((p: Partial<BookingState>) => setBooking((b) => ({ ...b, ...p })), []);

  const log = useCallback((kind: AutomationKind, text: string) => {
    setAutomations((a) => [...a, { id: ++autoId.current, kind, text, at: new Date().toISOString() }]);
  }, []);

  const shot = useCallback(
    (r: Rect | keyof typeof SHOTS, ms: number) => setCamera({ rect: typeof r === "string" ? SHOTS[r] : r, ms: Math.round(ms / speedRef.current) }),
    [speedRef]
  );

  /** An element's box in canvas coordinates. */
  const rectOf = useCallback((key: string): Rect | null => {
    const root = canvasRef.current;
    const el = root?.querySelector(`[data-demo="${key}"]`);
    if (!root || !el) return null;
    const rr = root.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    const s = rr.width / CANVAS_W || 1;
    return { x: (er.left - rr.left) / s, y: (er.top - rr.top) / s, w: er.width / s, h: er.height / s };
  }, []);

  const zoomTo = useCallback(
    (key: string, ms = 900) => {
      const r = rectOf(key);
      if (!r) return;
      const pad = 22;
      const w = Math.max(r.w + pad * 2, 380);
      const h = Math.max(r.h + pad * 2, 240);
      shot({ x: r.x + r.w / 2 - w / 2, y: r.y + r.h / 2 - h / 2, w, h }, ms);
    },
    [rectOf, shot]
  );

  const resetScene = useCallback(() => {
    gen.current++;
    setBooking({ ...EMPTY_BOOKING, dayIndex: scriptDay });
    setAutomations([]);
    setNewBooking(null);
    setPressed(false);
    setCursor(HIDDEN_CURSOR);
    setOverlayHidden(false);
  }, [scriptDay]);

  /** Move to the next step; handles checkout, waitlists and the automation feed. */
  const advance = useCallback(async () => {
    const b = bookingRef.current;
    const dd = deriveBooking(v, b, days, protect);
    const step = dd.steps[b.stepIndex];
    const myGen = gen.current;
    const who = firstName(b.fields.name);

    if (step === "time" || step === "session" || step === "spot") {
      if (!(step === "session" && dd.waitlist) && !(step === "session" && v.spotPicker)) {
        log("hold", `Slot held for 10 minutes while ${v.id === "cycle" ? "the rider" : v.id === "soccer" ? "the parent" : "the client"} checks out`);
      }
    }
    if (step === "details") {
      if (dd.waitlist) {
        log("waitlist", `${who} added to the waitlist for ${dd.session?.name}: #1 in line`);
        log("sms", `Auto-text armed: ${b.fields.phone} gets the first open spot`);
        setNewBooking({ time: dd.session!.time, client: b.fields.athlete || b.fields.name, what: dd.session!.name, staff: dd.session!.lead, amount: 0, waitlist: true });
        patch({ stepIndex: dd.steps.indexOf("done") });
        return;
      }
      log(
        "profile",
        v.id === "soccer" && b.fields.athlete
          ? `Player ${b.fields.athlete} (${b.fields.age || "?"}, ${b.fields.level || "level tbd"}) matched to this group`
          : `Client profile created for ${b.fields.name}`
      );
    }
    if (step === "pay") {
      patch({ paying: true });
      await new Promise((r) => setTimeout(r, 1100 / speedRef.current));
      if (gen.current !== myGen) return;
      patch({ paying: false, stepIndex: b.stepIndex + 1 });
      log("payment", `Payment captured: ${fmtMoney(dd.due)}${v.payment.deposit ? " deposit" : ""}`);
      setNewBooking({
        time: dd.session?.time ?? b.time ?? "12:00",
        client: b.fields.athlete || b.fields.name,
        what: dd.service?.name.replace(/ · \d+ min$/, "") ?? dd.session?.name ?? "",
        staff: dd.staff?.name ?? dd.session?.lead,
        amount: dd.due,
        waitlist: false,
      });
      await new Promise((r) => setTimeout(r, 500 / speedRef.current));
      if (gen.current !== myGen) return;
      log("email", `Confirmation email and calendar invite sent to ${b.fields.email}`);
      const before = new Date(dd.day.date);
      before.setDate(before.getDate() - 1);
      log("sms", `Text reminder scheduled for ${fmtDay(before)}, 24 hours before`);
      log("review", `Review request queued for after the ${v.mode === "class" ? "session" : "visit"}`);
      return;
    }
    patch({ stepIndex: b.stepIndex + 1 });
  }, [days, log, patch, protect, speedRef, v]);

  const back = useCallback(() => {
    const b = bookingRef.current;
    if (b.stepIndex > 0) patch({ stepIndex: b.stepIndex - 1 });
  }, [patch]);

  // ---- autoplay ----
  const runAutoplay = useCallback(async () => {
    const id = begin();
    resetScene();
    setPhase("autoplay");
    setCamera({ rect: SHOTS.full, ms: 0 });

    const moveTo = async (key: string, ms = 750) => {
      const r = rectOf(key);
      if (!r) return;
      setCursor((c) => ({ ...c, x: r.x + r.w / 2 - 4, y: r.y + r.h / 2 - 2, show: true, click: false, ms: Math.round(ms / speedRef.current) }));
      await sleep(ms + 120, id);
    };
    const click = async (key: string, action: () => void, ms = 750) => {
      await moveTo(key, ms);
      setCursor((c) => ({ ...c, click: true }));
      action();
      await sleep(260, id);
      setCursor((c) => ({ ...c, click: false }));
    };
    const type = async (key: string, field: string, text: string) => {
      await moveTo(`field-${key}`, 500);
      const per = Math.min(32, 900 / text.length);
      for (let i = 1; i <= text.length; i++) {
        const val = text.slice(0, i);
        setBooking((b) => ({ ...b, fields: { ...b.fields, [field]: val } }));
        await sleep(per, id);
      }
      await sleep(150, id);
    };
    const pick = async (key: string, value: string) => {
      await click(`field-${key}`, () => setBooking((b) => ({ ...b, fields: { ...b.fields, [key]: value } })), 500);
      await sleep(150, id);
    };
    const next = async () => {
      await click("next", () => void advance(), 600);
      await sleep(550, id);
    };

    try {
      await sleep(800, id);
      shot("hero", 1700);
      await sleep(2500, id);
      shot("copy", 1500);
      await sleep(2300, id);
      shot("gallery", 1500);
      await sleep(2300, id);
      shot("full", 1300);
      await sleep(1300, id);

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
      await sleep(1100, id);

      const s = v.script;
      if (v.mode === "appointment") {
        await click(`service-${s.serviceId}`, () => patch({ serviceId: s.serviceId! }));
        for (const a of s.addOnIds ?? []) {
          await click(`addon-${a}`, () => setBooking((b) => ({ ...b, addOns: [...b.addOns, a] })));
        }
        await sleep(400, id);
        await next();

        zoomTo("region-top");
        await sleep(900, id);
        await click(`staff-${s.staffId}`, () => patch({ staffId: s.staffId!, time: null }));
        await click(`day-${scriptDay}`, () => patch({ dayIndex: scriptDay, time: null }));
        zoomTo("region-slots");
        await sleep(900, id);
        await click(`slot-${s.time}`, () => patch({ time: s.time! }));
        await sleep(500, id);
        shot("panel", 800);
        await sleep(600, id);
        await next();
      } else {
        zoomTo("region-list");
        await sleep(900, id);
        await click(`day-${scriptDay}`, () => patch({ dayIndex: scriptDay, sessionId: null }));
        await sleep(400, id);
        await click(`session-${s.sessionId}`, () => patch({ sessionId: s.sessionId! }));
        await sleep(500, id);
        if (s.packageOn) {
          await click("package", () => patch({ packageOn: true }));
          await sleep(400, id);
        }
        shot("panel", 800);
        await sleep(500, id);
        await next();
        if (v.spotPicker && s.spot) {
          zoomTo("region-spots");
          await sleep(900, id);
          await click(`spot-${s.spot}`, () => patch({ spot: s.spot! }));
          await sleep(500, id);
          shot("panel", 800);
          await sleep(400, id);
          await next();
        }
      }

      // Details
      zoomTo("region-form");
      await sleep(800, id);
      if (s.extra.athlete) await type("athlete", "athlete", s.extra.athlete);
      await type("name", "name", s.name);
      await type("email", "email", s.email);
      await type("phone", "phone", s.phone);
      for (const f of v.extraFields) {
        const val = s.extra[f.key];
        if (!val || f.key === "athlete") continue;
        if (f.options) await pick(f.key, val);
        else await type(f.key, f.key, val);
      }
      shot("panel", 800);
      await sleep(600, id);
      await next();

      // Checkout
      zoomTo("region-pay");
      await sleep(1600, id);
      shot("panel", 800);
      await sleep(500, id);
      await next();
      await sleep(2600, id);
      setCursor((c) => ({ ...c, show: false }));
      await sleep(1400, id);
      shot("full", 1500);
      await sleep(1700, id);
      setPhase("done");
    } catch (e) {
      if (!(e instanceof Cancelled)) throw e;
    }
  }, [advance, begin, patch, rectOf, resetScene, scriptDay, shot, sleep, speedRef, v, zoomTo]);

  useEffect(() => {
    if (!started) return;
    const t = setTimeout(() => void runAutoplay(), 0);
    return () => clearTimeout(t);
  }, [started, runAutoplay]);

  const skipToEnd = useCallback(() => {
    cancel();
    resetScene();
    const s = v.script;
    const final: BookingState = {
      ...EMPTY_BOOKING,
      open: true,
      serviceId: s.serviceId ?? null,
      addOns: s.addOnIds ?? [],
      staffId: s.staffId ?? "any",
      dayIndex: scriptDay,
      time: s.time ?? null,
      sessionId: s.sessionId ?? null,
      spot: s.spot ?? null,
      packageOn: !!s.packageOn,
      fields: { name: s.name, email: s.email, phone: s.phone, ...s.extra },
    };
    const dd = deriveBooking(v, final, days, protect);
    final.stepIndex = dd.steps.indexOf("done");
    setBooking(final);
    const before = new Date(dd.day.date);
    before.setDate(before.getDate() - 1);
    const items: [AutomationKind, string][] = [
      ["hold", `Slot held for 10 minutes while ${v.id === "cycle" ? "the rider" : v.id === "soccer" ? "the parent" : "the client"} checks out`],
      [
        "profile",
        v.id === "soccer" ? `Player ${s.extra.athlete} (${s.extra.age}, ${s.extra.level}) matched to this group` : `Client profile created for ${s.name}`,
      ],
      ["payment", `Payment captured: ${fmtMoney(dd.due)}${v.payment.deposit ? " deposit" : ""}`],
      ["email", `Confirmation email and calendar invite sent to ${s.email}`],
      ["sms", `Text reminder scheduled for ${fmtDay(before)}, 24 hours before`],
      ["review", `Review request queued for after the ${v.mode === "class" ? "session" : "visit"}`],
    ];
    setAutomations(items.map(([kind, text], i) => ({ id: i + 1, kind, text, at: "" })));
    autoId.current = items.length;
    setNewBooking({
      time: dd.session?.time ?? s.time ?? "12:00",
      client: s.extra.athlete || s.name,
      what: dd.service?.name.replace(/ · \d+ min$/, "") ?? dd.session?.name ?? "",
      staff: dd.staff?.name ?? dd.session?.lead,
      amount: dd.due,
      waitlist: false,
    });
    setCamera({ rect: SHOTS.panel, ms: 900 });
    setPhase("done");
  }, [cancel, days, protect, resetScene, scriptDay, v]);

  const goLive = useCallback(() => {
    cancel();
    resetScene();
    setPhase("live");
    patch({ open: true });
    setCamera({ rect: SHOTS.panel, ms: reducedMotion ? 0 : 1000 });
  }, [cancel, patch, reducedMotion, resetScene]);

  const interactive = phase === "live";
  const totalLabel = fmtMoney(d.total);

  return (
    <div ref={rootRef} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        <BrowserFrame
          domain={v.domain}
          live={interactive}
          background={v.site.colors.bg}
          camera={camera}
          reducedMotion={reducedMotion}
          label={`Demo: ${v.business} website with an online booking widget`}
          onHeight={setVh}
          overlay={
            phase === "done" &&
            !overlayHidden && (
              <div className="intake-fade-in absolute inset-0 flex items-center justify-center bg-navy-950/55 p-4 backdrop-blur-[2px]">
                <div className="max-w-sm rounded-2xl border border-white/10 bg-navy-900/95 p-5 text-center shadow-2xl sm:p-6">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15">
                    <CalendarCheck2 className="h-5 w-5 text-emerald-300" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-100" style={{ fontFamily: "var(--font-display)" }}>
                    Booked, paid and on the calendar.
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                    A {totalLabel} booking for {v.business} with zero back-and-forth. Payment, confirmation and reminders all happened on their own.
                  </p>
                  <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={goLive}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-2.5 text-sm font-semibold text-navy-950 transition hover:brightness-110"
                    >
                      <MousePointerClick className="h-4 w-4" /> Try it yourself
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
                      setCamera({ rect: SHOTS.panel, ms: 1000 });
                    }}
                    className="mt-3 text-xs text-slate-500 underline-offset-2 hover:text-slate-300 hover:underline"
                  >
                    Review the booking
                  </button>
                </div>
              </div>
            )
          }
        >
          <div ref={canvasRef} className="absolute inset-0">
            <BookingSite v={v} />
            <BookingWidget
              v={v}
              s={booking}
              d={d}
              days={days}
              interactive={interactive}
              protectSlot={protect.slot}
              launcherPressed={pressed}
              onChange={patch}
              onNext={() => void advance()}
              onBack={back}
              onToggle={() => patch({ open: !bookingRef.current.open })}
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
              <CtrlButton onClick={() => runAutoplay()} label="Restart">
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
              <CtrlButton onClick={() => runAutoplay()} label="Watch the demo">
                <Play className="h-3.5 w-3.5" />
              </CtrlButton>
              <CtrlButton onClick={goLive} label="Start over">
                <RotateCcw className="h-3.5 w-3.5" />
              </CtrlButton>
              <span className="ml-1 hidden text-xs text-slate-500 sm:inline">Your turn: book anything. Nothing is stored or charged.</span>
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
              <MousePointerClick className="h-4 w-4" /> Try it yourself
            </button>
          )}
        </div>
        {phase === "live" && <p className="mt-2 text-xs text-slate-500 sm:hidden">Your turn: book anything. Nothing is stored or charged.</p>}
      </div>

      <div className="h-[460px] lg:h-[var(--panel-h)]" style={{ ["--panel-h" as string]: `${vh + 45}px` }}>
        <OwnerPanel v={v} day={d.day.date} automations={automations} booking={newBooking} />
      </div>
    </div>
  );
}
