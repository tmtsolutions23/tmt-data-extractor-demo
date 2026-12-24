"use client";

/* eslint-disable @next/next/no-img-element -- dynamic data URLs and demo room previews */

import { useState, type ChangeEvent } from "react";
import { Sparkles, X, Upload, Box, SlidersHorizontal, CheckCircle2, CalendarCheck, ArrowRight, Loader2 } from "lucide-react";
import { money, type StagingPlan, type StagingVertical } from "@/lib/staging-demos";

export const STAGING_LAUNCH = { x: 1030, y: 694, w: 222, h: 48 };
export const STAGING_PANEL = { x: 750, y: 84, w: 502, h: 598 };

export type StagingState = {
  open: boolean;
  step: 1 | 2 | 3 | 4; // 1=input, 2=scanning, 3=makeover result, 4=tour booked
  style: string;
  goal: string;
  notes: string;
  photoDataUrl: string | null;
  afterPhotoUrl: string | null;
  sliderPct: number;
  perspective3D: boolean;
  scanStage: number; // 0..3
  shownObs: number;
  plan: StagingPlan | null;
  name: string;
  phone: string;
};

export function emptyStaging(v: StagingVertical): StagingState {
  return {
    open: false,
    step: 1,
    style: v.styles[0],
    goal: v.goals[0],
    notes: "",
    photoDataUrl: null,
    afterPhotoUrl: v.afterPhoto,
    sliderPct: 68,
    perspective3D: false,
    scanStage: 0,
    shownObs: 0,
    plan: null,
    name: "",
    phone: "",
  };
}

export default function StagingWidget({
  v,
  state,
  live,
  busy,
  onPatch,
  onRunMakeover,
  onBookTour,
  onUploadPhoto,
}: {
  v: StagingVertical;
  state: StagingState;
  live: boolean;
  busy: boolean;
  onPatch: (p: Partial<StagingState>) => void;
  onRunMakeover: () => void;
  onBookTour: () => void;
  onUploadPhoto: (file: File) => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const beforeSrc = state.photoDataUrl || v.beforePhoto;
  const afterSrc = state.afterPhotoUrl || v.afterPhoto;

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onUploadPhoto(file);
  }

  return (
    <>
      {/* Floating launcher inside sample brokerage site */}
      <button
        type="button"
        data-demo="staging-launch"
        onClick={() => onPatch({ open: !state.open })}
        style={{
          position: "absolute",
          left: STAGING_LAUNCH.x,
          top: STAGING_LAUNCH.y,
          width: STAGING_LAUNCH.w,
          height: STAGING_LAUNCH.h,
          backgroundColor: v.brand.colors.primary,
        }}
        className="flex items-center justify-center gap-2 rounded-full text-white text-xs font-bold shadow-xl transition-transform hover:scale-[1.02] cursor-pointer"
      >
        <Sparkles className="w-4 h-4" />
        <span>{state.open ? "Close 3D Studio" : "3D Room Makeover"}</span>
      </button>

      {/* Panel */}
      {state.open && (
        <div
          data-demo="staging-panel"
          style={{
            position: "absolute",
            left: STAGING_PANEL.x,
            top: STAGING_PANEL.y,
            width: STAGING_PANEL.w,
            height: STAGING_PANEL.h,
          }}
          className="flex flex-col rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div
            style={{ backgroundColor: v.brand.colors.primary }}
            className="flex items-center justify-between px-4 py-3 text-white"
          >
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider opacity-85">
                {v.brand.business} · AI 3D Makeover
              </p>
              <p className="text-sm font-bold">{v.label} ({v.town})</p>
            </div>
            <button
              type="button"
              onClick={() => onPatch({ open: false })}
              className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
              aria-label="Close panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {/* Step 1: Room photo + style + goal */}
            {state.step === 1 && (
              <>
                <div className="relative rounded-xl overflow-hidden border border-slate-200 h-40 bg-slate-100">
                  <img src={beforeSrc} alt="Room before makeover" className="w-full h-full object-cover" />
                  <span className="absolute top-2 left-2 rounded-md bg-slate-900/75 px-2 py-0.5 text-[10px] font-semibold text-white">
                    Original Photo
                  </span>
                  {live && (
                    <label className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 shadow cursor-pointer hover:bg-white">
                      <Upload className="w-3.5 h-3.5" />
                      Upload your room
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} className="hidden" />
                    </label>
                  )}
                </div>

                <div>
                  <p className="font-semibold text-slate-700 mb-1.5">Design Style</p>
                  <div className="flex flex-wrap gap-1.5" data-demo="style-pills">
                    {v.styles.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => live && onPatch({ style: st })}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                          state.style === st
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-semibold text-slate-700 mb-1.5">Listing Goal</p>
                  <div className="flex flex-wrap gap-1.5" data-demo="goal-pills">
                    {v.goals.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => live && onPatch({ goal: g })}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                          state.goal === g
                            ? "border-amber-600 bg-amber-50 text-amber-900"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-semibold text-slate-700 mb-1">Optional Notes</p>
                  <textarea
                    rows={2}
                    value={state.notes}
                    readOnly={!live}
                    onChange={(e) => onPatch({ notes: e.target.value })}
                    placeholder="e.g. Keep brick fireplace, add WFH desk corner..."
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-slate-400"
                  />
                </div>

                <button
                  type="button"
                  data-demo="run-makeover"
                  disabled={busy}
                  onClick={onRunMakeover}
                  style={{ backgroundColor: v.brand.colors.primary }}
                  className="w-full py-2.5 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-2 shadow cursor-pointer disabled:opacity-60"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  {busy ? "Analyzing room & generating 3D plan..." : "Generate AI 3D Makeover"}
                </button>
              </>
            )}

            {/* Step 2: Scanning */}
            {state.step === 2 && (
              <div className="space-y-3 py-2">
                <div className="relative rounded-xl overflow-hidden border border-slate-200 h-44 bg-slate-900">
                  <img src={beforeSrc} alt="Scanning room" className="w-full h-full object-cover opacity-80" />
                  <div className="absolute inset-0 bg-gradient-to-b from-amber-500/20 via-transparent to-slate-950/70 flex items-end p-3">
                    <div className="flex items-center gap-2 text-white font-semibold">
                      <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                      <span>
                        {state.scanStage === 0 && "Mapping walls, windows & sightlines..."}
                        {state.scanStage === 1 && `Applying ${state.style} staging geometry...`}
                        {state.scanStage >= 2 && "Computing Westchester value-add & budget..."}
                      </span>
                    </div>
                  </div>
                </div>
                {state.plan && (
                  <div className="space-y-1.5">
                    {state.plan.observations.slice(0, state.shownObs).map((obs, i) => (
                      <div key={i} className="flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{obs}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Interactive Before/After + 3D Perspective + Value-Add */}
            {state.step === 3 && state.plan && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-amber-600" />
                    Before / After Makeover
                  </span>
                  <button
                    type="button"
                    data-demo="toggle-3d"
                    onClick={() => onPatch({ perspective3D: !state.perspective3D })}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold border transition cursor-pointer ${
                      state.perspective3D
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                    }`}
                  >
                    <Box className="w-3 h-3" />
                    {state.perspective3D ? "3D Perspective ON" : "Enable 3D Tilt"}
                  </button>
                </div>

                {/* Before/After comparison frame with optional 3D mouse-tracked tilt */}
                <div
                  style={{ perspective: "1000px" }}
                  onMouseMove={(e) => {
                    if (!state.perspective3D) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const px = (e.clientX - rect.left) / rect.width - 0.5;
                    const py = (e.clientY - rect.top) / rect.height - 0.5;
                    setTilt({ rx: -py * 12, ry: px * 14 });
                  }}
                  onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
                >
                  <div
                    style={{
                      transform: state.perspective3D
                        ? `rotateX(${tilt.rx || 4}deg) rotateY(${tilt.ry || -5}deg) scale(0.98)`
                        : "none",
                      transition: "transform 180ms ease-out",
                    }}
                    className="relative h-44 rounded-xl overflow-hidden border border-slate-200 shadow-lg select-none"
                  >
                    <img src={beforeSrc} alt="Before" className="absolute inset-0 w-full h-full object-cover" />
                    {!state.photoDataUrl ? (
                      <div
                        style={{ clipPath: `inset(0 ${100 - state.sliderPct}% 0 0)` }}
                        className="absolute inset-0"
                      >
                        <img src={afterSrc} alt="After 3D makeover" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div
                        style={{ clipPath: `inset(0 ${100 - state.sliderPct}% 0 0)` }}
                        className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 via-transparent to-sky-400/20 backdrop-saturate-150"
                      />
                    )}
                    {/* Divider line */}
                    <div
                      style={{ left: `${state.sliderPct}%` }}
                      className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.6)]"
                    />
                    <span className="absolute top-2 left-2 rounded bg-amber-600/90 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {state.style}
                    </span>
                    <span className="absolute top-2 right-2 rounded bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      Before
                    </span>
                  </div>
                </div>

                {/* Slider control */}
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={state.sliderPct}
                  onChange={(e) => onPatch({ sliderPct: Number(e.target.value) })}
                  className="w-full accent-amber-600 cursor-pointer"
                  aria-label="Before and after comparison slider"
                />

                {/* Key design moves + budget */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-1.5">
                  <p className="font-bold text-slate-800">Makeover &amp; Value-Add Breakdown</p>
                  {state.plan.budgetItems.map((item, i) => (
                    <div key={i} className="flex justify-between text-[11px] text-slate-700">
                      <span>{item.label}</span>
                      <span className="font-semibold">
                        {money(item.low)}–{money(item.high)}
                      </span>
                    </div>
                  ))}
                  <div className="border-t border-slate-200 pt-1.5 flex justify-between font-bold text-slate-900">
                    <span>Estimated Total</span>
                    <span>
                      {money(state.plan.low)}–{money(state.plan.high)}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-emerald-700">{state.plan.valueLift}</p>
                </div>

                {/* Lead capture / book walkthrough */}
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={state.name}
                    readOnly={!live}
                    onChange={(e) => onPatch({ name: e.target.value })}
                    placeholder="Your name"
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="tel"
                    value={state.phone}
                    readOnly={!live}
                    onChange={(e) => onPatch({ phone: e.target.value })}
                    placeholder="Phone or email"
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div className="flex gap-2">
                  {live && (
                    <button
                      type="button"
                      onClick={() => onPatch({ step: 1, plan: null })}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold cursor-pointer"
                    >
                      New Room
                    </button>
                  )}
                  <button
                    type="button"
                    data-demo="book-tour"
                    onClick={onBookTour}
                    style={{ backgroundColor: v.brand.colors.primary }}
                    className="flex-1 py-2 rounded-xl text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CalendarCheck className="w-3.5 h-3.5" />
                    Send Pack &amp; Book Tour
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Confirmed */}
            {state.step === 4 && (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="text-base font-bold text-slate-900">
                  3D Makeover Pack Sent!
                </h4>
                <p className="text-xs text-slate-600 max-w-xs mx-auto">
                  {state.name || "Prospect"}&apos;s {state.style} preview and showing request were sent to {v.brand.business}.
                </p>
                {live && (
                  <button
                    type="button"
                    onClick={() => onPatch({ step: 1, plan: null })}
                    style={{ backgroundColor: v.brand.accent }}
                    className="px-4 py-2 rounded-xl text-white font-semibold cursor-pointer"
                  >
                    Try Another Room
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
