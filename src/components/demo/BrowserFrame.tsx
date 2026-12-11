"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { CANVAS_H, CANVAS_W, cameraTransform, stageHeight, type Rect } from "@/lib/demo-camera";

type Props = {
  domain: string;
  live: boolean;
  background: string;
  camera: { rect: Rect; ms: number };
  reducedMotion: boolean;
  label: string;
  /** Content laid out on the 1280×800 canvas. */
  children: ReactNode;
  /** Content laid over the viewport in screen space (calls to action, etc.). */
  overlay?: ReactNode;
  onHeight?: (h: number) => void;
};

/** A browser-style window whose page is a fixed canvas the camera pans and zooms over. */
export default function BrowserFrame({ domain, live, background, camera, reducedMotion, label, children, overlay, onHeight }: Props) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [vw, setVw] = useState(0);
  const vh = stageHeight(vw);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setVw(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (vw) onHeight?.(vh);
  }, [vw, vh, onHeight]);

  const transform = useMemo(() => cameraTransform(camera.rect, vw, vh), [camera.rect, vw, vh]);
  const ms = reducedMotion ? 0 : camera.ms;

  return (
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
          <span className="truncate">{domain}</span>
        </div>
        <div
          className={`hidden shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:flex ${
            live ? "bg-emerald-500/15 text-emerald-700" : "bg-black/[0.06] text-neutral-600"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${live ? "animate-pulse bg-emerald-500" : "bg-neutral-400"}`} />
          {live ? "Live" : "Demo"}
        </div>
      </div>

      <div
        ref={viewportRef}
        className="relative overflow-hidden"
        style={{ height: vw ? vh : undefined, aspectRatio: vw ? undefined : "16 / 10", background }}
        onScroll={(e) => {
          e.currentTarget.scrollTop = 0;
          e.currentTarget.scrollLeft = 0;
        }}
        aria-label={label}
      >
        <div
          className="absolute left-0 top-0 origin-top-left will-change-transform"
          style={{
            width: CANVAS_W,
            height: CANVAS_H,
            transform,
            transition: `transform ${ms}ms cubic-bezier(0.65, 0, 0.35, 1)`,
            visibility: vw ? "visible" : "hidden",
          }}
        >
          {children}
        </div>
        {overlay}
      </div>
    </div>
  );
}
